import { invoke } from '@tauri-apps/api/core';
import type { SkillEntry, Agent, ScanResult } from '../types/skill';

// 重新导出类型
export type { SkillEntry, Agent, ScanResult };

interface Config {
  agents: Agent[];
  lastScan: string | null;
  skills: Record<string, Partial<SkillEntry>>;
}

// API 封装
export const api = {
  // 扫描技能
  scan: (): Promise<ScanResult> => invoke('scan_skills'),

  // 获取所有技能
  getAllSkills: (): Promise<SkillEntry[]> => invoke('get_all_skills'),

  // 获取配置
  getConfig: (): Promise<Config> => invoke('get_config'),

  // 切换技能启用状态
  toggleSkill: (id: string, enabled: boolean): Promise<void> =>
    invoke('toggle_skill', { id, enabled }),

  // 移动技能到其他智能体
  moveSkill: (id: string, targetAgent: string): Promise<void> =>
    invoke('move_skill', { id, targetAgent }),

  // 更新技能信息
  updateSkill: (id: string, updates: Partial<SkillEntry>): Promise<void> =>
    invoke('update_skill', { id, updates }),

  // 添加标签
  addTag: (id: string, tag: string): Promise<void> =>
    invoke('add_tag', { id, tag }),

  // 移除标签
  removeTag: (id: string, tag: string): Promise<void> =>
    invoke('remove_tag', { id, tag }),

  // 更新备注
  updateNotes: (id: string, notes: string): Promise<void> =>
    invoke('update_notes', { id, notes }),

  // 添加智能体
  addAgent: (agent: Agent): Promise<void> =>
    invoke('add_agent', { agent }),

  // 删除智能体
  deleteAgent: (id: string): Promise<void> =>
    invoke('delete_agent', { id }),

  // 更新智能体
  updateAgent: (id: string, updates: Partial<Agent>): Promise<void> =>
    invoke('update_agent', { id, updates }),

  // 复制技能到其他平台
  copySkill: (id: string, targetPlatform: string, overwrite: boolean = false): Promise<void> =>
    invoke('copy_skill', { id, targetPlatform, overwrite }),

  // 导出注册表
  exportRegistry: (): Promise<string> => invoke('export_registry'),

  // 导入注册表
  importRegistry: (data: string): Promise<void> =>
    invoke('import_registry', { data }),

  // 获取扫描路径
  getScanPaths: (): Promise<string[]> => invoke('get_scan_paths'),

  // 获取自定义扫描路径
  getCustomScanPaths: (): Promise<string[]> => invoke('get_custom_scan_paths'),

  // 添加自定义扫描路径
  addCustomScanPath: (path: string): Promise<void> =>
    invoke('add_custom_scan_path', { path }),

  // 移除自定义扫描路径
  removeCustomScanPath: (path: string): Promise<void> =>
    invoke('remove_custom_scan_path', { path }),

  // 获取所有扫描路径（默认 + 自定义）
  getAllScanPaths: (): Promise<string[]> => invoke('get_all_scan_paths'),
};

export type { Config };
