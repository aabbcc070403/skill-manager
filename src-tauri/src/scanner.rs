use std::fs;
use std::path::Path;
use walkdir::WalkDir;
use chrono::Utc;

use crate::parser::{parse_frontmatter, extract_dependencies, generate_skill_id, count_lines};
use crate::classifier::classify_skill;
use crate::types::{SkillEntry, ScanResult, PathContext, get_default_scan_paths};

/// 扫描指定路径下的所有技能
pub fn scan_skills(scan_paths: Option<Vec<String>>) -> Result<ScanResult, String> {
    let paths = scan_paths.unwrap_or_else(get_default_scan_paths);
    let mut skills = Vec::new();
    let mut errors = Vec::new();
    let mut total_files = 0;

    for scan_path in &paths {
        let path = Path::new(scan_path);
        if !path.exists() {
            log::warn!("Scan path does not exist: {}", scan_path);
            continue;
        }

        log::info!("Scanning path: {}", scan_path);

        match scan_directory(path) {
            Ok((found_skills, file_count, errs)) => {
                skills.extend(found_skills);
                total_files += file_count;
                errors.extend(errs);
            }
            Err(e) => {
                errors.push(format!("Error scanning {}: {}", scan_path, e));
            }
        }
    }

    // 去重（基于ID）
    let unique_skills = deduplicate_skills(skills);
    let total_found = unique_skills.len() as u32;

    Ok(ScanResult {
        skills: unique_skills.clone(),
        scan_time: Utc::now().to_rfc3339(),
        scan_paths: paths,
        total_found,
        total_files,
        new_skills: unique_skills.len() as u32,
        missing_skills: 0,
        errors,
    })
}

/// 递归扫描目录
fn scan_directory(dir_path: &Path) -> Result<(Vec<SkillEntry>, u32, Vec<String>), String> {
    let mut skills = Vec::new();
    let mut errors = Vec::new();
    let mut file_count = 0;

    for entry in WalkDir::new(dir_path)
        .into_iter()
        .filter_entry(|e| !is_hidden(e))
    {
        let entry = match entry {
            Ok(e) => e,
            Err(e) => {
                errors.push(format!("Error reading entry: {}", e));
                continue;
            }
        };

        let path = entry.path();
        file_count += 1;

        // 只处理 SKILL.md 文件
        if path.file_name().map_or(false, |f| f.to_string_lossy().to_lowercase() == "skill.md") {
            match process_skill_file(path) {
                Ok(Some(skill)) => skills.push(skill),
                Ok(None) => {}
                Err(e) => errors.push(format!("Error processing {}: {}", path.display(), e)),
            }
        }
    }

    Ok((skills, file_count, errors))
}

/// 检查是否是隐藏文件/目录
fn is_hidden(entry: &walkdir::DirEntry) -> bool {
    entry.file_name()
        .to_str()
        .map(|s| s.starts_with('.'))
        .unwrap_or(false)
}

/// 处理单个技能文件
fn process_skill_file(file_path: &Path) -> Result<Option<SkillEntry>, String> {
    // 检查文件大小，限制为 1MB
    const MAX_FILE_SIZE: u64 = 1024 * 1024; // 1MB
    let metadata = fs::metadata(file_path)
        .map_err(|e| format!("Failed to get file metadata: {}", e))?;

    if metadata.len() > MAX_FILE_SIZE {
        return Err(format!("File too large ({} bytes, max {} bytes)", metadata.len(), MAX_FILE_SIZE));
    }

    let content = fs::read_to_string(file_path)
        .map_err(|e| format!("Failed to read file: {}", e))?;

    let file_path_str = file_path.to_string_lossy().to_string();
    let parsed = parse_frontmatter(&content);

    // 使用 PathContext 统一提取路径信息
    let path_ctx = PathContext::from_path(&file_path_str);
    let plugin_name = path_ctx.plugin_name.clone();
    let source = path_ctx.source.clone();
    let ecosystem = path_ctx.ecosystem.clone();

    // 提取技能名称
    let skill_name = if let Some(ref fm) = parsed.frontmatter {
        fm.name.clone().unwrap_or_else(|| {
            file_path.file_stem()
                .map(|s| s.to_string_lossy().to_string())
                .unwrap_or_else(|| "unknown".to_string())
        })
    } else {
        // 没有 frontmatter，尝试从内容提取标题
        extract_title_from_content(&parsed.content)
            .unwrap_or_else(|| {
                file_path.file_stem()
                    .map(|s| s.to_string_lossy().to_string())
                    .unwrap_or_else(|| "unknown".to_string())
            })
    };

    // 提取描述
    let description = if let Some(ref fm) = parsed.frontmatter {
        fm.description.clone().unwrap_or_default()
    } else {
        extract_description_from_content(&parsed.content)
    };

    // 生成ID
    let id = generate_skill_id(plugin_name.as_deref(), &skill_name);

    // 分类
    let (platform_agent, agent_id) = classify_skill(
        &skill_name,
        &description,
        &path_ctx,
        plugin_name.as_deref(),
    );

    // 提取版本和作者
    let (version, author) = if let Some(ref fm) = parsed.frontmatter {
        (
            fm.version.clone().unwrap_or_default(),
            fm.author.clone().unwrap_or_default(),
        )
    } else {
        (String::new(), String::new())
    };

    // 获取文件修改时间（复用之前的 metadata）
    let last_modified = metadata
        .modified()
        .map(|t| {
            let datetime: chrono::DateTime<Utc> = t.into();
            datetime.to_rfc3339()
        })
        .unwrap_or_else(|_| Utc::now().to_rfc3339());

    Ok(Some(SkillEntry {
        id,
        name: skill_name,
        description,
        version,
        author,
        tags: Vec::new(),
        agent_id,
        enabled: true,
        source,
        ecosystem,
        plugin_name,
        platform_agent,
        file_path: file_path_str,
        line_count: count_lines(&content),
        notes: String::new(),
        dependencies: extract_dependencies(&content),
        last_modified,
        status: "active".to_string(),
    }))
}

/// 从内容中提取标题
fn extract_title_from_content(content: &str) -> Option<String> {
    // 匹配 # Title 模式
    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("# ") {
            return Some(trimmed[2..].to_string());
        }
    }
    None
}

/// 从内容中提取描述
fn extract_description_from_content(content: &str) -> String {
    // 尝试提取 ## Description 或 ## Overview 部分
    let lines: Vec<&str> = content.lines().collect();
    let mut in_description = false;
    let mut description = String::new();

    for line in lines {
        let trimmed = line.trim();

        if trimmed.to_lowercase().starts_with("## description") ||
           trimmed.to_lowercase().starts_with("## overview") ||
           trimmed.to_lowercase().starts_with("## when to use") {
            in_description = true;
            continue;
        }

        if in_description {
            if trimmed.starts_with("## ") {
                break;
            }
            if !trimmed.is_empty() {
                description.push_str(trimmed);
                description.push(' ');

                // 限制描述长度
                if description.len() > 200 {
                    break;
                }
            }
        }
    }

    description.trim().to_string()
}

/// 去重技能列表
fn deduplicate_skills(skills: Vec<SkillEntry>) -> Vec<SkillEntry> {
    let mut seen = std::collections::HashMap::new();

    for skill in skills {
        let id = skill.id.clone();
        if !seen.contains_key(&id) {
            seen.insert(id, skill);
        } else {
            // 如果已存在，保留最新的
            let existing = seen.get(&id).unwrap();
            if skill.last_modified > existing.last_modified {
                seen.insert(id, skill);
            }
        }
    }

    seen.into_values().collect()
}
