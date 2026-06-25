import React from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useSkillStore } from '../stores/skillStore';
import { useUIStore } from '../stores/uiStore';
import { useFilteredSkills } from '../hooks/useFilteredSkills';
import SkillCard from '../components/skills/SkillCard';
import SkillDetail from '../components/skills/SkillDetail';
import { PLATFORM_AGENTS, FUNCTIONAL_CATEGORIES, AGENT_COLORS, AGENT_ICONS } from '../types/config';
import { cn } from '../utils/cn';

const AgentPage: React.FC = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { skills: rawSkills } = useSkillStore();
  const skills = rawSkills || [];
  const { viewMode, selectedSkillId, showSkillDetail, searchQuery } = useUIStore();

  const categoryFilter = searchParams.get('category');
  const isPlatform = PLATFORM_AGENTS.some(p => p.id === agentId);

  // 使用 Hook 进行筛选
  const sourceFilter = agentId === 'claude-code' ? 'plugins'
    : agentId === 'codex' ? 'codex'
    : 'skills';

  const platformSkills = useFilteredSkills(skills, { searchQuery, sourceFilter });
  const agentSkills = useFilteredSkills(skills, { searchQuery, filterAgentId: agentId });

  if (isPlatform) {
    // 平台视图：按功能分类分组展示
    const platform = PLATFORM_AGENTS.find(p => p.id === agentId)!;

    const filteredSkills = categoryFilter
      ? platformSkills.filter(s => s.agentId === categoryFilter)
      : platformSkills;

    const categoryGroups = FUNCTIONAL_CATEGORIES.map(cat => ({
      ...cat,
      skills: platformSkills.filter(s => s.agentId === cat.id),
    })).filter(g => g.skills.length > 0);

    const currentCat = categoryFilter
      ? FUNCTIONAL_CATEGORIES.find(c => c.id === categoryFilter)
      : null;

    return (
      <div className="h-full flex flex-col">
        {/* 平台头部 */}
        <div className="bg-card border-b border-border p-6">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${platform.color}20` }}
            >
              {platform.icon}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">{platform.name}</h1>
              <p className="text-muted-foreground">{platform.description}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-sm"><strong>{platformSkills.length}</strong> 个技能</span>
                <span className="text-sm text-green-600">
                  <strong>{platformSkills.filter(s => s.enabled).length}</strong> 已启用
                </span>
              </div>
            </div>
          </div>

          {/* 劐能分类筛选标签 */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => navigate(`/agent/${agentId}`)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                !categoryFilter
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              全部 ({platformSkills.length})
            </button>
            {categoryGroups.map(cat => (
              <button
                key={cat.id}
                onClick={() => navigate(`/agent/${agentId}?category=${cat.id}`)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  categoryFilter === cat.id
                    ? 'text-white'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
                style={categoryFilter === cat.id ? { backgroundColor: cat.color } : undefined}
              >
                {cat.icon} {cat.name} ({cat.skills.length})
              </button>
            ))}
          </div>
        </div>

        {/* 技能列表 */}
        <div className="flex-1 flex overflow-hidden">
          <div className={cn('flex-1 overflow-y-auto p-6', showSkillDetail && 'pr-0')}>
            {filteredSkills.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">
                  {categoryFilter ? `该分类下暂无技能` : '该平台下暂无技能'}
                </p>
              </div>
            ) : (
              <div className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                  : 'space-y-3'
              )}>
                {filteredSkills.map(skill => (
                  <SkillCard key={skill.id} skill={skill} viewMode={viewMode} />
                ))}
              </div>
            )}
          </div>

          {showSkillDetail && selectedSkillId && (
            <div className="w-96 border-l border-border">
              <SkillDetail />
            </div>
          )}
        </div>
      </div>
    );
  }

  // 功能分类视图（兼容旧路由）
  const category = FUNCTIONAL_CATEGORIES.find(c => c.id === agentId);

  return (
    <div className="h-full flex flex-col">
      <div className="bg-card border-b border-border p-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
            style={{ backgroundColor: `${category?.color || '#64748b'}20` }}
          >
            {category?.icon || '⚙️'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{category?.name || agentId}</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-sm"><strong>{agentSkills.length}</strong> 个技能</span>
              <span className="text-sm text-green-600">
                <strong>{agentSkills.filter(s => s.enabled).length}</strong> 已启用
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className={cn('flex-1 overflow-y-auto p-6', showSkillDetail && 'pr-0')}>
          {agentSkills.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">暂无技能</p>
            </div>
          ) : (
            <div className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                : 'space-y-3'
            )}>
              {agentSkills.map(skill => (
                <SkillCard key={skill.id} skill={skill} viewMode={viewMode} />
              ))}
            </div>
          )}
        </div>

        {showSkillDetail && selectedSkillId && (
          <div className="w-96 border-l border-border">
            <SkillDetail />
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentPage;
