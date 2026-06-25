import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSkillStore } from '../../stores/skillStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { PLATFORM_AGENTS } from '../../types/config';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { skills } = useSkillStore();
  const { selectedAgentId, selectAgent } = useUIStore();

  // 按平台统计
  const getPlatformCount = (platformId: string) => {
    return skills.filter(s => {
      if (platformId === 'claude-code') return s.source === 'plugins';
      if (platformId === 'codex') return s.source === 'codex';
      return s.source === 'skills';
    }).length;
  };

  const handleAgentClick = (agentId: string) => {
    selectAgent(agentId);
    navigate(`/agent/${agentId}`);
  };

  const handleAllSkillsClick = () => {
    selectAgent(null);
    navigate('/skills');
  };

  const handleDashboardClick = () => {
    selectAgent(null);
    navigate('/');
  };

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Skill Manager</h1>
        <p className="text-xs text-muted-foreground mt-1">技能管理工具</p>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 overflow-y-auto p-2">
        <button
          onClick={handleDashboardClick}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
            location.pathname === '/'
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          <span className="text-lg">📊</span>
          <span>仪表盘</span>
        </button>

        <button
          onClick={handleAllSkillsClick}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors mt-1',
            location.pathname === '/skills'
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          <span className="text-lg">📦</span>
          <span>所有技能</span>
          <span className="ml-auto text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            {skills.length}
          </span>
        </button>

        <div className="my-4 border-t border-border" />

        {/* 平台智能体 */}
        <div className="px-3 mb-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            智能体
          </h3>
        </div>

        <div className="space-y-1">
          {PLATFORM_AGENTS.map(agent => {
            const count = getPlatformCount(agent.id);
            const isSelected = selectedAgentId === agent.id;

            return (
              <button
                key={agent.id}
                onClick={() => handleAgentClick(agent.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  isSelected
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <span className="text-lg">{agent.icon}</span>
                <span className="flex-1 text-left truncate">{agent.name}</span>
                <span className="text-xs text-muted-foreground">{count}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 底部 */}
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground">
          <p>总计: {skills.length} 个技能</p>
          <p>已启用: {skills.filter(s => s.enabled).length} 个</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
