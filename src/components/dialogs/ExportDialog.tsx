import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useUIStore } from '../../stores/uiStore';
import { useSkillStore } from '../../stores/skillStore';

const ExportDialog: React.FC = () => {
  const { showExportDialog, hideExport } = useUIStore();
  const { exportSkillPack, agents } = useSkillStore();
  const [selectedAgent, setSelectedAgent] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setExportError(null);

      // 获取导出数据
      const pack = await exportSkillPack();

      if (!pack) {
        setExportError('无法获取数据');
        return;
      }

      // 按智能体筛选
      let filteredPack = pack;
      if (selectedAgent !== 'all') {
        filteredPack = {
          ...pack,
          skillEntries: pack.skillEntries?.filter(
            (entry: any) => entry.agentId === selectedAgent
          ) || [],
        };
      }

      // 转换为 JSON 字符串
      const jsonString = JSON.stringify(filteredPack, null, 2);

      // 创建 Blob 并下载
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      // 生成文件名
      const date = new Date().toISOString().split('T')[0];
      const filename = `skill-pack-${date}.json`;

      // 创建下载链接
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();

      // 清理
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      hideExport();
    } catch (error) {
      console.error('Export failed:', error);
      setExportError(`导出失败: ${error}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog.Root open={showExportDialog} onOpenChange={hideExport}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card border rounded-lg shadow-lg p-6 w-96 z-50">
          <Dialog.Title className="text-lg font-semibold text-foreground mb-4">
            导出技能包
          </Dialog.Title>

          <Dialog.Description className="text-sm text-muted-foreground mb-4">
            选择要导出的技能范围
          </Dialog.Description>

          {/* 导出错误提示 */}
          {exportError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
              <p className="text-sm text-red-800">{exportError}</p>
            </div>
          )}

          {/* 导出选项 */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                导出范围
              </label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">全部技能</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-muted p-3 rounded-md">
              <p className="text-xs text-muted-foreground">
                导出内容包括：
              </p>
              <ul className="text-xs text-muted-foreground mt-1 list-disc list-inside">
                <li>智能体配置</li>
                <li>技能元数据</li>
                <li>用户标签和备注</li>
              </ul>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <button
              onClick={hideExport}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/90 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isExporting ? (
                <>
                  <span className="animate-spin inline-block mr-2">⏳</span>
                  导出中...
                </>
              ) : (
                '导出'
              )}
            </button>
          </div>

          {/* 关闭按钮 */}
          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="关闭"
            >
              ✕
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ExportDialog;
