import { FunctionalCategoryId, PlatformAgentId, EcosystemId } from '../types/skill';
import {
  KEYWORD_TO_AGENT,
  PLUGIN_TO_AGENT,
  PATH_PATTERNS_TO_AGENT,
  SOURCE_TO_PLATFORM,
} from '../types/config';

/**
 * 根据skill信息自动分类（两级分类）
 * 第一级：平台智能体（claude-code/openclaw）
 * 第二级：功能分类（8个功能分类之一）
 */
export function classifySkill(
  name: string,
  description: string,
  filePath: string,
  ecosystem: EcosystemId,
  pluginName?: string
): { platformAgent: PlatformAgentId; functionalCategory: FunctionalCategoryId } {
  // 第一级：根据生态系统确定平台智能体
  const platformAgent = classifyPlatformAgent(ecosystem, filePath);

  // 第二级：根据技能信息确定功能分类
  const functionalCategory = classifyFunctionalCategory(name, description, filePath, pluginName);

  return { platformAgent, functionalCategory };
}

/**
 * 根据生态系统确定平台智能体
 */
function classifyPlatformAgent(ecosystem: EcosystemId, filePath: string): PlatformAgentId {
  // 优先使用生态系统到平台的映射
  const platform = SOURCE_TO_PLATFORM[ecosystem];
  if (platform) {
    return platform;
  }

  // 根据路径判断
  const normalizedPath = filePath.toLowerCase().replace(/\\/g, '/');
  if (normalizedPath.includes('.codex') || normalizedPath.includes('codex/skills')) {
    return 'codex';
  }
  if (normalizedPath.includes('.claude') || normalizedPath.includes('plugins')) {
    return 'claude-code';
  }
  if (normalizedPath.includes('.qclaw') || normalizedPath.includes('openclaw')) {
    return 'openclaw';
  }

  // 默认为 claude-code
  return 'claude-code';
}

/**
 * 根据技能信息确定功能分类（使用加权系统）
 */
function classifyFunctionalCategory(
  name: string,
  description: string,
  filePath: string,
  pluginName?: string
): FunctionalCategoryId {
  // 权重定义：路径匹配(3) > 插件名(2) > 关键词(1)
  const WEIGHT_PATH = 3;
  const WEIGHT_PLUGIN = 2;
  const WEIGHT_KEYWORD = 1;
  const THRESHOLD = 3; // 需要达到的最低分数

  // 计算各分类的得分
  const scores: Record<string, number> = {};

  // 优先级1: 路径模式匹配（权重3）
  const pathCategory = classifyByPath(filePath);
  if (pathCategory) {
    scores[pathCategory] = (scores[pathCategory] || 0) + WEIGHT_PATH;
  }

  // 优先级2: 插件名匹配（权重2）
  if (pluginName) {
    const pluginCategory = PLUGIN_TO_AGENT[pluginName];
    if (pluginCategory) {
      scores[pluginCategory] = (scores[pluginCategory] || 0) + WEIGHT_PLUGIN;
    }
  }

  // 优先级3: 名称前缀匹配（权重2）
  const prefixCategory = classifyByPrefix(name);
  if (prefixCategory) {
    scores[prefixCategory] = (scores[prefixCategory] || 0) + WEIGHT_PLUGIN;
  }

  // 优先级4: 关键词匹配（权重1）
  const keywordScores = getKeywordScores(name, description);
  for (const [categoryId, score] of Object.entries(keywordScores)) {
    scores[categoryId] = (scores[categoryId] || 0) + score * WEIGHT_KEYWORD;
  }

  // 找到得分最高且超过阈值的分类
  let maxScore = 0;
  let bestCategory: FunctionalCategoryId = 'system-admin';

  for (const [categoryId, score] of Object.entries(scores)) {
    if (score > maxScore && score >= THRESHOLD) {
      maxScore = score;
      bestCategory = categoryId as FunctionalCategoryId;
    }
  }

  return bestCategory;
}

/**
 * 根据文件路径分类功能分类
 */
function classifyByPath(filePath: string): FunctionalCategoryId | null {
  const normalizedPath = filePath.toLowerCase().replace(/\\/g, '/');

  for (const { pattern, agentId } of PATH_PATTERNS_TO_AGENT) {
    if (normalizedPath.includes(pattern.toLowerCase())) {
      return agentId as FunctionalCategoryId;
    }
  }

  return null;
}

/**
 * 根据名称前缀分类功能分类
 */
function classifyByPrefix(name: string): FunctionalCategoryId | null {
  const lowerName = name.toLowerCase();

  // ctx- 前缀 -> 上下文优化
  if (lowerName.startsWith('ctx-') || lowerName === 'context-mode') {
    return 'context-optimizer';
  }

  // omm- 前缀 -> 架构文档
  if (lowerName.startsWith('omm-')) {
    return 'architecture';
  }

  // token-optimizer 前缀 -> 上下文优化
  if (lowerName.startsWith('token-optimizer')) {
    return 'context-optimizer';
  }

  return null;
}

/**
 * 获取关键词匹配的得分（返回每个功能分类的得分）
 */
function getKeywordScores(name: string, description: string): Record<string, number> {
  const text = `${name} ${description}`.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [keyword, categoryId] of Object.entries(KEYWORD_TO_AGENT)) {
    // 使用单词边界匹配，避免误匹配
    const regex = new RegExp(`\\b${keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (regex.test(text)) {
      scores[categoryId] = (scores[categoryId] || 0) + 1;
    }
  }

  return scores;
}

/**
 * 获取生态系统对应的默认平台智能体
 */
export function getEcosystemPlatform(ecosystem: EcosystemId): PlatformAgentId {
  return SOURCE_TO_PLATFORM[ecosystem] || 'claude-code';
}

/**
 * 获取平台智能体的显示信息
 */
export function getPlatformAgentInfo(platformId: PlatformAgentId) {
  const platformInfo: Record<string, { name: string; icon: string; color: string }> = {
    'claude-code': { name: 'Claude Code', icon: '🔮', color: '#d97706' },
    'openclaw': { name: 'OpenClaw', icon: '🐾', color: '#2563eb' },
  };

  return platformInfo[platformId] || { name: '未知平台', icon: '❓', color: '#64748b' };
}

/**
 * 获取功能分类的显示信息
 */
export function getFunctionalCategoryInfo(categoryId: FunctionalCategoryId) {
  const categoryInfo: Record<string, { name: string; icon: string; color: string }> = {
    academic: { name: '学术研究', icon: '📚', color: '#6366f1' },
    'dev-methodology': { name: '开发方法论', icon: '🔧', color: '#10b981' },
    'code-quality': { name: '代码质量', icon: '✅', color: '#f59e0b' },
    architecture: { name: '架构文档', icon: '📐', color: '#06b6d4' },
    'context-optimizer': { name: '上下文优化', icon: '⚡', color: '#8b5cf6' },
    'browser-automation': { name: '浏览器自动化', icon: '🌐', color: '#f43f5e' },
    'document-processing': { name: '文档处理', icon: '📄', color: '#ec4899' },
    'system-admin': { name: '系统管理', icon: '⚙️', color: '#64748b' },
  };

  return categoryInfo[categoryId] || { name: '未知分类', icon: '❓', color: '#64748b' };
}
