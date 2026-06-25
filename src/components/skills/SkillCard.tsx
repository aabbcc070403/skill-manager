import React from 'react';
import { SkillEntry } from '../../types/skill';
import { useSkillStore } from '../../stores/skillStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { AGENT_COLORS, AGENT_ICONS, PLATFORM_MAP, PLATFORM_NAMES } from '../../types/config';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

interface SkillCardProps {
  skill: SkillEntry;
  viewMode: 'grid' | 'list';
}

const SkillCard: React.FC<SkillCardProps> = ({ skill, viewMode }) => {
  const { toggleSkill, copySkillToPlatform } = useSkillStore();
  const { selectSkill, selectedSkillId, selectedSkillIds, toggleSkillSelection } = useUIStore();

  const isSelected = selectedSkillId === skill.id;
  const isSelectedForBatch = selectedSkillIds.includes(skill.id);
  const agentColor = AGENT_COLORS[skill.agentId] || '#64748b';
  const agentIcon = AGENT_ICONS[skill.agentId] || '⚙️';
  const tags = skill.tags || [];

  // 处理复制技能
  const handleCopySkill = async (targetPlatform: string, overwrite: boolean = false) => {
    try {
      await copySkillToPlatform(skill.id, targetPlatform, overwrite);
    } catch (error: any) {
      const errorMessage = error?.message || String(error);
      if (errorMessage.includes('already exists')) {
        const shouldOverwrite = window.confirm(
          `技能已存在于目标平台，是否覆盖？\n\n目标平台: ${targetPlatform}`
        );
        if (shouldOverwrite) {
          await copySkillToPlatform(skill.id, targetPlatform, true);
        }
      } else {
        console.error('Copy failed:', error);
      }
    }
  };

  const currentPlatform = PLATFORM_MAP[skill.source] || 'unknown';
  const targetPlatforms = ['claude-code', 'codex', 'openclaw', 'hermes-agent', 'opencode', 'continue', 'cursor'].filter(p => p !== currentPlatform);

  // 处理点击
  const handleClick = () => {
    selectSkill(skill.id);
  };

  // 处理启用/禁用切换
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSkill(skill.id, !skill.enabled);
  };

  // 截断描述文本
  const truncateDescription = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (viewMode === 'grid') {
    return (
      <div
        onClick={handleClick}
        className={cn(
          'relative bg-card border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md',
          isSelected
            ? 'border-primary ring-2 ring-primary/20'
            : 'border-border hover:border-primary/50'
        )}
      >
        {/* 批量选择复选框 */}
        <div className="absolute top-2 left-2 z-10">
          <input
            type="checkbox"
            checked={isSelectedForBatch}
            onChange={(e) => { e.stopPropagation(); toggleSkillSelection(skill.id); }}
            onClick={(e) => e.stopPropagation()}
            aria-label={`选择技能 ${skill.name}`}
            className="w-4 h-4 rounded border-gray-300"
          />
        </div>

        {/* 操作按钮区域 */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          {/* 复制到...下拉菜单 */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                onClick={(e) => e.stopPropagation()}
                className="w-6 h-6 rounded-full flex items-center justify-center transition-colors bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                title="复制到其他平台"
              >
                📋
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="min-w-[160px] bg-popover text-popover-foreground rounded-md shadow-lg border p-1 z-50"
                sideOffset={5}
              >
                <DropdownMenu.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                  复制到...
                </DropdownMenu.Label>
                <DropdownMenu.Separator className="h-px bg-border my-1" />
                {targetPlatforms.map((platform) => (
                  <DropdownMenu.Item
                    key={platform}
                    className="px-2 py-1.5 text-sm cursor-pointer rounded hover:bg-accent hover:text-accent-foreground outline-none"
                    onSelect={() => handleCopySkill(platform)}
                  >
                    {PLATFORM_NAMES[platform]}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          {/* 启用/禁用开关 */}
          <button
            onClick={handleToggle}
            className={cn(
              'w-6 h-6 rounded-full flex items-center justify-center transition-colors',
              skill.enabled
                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
            )}
          >
            {skill.enabled ? '✓' : '✕'}
          </button>
        </div>

        {/* 智能体图标 */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mb-3"
          style={{ backgroundColor: `${agentColor}20`, color: agentColor }}
        >
          {agentIcon}
        </div>

        {/* 技能名称 */}
        <h3 className="font-semibold text-foreground mb-2 pr-8">{skill.name}</h3>

        {/* 描述 */}
        <p className="text-sm text-muted-foreground mb-3">
          {truncateDescription(skill.description, 100)}
        </p>

        {/* 标签 */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* 元数据 */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{skill.lineCount} 行</span>
          <span>{new Date(skill.lastModified).toLocaleDateString('zh-CN')}</span>
        </div>
      </div>
    );
  }

  // 列表视图
  return (
    <div
      onClick={handleClick}
      className={cn(
        'flex items-center gap-4 p-4 bg-card border rounded-lg cursor-pointer transition-all hover:shadow-sm',
        isSelected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border hover:border-primary/50'
      )}
    >
      {/* 批量选择复选框 */}
      <input
        type="checkbox"
        checked={isSelectedForBatch}
        onChange={(e) => { e.stopPropagation(); toggleSkillSelection(skill.id); }}
        onClick={(e) => e.stopPropagation()}
        aria-label={`选择技能 ${skill.name}`}
        className="w-4 h-4 rounded border-gray-300 flex-shrink-0"
      />

      {/* 启用/禁用开关 */}
      <button
        onClick={handleToggle}
        aria-label={skill.enabled ? `禁用技能 ${skill.name}` : `启用技能 ${skill.name}`}
        className={cn(
          'w-6 h-6 rounded-full flex items-center justify-center transition-colors flex-shrink-0',
          skill.enabled
            ? 'bg-green-100 text-green-600 hover:bg-green-200'
            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
        )}
      >
        {skill.enabled ? '✓' : '✕'}
      </button>

      {/* 智能体图标 */}
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
        style={{ backgroundColor: `${agentColor}20`, color: agentColor }}
      >
        {agentIcon}
      </div>

      {/* 技能信息 */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground truncate">{skill.name}</h3>
        <p className="text-sm text-muted-foreground truncate">
          {truncateDescription(skill.description, 150)}
        </p>
      </div>

      {/* 标签 */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 flex-shrink-0">
          {tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 复制到...下拉菜单 */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            onClick={(e) => e.stopPropagation()}
            className="w-6 h-6 rounded-full flex items-center justify-center transition-colors flex-shrink-0 bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            title="复制到其他平台"
          >
            📋
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="min-w-[160px] bg-popover text-popover-foreground rounded-md shadow-lg border p-1 z-50"
            sideOffset={5}
          >
            <DropdownMenu.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              复制到...
            </DropdownMenu.Label>
            <DropdownMenu.Separator className="h-px bg-border my-1" />
            {targetPlatforms.map((platform) => (
              <DropdownMenu.Item
                key={platform}
                className="px-2 py-1.5 text-sm cursor-pointer rounded hover:bg-accent hover:text-accent-foreground outline-none"
                onSelect={() => handleCopySkill(platform)}
              >
                {PLATFORM_NAMES[platform]}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* 元数据 */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-shrink-0">
        <span>{skill.lineCount} 行</span>
        <span>{new Date(skill.lastModified).toLocaleDateString('zh-CN')}</span>
      </div>
    </div>
  );
};

export default React.memo(SkillCard);
