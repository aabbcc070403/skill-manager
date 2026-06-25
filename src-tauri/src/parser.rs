use serde::{Deserialize, Serialize};
use serde_yml::Value;
use std::collections::HashMap;
use once_cell::sync::Lazy;
use regex::Regex;

/// 预编译的正则表达式
static QUOTE_REGEX: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r#""([^"]+)""#).unwrap()
});

static BACKTICK_REGEX: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r#"`([^`]+)`"#).unwrap()
});

static LINK_REGEX: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r#"\[\[([^\]]+)\]\]"#).unwrap()
});

/// Frontmatter parsing result
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Frontmatter {
    pub name: Option<String>,
    pub description: Option<String>,
    pub version: Option<String>,
    pub author: Option<String>,
    pub tags: Option<Vec<String>>,
    pub license: Option<String>,
    pub effort: Option<String>,
    #[serde(rename = "user-invocable")]
    pub user_invocable: Option<bool>,
    #[serde(flatten)]
    pub extra: HashMap<String, Value>,
}

/// Parsed content result
pub struct ParsedContent {
    pub frontmatter: Option<Frontmatter>,
    pub content: String,
    pub _has_frontmatter: bool,
}

/// Parse YAML frontmatter from SKILL.md
pub fn parse_frontmatter(content: &str) -> ParsedContent {
    let trimmed = content.trim();

    if !trimmed.starts_with("---") {
        return ParsedContent {
            frontmatter: None,
            content: content.to_string(),
            _has_frontmatter: false,
        };
    }

    let after_first = &trimmed[3..];
    if let Some(end_idx) = after_first.find("\n---") {
        let yaml_str = &after_first[..end_idx];
        let remaining_content = &after_first[end_idx + 4..];

        match serde_yml::from_str::<Frontmatter>(yaml_str) {
            Ok(frontmatter) => {
                return ParsedContent {
                    frontmatter: Some(frontmatter),
                    content: remaining_content.to_string(),
                    _has_frontmatter: true,
                };
            }
            Err(e) => {
                log::warn!("Failed to parse frontmatter YAML: {}", e);
                if let Ok(value) = serde_yml::from_str::<Value>(yaml_str) {
                    if let Some(map) = value.as_mapping() {
                        let name = map.get(&Value::String("name".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());
                        let description = map.get(&Value::String("description".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());
                        let version = map.get(&Value::String("version".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());
                        let author = map.get(&Value::String("author".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());

                        // 提取 tags
                        let tags = map.get(&Value::String("tags".to_string()))
                            .and_then(|v| v.as_sequence())
                            .map(|seq| seq.iter()
                                .filter_map(|v| v.as_str().map(|s| s.to_string()))
                                .collect::<Vec<String>>());

                        // 提取 license
                        let license = map.get(&Value::String("license".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());

                        // 提取 effort
                        let effort = map.get(&Value::String("effort".to_string()))
                            .and_then(|v| v.as_str())
                            .map(|s| s.to_string());

                        // 提取 user-invocable
                        let user_invocable = map.get(&Value::String("user-invocable".to_string()))
                            .and_then(|v| v.as_bool());

                        let frontmatter = Frontmatter {
                            name,
                            description,
                            version,
                            author,
                            tags,
                            license,
                            effort,
                            user_invocable,
                            extra: HashMap::new(),
                        };

                        return ParsedContent {
                            frontmatter: Some(frontmatter),
                            content: remaining_content.to_string(),
                            _has_frontmatter: true,
                        };
                    }
                }
            }
        }
    }

    ParsedContent {
        frontmatter: None,
        content: content.to_string(),
        _has_frontmatter: false,
    }
}

/// Extract trigger keywords (reserved)
#[allow(dead_code)]
pub fn extract_triggers(description: &str) -> Vec<String> {
    let mut triggers = Vec::new();

    for cap in QUOTE_REGEX.captures_iter(description) {
        if let Some(m) = cap.get(1) {
            triggers.push(m.as_str().to_string());
        }
    }

    for cap in BACKTICK_REGEX.captures_iter(description) {
        if let Some(m) = cap.get(1) {
            triggers.push(m.as_str().to_string());
        }
    }

    triggers
}

/// Extract dependencies
pub fn extract_dependencies(content: &str) -> Vec<String> {
    let mut deps = Vec::new();

    for cap in LINK_REGEX.captures_iter(content) {
        if let Some(m) = cap.get(1) {
            deps.push(m.as_str().to_string());
        }
    }

    deps
}

/// Generate skill ID from plugin name and skill name
pub fn generate_skill_id(plugin_name: Option<&str>, skill_name: &str) -> String {
    use sha2::{Sha256, Digest};

    let input = match plugin_name {
        Some(plugin) => format!("{}:{}", plugin, skill_name),
        None => skill_name.to_string(),
    };

    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    let result = hasher.finalize();

    let hash_str = format!("{:x}", result);
    hash_str[..16].to_string()
}

/// Count lines in content
pub fn count_lines(content: &str) -> u32 {
    content.lines().count() as u32
}
