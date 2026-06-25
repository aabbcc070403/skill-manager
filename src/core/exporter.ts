import { SkillPack, SkillEntry, Agent } from '../types/skill';
import { Registry } from './registry';

/**
 * 导出skill包
 */
export function exportSkillPack(
  registry: Registry,
  options?: {
    skillIds?: string[];
    includeAgentDefinitions?: boolean;
  }
): SkillPack {
  const { skillIds, includeAgentDefinitions = true } = options || {};

  const pack = registry.exportSkillPack(skillIds);

  if (!includeAgentDefinitions) {
    pack.agentDefinitions = [];
  }

  return pack;
}

/**
 * 将skill包导出为JSON字符串
 */
export function exportSkillPackAsJson(
  registry: Registry,
  options?: {
    skillIds?: string[];
    includeAgentDefinitions?: boolean;
    pretty?: boolean;
  }
): string {
  const pack = exportSkillPack(registry, options);
  const { pretty = true } = options || {};

  return JSON.stringify(pack, null, pretty ? 2 : undefined);
}

/**
 * 导入skill包
 */
export function importSkillPack(
  registry: Registry,
  packData: string | SkillPack,
  options?: {
    strategy?: 'merge' | 'overwrite';
  }
): { imported: number; skipped: number; errors: string[] } {
  const { strategy = 'merge' } = options || {};
  const errors: string[] = [];

  let pack: SkillPack;

  if (typeof packData === 'string') {
    try {
      pack = JSON.parse(packData) as SkillPack;
    } catch (error) {
      errors.push(`Failed to parse skill pack: ${error}`);
      return { imported: 0, skipped: 0, errors };
    }
  } else {
    pack = packData;
  }

  // 验证pack格式
  if (!pack.formatVersion || !pack.skillEntries) {
    errors.push('Invalid skill pack format: missing formatVersion or skillEntries');
    return { imported: 0, skipped: 0, errors };
  }

  // 验证版本兼容性
  if (pack.formatVersion !== '1.0') {
    errors.push(`Unsupported skill pack version: ${pack.formatVersion}`);
    return { imported: 0, skipped: 0, errors };
  }

  try {
    const result = registry.importSkillPack(pack, strategy);
    return { ...result, errors };
  } catch (error) {
    errors.push(`Failed to import skill pack: ${error}`);
    return { imported: 0, skipped: 0, errors };
  }
}

/**
 * 从文件导入skill包
 */
export function importSkillPackFromFile(
  registry: Registry,
  filePath: string,
  options?: {
    strategy?: 'merge' | 'overwrite';
  }
): { imported: number; skipped: number; errors: string[] } {
  try {
    const fs = require('fs');
    const content = fs.readFileSync(filePath, 'utf-8');
    return importSkillPack(registry, content, options);
  } catch (error) {
    return {
      imported: 0,
      skipped: 0,
      errors: [`Failed to read file: ${error}`],
    };
  }
}

/**
 * 将skill包保存到文件
 */
export function saveSkillPackToFile(
  registry: Registry,
  filePath: string,
  options?: {
    skillIds?: string[];
    includeAgentDefinitions?: boolean;
  }
): void {
  const content = exportSkillPackAsJson(registry, options);

  try {
    const fs = require('fs');
    const path = require('path');

    // 确保目录存在
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Skill pack saved to ${filePath}`);
  } catch (error) {
    console.error('Failed to save skill pack:', error);
    throw error;
  }
}

/**
 * 验证skill包格式
 */
export function validateSkillPack(packData: string | SkillPack): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  let pack: SkillPack;

  if (typeof packData === 'string') {
    try {
      pack = JSON.parse(packData) as SkillPack;
    } catch (error) {
      return { valid: false, errors: [`Invalid JSON: ${error}`] };
    }
  } else {
    pack = packData;
  }

  // 检查必需字段
  if (!pack.formatVersion) {
    errors.push('Missing required field: formatVersion');
  }

  if (!pack.exportedAt) {
    errors.push('Missing required field: exportedAt');
  }

  if (!Array.isArray(pack.skillEntries)) {
    errors.push('Missing or invalid field: skillEntries (must be array)');
  } else {
    // 验证每个skill条目
    for (let i = 0; i < pack.skillEntries.length; i++) {
      const entry = pack.skillEntries[i];
      if (!entry.id) {
        errors.push(`skillEntries[${i}]: missing required field "id"`);
      }
    }
  }

  if (pack.agentDefinitions && !Array.isArray(pack.agentDefinitions)) {
    errors.push('Invalid field: agentDefinitions (must be array)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 合并两个skill包
 */
export function mergeSkillPacks(pack1: SkillPack, pack2: SkillPack): SkillPack {
  const mergedSkills = new Map<string, SkillPack['skillEntries'][0]>();

  // 添加第一个pack的skills
  for (const entry of pack1.skillEntries) {
    mergedSkills.set(entry.id, entry);
  }

  // 合并第二个pack的skills（覆盖已存在的）
  for (const entry of pack2.skillEntries) {
    mergedSkills.set(entry.id, entry);
  }

  // 合并智能体定义
  const mergedAgents = new Map<string, Agent>();
  for (const agent of pack1.agentDefinitions || []) {
    mergedAgents.set(agent.id, agent);
  }
  for (const agent of pack2.agentDefinitions || []) {
    if (!mergedAgents.has(agent.id)) {
      mergedAgents.set(agent.id, agent);
    }
  }

  return {
    formatVersion: '1.0',
    exportedAt: new Date().toISOString(),
    agentDefinitions: Array.from(mergedAgents.values()),
    skillEntries: Array.from(mergedSkills.values()),
  };
}

/**
 * 从skill包中筛选skills
 */
export function filterSkillPack(
  pack: SkillPack,
  filter: {
    agentIds?: string[];
    tags?: string[];
    enabled?: boolean;
  }
): SkillPack {
  let filteredEntries = pack.skillEntries;

  if (filter.agentIds && filter.agentIds.length > 0) {
    filteredEntries = filteredEntries.filter((entry) => {
      const agentId = entry.metadata.agentId;
      return agentId && filter.agentIds!.includes(agentId);
    });
  }

  if (filter.tags && filter.tags.length > 0) {
    filteredEntries = filteredEntries.filter((entry) => {
      return filter.tags!.some((tag) => entry.tags.includes(tag));
    });
  }

  if (filter.enabled !== undefined) {
    filteredEntries = filteredEntries.filter((entry) => entry.enabled === filter.enabled);
  }

  return {
    ...pack,
    skillEntries: filteredEntries,
  };
}
