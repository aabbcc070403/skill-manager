import { useMemo } from 'react';
import type { SkillEntry } from '../types/skill';

interface FilterOptions {
  searchQuery?: string;
  filterEnabled?: boolean | null;
  filterAgentId?: string | null;
  filterTags?: string[];
  sourceFilter?: string; // 'plugins' | 'codex' | 'skills'
}

export function useFilteredSkills(skills: SkillEntry[], options: FilterOptions) {
  return useMemo(() => {
    let result = skills;

    // 来源筛选
    if (options.sourceFilter) {
      result = result.filter(s => s.source === options.sourceFilter);
    }

    // 搜索筛选
    if (options.searchQuery) {
      const query = options.searchQuery.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.tags.some(t => t.toLowerCase().includes(query)) ||
        s.ecosystem.toLowerCase().includes(query) ||
        (s.pluginName?.toLowerCase().includes(query) ?? false) ||
        s.filePath.toLowerCase().includes(query)
      );
    }

    // 启用状态筛选
    if (options.filterEnabled !== null && options.filterEnabled !== undefined) {
      result = result.filter(s => s.enabled === options.filterEnabled);
    }

    // 智能体筛选
    if (options.filterAgentId) {
      result = result.filter(s => s.agentId === options.filterAgentId);
    }

    // 标签筛选
    if (options.filterTags && options.filterTags.length > 0) {
      result = result.filter(s => options.filterTags!.some(tag => s.tags.includes(tag)));
    }

    return result;
  }, [skills, options.searchQuery, options.filterEnabled, options.filterAgentId, options.filterTags, options.sourceFilter]);
}
