import React, { useMemo } from 'react';
import { useSkillStore } from '../stores/skillStore';
import { useUIStore, type SortField } from '../stores/uiStore';
import SkillCard from '../components/skills/SkillCard';
import SkillDetail from '../components/skills/SkillDetail';
import { cn } from '../utils/cn';

const AllSkillsPage: React.FC = () => {
  const { skills: rawSkills, agents: rawAgents, batchToggleSkills, batchCopySkills } = useSkillStore();
  const skills = rawSkills || [];
  const agents = rawAgents || [];
  const {
    viewMode,
    searchQuery,
    filterEnabled,
    filterAgentId,
    filterTags,
    sortField,
    sortOrder,
    selectedSkillId,
    showSkillDetail,
    setFilterEnabled,
    setFilterAgentId,
    toggleFilterTag,
    setSortField,
    toggleSortOrder,
    selectSkill,
    selectedSkillIds,
    toggleSkillSelection,
    selectAllSkills,
    clearSelection,
  } = useUIStore();

  // 筛选和排序skills
  const filteredSkills = useMemo(() => {
    return skills
      .filter((skill) => {
        const skillTags = skill.tags || [];

        // 搜索筛选
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matchesName = skill.name.toLowerCase().includes(query);
          const matchesDescription = skill.description.toLowerCase().includes(query);
          const matchesTags = skillTags.some((tag) => tag.toLowerCase().includes(query));
          const matchesEcosystem = skill.ecosystem.toLowerCase().includes(query);
          const matchesPluginName = skill.pluginName?.toLowerCase().includes(query) || false;
          const matchesFilePath = skill.filePath.toLowerCase().includes(query);
          if (!matchesName && !matchesDescription && !matchesTags && !matchesEcosystem && !matchesPluginName && !matchesFilePath) {
            return false;
          }
        }

        // 启用状态筛选
        if (filterEnabled !== null && skill.enabled !== filterEnabled) {
          return false;
        }

        // 智能体筛选
        if (filterAgentId && skill.agentId !== filterAgentId) {
          return false;
        }

        // 标签筛选
        if (filterTags.length > 0 && !filterTags.some((tag) => skillTags.includes(tag))) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        // 排序
        let comparison = 0;

        switch (sortField) {
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'agent':
            comparison = a.agentId.localeCompare(b.agentId);
            break;
          case 'enabled':
            comparison = (a.enabled ? 1 : 0) - (b.enabled ? 1 : 0);
            break;
          case 'lastModified':
            comparison = new Date(a.lastModified).getTime() - new Date(b.lastModified).getTime();
            break;
          case 'lineCount':
            comparison = a.lineCount - b.lineCount;
            break;
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [skills, searchQuery, filterEnabled, filterAgentId, filterTags, sortField, sortOrder]);

  // 获取所有唯一的标签
  const allTags = useMemo(() => {
    return [...new Set(skills.flatMap((skill) => skill.tags || []))].sort();
  }, [skills]);

  // 批量选择相关
  const hasSelection = selectedSkillIds.length > 0;
  const filteredIds = filteredSkills.map(s => s.id);

  return (
    <div className="h-full flex flex-col">
      {/* 页面标题和统计 */}
      <div className="bg-card border-b border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">所有技能</h1>
            <div className="flex items-center gap-3">
              <p className="text-muted-foreground">
                显示 {filteredSkills.length} / {skills.length} 个技能
              </p>
              <button
                onClick={() => selectAllSkills(filteredIds)}
                className="text-xs text-primary hover:underline"
              >
                {filteredIds.every(id => selectedSkillIds.includes(id)) ? '取消全选' : '全选'}
              </button>
            </div>
          </div>
        </div>

        {/* 筛选和排序控件 */}
        <div className="flex flex-wrap items-center gap-3">
          {/* 启用状态筛选 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">状态:</span>
            <button
              onClick={() => setFilterEnabled(null)}
              className={cn(
                'px-3 py-1 rounded-md text-sm transition-colors',
                filterEnabled === null
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              全部
            </button>
            <button
              onClick={() => setFilterEnabled(true)}
              className={cn(
                'px-3 py-1 rounded-md text-sm transition-colors',
                filterEnabled === true
                  ? 'bg-green-600 text-white'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              已启用
            </button>
            <button
              onClick={() => setFilterEnabled(false)}
              className={cn(
                'px-3 py-1 rounded-md text-sm transition-colors',
                filterEnabled === false
                  ? 'bg-gray-600 text-white'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              已禁用
            </button>
          </div>

          {/* 智能体筛选 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">智能体:</span>
            <select
              value={filterAgentId || ''}
              onChange={(e) => setFilterAgentId(e.target.value || null)}
              className="px-3 py-1 bg-muted border border-input rounded-md text-sm"
            >
              <option value="">全部</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>

          {/* 排序 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">排序:</span>
            <select
              value={sortField}
              onChange={(e) => {
                const value = e.target.value;
                if (['name', 'agent', 'enabled', 'lastModified', 'lineCount'].includes(value)) {
                  setSortField(value as SortField);
                }
              }}
              className="px-3 py-1 bg-muted border border-input rounded-md text-sm"
            >
              <option value="name">名称</option>
              <option value="agent">智能体</option>
              <option value="enabled">状态</option>
              <option value="lastModified">修改时间</option>
              <option value="lineCount">大小</option>
            </select>
            <button
              onClick={toggleSortOrder}
              className="px-2 py-1 bg-muted text-muted-foreground rounded-md text-sm hover:text-foreground"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          {/* 标签筛选 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">标签:</span>
            <div className="flex flex-wrap gap-1">
              {allTags.slice(0, 10).map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleFilterTag(tag)}
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs transition-colors',
                    filterTags.includes(tag)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tag}
                </button>
              ))}
              {allTags.length > 10 && (
                <span className="px-2 py-0.5 text-xs text-muted-foreground">
                  +{allTags.length - 10}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 批量操作栏 */}
      {hasSelection && (
        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg mb-4">
          <span className="text-sm font-medium">已选 {selectedSkillIds.length} 项</span>
          <button
            onClick={() => batchToggleSkills([...selectedSkillIds], true)}
            className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
          >
            批量启用
          </button>
          <button
            onClick={() => batchToggleSkills([...selectedSkillIds], false)}
            className="px-3 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700"
          >
            批量禁用
          </button>
          <button
            onClick={clearSelection}
            className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            取消选择
          </button>
        </div>
      )}

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 技能列表 */}
        <div className={cn('flex-1 overflow-y-auto p-6', showSkillDetail && 'pr-0')}>
          {filteredSkills.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-lg font-semibold text-foreground mb-2">未找到技能</p>
                <p className="text-muted-foreground">尝试调整筛选条件或清除搜索</p>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                  : 'space-y-3'
              )}
            >
              {filteredSkills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} viewMode={viewMode} />
              ))}
            </div>
          )}
        </div>

        {/* 技能详情面板 */}
        {showSkillDetail && selectedSkillId && (
          <div className="w-96 border-l border-border">
            <SkillDetail />
          </div>
        )}
      </div>
    </div>
  );
};

export default AllSkillsPage;
