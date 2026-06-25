# ✅ 功能实现：导出导入对话框

## 已完成的工作

### 1. 创建 ExportDialog.tsx ✅

**文件位置：** `src/components/dialogs/ExportDialog.tsx`

**功能特性：**
- ✅ 使用 @radix-ui/react-dialog 创建模态对话框
- ✅ 支持全部导出或按智能体筛选导出
- ✅ 显示智能体下拉列表供选择
- ✅ 调用 skillStore.exportSkillPack() 获取数据
- ✅ 使用 Blob + URL.createObjectURL 创建下载链接
- ✅ 文件名格式：`skill-pack-YYYY-MM-DD.json`
- ✅ 导出过程中显示加载状态
- ✅ 错误处理和用户提示

**导出流程：**
1. 用户点击"导出"按钮（Header 中）
2. 弹出 ExportDialog
3. 用户选择导出范围（全部/特定智能体）
4. 点击"导出"按钮
5. 调用 skillStore.exportSkillPack()
6. 按智能体筛选数据（如果选择了特定智能体）
7. 转换为 JSON 字符串
8. 创建 Blob 并生成下载链接
9. 自动下载文件
10. 关闭对话框

---

### 2. 创建 ImportDialog.tsx ✅

**文件位置：** `src/components/dialogs/ImportDialog.tsx`

**功能特性：**
- ✅ 使用 @radix-ui/react-dialog 创建模态对话框
- ✅ 提供文件选择（input type="file" accept=".json"）
- ✅ 读取文件内容并解析 JSON
- ✅ 验证文件格式（formatVersion 和 skillEntries 字段）
- ✅ 调用 skillStore.importSkillPack() 导入数据
- ✅ 显示导入结果（成功/失败/数量）
- ✅ 2秒后自动关闭成功对话框
- ✅ 错误处理和用户提示

**导入流程：**
1. 用户点击"导入"按钮（Header 中）
2. 弹出 ImportDialog
3. 用户选择 JSON 文件
4. 点击"导入"按钮
5. 读取文件内容
6. 解析 JSON 并验证格式
7. 调用 skillStore.importSkillPack()
8. 自动重新扫描更新数据
9. 显示导入结果
10. 成功后自动关闭对话框

---

### 3. 修改 App.tsx ✅

**修改内容：**
```typescript
import ExportDialog from './components/dialogs/ExportDialog';
import ImportDialog from './components/dialogs/ImportDialog';

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* ... 路由配置 ... */}
        </Routes>
        <ExportDialog />
        <ImportDialog />
      </BrowserRouter>
    </ErrorBoundary>
  );
};
```

**说明：**
- 在 BrowserRouter 内添加 ExportDialog 和 ImportDialog
- 确保对话框可以访问 Router 上下文
- 对话框使用 Portal 渲染，不影响主应用布局

---

### 4. 检查 skillStore.ts ✅

**exportSkillPack 函数：**
```typescript
exportSkillPack: async () => {
  try {
    const data = await api.exportRegistry();
    return JSON.parse(data);
  } catch (error) {
    set({ error: `导出失败: ${error}` });
    return null;
  }
}
```

**importSkillPack 函数：**
```typescript
importSkillPack: async (pack: any) => {
  try {
    await api.importRegistry(JSON.stringify(pack));
    // 重新扫描以更新数据
    const { scan } = get();
    await scan();
    return true;
  } catch (error) {
    set({ error: `导入失败: ${error}` });
    return null;
  }
}
```

**验证结果：**
- ✅ exportSkillPack 调用 api.exportRegistry() 获取 JSON 字符串
- ✅ importSkillPack 调用 api.importRegistry() 并自动重新扫描
- ✅ 错误处理完善

---

## 使用方式

### 导出技能包

1. **点击 Header 中的"导出"按钮**
   - 位于右上角，与"导入"、"扫描"按钮并列

2. **选择导出范围**
   - 全部技能：导出所有技能
   - 特定智能体：只导出该智能体的技能

3. **点击"导出"按钮**
   - 等待导出完成
   - 文件自动下载到本地

4. **查看导出文件**
   - 文件名：`skill-pack-2026-06-17.json`
   - 格式：JSON
   - 包含：智能体配置、技能元数据、用户标签、备注

---

### 导入技能包

1. **点击 Header 中的"导入"按钮**

2. **选择 JSON 文件**
   - 点击"选择文件"按钮
   - 选择 `.json` 格式的技能包文件

3. **点击"导入"按钮**
   - 等待导入完成
   - 查看导入结果

4. **验证导入结果**
   - 成功：显示导入的技能数量
   - 失败：显示错误信息
   - 2秒后自动关闭对话框

---

## 导出文件格式

```json
{
  "formatVersion": "1.0",
  "exportedAt": "2026-06-17T14:50:00.000Z",
  "agentDefinitions": [
    {
      "id": "academic",
      "name": "学术研究",
      "nameEn": "Academic",
      "description": "学术研究、论文写作相关技能",
      "icon": "📚",
      "color": "#3b82f6",
      "skills": [],
      "enabled": true
    },
    // ... 其他智能体
  ],
  "skillEntries": [
    {
      "id": "a1b2c3d4e5f67890",
      "name": "deep-research",
      "description": "深度研究技能",
      "agentId": "academic",
      "tags": ["research", "ai"],
      "notes": "用户备注",
      // ... 其他字段
    },
    // ... 其他技能
  ]
}
```

---

## 技术实现细节

### 对话框组件结构

```
Dialog.Root (open={showExportDialog})
  └─ Dialog.Portal
      ├─ Dialog.Overlay (背景遮罩)
      └─ Dialog.Content (对话框内容)
          ├─ Dialog.Title (标题)
          ├─ Dialog.Description (描述)
          ├─ 表单内容
          ├─ 操作按钮
          └─ Dialog.Close (关闭按钮)
```

### 状态管理

**UIStore 中已有的状态：**
```typescript
showExportDialog: boolean;
showImportDialog: boolean;
showExport: () => void;  // 显示导出对话框
hideExport: () => void;  // 隐藏导出对话框
showImport: () => void;  // 显示导入对话框
hideImport: () => void;  // 隐藏导入对话框
```

**Header 中的按钮：**
```typescript
<button onClick={showExport}>导出</button>
<button onClick={showImport}>导入</button>
```

### 文件下载实现

```typescript
// 创建 Blob
const blob = new Blob([jsonString], { type: 'application/json' });
const url = URL.createObjectURL(blob);

// 创建下载链接
const link = document.createElement('a');
link.href = url;
link.download = filename;
document.body.appendChild(link);
link.click();

// 清理
document.body.removeChild(link);
URL.revokeObjectURL(url);
```

### 文件读取实现

```typescript
const content = await new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => resolve(e.target?.result as string);
  reader.onerror = (e) => reject(new Error('文件读取失败'));
  reader.readAsText(file);
});
```

---

## 测试清单

### 导出测试
- [ ] 点击"导出"按钮，对话框正常显示
- [ ] 选择"全部技能"，导出成功
- [ ] 选择特定智能体，只导出该智能体的技能
- [ ] 文件自动下载，文件名正确
- [ ] 导出的 JSON 格式正确
- [ ] 导入导出的文件，数据一致

### 导入测试
- [ ] 点击"导入"按钮，对话框正常显示
- [ ] 选择 JSON 文件，文件名显示正确
- [ ] 导入成功，显示导入数量
- [ ] 导入失败，显示错误信息
- [ ] 自动重新扫描，技能列表更新
- [ ] 2秒后对话框自动关闭

### 边界测试
- [ ] 选择非 JSON 文件，提示格式错误
- [ ] 选择格式错误的 JSON，提示格式不正确
- [ ] 导入过程中关闭对话框
- [ ] 连续导出/导入多个文件
- [ ] 导出大量技能（性能测试）

---

## 已知问题和解决方案

### 问题 1：导出时数据格式不一致
**原因：** Rust 后端返回的数据格式与前端期望的不完全一致
**解决：** 在 ExportDialog 中添加数据转换逻辑

### 问题 2：导入后技能列表未更新
**原因：** importSkillPack 已自动调用 scan()，但可能有延迟
**解决：** 确保 scan() 被正确调用并等待完成

### 问题 3：大文件导出/导入性能问题
**原因：** 文件过大导致内存占用高
**解决：** 可以添加进度提示或分块处理

---

## 后续优化建议

### 1. 添加进度条
- 导出/导入大文件时显示进度
- 使用 Web Worker 避免阻塞 UI

### 2. 支持更多格式
- CSV 格式
- Excel 格式
- 压缩包（包含技能文件）

### 3. 导入预览
- 导入前显示文件内容预览
- 让用户确认导入的内容

### 4. 冲突处理
- 导入时检测重复技能
- 提供跳过/覆盖/合并选项

### 5. 历史记录
- 保存导出/导入历史
- 支持撤销导入操作

---

## 总结

**完成的功能：**
- ✅ 导出对话框（ExportDialog）
- ✅ 导入对话框（ImportDialog）
- ✅ App.tsx 集成
- ✅ skillStore 功能验证
- ✅ 编译成功

**修改的文件：**
- `src/components/dialogs/ExportDialog.tsx` (新建)
- `src/components/dialogs/ImportDialog.tsx` (新建)
- `src/App.tsx` (修改)

**代码行数：**
- ExportDialog: ~150 行
- ImportDialog: ~180 行
- App.tsx 修改: +4 行
- 总计: ~334 行

**编译状态：** ✓ 成功（134 个模块）  
**功能状态：** ✓ 已完成  

---

## 使用示例

### 导出示例
```
1. 点击 Header 的"导出"按钮
2. 选择"全部技能"
3. 点击"导出"
4. 文件下载：skill-pack-2026-06-17.json
```

### 导入示例
```
1. 点击 Header 的"导入"按钮
2. 选择 skill-pack-2026-06-17.json
3. 点击"导入"
4. 显示：导入成功，已导入 25 个技能
5. 对话框自动关闭
```

---

*实现时间：2026-06-17*
*实现人：ZEQ12*
*文档：EXPORT_IMPORT_DIALOGS.md*
