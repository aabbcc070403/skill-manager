import React, { useState } from 'react';
import { SkillEntry } from '../../types/skill';
import { useSkillStore } from '../../stores/skillStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { AGENT_COLORS, AGENT_ICONS, PLATFORM_MAP, PLATFORM_NAMES } from '../../types/config';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Dialog from '@radix-ui/react-dialog';

const SkillDetail: React.FC = () => {
  const { skills: rawSkills, agents: rawAgents, toggleSkill, moveSkillToAgent, addTagToSkill, removeTagFromSkill, updateSkillNotes, copySkillToPlatform } =
    useSkillStore();
  const skills = rawSkills || [];
  const agents = rawAgents || [];
  const { selectedSkillId, selectSkill } = useUIStore();

  // 对话框状态
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingPlatform, setPendingPlatform] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  const skill = skills.find((s) => s.id === selectedSkillId);

  if (!skill) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <p>选择一个技能查看详情</p>
      </div>
    );
  }

  const agent = agents.find((a) => a.id === skill.agentId);
  const agentColor = AGENT_COLORS[skill.agentId] || '#64748b';
  const agentIcon = AGENT_ICONS[skill.agentId] || '⚙️';
  const tags = skill.tags || [];
  const triggers = skill.triggers || [];
  const references = skill.references || [];
  const dependencies = skill.dependencies || [];

  // 处理复制技能
  const handleCopySkill = async (targetPlatform: string, overwrite: boolean = false) => {
    try {
      await copySkillToPlatform(skill.id, targetPlatform, overwrite);
    } catch (error: any) {
      const errorMessage = error?.message || String(error);
      if (errorMessage.includes('already exists')) {
        setPendingPlatform(targetPlatform);
        setConfirmDialogOpen(true);
      } else {
        console.error('Copy failed:', error);
      }
    }
  };

  const handleConfirmOverwrite = async () => {
    if (pendingPlatform) {
      await copySkillToPlatform(skill.id, pendingPlatform, true);
      setPendingPlatform(null);
      setConfirmDialogOpen(false);
    }
  };

  // 处理添加标签
  const handleAddTag = () => {
    if (tagInput.trim()) {
      addTagToSkill(skill.id, tagInput.trim());
      setTagInput('');
      setTagDialogOpen(false);
    }
  };

  // 处理更新备注
  const handleUpdateNotes = () => {
    updateSkillNotes(skill.id, notesInput);
    setNotesDialogOpen(false);
  };

  const currentPlatform = PLATFORM_MAP[skill.source] || 'unknown';
  const targetPlatforms = ['claude-code', 'codex', 'openclaw', 'hermes-agent', 'opencode', 'continue', 'cursor'].filter(p => p !== currentPlatform);

  // 处理智能体移动
  const handleMoveToAgent = (targetAgentId: string) => {
    moveSkillToAgent(skill.id, targetAgentId);
  };

  // 处理删除tag
  const handleRemoveTag = (tag: string) => {
    removeTagFromSkill(skill.id, tag);
  };

  return (
    <div className="h-full flex flex-col bg-card border-l border-border">
      {/* 头部 */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-foreground">{skill.name}</h2>
          <button
            onClick={() => selectSkill(null)}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        {/* 智能体信息 */}
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded flex items-center justify-center text-sm"
            style={{ backgroundColor: `${agentColor}20`, color: agentColor }}
          >
            {agentIcon}
          </div>
          <span className="text-sm text-muted-foreground">{agent?.name || '未分配'}</span>
        </div>
      </div>

      {/* 内容 */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* 启用状态 */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-foreground">启用状态</span>
          <button
            onClick={() => toggleSkill(skill.id, !skill.enabled)}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              skill.enabled
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {skill.enabled ? '已启用' : '已禁用'}
          </button>
        </div>

        {/* 描述 */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-foreground mb-2">描述</h3>
          <p className="text-sm text-muted-foreground">{skill.description || '暂无描述'}</p>
        </div>

        {/* 元数据 */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-foreground mb-2">元数据</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">来源:</span>
              <span className="ml-2 text-foreground">{skill.source}</span>
            </div>
            <div>
              <span className="text-muted-foreground">生态系:</span>
              <span className="ml-2 text-foreground">{skill.ecosystem}</span>
            </div>
            {skill.pluginName && (
              <div>
                <span className="text-muted-foreground">插件:</span>
                <span className="ml-2 text-foreground">{skill.pluginName}</span>
              </div>
            )}
            {skill.version && (
              <div>
                <span className="text-muted-foreground">版本:</span>
                <span className="ml-2 text-foreground">{skill.version}</span>
              </div>
            )}
            {skill.author && (
              <div>
                <span className="text-muted-foreground">作者:</span>
                <span className="ml-2 text-foreground">{skill.author}</span>
              </div>
            )}
            {skill.license && (
              <div>
                <span className="text-muted-foreground">许可证:</span>
                <span className="ml-2 text-foreground">{skill.license}</span>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">行数:</span>
              <span className="ml-2 text-foreground">{skill.lineCount}</span>
            </div>
            <div>
              <span className="text-muted-foreground">用户可调用:</span>
              <span className="ml-2 text-foreground">{skill.userInvocable ? '是' : '否'}</span>
            </div>
          </div>
        </div>

        {/* 标签 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foreground">标签</h3>
            <button
              onClick={() => setTagDialogOpen(true)}
              className="text-xs text-primary hover:text-primary/80"
            >
              + 添加标签
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full"
              >
                {tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-foreground"
                >
                  ✕
                </button>
              </span>
            ))}
            {tags.length === 0 && (
              <span className="text-xs text-muted-foreground">暂无标签</span>
            )}
          </div>
        </div>

        {/* 触发关键词 */}
        {triggers.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-foreground mb-2">触发关键词</h3>
            <div className="flex flex-wrap gap-2">
              {triggers.map((trigger) => (
                <span
                  key={trigger}
                  className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded"
                >
                  {trigger}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 依赖关系 */}
        {dependencies.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-foreground mb-2">依赖关系</h3>
            <div className="space-y-1">
              {dependencies.map((dep) => (
                <div key={dep} className="text-xs text-muted-foreground">
                  • {dep}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 引用文件 */}
        {references.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-foreground mb-2">引用文件</h3>
            <div className="space-y-1">
              {references.map((ref) => (
                <div key={ref} className="text-xs text-muted-foreground">
                  📄 {ref}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 备注 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foreground">备注</h3>
            <button
              onClick={() => {
                setNotesInput(skill.notes || '');
                setNotesDialogOpen(true);
              }}
              className="text-xs text-primary hover:text-primary/80"
            >
              编辑
            </button>
          </div>
          <p className="text-sm text-muted-foreground">{skill.notes || '暂无备注'}</p>
        </div>

        {/* 移动到其他智能体 */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-foreground mb-2">移动到其他智能体</h3>
          <div className="grid grid-cols-2 gap-2">
            {agents
              .filter((a) => a.id !== skill.agentId)
              .map((targetAgent) => (
                <button
                  key={targetAgent.id}
                  onClick={() => handleMoveToAgent(targetAgent.id)}
                  className="flex items-center gap-2 px-3 py-2 text-xs bg-muted text-muted-foreground rounded hover:bg-muted/80 transition-colors"
                >
                  <span>{AGENT_ICONS[targetAgent.id] || '⚙️'}</span>
                  <span className="truncate">{targetAgent.name}</span>
                </button>
              ))}
          </div>
        </div>

        {/* 复制到其他平台 */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-foreground mb-2">复制到其他平台</h3>
          <p className="text-xs text-muted-foreground mb-2">
            当前平台: {PLATFORM_NAMES[currentPlatform] || currentPlatform}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {targetPlatforms.map((platform) => (
              <DropdownMenu.Root key={platform}>
                <DropdownMenu.Trigger asChild>
                  <button className="flex items-center gap-2 px-3 py-2 text-xs bg-muted text-muted-foreground rounded hover:bg-muted/80 transition-colors">
                    <span>📋</span>
                    <span className="truncate">{PLATFORM_NAMES[platform]}</span>
                  </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    className="min-w-[120px] bg-popover text-popover-foreground rounded-md shadow-lg border p-1 z-50"
                    sideOffset={5}
                  >
                    <DropdownMenu.Item
                      className="px-2 py-1.5 text-sm cursor-pointer rounded hover:bg-accent hover:text-accent-foreground outline-none"
                      onSelect={() => handleCopySkill(platform)}
                    >
                      确认复制
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ))}
          </div>
        </div>

        {/* 文件路径 */}
        <div>
          <h3 className="text-sm font-medium text-foreground mb-2">文件路径</h3>
          <p className="text-xs text-muted-foreground break-all">{skill.filePath}</p>
        </div>
      </div>

      {/* 添加标签对话框 */}
      <Dialog.Root open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card text-foreground border rounded-lg shadow-lg p-6 w-80 z-50">
            <Dialog.Title className="text-lg font-semibold mb-4">添加标签</Dialog.Title>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="输入标签名称"
              className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-ring"
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setTagDialogOpen(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/90">取消</button>
              <button onClick={handleAddTag} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90">确认</button>
            </div>
            <Dialog.Close asChild>
              <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" aria-label="关闭">✕</button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 编辑备注对话框 */}
      <Dialog.Root open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card text-foreground border rounded-lg shadow-lg p-6 w-96 z-50">
            <Dialog.Title className="text-lg font-semibold mb-4">编辑备注</Dialog.Title>
            <textarea
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="输入备注内容"
              rows={4}
              className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setNotesDialogOpen(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/90">取消</button>
              <button onClick={handleUpdateNotes} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90">保存</button>
            </div>
            <Dialog.Close asChild>
              <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" aria-label="关闭">✕</button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 确认覆盖对话框 */}
      <Dialog.Root open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card text-foreground border rounded-lg shadow-lg p-6 w-80 z-50">
            <Dialog.Title className="text-lg font-semibold mb-4">确认覆盖</Dialog.Title>
            <p className="text-sm text-muted-foreground mb-4">
              技能已存在于目标平台 {pendingPlatform}，是否覆盖？
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmDialogOpen(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm">取消</button>
              <button onClick={handleConfirmOverwrite} className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm">覆盖</button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};

export default SkillDetail;
