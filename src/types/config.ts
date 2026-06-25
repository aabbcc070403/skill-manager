import { Agent } from './skill';

// ============================================================
// 浏览器安全的常量（不依赖 Node.js 模块）
// ============================================================

export const APP_NAME = 'Skill Manager';
export const APP_VERSION = '1.0.0';

// 平台智能体（顶层分类）
export const PLATFORM_AGENTS: Agent[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    nameEn: 'Claude Code',
    description: 'Claude Code 桌面端插件技能',
    icon: '🟣',
    color: '#7c3aed',
    skills: [],
    enabled: true,
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    nameEn: 'OpenClaw',
    description: 'OpenClaw 智能体技能',
    icon: '🐾',
    color: '#2563eb',
    skills: [],
    enabled: true,
  },
  {
    id: 'codex',
    name: 'Codex',
    nameEn: 'OpenAI Codex',
    description: 'OpenAI Codex 智能体技能',
    icon: '🟢',
    color: '#10a37f',
    skills: [],
    enabled: true,
  },
];

// 功能分类（二级分类）
export const FUNCTIONAL_CATEGORIES = [
  { id: 'academic', name: '学术研究', icon: '📚', color: '#6366f1' },
  { id: 'dev-tools', name: '开发工具', icon: '🔧', color: '#10b981' },
  { id: 'code-security', name: '代码安全', icon: '🛡️', color: '#f59e0b' },
  { id: 'browser-automation', name: '浏览器自动化', icon: '🌐', color: '#f43f5e' },
  { id: 'document-processing', name: '文档处理', icon: '📄', color: '#ec4899' },
  { id: 'finance-analysis', name: '金融分析', icon: '📊', color: '#8b5cf6' },
  { id: 'content-creation', name: '内容创作', icon: '✍️', color: '#06b6d4' },
  { id: 'life-services', name: '生活服务', icon: '🏠', color: '#84cc16' },
  { id: 'enterprise', name: '企业服务', icon: '🏢', color: '#64748b' },
  { id: 'agent-management', name: '智能体管理', icon: '🤖', color: '#a855f7' },
  { id: 'system-admin', name: '系统管理', icon: '⚙️', color: '#78716c' },
] as const;

// 保留 DEFAULT_AGENTS 兼容（= PLATFORM_AGENTS）
export const DEFAULT_AGENTS: Agent[] = PLATFORM_AGENTS;

// 平台智能体颜色/图标
export const AGENT_COLORS: Record<string, string> = {
  'claude-code': '#7c3aed',
  openclaw: '#2563eb',
  codex: '#10a37f',
  ...Object.fromEntries(FUNCTIONAL_CATEGORIES.map(c => [c.id, c.color])),
};

export const AGENT_ICONS: Record<string, string> = {
  'claude-code': '🟣',
  openclaw: '🐾',
  codex: '🟢',
  ...Object.fromEntries(FUNCTIONAL_CATEGORIES.map(c => [c.id, c.icon])),
};

// 来源 → 平台智能体 ID 映射
export const SOURCE_TO_PLATFORM: Record<string, string> = {
  // Claude Code 生态系统
  'superpowers': 'claude-code',
  'autoresearch': 'claude-code',
  'code-review': 'claude-code',
  'graphify': 'claude-code',
  'academic-skills': 'claude-code',
  'context-mode': 'claude-code',
  'token-optimizer': 'claude-code',
  'anthropic': 'claude-code',
  'omm': 'claude-code',
  'builtin': 'claude-code',
  'unknown': 'claude-code',

  // OpenClaw 生态系统
  'openclaw': 'openclaw',
};

// 平台映射常量
export const PLATFORM_MAP: Record<string, string> = {
  plugins: 'claude-code',
  codex: 'codex',
  skills: 'openclaw',
  hermes: 'hermes-agent',
  opencode: 'opencode',
  continue: 'continue',
  cursor: 'cursor',
};

export const PLATFORM_NAMES: Record<string, string> = {
  'claude-code': 'Claude Code',
  'codex': 'Codex',
  'openclaw': 'OpenClaw',
  'hermes-agent': 'Hermes Agent',
  'opencode': 'OpenCode',
  'continue': 'Continue',
  'cursor': 'Cursor',
};

// 关键词到功能分类的映射
export const KEYWORD_TO_AGENT: Record<string, string> = {
  research: 'academic',
  paper: 'academic',
  thesis: 'academic',
  academic: 'academic',
  scientific: 'academic',
  matlab: 'academic',
  statistics: 'academic',
  statistical: 'academic',
  'data-analysis': 'academic',
  'literature-review': 'academic',
  citation: 'academic',
  bibliography: 'academic',
  brainstorming: 'dev-methodology',
  planning: 'dev-methodology',
  tdd: 'dev-methodology',
  'test-driven': 'dev-methodology',
  debugging: 'dev-methodology',
  debug: 'dev-methodology',
  development: 'dev-methodology',
  workflow: 'dev-methodology',
  methodology: 'dev-methodology',
  review: 'code-quality',
  quality: 'code-quality',
  lint: 'code-quality',
  'best-practice': 'code-quality',
  'code-review': 'code-quality',
  architecture: 'architecture',
  diagram: 'architecture',
  mermaid: 'architecture',
  graph: 'architecture',
  visualization: 'architecture',
  flowchart: 'architecture',
  context: 'context-optimizer',
  token: 'context-optimizer',
  optimization: 'context-optimizer',
  'context-management': 'context-optimizer',
  'token-optimization': 'context-optimizer',
  browser: 'browser-automation',
  playwright: 'browser-automation',
  'web-testing': 'browser-automation',
  'ui-testing': 'browser-automation',
  'browser-automation': 'browser-automation',
  pdf: 'document-processing',
  xlsx: 'document-processing',
  document: 'document-processing',
  'file-format': 'document-processing',
  'pdf-processing': 'document-processing',
  excel: 'document-processing',
  schedule: 'system-admin',
  config: 'system-admin',
  system: 'system-admin',
  admin: 'system-admin',
  'task-scheduling': 'system-admin',
};

export const PLUGIN_TO_AGENT: Record<string, string> = {
  superpowers: 'dev-methodology',
  autoresearch: 'dev-methodology',
  'code-review': 'code-quality',
  graphify: 'architecture',
};

export const PATH_PATTERNS_TO_AGENT: Array<{ pattern: string; agentId: string }> = [
  { pattern: 'academic-skills', agentId: 'academic' },
  { pattern: 'scientific-toolkit', agentId: 'academic' },
  { pattern: 'research-writing', agentId: 'academic' },
  { pattern: 'office-academic', agentId: 'academic' },
];


// 默认配置（scanPaths 由服务端提供）
import { SkillManagerConfig } from './skill';

export const DEFAULT_CONFIG: SkillManagerConfig = {
  version: APP_VERSION,
  agents: PLATFORM_AGENTS,
  skills: {},
  customAgents: [],
  lastScan: new Date().toISOString(),
  scanPaths: [],
};
