// 平台智能体ID类型
export type PlatformAgentId = 'claude-code' | 'openclaw' | 'codex' | string;

// 功能分类ID类型
export type FunctionalCategoryId =
  | 'academic'
  | 'dev-methodology'
  | 'code-quality'
  | 'architecture'
  | 'context-optimizer'
  | 'browser-automation'
  | 'document-processing'
  | 'system-admin'
  | string; // 自定义分类ID

// 智能体ID类型（保持向后兼容）
export type AgentId = FunctionalCategoryId;

// Skill来源类型
export type SkillSource = 'plugins' | 'skills' | 'builtin' | 'codex';

// 智能体定义
export interface Agent {
  id: AgentId;
  name: string;          // 中文显示名称
  nameEn: string;        // 英文名称
  description: string;
  icon: string;          // Emoji或图标标识
  color: string;         // 主题颜色
  skills: string[];      // 分配的skill ID列表
  enabled: boolean;      // 用户可以禁用整个智能体
}

// 平台智能体定义
export interface PlatformAgent {
  id: PlatformAgentId;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  color: string;
  skills: string[];      // 分配的skill ID列表
  enabled: boolean;
}

// Skill条目
export interface SkillEntry {
  id: string;                    // 唯一ID: "ecosystem:skill-name" e.g. "superpowers:brainstorming"
  name: string;                  // 来自SKILL.md frontmatter
  description: string;           // 来自SKILL.md frontmatter
  filePath: string;              // SKILL.md的绝对路径
  ecosystem: EcosystemId;        // 生态系统标识
  platformAgent: PlatformAgentId; // 平台智能体分类（claude-code/openclaw）
  agentId: FunctionalCategoryId; // 功能分类ID（8个功能分类之一）
  source: SkillSource;           // "plugins" | "skills" | "builtin"
  pluginName?: string;           // 插件名称（如果有）
  version?: string;              // 来自plugin.json
  author?: string;               // 来自plugin.json
  homepage?: string;             // 来自plugin.json
  license?: string;              // 来自frontmatter
  effort?: string;               // 来自frontmatter
  userInvocable: boolean;        // 来自frontmatter（默认true）
  enabled: boolean;              // 用户偏好（默认true）
  tags: string[];                // 用户添加的标签
  notes: string;                 // 用户备注
  triggers: string[];            // 从description中提取的关键词
  namespace?: string;            // e.g. "token-optimizer:health"
  lineCount: number;             // 文件大小指标
  lastModified: string;          // ISO时间戳
  dependencies: string[];        // 从内容中提取的跨skill引用
  references: string[];          // 子文件（forms.md, reference.md等）
  status: 'active' | 'missing' | 'disabled'; // 状态
}

// 生态系统ID
export type EcosystemId =
  | 'superpowers'
  | 'academic-skills'
  | 'autoresearch'
  | 'code-review'
  | 'graphify'
  | 'context-mode'
  | 'openclaw'
  | 'anthropic'
  | 'token-optimizer'
  | 'omm'
  | 'builtin'
  | 'unknown';

// Skill管理器配置
export interface SkillManagerConfig {
  version: string;
  agents: Agent[];
  skills: Record<string, Partial<SkillEntry>>; // 用户自定义覆盖
  customAgents: Agent[];
  lastScan: string;              // ISO时间戳
  scanPaths: string[];           // 扫描路径
}

// 扫描结果
export interface ScanResult {
  skills: SkillEntry[];
  scanTime: string;              // ISO时间戳
  scanPaths: string[];
  totalFound: number;
  newSkills: number;
  missingSkills: number;
}

// 导出的skill包格式
export interface SkillPack {
  formatVersion: string;
  exportedAt: string;
  agentDefinitions: Agent[];
  skillEntries: {
    id: string;
    metadata: Partial<SkillEntry>;
    enabled: boolean;
    tags: string[];
    notes: string;
  }[];
}

// 插件信息（从plugin.json读取）
export interface PluginInfo {
  name: string;
  version: string;
  description: string;
  author: string;
  homepage: string;
  skills: string[];
}
