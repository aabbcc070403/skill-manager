import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSkillStore } from '../stores/skillStore';
import { useUIStore } from '../stores/uiStore';
import { PLATFORM_AGENTS, FUNCTIONAL_CATEGORIES, AGENT_COLORS, AGENT_ICONS } from '../types/config';
import { useFilteredSkills } from '../hooks/useFilteredSkills';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { skills: rawSkills, isLoading } = useSkillStore();
  const skills = rawSkills || [];
  const { searchQuery } = useUIStore();

  // 按平台筛选（Hook 不能在循环内调用，需顶层分别调用）
  const claudeSkills = useFilteredSkills(skills, { searchQuery, sourceFilter: 'plugins' });
  const codexSkills = useFilteredSkills(skills, { searchQuery, sourceFilter: 'codex' });
  const openclawSkills = useFilteredSkills(skills, { searchQuery, sourceFilter: 'skills' });

  // 按平台分组
  const platformGroups = PLATFORM_AGENTS.map(platform => {
    const platformSkills = platform.id === 'claude-code' ? claudeSkills
      : platform.id === 'codex' ? codexSkills
      : openclawSkills;

    // 按功能分类再分组
    const categoryGroups = FUNCTIONAL_CATEGORIES.map(cat => ({
      ...cat,
      skills: platformSkills.filter(s => s.agentId === cat.id),
    })).filter(g => g.skills.length > 0);

    return {
      ...platform,
      totalSkills: platformSkills.length,
      enabledSkills: platformSkills.filter(s => s.enabled).length,
      categories: categoryGroups,
    };
  });

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">仪表盘</h1>
        <p className="text-muted-foreground">按平台和功能分类查看技能</p>
      </div>

      {/* 总览统计 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">总技能数</p>
          <p className="text-2xl font-bold text-foreground">{skills.length}</p>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">已启用</p>
          <p className="text-2xl font-bold text-green-600">{skills.filter(s => s.enabled).length}</p>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <p className="text-sm text-muted-foreground">平台数</p>
          <p className="text-2xl font-bold text-foreground">{platformGroups.filter(p => p.totalSkills > 0).length}</p>
        </div>
      </div>

      {/* 平台分组 */}
      {platformGroups.map(platform => (
        <div key={platform.id} className="space-y-4">
          {/* 平台头部 */}
          <div
            className="bg-card border rounded-lg p-5 cursor-pointer hover:shadow-md transition-all"
            onClick={() => navigate(`/agent/${platform.id}`)}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: `${platform.color}20` }}
              >
                {platform.icon}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-foreground">{platform.name}</h2>
                <p className="text-sm text-muted-foreground">{platform.description}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-foreground">{platform.totalSkills}</p>
                <p className="text-xs text-muted-foreground">{platform.enabledSkills} 已启用</p>
              </div>
            </div>
            {/* 进度条 */}
            {platform.totalSkills > 0 && (
              <div className="mt-3 w-full bg-muted rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full transition-all"
                  style={{
                    width: `${(platform.enabledSkills / platform.totalSkills) * 100}%`,
                    backgroundColor: platform.color,
                  }}
                />
              </div>
            )}
          </div>

          {/* 功能分类网格 */}
          {platform.categories.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pl-4">
              {platform.categories.map(cat => (
                <div
                  key={cat.id}
                  className="bg-card border rounded-lg p-3 cursor-pointer hover:shadow-sm transition-all hover:border-primary/30"
                  onClick={() => navigate(`/agent/${platform.id}?category=${cat.id}`)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{cat.icon}</span>
                    <span className="text-sm font-medium text-foreground">{cat.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold" style={{ color: cat.color }}>{cat.skills.length}</span>
                    <span className="text-xs text-muted-foreground">
                      {cat.skills.filter(s => s.enabled).length} 启用
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* 最后扫描信息 */}
      {skills.length > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          最后扫描: {new Date(skills[0]?.lastModified || Date.now()).toLocaleString('zh-CN')}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
