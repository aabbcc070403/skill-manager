use std::fs;
use std::path::PathBuf;
use serde_json::Value;
use chrono::Utc;

use crate::types::{Config, Agent, SkillEntry, ScanResult, SkillPack};

/// 注册表管理器
pub struct Registry {
    config_path: PathBuf,
    scan_cache_path: PathBuf,
    config: Config,
    skills: Vec<SkillEntry>,
}

impl Registry {
    /// 创建新的注册表实例
    pub fn new() -> Result<Self, String> {
        let base_dir = Self::get_base_dir()?;
        let config_path = base_dir.join("registry.json");
        let scan_cache_path = base_dir.join("scan-cache.json");

        // 确保目录存在
        if let Some(parent) = config_path.parent() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create config directory: {}", e))?;
        }

        let config = Self::load_config(&config_path)?;
        let skills = Self::load_scan_cache(&scan_cache_path)
            .map(|cache| cache.skills)
            .unwrap_or_default();

        Ok(Registry {
            config_path,
            scan_cache_path,
            config,
            skills,
        })
    }

    /// 创建空的注册表实例（fallback）
    pub fn empty() -> Result<Self, String> {
        // fallback 不依赖任何可能失败的操作
        let base_dir = std::env::temp_dir().join("skill-manager");
        let config_path = base_dir.join("registry.json");
        let scan_cache_path = base_dir.join("scan-cache.json");

        Ok(Registry {
            config_path,
            scan_cache_path,
            config: Config::default(),
            skills: Vec::new(),
        })
    }

    /// 获取基础目录
    fn get_base_dir() -> Result<PathBuf, String> {
        let home = dirs::home_dir()
            .ok_or_else(|| "Failed to get home directory".to_string())?;
        Ok(home.join(".claude").join("skill-manager"))
    }

    /// 加载配置文件
    fn load_config(path: &PathBuf) -> Result<Config, String> {
        if !path.exists() {
            return Ok(Config {
                agents: Self::default_agents(),
                last_scan: None,
                skills: Value::Null,
                custom_scan_paths: Vec::new(),
            });
        }

        let content = fs::read_to_string(path)
            .map_err(|e| format!("Failed to read config: {}", e))?;

        serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse config: {}", e))
    }

    /// 加载扫描缓存
    fn load_scan_cache(path: &PathBuf) -> Result<ScanResult, String> {
        if !path.exists() {
            return Err("Scan cache not found".to_string());
        }

        let content = fs::read_to_string(path)
            .map_err(|e| format!("Failed to read scan cache: {}", e))?;

        serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse scan cache: {}", e))
    }

    /// 保存配置
    fn save_config(&self) -> Result<(), String> {
        let content = serde_json::to_string_pretty(&self.config)
            .map_err(|e| format!("Failed to serialize config: {}", e))?;

        fs::write(&self.config_path, content)
            .map_err(|e| format!("Failed to write config: {}", e))?;

        Ok(())
    }

    /// 保存扫描缓存
    fn save_scan_cache(&self) -> Result<(), String> {
        let scan_result = ScanResult {
            skills: self.skills.clone(),
            scan_time: Utc::now().to_rfc3339(),
            scan_paths: Vec::new(),
            total_found: self.skills.len() as u32,
            total_files: self.skills.len() as u32,
            new_skills: 0,
            missing_skills: 0,
            errors: Vec::new(),
        };

        let content = serde_json::to_string_pretty(&scan_result)
            .map_err(|e| format!("Failed to serialize scan cache: {}", e))?;

        fs::write(&self.scan_cache_path, content)
            .map_err(|e| format!("Failed to write scan cache: {}", e))?;

        Ok(())
    }

    /// 获取自定义扫描路径
    pub fn get_custom_scan_paths(&self) -> Vec<String> {
        self.config.custom_scan_paths.clone()
    }

    /// 添加自定义扫描路径
    pub fn add_custom_scan_path(&mut self, path: &str) -> Result<(), String> {
        let path_buf = PathBuf::from(path);
        
        // 检查路径是否存在
        if !path_buf.exists() {
            return Err(format!("Path does not exist: {}", path));
        }

        // 检查是否是目录
        if !path_buf.is_dir() {
            return Err(format!("Path is not a directory: {}", path));
        }

        // 检查是否已经存在
        let normalized_path = path_buf.to_string_lossy().to_string();
        if self.config.custom_scan_paths.contains(&normalized_path) {
            return Err(format!("Path already exists: {}", path));
        }

        self.config.custom_scan_paths.push(normalized_path);
        self.save_config()
    }

    /// 移除自定义扫描路径
    pub fn remove_custom_scan_path(&mut self, path: &str) -> Result<(), String> {
        let path_buf = PathBuf::from(path);
        let normalized_path = path_buf.to_string_lossy().to_string();
        
        let initial_len = self.config.custom_scan_paths.len();
        self.config.custom_scan_paths.retain(|p| p != &normalized_path);
        
        if self.config.custom_scan_paths.len() == initial_len {
            return Err(format!("Path not found: {}", path));
        }

        self.save_config()
    }

    /// 默认智能体列表
    fn default_agents() -> Vec<Agent> {
        vec![
            Agent {
                id: "academic".to_string(),
                name: "学术研究".to_string(),
                name_en: "Academic".to_string(),
                description: "学术研究、论文写作相关技能".to_string(),
                icon: "📚".to_string(),
                color: "#3b82f6".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "dev-methodology".to_string(),
                name: "开发方法论".to_string(),
                name_en: "Dev Methodology".to_string(),
                description: "敏捷开发、项目管理相关技能".to_string(),
                icon: "🔄".to_string(),
                color: "#10b981".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "code-quality".to_string(),
                name: "代码质量".to_string(),
                name_en: "Code Quality".to_string(),
                description: "代码审查、测试、质量保证相关技能".to_string(),
                icon: "✅".to_string(),
                color: "#f59e0b".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "architecture".to_string(),
                name: "架构设计".to_string(),
                name_en: "Architecture".to_string(),
                description: "系统架构、设计模式相关技能".to_string(),
                icon: "🏗️".to_string(),
                color: "#8b5cf6".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "context-optimizer".to_string(),
                name: "上下文优化".to_string(),
                name_en: "Context Optimizer".to_string(),
                description: "上下文管理、token优化相关技能".to_string(),
                icon: "⚡".to_string(),
                color: "#ef4444".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "browser-automation".to_string(),
                name: "浏览器自动化".to_string(),
                name_en: "Browser Automation".to_string(),
                description: "浏览器测试、自动化相关技能".to_string(),
                icon: "🌐".to_string(),
                color: "#06b6d4".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "document-processing".to_string(),
                name: "文档处理".to_string(),
                name_en: "Document Processing".to_string(),
                description: "文档读写、格式转换相关技能".to_string(),
                icon: "📄".to_string(),
                color: "#ec4899".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
            Agent {
                id: "system-admin".to_string(),
                name: "系统管理".to_string(),
                name_en: "System Admin".to_string(),
                description: "系统管理、DevOps 相关技能".to_string(),
                icon: "⚙️".to_string(),
                color: "#64748b".to_string(),
                skills: Vec::new(),
                enabled: true,
            },
        ]
    }

    /// 更新扫描结果
    pub fn update_scan_results(&mut self, scan_result: ScanResult) -> Result<(), String> {
        self.skills = scan_result.skills;
        self.config.last_scan = Some(scan_result.scan_time);

        self.save_scan_cache()?;
        self.save_config()?;

        Ok(())
    }

    /// 获取所有技能
    pub fn get_all_skills(&self) -> Vec<SkillEntry> {
        self.skills.clone()
    }

    /// 获取配置
    pub fn get_config(&self) -> Config {
        self.config.clone()
    }

    /// 切换技能启用状态
    pub fn toggle_skill(&mut self, id: &str, enabled: bool) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            skill.enabled = enabled;
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 移动技能到其他智能体
    pub fn move_skill(&mut self, id: &str, target_agent: &str) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            skill.agent_id = target_agent.to_string();
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 更新技能信息
    pub fn update_skill(&mut self, id: &str, updates: Value) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            if let Some(obj) = updates.as_object() {
                for (key, value) in obj {
                    match key.as_str() {
                        "name" => {
                            if let Some(v) = value.as_str() {
                                skill.name = v.to_string();
                            }
                        }
                        "description" => {
                            if let Some(v) = value.as_str() {
                                skill.description = v.to_string();
                            }
                        }
                        "enabled" => {
                            if let Some(v) = value.as_bool() {
                                skill.enabled = v;
                            }
                        }
                        "tags" => {
                            if let Some(v) = value.as_array() {
                                skill.tags = v.iter()
                                    .filter_map(|t| t.as_str().map(|s| s.to_string()))
                                    .collect();
                            }
                        }
                        _ => {}
                    }
                }
            }
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 添加标签
    pub fn add_tag(&mut self, id: &str, tag: &str) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            if !skill.tags.contains(&tag.to_string()) {
                skill.tags.push(tag.to_string());
                self.save_scan_cache()?;
            }
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 移除标签
    pub fn remove_tag(&mut self, id: &str, tag: &str) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            skill.tags.retain(|t| t != tag);
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 更新备注
    pub fn update_notes(&mut self, id: &str, notes: &str) -> Result<(), String> {
        if let Some(skill) = self.skills.iter_mut().find(|s| s.id == id) {
            skill.notes = notes.to_string();
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Skill not found: {}", id))
        }
    }

    /// 添加智能体
    pub fn add_agent(&mut self, agent: Agent) -> Result<(), String> {
        // 检查ID是否已存在
        if self.config.agents.iter().any(|a| a.id == agent.id) {
            return Err(format!("Agent already exists: {}", agent.id));
        }

        self.config.agents.push(agent);
        self.save_config()?;
        Ok(())
    }

    /// 删除智能体
    pub fn delete_agent(&mut self, id: &str) -> Result<(), String> {
        let index = self.config.agents.iter().position(|a| a.id == id);
        if let Some(idx) = index {
            self.config.agents.remove(idx);

            // 将该智能体下的技能移动到 system-admin
            for skill in self.skills.iter_mut() {
                if skill.agent_id == id {
                    skill.agent_id = "system-admin".to_string();
                }
            }

            self.save_config()?;
            self.save_scan_cache()?;
            Ok(())
        } else {
            Err(format!("Agent not found: {}", id))
        }
    }

    /// 更新智能体
    pub fn update_agent(&mut self, id: &str, updates: Value) -> Result<(), String> {
        if let Some(agent) = self.config.agents.iter_mut().find(|a| a.id == id) {
            if let Some(obj) = updates.as_object() {
                for (key, value) in obj {
                    match key.as_str() {
                        "name" => {
                            if let Some(v) = value.as_str() {
                                agent.name = v.to_string();
                            }
                        }
                        "description" => {
                            if let Some(v) = value.as_str() {
                                agent.description = v.to_string();
                            }
                        }
                        "icon" => {
                            if let Some(v) = value.as_str() {
                                agent.icon = v.to_string();
                            }
                        }
                        "color" => {
                            if let Some(v) = value.as_str() {
                                agent.color = v.to_string();
                            }
                        }
                        "enabled" => {
                            if let Some(v) = value.as_bool() {
                                agent.enabled = v;
                            }
                        }
                        _ => {}
                    }
                }
            }
            self.save_config()?;
            Ok(())
        } else {
            Err(format!("Agent not found: {}", id))
        }
    }

    /// 复制技能到其他平台
    pub fn copy_skill(&mut self, id: &str, target_platform: &str, overwrite: bool) -> Result<(), String> {
        let skill = self.skills.iter().find(|s| s.id == id)
            .ok_or_else(|| format!("Skill not found: {}", id))?
            .clone();

        // 确定目标目录
        let home = dirs::home_dir()
            .ok_or_else(|| "Failed to get home directory".to_string())?;

        let target_base = match target_platform {
            "claude-code" => home.join(".claude").join("plugins"),
            "codex" => home.join(".codex").join("skills"),
            "openclaw" => home.join(".qclaw").join("skills"),
            "opencode" => home.join(".opencode").join("skills"),
            "continue" => home.join(".continue").join("skills"),
            "cursor" => home.join(".cursor").join("skills"),
            "hermes-agent" => {
                #[cfg(target_os = "windows")]
                {
                    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
                        PathBuf::from(local_app_data).join("hermes").join("skills")
                    } else {
                        return Err("Failed to get LOCALAPPDATA".to_string());
                    }
                }
                #[cfg(not(target_os = "windows"))]
                {
                    home.join(".local").join("share").join("hermes").join("skills")
                }
            }
            _ => return Err(format!("Invalid target platform: {}", target_platform)),
        };

        // 获取源技能目录
        let source_path = PathBuf::from(&skill.file_path);
        let source_dir = source_path.parent()
            .ok_or_else(|| "Failed to get source directory".to_string())?;

        // 获取技能文件夹名
        let folder_name = source_dir.file_name()
            .ok_or_else(|| "Failed to get folder name".to_string())?
            .to_string_lossy()
            .to_string();

        // 路径遍历防护：检查 folder_name 是否包含危险字符
        if folder_name.contains("..") || folder_name.contains('/') || folder_name.contains('\\') {
            return Err(format!("Invalid folder name: {}", folder_name));
        }

        let target_dir = target_base.join(&folder_name);

        // 防止复制到同一目录（会删除源文件）
        let canonical_source = fs::canonicalize(&source_dir)
            .unwrap_or_else(|_| source_dir.to_path_buf());
        let canonical_target = fs::canonicalize(&target_dir)
            .unwrap_or_else(|_| target_dir.clone());

        if canonical_source == canonical_target {
            return Err("Cannot copy skill to the same location".to_string());
        }

        // 检查目标是否已存在
        if target_dir.exists() {
            if overwrite {
                // 删除已存在的目录
                fs::remove_dir_all(&target_dir)
                    .map_err(|e| format!("Failed to remove existing directory: {}", e))?;
            } else {
                return Err(format!("Skill already exists at: {}", target_dir.display()));
            }
        }

        // 复制文件夹
        fs::create_dir_all(&target_dir)
            .map_err(|e| format!("Failed to create target directory: {}", e))?;

        let source_dir_buf = source_dir.to_path_buf();
        Self::copy_dir_recursive(&source_dir_buf, &target_dir)
            .map_err(|e| format!("Failed to copy skill: {}", e))?;

        Ok(())
    }

    /// 递归复制目录
    fn copy_dir_recursive(src: &PathBuf, dst: &PathBuf) -> Result<(), String> {
        if !src.is_dir() {
            return Err(format!("Source is not a directory: {}", src.display()));
        }

        fs::create_dir_all(dst)
            .map_err(|e| format!("Failed to create directory: {}", e))?;

        for entry in fs::read_dir(src)
            .map_err(|e| format!("Failed to read directory: {}", e))?
        {
            let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
            let src_path = entry.path();
            let dst_path = dst.join(entry.file_name());

            if src_path.is_dir() {
                Self::copy_dir_recursive(&src_path, &dst_path)?;
            } else {
                fs::copy(&src_path, &dst_path)
                    .map_err(|e| format!("Failed to copy file: {}", e))?;
            }
        }

        Ok(())
    }

    /// 导出注册表
    pub fn export_registry(&self) -> Result<String, String> {
        let pack = SkillPack {
            format_version: "1.0".to_string(),
            exported_at: Utc::now().to_rfc3339(),
            agent_definitions: self.config.agents.clone(),
            skill_entries: self.skills.clone(),
        };

        serde_json::to_string_pretty(&pack)
            .map_err(|e| format!("Failed to export registry: {}", e))
    }

    /// 导入注册表
    pub fn import_registry(&mut self, data: &str) -> Result<String, String> {
        let pack: SkillPack = serde_json::from_str(data)
            .map_err(|e| format!("Failed to parse import data: {}", e))?;

        // 验证格式版本
        if pack.format_version != "1.0" {
            return Err(format!("Unsupported format version: {}", pack.format_version));
        }

        let mut agents_imported = 0;
        let mut agents_skipped = 0;
        let mut skills_imported = 0;
        let mut skills_skipped = 0;

        // 验证并合并智能体
        for agent in pack.agent_definitions {
            if agent.id.is_empty() || agent.name.is_empty() {
                agents_skipped += 1;
                continue;
            }
            if self.config.agents.iter().any(|a| a.id == agent.id) {
                agents_skipped += 1;
                continue;
            }
            self.config.agents.push(agent);
            agents_imported += 1;
        }

        // 验证并合并技能
        for skill in pack.skill_entries {
            if skill.id.is_empty() || skill.name.is_empty() || skill.file_path.is_empty() {
                skills_skipped += 1;
                continue;
            }
            if self.skills.iter().any(|s| s.id == skill.id) {
                skills_skipped += 1;
                continue;
            }
            self.skills.push(skill);
            skills_imported += 1;
        }

        self.save_config()?;
        self.save_scan_cache()?;

        Ok(format!(
            "Import complete: {} agents imported, {} skipped; {} skills imported, {} skipped",
            agents_imported, agents_skipped, skills_imported, skills_skipped
        ))
    }
}
