import { create } from 'zustand';
import { api } from '../api/tauri';
import type { SkillEntry, Agent, ScanResult, SkillPack } from '../types/skill';

interface SkillState {
  // 数据
  skills: SkillEntry[];
  agents: Agent[];
  scanResult: ScanResult | null;

  // 状态
  isLoading: boolean;
  error: string | null;
  lastScanTime: string | null;

  // 操作
  initialize: () => Promise<void>;
  scan: () => Promise<void>;
  toggleSkill: (skillId: string, enabled: boolean) => Promise<void>;
  moveSkillToAgent: (skillId: string, targetAgentId: string) => Promise<void>;
  updateAgent: (agentId: string, updates: Partial<Agent>) => Promise<void>;
  addTagToSkill: (skillId: string, tag: string) => Promise<void>;
  removeTagFromSkill: (skillId: string, tag: string) => Promise<void>;
  updateSkillNotes: (skillId: string, notes: string) => Promise<void>;
  addCustomAgent: (agent: Agent) => Promise<void>;
  removeCustomAgent: (agentId: string) => Promise<void>;
  exportSkillPack: () => Promise<SkillPack | null>;
  importSkillPack: (pack: SkillPack) => Promise<boolean | null>;
  copySkillToPlatform: (skillId: string, targetPlatform: string, overwrite?: boolean) => Promise<void>;
  batchToggleSkills: (ids: string[], enabled: boolean) => Promise<void>;
  batchCopySkills: (ids: string[], targetPlatform: string) => Promise<{ success: number; failed: number; errors: string[] }>;
}

export const useSkillStore = create<SkillState>((set, get) => ({
  // 初始状态
  skills: [],
  agents: [],
  scanResult: null,
  isLoading: false,
  error: null,
  lastScanTime: null,

  // 初始化 — 从后端加载配置和缓存数据（带自动重试）
  initialize: async () => {
    set({ isLoading: true, error: null });

    const MAX_RETRIES = 3;
    const RETRY_DELAY = 2000;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const [skills, config] = await Promise.all([
          api.getAllSkills(),
          api.getConfig(),
        ]);

        set({
          skills: skills || [],
          agents: config.agents || [],
          lastScanTime: config.lastScan || null,
          isLoading: false,
        });

        // 如果没有缓存数据，自动扫描
        if (!skills || skills.length === 0) {
          const { scan } = get();
          await scan();
        }
        return;
      } catch (error) {
        console.error(`Attempt ${attempt}/${MAX_RETRIES} failed:`, error);

        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        } else {
          set({
            error: `初始化失败: ${error}`,
            isLoading: false,
          });
        }
      }
    }
  },

  // 扫描
  scan: async () => {
    set({ isLoading: true, error: null });
    try {
      const scanResult = await api.scan();
      const config = await api.getConfig();

      set({
        skills: scanResult.skills || [],
        agents: config.agents || [],
        scanResult: scanResult,
        lastScanTime: scanResult.scanTime || new Date().toISOString(),
        isLoading: false,
      });
    } catch (error) {
      set({
        error: `扫描失败: ${error}`,
        isLoading: false,
      });
    }
  },

  // 切换skill启用状态
  toggleSkill: async (skillId: string, enabled: boolean) => {
    try {
      await api.toggleSkill(skillId, enabled);
      const { skills } = get();
      set({
        skills: skills.map((s) =>
          s.id === skillId ? { ...s, enabled } : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 移动skill到其他智能体
  moveSkillToAgent: async (skillId: string, targetAgentId: string) => {
    try {
      await api.moveSkill(skillId, targetAgentId);
      const { skills } = get();
      set({
        skills: skills.map((s) =>
          s.id === skillId ? { ...s, agentId: targetAgentId } : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 更新智能体
  updateAgent: async (agentId: string, updates: Partial<Agent>) => {
    try {
      await api.updateAgent(agentId, updates);
      const { agents } = get();
      set({
        agents: agents.map((a) =>
          a.id === agentId ? { ...a, ...updates } : a
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 添加 tag 到 skill
  addTagToSkill: async (skillId: string, tag: string) => {
    try {
      await api.addTag(skillId, tag);
      const { skills } = get();
      set({
        skills: skills.map((s) =>
          s.id === skillId && !s.tags.includes(tag)
            ? { ...s, tags: [...s.tags, tag] }
            : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 从 skill 移除 tag
  removeTagFromSkill: async (skillId: string, tag: string) => {
    try {
      await api.removeTag(skillId, tag);
      const { skills } = get();
      set({
        skills: skills.map((s) =>
          s.id === skillId
            ? { ...s, tags: s.tags.filter((t) => t !== tag) }
            : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 更新 skill 备注
  updateSkillNotes: async (skillId: string, notes: string) => {
    try {
      await api.updateNotes(skillId, notes);
      const { skills } = get();
      set({
        skills: skills.map((s) =>
          s.id === skillId ? { ...s, notes } : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 添加自定义智能体
  addCustomAgent: async (agent: Agent) => {
    try {
      await api.addAgent(agent);
      const { agents } = get();
      set({ agents: [...agents, agent] });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 删除自定义智能体
  removeCustomAgent: async (agentId: string) => {
    try {
      await api.deleteAgent(agentId);
      const { agents, skills } = get();
      set({
        agents: agents.filter((a) => a.id !== agentId),
        skills: skills.map((s) =>
          s.agentId === agentId ? { ...s, agentId: 'system-admin' } : s
        ),
      });
    } catch (error) {
      set({ error: `操作失败: ${error}` });
      throw error;
    }
  },

  // 导出 skill 包
  exportSkillPack: async (): Promise<SkillPack | null> => {
    try {
      const data = await api.exportRegistry();
      return JSON.parse(data) as SkillPack;
    } catch (error) {
      set({ error: `导出失败: ${error}` });
      throw error;
    }
  },

  // 导入 skill 包
  importSkillPack: async (pack: SkillPack) => {
    try {
      await api.importRegistry(JSON.stringify(pack));
      // 重新扫描以更新数据
      const { scan } = get();
      await scan();
      return true;
    } catch (error) {
      set({ error: `导入失败: ${error}` });
      throw error;
    }
  },

  // 复制技能到其他平台
  copySkillToPlatform: async (skillId: string, targetPlatform: string, overwrite: boolean = false) => {
    try {
      set({ isLoading: true, error: null });

      await api.copySkill(skillId, targetPlatform, overwrite);
      console.log('Skill copied successfully');

      // 刷新技能列表
      const { scan } = get();
      await scan();

      set({ isLoading: false });
    } catch (error) {
      set({
        error: `复制失败: ${error}`,
        isLoading: false,
      });
      // 重新抛出错误，让组件层可以捕获并处理
      throw error;
    }
  },

  // 批量切换技能启用状态
  batchToggleSkills: async (ids: string[], enabled: boolean) => {
    const { skills } = get();
    const tasks = ids
      .map(id => skills.find(s => s.id === id))
      .filter((s): s is SkillEntry => !!s && s.enabled !== enabled)
      .map(s => api.toggleSkill(s.id, enabled));

    const results = await Promise.allSettled(tasks);
    const errors = results
      .filter((r): r is PromiseRejectedResult => r.status === 'rejected')
      .map(r => r.reason);

    if (errors.length > 0) {
      set({ error: `批量操作部分失败: ${errors.length} 个错误` });
    }

    const { scan } = get();
    await scan();
  },

  // 批量复制技能到目标平台
  batchCopySkills: async (ids: string[], targetPlatform: string) => {
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const id of ids) {
      try {
        await api.copySkill(id, targetPlatform, false);
        success++;
      } catch (error) {
        failed++;
        errors.push(`${id}: ${error}`);
      }
    }

    const { scan } = get();
    await scan();

    if (errors.length > 0) {
      set({ error: `批量复制完成，${failed} 个失败` });
    }

    return { success, failed, errors };
  },
}));
