import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';
import { SkillManagerConfig, SkillEntry, Agent, SkillPack } from '../types/skill';
import { DEFAULT_CONFIG, DEFAULT_AGENTS } from '../types/config';

interface RegistryOptions {
  configPath: string;
  scanCachePath?: string;
}

/**
 * 注册表管理器
 */
export class Registry {
  private config: SkillManagerConfig;
  private configPath: string;
  private scanCachePath?: string;

  constructor(options: RegistryOptions) {
    this.configPath = options.configPath;
    this.scanCachePath = options.scanCachePath;
    this.config = this.loadConfig();
  }

  /**
   * 加载配置文件
   */
  private loadConfig(): SkillManagerConfig {
    try {
      if (existsSync(this.configPath)) {
        const content = readFileSync(this.configPath, 'utf-8');
        const config = JSON.parse(content) as SkillManagerConfig;

        // 合并默认智能体（确保新添加的智能体存在）
        config.agents = this.mergeAgents(config.agents, DEFAULT_AGENTS);

        return config;
      }
    } catch (error) {
      console.warn('Failed to load config, using defaults:', error);
    }

    return { ...DEFAULT_CONFIG };
  }

  /**
   * 保存配置文件
   */
  saveConfig(): void {
    try {
      const dir = dirname(this.configPath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }

      const content = JSON.stringify(this.config, null, 2);
      writeFileSync(this.configPath, content, 'utf-8');
      console.log(`Config saved to ${this.configPath}`);
    } catch (error) {
      console.error('Failed to save config:', error);
      throw error;
    }
  }

  /**
   * 获取完整配置
   */
  getConfig(): SkillManagerConfig {
    return this.config;
  }

  /**
   * 获取所有智能体
   */
  getAgents(): Agent[] {
    return this.config.agents;
  }

  /**
   * 获取指定智能体
   */
  getAgent(agentId: string): Agent | undefined {
    return this.config.agents.find((a) => a.id === agentId);
  }

  /**
   * 更新智能体
   */
  updateAgent(agentId: string, updates: Partial<Agent>): void {
    const index = this.config.agents.findIndex((a) => a.id === agentId);
    if (index !== -1) {
      this.config.agents[index] = { ...this.config.agents[index], ...updates };
      this.saveConfig();
    }
  }

  /**
   * 添加自定义智能体
   */
  addCustomAgent(agent: Agent): void {
    // 检查ID是否已存在
    const exists = this.config.agents.some((a) => a.id === agent.id) ||
      this.config.customAgents.some((a) => a.id === agent.id);

    if (exists) {
      throw new Error(`Agent with ID ${agent.id} already exists`);
    }

    this.config.customAgents.push(agent);
    this.config.agents.push(agent);
    this.saveConfig();
  }

  /**
   * 删除自定义智能体
   */
  removeCustomAgent(agentId: string): void {
    this.config.customAgents = this.config.customAgents.filter((a) => a.id !== agentId);
    this.config.agents = this.config.agents.filter((a) => a.id !== agentId);

    // 将该智能体下的skill移动到system-admin
    for (const [skillId, skillConfig] of Object.entries(this.config.skills)) {
      if (skillConfig.agentId === agentId) {
        this.config.skills[skillId] = {
          ...skillConfig,
          agentId: 'system-admin',
        };
      }
    }

    this.saveConfig();
  }

  /**
   * 获取skill配置
   */
  getSkillConfig(skillId: string): Partial<SkillEntry> | undefined {
    return this.config.skills[skillId];
  }

  /**
   * 获取所有技能（从扫描缓存）
   */
  getAllSkills(): SkillEntry[] {
    try {
      if (this.scanCachePath && existsSync(this.scanCachePath)) {
        const content = readFileSync(this.scanCachePath, 'utf-8');
        const cache = JSON.parse(content);
        return cache.skills || [];
      }
    } catch (error) {
      console.warn('Failed to load scan cache:', error);
    }
    return [];
  }

  /**
   * 更新skill配置
   */
  updateSkillConfig(skillId: string, updates: Partial<SkillEntry>): void {
    if (!this.config.skills[skillId]) {
      this.config.skills[skillId] = {};
    }

    this.config.skills[skillId] = {
      ...this.config.skills[skillId],
      ...updates,
    };

    this.saveConfig();
  }

  /**
   * 批量更新skill配置
   */
  batchUpdateSkillConfigs(updates: Record<string, Partial<SkillEntry>>): void {
    for (const [skillId, config] of Object.entries(updates)) {
      if (!this.config.skills[skillId]) {
        this.config.skills[skillId] = {};
      }

      this.config.skills[skillId] = {
        ...this.config.skills[skillId],
        ...config,
      };
    }

    this.saveConfig();
  }

  /**
   * 启用/禁用skill
   */
  toggleSkill(skillId: string, enabled: boolean): void {
    this.updateSkillConfig(skillId, { enabled });
  }

  /**
   * 移动skill到其他智能体
   */
  moveSkillToAgent(skillId: string, targetAgentId: string): void {
    // 验证目标智能体存在
    const targetAgent = this.getAgent(targetAgentId);
    if (!targetAgent) {
      throw new Error(`Target agent ${targetAgentId} not found`);
    }

    this.updateSkillConfig(skillId, { agentId: targetAgentId as any });
  }

  /**
   * 添加tag到skill
   */
  addTagToSkill(skillId: string, tag: string): void {
    const currentConfig = this.getSkillConfig(skillId);
    const currentTags = currentConfig?.tags || [];

    if (!currentTags.includes(tag)) {
      this.updateSkillConfig(skillId, {
        tags: [...currentTags, tag],
      });
    }
  }

  /**
   * 从skill移除tag
   */
  removeTagFromSkill(skillId: string, tag: string): void {
    const currentConfig = this.getSkillConfig(skillId);
    const currentTags = currentConfig?.tags || [];

    this.updateSkillConfig(skillId, {
      tags: currentTags.filter((t) => t !== tag),
    });
  }

  /**
   * 更新skill备注
   */
  updateSkillNotes(skillId: string, notes: string): void {
    this.updateSkillConfig(skillId, { notes });
  }

  /**
   * 合并扫描结果到注册表
   */
  mergeScanResults(skills: SkillEntry[]): { newSkills: string[]; missingSkills: string[] } {
    const newSkills: string[] = [];
    const missingSkills: string[] = [];

    // 获取当前注册的skill ID列表
    const currentSkillIds = new Set(Object.keys(this.config.skills));

    // 处理扫描到的skill
    for (const skill of skills) {
      if (!this.config.skills[skill.id]) {
        // 新发现的skill
        this.config.skills[skill.id] = {
          enabled: true,
          agentId: skill.agentId,
          tags: skill.tags,
          notes: '',
          status: 'active', // 明确设置状态
        };
        newSkills.push(skill.id);
      } else {
        // 已存在的skill，更新agentId（如果用户没有自定义）
        const existingConfig = this.config.skills[skill.id];
        if (!existingConfig.agentId || existingConfig.agentId === 'system-admin') {
          existingConfig.agentId = skill.agentId;
        }
        // 更新状态为活跃
        existingConfig.status = 'active';
      }

      // 从当前列表中移除
      currentSkillIds.delete(skill.id);
    }

    // 标记缺失的skill
    for (const missingId of currentSkillIds) {
      const existingConfig = this.config.skills[missingId];
      this.config.skills[missingId] = {
        ...existingConfig,
        status: 'missing' as const, // 使用 as const 确保类型字面量
      };
      missingSkills.push(missingId);
    }

    // 更新最后扫描时间
    this.config.lastScan = new Date().toISOString();

    this.saveConfig();

    return { newSkills, missingSkills };
  }

  /**
   * 导出skill包
   */
  exportSkillPack(skillIds?: string[]): SkillPack {
    const idsToExport = skillIds || Object.keys(this.config.skills);
    const skillEntries = idsToExport.map((id) => ({
      id,
      metadata: this.config.skills[id] || {},
      enabled: this.config.skills[id]?.enabled ?? true,
      tags: this.config.skills[id]?.tags || [],
      notes: this.config.skills[id]?.notes || '',
    }));

    return {
      formatVersion: '1.0',
      exportedAt: new Date().toISOString(),
      agentDefinitions: this.config.agents,
      skillEntries,
    };
  }

  /**
   * 导入skill包
   */
  importSkillPack(pack: SkillPack, strategy: 'merge' | 'overwrite' = 'merge'): { imported: number; skipped: number } {
    let imported = 0;
    let skipped = 0;

    for (const entry of pack.skillEntries) {
      if (strategy === 'overwrite' || !this.config.skills[entry.id]) {
        this.config.skills[entry.id] = {
          ...entry.metadata,
          enabled: entry.enabled,
          tags: entry.tags,
          notes: entry.notes,
        };
        imported++;
      } else {
        skipped++;
      }
    }

    // 合并自定义智能体
    if (pack.agentDefinitions) {
      for (const agent of pack.agentDefinitions) {
        const exists = this.config.agents.some((a) => a.id === agent.id);
        if (!exists) {
          this.config.agents.push(agent);
          this.config.customAgents.push(agent);
        }
      }
    }

    this.saveConfig();

    return { imported, skipped };
  }

  /**
   * 生成settings.json的enabledPlugins更新
   */
  generateEnabledPluginsUpdate(): Record<string, boolean> {
    const enabledPlugins: Record<string, boolean> = {};

    for (const [skillId, config] of Object.entries(this.config.skills)) {
      // 提取插件名（如果有）
      const pluginName = skillId.split(':')[0];
      if (pluginName && pluginName !== skillId) {
        enabledPlugins[pluginName] = config.enabled ?? true;
      }
    }

    return enabledPlugins;
  }

  /**
   * 合并智能体列表
   */
  private mergeAgents(existing: Agent[], defaults: Agent[]): Agent[] {
    const merged = [...existing];

    for (const defaultAgent of defaults) {
      const exists = merged.some((a) => a.id === defaultAgent.id);
      if (!exists) {
        merged.push(defaultAgent);
      }
    }

    return merged;
  }
}

/**
 * 创建注册表实例
 */
export function createRegistry(configPath: string, scanCachePath?: string): Registry {
  return new Registry({ configPath, scanCachePath });
}
