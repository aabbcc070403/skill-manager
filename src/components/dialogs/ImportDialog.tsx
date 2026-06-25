import React, { useState, useRef, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useUIStore } from '../../stores/uiStore';
import { useSkillStore } from '../../stores/skillStore';

const ImportDialog: React.FC = () => {
  const { showImportDialog, hideImport } = useUIStore();
  const { importSkillPack } = useSkillStore();
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    imported?: number;
    skipped?: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleImport = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setResult({
        success: false,
        message: '请选择一个 JSON 文件',
      });
      return;
    }

    // 验证文件类型
    if (!file.name.endsWith('.json')) {
      setResult({
        success: false,
        message: '请选择 JSON 格式的文件',
      });
      return;
    }

    try {
      setIsImporting(true);
      setResult(null);

      // 读取文件内容
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (e) => reject(new Error('文件读取失败'));
        reader.readAsText(file);
      });

      // 解析 JSON
      let pack;
      try {
        pack = JSON.parse(content);
      } catch (e) {
        setResult({
          success: false,
          message: 'JSON 格式错误，请检查文件内容',
        });
        return;
      }

      // 验证格式
      if (!pack.formatVersion || !pack.skillEntries) {
        setResult({
          success: false,
          message: '文件格式不正确，缺少必要字段',
        });
        return;
      }

      // 执行导入
      const importResult = await importSkillPack(pack);

      if (importResult) {
        setResult({
          success: true,
          message: '导入成功',
          imported: pack.skillEntries?.length || 0,
          skipped: 0,
        });

        // 2秒后自动关闭
        timerRef.current = setTimeout(() => {
          hideImport();
          setResult(null);
        }, 2000);
      } else {
        setResult({
          success: false,
          message: '导入失败，请查看控制台日志',
        });
      }
    } catch (error) {
      console.error('Import failed:', error);
      setResult({
        success: false,
        message: `导入失败: ${error}`,
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    hideImport();
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <Dialog.Root open={showImportDialog} onOpenChange={handleClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card border rounded-lg shadow-lg p-6 w-96 z-50">
          <Dialog.Title className="text-lg font-semibold text-foreground mb-4">
            导入技能包
          </Dialog.Title>

          <Dialog.Description className="text-sm text-muted-foreground mb-4">
            选择要导入的 JSON 文件
          </Dialog.Description>

          {/* 文件选择 */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                选择文件
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={() => setResult(null)}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring file:mr-4 file:py-0 file:px-0 file:border-0 file:text-sm file:font-medium file:bg-transparent file:text-foreground"
              />
            </div>

            <div className="bg-muted p-3 rounded-md">
              <p className="text-xs text-muted-foreground">
                支持的格式：
              </p>
              <ul className="text-xs text-muted-foreground mt-1 list-disc list-inside">
                <li>JSON 格式的技能包</li>
                <li>包含 formatVersion 和 skillEntries 字段</li>
                <li>智能体会自动合并（避免重复）</li>
              </ul>
            </div>

            {/* 导入结果 */}
            {result && (
              <div
                className={`p-3 rounded-md ${
                  result.success
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                <p
                  className={`text-sm font-medium ${
                    result.success ? 'text-green-800' : 'text-red-800'
                  }`}
                >
                  {result.message}
                </p>
                {result.imported !== undefined && (
                  <p className="text-xs text-green-700 mt-1">
                    已导入 {result.imported} 个技能
                    {result.skipped !== undefined && result.skipped > 0 && (
                      <span>，跳过 {result.skipped} 个重复</span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/90 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleImport}
              disabled={isImporting}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isImporting ? (
                <>
                  <span className="animate-spin inline-block mr-2">⏳</span>
                  导入中...
                </>
              ) : (
                '导入'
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

export default ImportDialog;
