import { create } from 'zustand';

export type ViewMode = 'grid' | 'list';
export type SortField = 'name' | 'agent' | 'enabled' | 'lastModified' | 'lineCount';
export type SortOrder = 'asc' | 'desc';

interface UIState {
  // 视图状态
  viewMode: ViewMode;
  selectedAgentId: string | null;
  selectedSkillId: string | null;
  showSkillDetail: boolean;

  // 搜索和筛选
  searchQuery: string;
  filterEnabled: boolean | null; // null = all, true = enabled, false = disabled
  filterAgentId: string | null;
  filterTags: string[];

  // 排序
  sortField: SortField;
  sortOrder: SortOrder;

  // 对话框状态
  showExportDialog: boolean;
  showImportDialog: boolean;
  showAgentEditor: boolean;
  editingAgentId: string | null;

  // 批量选择
  selectedSkillIds: string[];

  // 操作
  setViewMode: (mode: ViewMode) => void;
  selectAgent: (agentId: string | null) => void;
  selectSkill: (skillId: string | null) => void;
  toggleSkillDetail: () => void;
  setSearchQuery: (query: string) => void;
  setFilterEnabled: (enabled: boolean | null) => void;
  setFilterAgentId: (agentId: string | null) => void;
  toggleFilterTag: (tag: string) => void;
  clearFilters: () => void;
  setSortField: (field: SortField) => void;
  toggleSortOrder: () => void;
  showExport: () => void;
  hideExport: () => void;
  showImport: () => void;
  hideImport: () => void;
  openAgentEditor: (agentId?: string) => void;
  closeAgentEditor: () => void;
  toggleSkillSelection: (id: string) => void;
  selectAllSkills: (ids: string[]) => void;
  clearSelection: () => void;
  isAllSelected: (ids: string[]) => boolean;
}

export const useUIStore = create<UIState>((set, get) => ({
  // 初始状态
  viewMode: 'grid',
  selectedAgentId: null,
  selectedSkillId: null,
  showSkillDetail: false,
  searchQuery: '',
  filterEnabled: null,
  filterAgentId: null,
  filterTags: [],
  sortField: 'name',
  sortOrder: 'asc',
  showExportDialog: false,
  showImportDialog: false,
  showAgentEditor: false,
  editingAgentId: null,
  selectedSkillIds: [],

  // 视图模式
  setViewMode: (mode) => set({ viewMode: mode }),

  // 选择智能体
  selectAgent: (agentId) =>
    set({
      selectedAgentId: agentId,
      selectedSkillId: null,
      showSkillDetail: false,
    }),

  // 选择skill
  selectSkill: (skillId) =>
    set({
      selectedSkillId: skillId,
      showSkillDetail: skillId !== null,
    }),

  // 切换skill详情显示
  toggleSkillDetail: () =>
    set((state) => ({
      showSkillDetail: !state.showSkillDetail,
    })),

  // 搜索
  setSearchQuery: (query) => set({ searchQuery: query }),

  // 筛选启用状态
  setFilterEnabled: (enabled) => set({ filterEnabled: enabled }),

  // 筛选智能体
  setFilterAgentId: (agentId) => set({ filterAgentId: agentId }),

  // 切换tag筛选
  toggleFilterTag: (tag) =>
    set((state) => {
      const tags = state.filterTags.includes(tag)
        ? state.filterTags.filter((t) => t !== tag)
        : [...state.filterTags, tag];
      return { filterTags: tags };
    }),

  // 清除所有筛选
  clearFilters: () =>
    set({
      searchQuery: '',
      filterEnabled: null,
      filterAgentId: null,
      filterTags: [],
    }),

  // 排序字段
  setSortField: (field) =>
    set((state) => ({
      sortField: field,
      // 如果切换字段，重置为升序；如果点击相同字段，切换排序
      sortOrder: state.sortField === field ? (state.sortOrder === 'asc' ? 'desc' : 'asc') : 'asc',
    })),

  // 切换排序顺序
  toggleSortOrder: () =>
    set((state) => ({
      sortOrder: state.sortOrder === 'asc' ? 'desc' : 'asc',
    })),

  // 导出对话框
  showExport: () => set({ showExportDialog: true }),
  hideExport: () => set({ showExportDialog: false }),

  // 导入对话框
  showImport: () => set({ showImportDialog: true }),
  hideImport: () => set({ showImportDialog: false }),

  // 智能体编辑器
  openAgentEditor: (agentId) =>
    set({
      showAgentEditor: true,
      editingAgentId: agentId || null,
    }),

  closeAgentEditor: () =>
    set({
      showAgentEditor: false,
      editingAgentId: null,
    }),

  // 批量选择操作
  toggleSkillSelection: (id: string) => set((state) => ({
    selectedSkillIds: state.selectedSkillIds.includes(id)
      ? state.selectedSkillIds.filter(i => i !== id)
      : [...state.selectedSkillIds, id]
  })),

  selectAllSkills: (ids: string[]) => set((state) => {
    const allSelected = ids.every(id => state.selectedSkillIds.includes(id));
    return { selectedSkillIds: allSelected ? [] : [...ids] };
  }),

  clearSelection: () => set({ selectedSkillIds: [] }),

  isAllSelected: (ids: string[]) => {
    const { selectedSkillIds } = get();
    return ids.length > 0 && ids.every(id => selectedSkillIds.includes(id));
  },
}));
