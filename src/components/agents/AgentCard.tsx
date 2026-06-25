import React from 'react';
import { Agent } from '../../types/skill';
import { useSkillStore } from '../../stores/skillStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { AGENT_COLORS, AGENT_ICONS } from '../../types/config';
import { useNavigate } from 'react-router-dom';

interface AgentCardProps {
  agent: Agent;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent }) => {
  const navigate = useNavigate();
  const { skills } = useSkillStore();
  const { selectAgent, openAgentEditor } = useUIStore();

  // 计算该智能体的skill统计
  const agentSkills = skills.filter((skill) => skill.agentId === agent.id);
  const totalSkills = agentSkills.length;
  const enabledSkills = agentSkills.filter((skill) => skill.enabled).length;

  const agentColor = AGENT_COLORS[agent.id] || '#64748b';
  const agentIcon = AGENT_ICONS[agent.id] || '⚙️';

  // 处理点击
  const handleClick = () => {
    selectAgent(agent.id);
    navigate(`/agent/${agent.id}`);
  };

  // 处理编辑
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    openAgentEditor(agent.id);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        'bg-card border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md',
        'hover:border-primary/50'
      )}
    >
      {/* 头部：图标和编辑按钮 */}
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${agentColor}20`, color: agentColor }}
        >
          {agentIcon}
        </div>
        <button
          onClick={handleEdit}
          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
      </div>

      {/* 智能体名称 */}
      <h3 className="font-semibold text-foreground mb-1">{agent.name}</h3>

      {/* 描述 */}
      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
        {agent.description}
      </p>

      {/* 统计信息 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{totalSkills}</span>
          <span className="text-xs text-muted-foreground">个技能</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs text-muted-foreground">{enabledSkills} 已启用</span>
        </div>
      </div>

      {/* 进度条 */}
      {totalSkills > 0 && (
        <div className="mt-3">
          <div className="w-full bg-muted rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full transition-all"
              style={{
                width: `${(enabledSkills / totalSkills) * 100}%`,
                backgroundColor: agentColor,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentCard;
