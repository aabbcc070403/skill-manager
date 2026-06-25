use serde::{Deserialize, Serialize};

/// 对应 TypeScript 的 SkillEntry
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillEntry {
    pub id: String,
    pub name: String,
    pub description: String,
    #[serde(default)]
    pub version: String,
    #[serde(default)]
    pub author: String,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(rename = "agentId")]
    pub agent_id: String,
    #[serde(default = "default_true")]
    pub enabled: bool,
    pub source: String, // "plugins" | "codex" | "skills"
    #[serde(default)]
    pub ecosystem: String,
    #[serde(rename = "pluginName")]
    pub plugin_name: Option<String>,
    #[serde(rename = "platformAgent")]
    pub platform_agent: String,
    #[serde(rename = "filePath")]
    pub file_path: String,
    #[serde(rename = "lineCount")]
    pub line_count: u32,
    #[serde(default)]
    pub notes: String,
    #[serde(default)]
    pub dependencies: Vec<String>,
    #[serde(rename = "lastModified")]
    pub last_modified: String,
    #[serde(default)]
    pub status: String,
}

fn default_true() -> bool {
    true
}

/// 智能体定义
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Agent {
    pub id: String,
    pub name: String,
    #[serde(rename = "nameEn")]
    pub name_en: String,
    pub description: String,
    pub icon: String,
    pub color: String,
    #[serde(default)]
    pub skills: Vec<String>,
    #[serde(default = "default_true")]
    pub enabled: bool,
}

/// 扫描结果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScanResult {
    pub skills: Vec<SkillEntry>,
    #[serde(rename = "scanTime")]
    pub scan_time: String,
    #[serde(rename = "scanPaths")]
    #[serde(default)]
    pub scan_paths: Vec<String>,
    #[serde(rename = "totalFound")]
    #[serde(default)]
    pub total_found: u32,
    #[serde(rename = "totalFiles")]
    #[serde(default)]
    pub total_files: u32,
    #[serde(rename = "newSkills")]
    #[serde(default)]
    pub new_skills: u32,
    #[serde(rename = "missingSkills")]
    #[serde(default)]
    pub missing_skills: u32,
    #[serde(default)]
    pub errors: Vec<String>,
}

/// 应用配置
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Config {
    #[serde(default)]
    pub agents: Vec<Agent>,
    #[serde(rename = "lastScan")]
    pub last_scan: Option<String>,
    #[serde(default)]
    pub skills: serde_json::Value, // 用户自定义覆盖
    #[serde(rename = "customScanPaths", default)]
    pub custom_scan_paths: Vec<String>,
}

impl Default for Config {
    fn default() -> Self {
        Config {
            agents: Vec::new(),
            last_scan: None,
            skills: serde_json::Value::Object(serde_json::Map::new()),
            custom_scan_paths: Vec::new(),
        }
    }
}

/// 技能包（用于导入导出）
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillPack {
    #[serde(rename = "formatVersion")]
    pub format_version: String,
    #[serde(rename = "exportedAt")]
    pub exported_at: String,
    #[serde(rename = "agentDefinitions")]
    pub agent_definitions: Vec<Agent>,
    #[serde(rename = "skillEntries")]
    pub skill_entries: Vec<SkillEntry>,
}

/// 默认扫描路径
pub fn get_default_scan_paths() -> Vec<String> {
    let home = dirs::home_dir().unwrap_or_default();
    let home_str = home.to_string_lossy();

    let mut paths = vec![
        format!("{}/.claude/plugins", home_str),
        format!("{}/.codex/skills", home_str),
        format!("{}/.qclaw/skills", home_str),
        format!("{}/.opencode/skills", home_str),
        format!("{}/.continue/skills", home_str),
        format!("{}/.cursor/skills", home_str),
    ];

    // 添加 Hermes Agent 路径
    #[cfg(target_os = "windows")]
    {
        if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
            paths.push(format!("{}/hermes/skills", local_app_data));
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        // Linux/macOS: ~/.local/share/hermes/skills
        paths.push(format!("{}/.local/share/hermes/skills", home_str));
    }

    // 从环境变量读取额外路径
    if let Ok(extra_path) = std::env::var("SKILL_MANAGER_EXTRA_PATH") {
        if !extra_path.is_empty() {
            paths.push(extra_path);
        }
    }

    paths
}

/// 路径上下文信息
#[derive(Debug, Clone)]
pub struct PathContext {
    pub source: String,         // "plugins" | "codex" | "skills"
    pub platform_agent: String, // "claude-code" | "codex" | "openclaw"
    pub ecosystem: String,
    pub plugin_name: Option<String>,
}

impl PathContext {
    /// 从文件路径提取上下文信息
    pub fn from_path(file_path: &str) -> Self {
        let path_lower = file_path.to_lowercase();

        // 检测来源
        let source = if path_lower.contains(".claude/plugins")
            || path_lower.contains(".claude\\plugins")
        {
            "plugins".to_string()
        } else if path_lower.contains(".codex/skills") || path_lower.contains(".codex\\skills") {
            "codex".to_string()
        } else if path_lower.contains("hermes/skills") || path_lower.contains("hermes\\skills") {
            "hermes".to_string()
        } else if path_lower.contains(".opencode/skills") || path_lower.contains(".opencode\\skills") {
            "opencode".to_string()
        } else if path_lower.contains(".continue/skills") || path_lower.contains(".continue\\skills") {
            "continue".to_string()
        } else if path_lower.contains(".cursor/skills") || path_lower.contains(".cursor\\skills") {
            "cursor".to_string()
        } else {
            "skills".to_string()
        };

        // 检测平台智能体
        let platform_agent = if path_lower.contains(".claude/plugins")
            || path_lower.contains(".claude\\plugins")
        {
            "claude-code".to_string()
        } else if path_lower.contains(".codex/skills") || path_lower.contains(".codex\\skills") {
            "codex".to_string()
        } else if path_lower.contains("hermes/skills") || path_lower.contains("hermes\\skills") {
            "hermes-agent".to_string()
        } else if path_lower.contains(".opencode/skills") || path_lower.contains(".opencode\\skills") {
            "opencode".to_string()
        } else if path_lower.contains(".continue/skills") || path_lower.contains(".continue\\skills") {
            "continue".to_string()
        } else if path_lower.contains(".cursor/skills") || path_lower.contains(".cursor\\skills") {
            "cursor".to_string()
        } else {
            "openclaw".to_string()
        };

        // 检测生态系统
        let ecosystem = if path_lower.contains("superpowers") {
            "superpowers".to_string()
        } else if path_lower.contains("academic") {
            "academic-skills".to_string()
        } else if path_lower.contains("token-optimizer") {
            "token-optimizer".to_string()
        } else if path_lower.contains("anthropic") {
            "anthropic".to_string()
        } else if path_lower.contains("openclaw") || path_lower.contains(".qclaw") {
            "openclaw".to_string()
        } else if path_lower.contains("hermes") {
            "hermes".to_string()
        } else if path_lower.contains("opencode") {
            "opencode".to_string()
        } else if path_lower.contains("continue") {
            "continue".to_string()
        } else if path_lower.contains("cursor") {
            "cursor".to_string()
        } else if path_lower.contains(".claude") {
            "anthropic".to_string()
        } else {
            "unknown".to_string()
        };

        // 提取插件名称
        let plugin_name = Self::extract_plugin_name(file_path);

        PathContext {
            source,
            platform_agent,
            ecosystem,
            plugin_name,
        }
    }

    /// 提取插件名称
    fn extract_plugin_name(file_path: &str) -> Option<String> {
        let path = file_path.replace('\\', "/");
        let parts: Vec<&str> = path.split('/').collect();

        // 查找 plugins 或 skills 目录后的下一个目录
        for (i, part) in parts.iter().enumerate() {
            if *part == "plugins" || *part == "skills" {
                if i + 1 < parts.len() {
                    return Some(parts[i + 1].to_string());
                }
            }
        }

        None
    }
}
