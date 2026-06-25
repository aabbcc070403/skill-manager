# Skill Manager 前端代码审核提示词

## 项目背景

Tauri v2 桌面应用，技术栈：React 18 + TypeScript + Vite + Tailwind CSS + Zustand + Radix UI。
项目路径：`D:\Users\ZEQ12\skill-manager`
源码目录：`src/`

## 审核维度

### 1. TypeScript 类型安全

- 检查所有 `any` 类型的使用，评估是否可以替换为具体类型
- 检查 `as any` 和 `as unknown` 类型断言，确认是否有更好的类型方案
- 检查接口/类型定义是否完整，是否有缺失的字段
- 检查泛型使用是否正确
- 检查可选链 `?.` 和空值合并 `??` 是否在所有必要位置使用
- 检查枚举或联合类型是否使用了 `as const`

### 2. React 最佳实践

- 检查 useEffect 的依赖数组是否完整且正确
- 检查是否有内存泄漏风险（未清理的定时器、订阅、事件监听）
- 检查组件是否正确使用了 memo/useMemo/useCallback
- 检查事件处理函数是否在渲染中创建了不必要的闭包
- 检查条件渲染是否有潜在的 null/undefined 问题
- 检查列表渲染是否有稳定的 key（不使用 index 作为 key）
- 检查自定义 Hook 是否遵循 Hook 规则

### 3. Zustand Store 设计

- 检查 store 的状态结构是否合理，是否有不必要的嵌套
- 检查异步操作是否有完整的 loading/error 状态管理
- 检查 store 方法是否有竞态条件风险
- 检查是否有不必要的 re-render（selector 是否精确）
- 检查错误处理：catch 块是否 re-throw 以便组件层捕获
- 检查 store 之间是否有循环依赖

### 4. Tailwind CSS 样式

- 检查是否使用了主题变量（text-foreground, bg-card 等）而非硬编码颜色
- 检查暗色/亮色主题兼容性
- 检查响应式断点使用是否一致（sm/md/lg/xl）
- 检查是否有重复的样式组合可以提取为 @apply 或组件
- 检查 z-index 使用是否有冲突
- 检查 overflow 处理是否正确

### 5. 错误处理

- 检查所有 async 操作是否有 try/catch
- 检查 Tauri invoke 调用是否有错误处理
- 检查错误信息是否对用户友好
- 检查是否有全局错误边界
- 检查网络请求失败时的降级策略

### 6. 性能

- 检查是否有不必要的组件重渲染
- 检查大列表是否使用了虚拟滚动
- 检查是否有昂贵的计算没有 memo 化
- 检查图片/资源是否有懒加载
- 检查 bundle size 是否有优化空间（动态导入等）

### 7. 安全

- 检查用户输入是否有 XSS 风险
- 检查 Tauri invoke 的参数是否有注入风险
- 检查文件路径操作是否有路径遍历风险
- 检查敏感信息是否暴露在前端代码中

### 8. 代码组织

- 检查文件/目录结构是否合理
- 检查导入路径是否使用了别名（@/）
- 检查是否有循环依赖
- 棣检查是否有死代码（未使用的导入、变量、函数）
- 检查命名是否一致（camelCase for variables/functions, PascalCase for components）

### 9. Tauri 特定

- 检查 Tauri invoke 调用是否正确使用了 invoke('command_name', { args })
- 检查 Tauri 事件监听是否有清理
- 检查文件系统操作是否使用了 Tauri API 而非 Node.js fs
- 检查窗口管理是否正确

### 10. 可访问性 (a11y)

- 检查交互元素是否有 aria-label
- 检查键盘导航是否可用
- 检查颜色对比度是否足够
- 检查表单元素是否有 label

## 输出格式

请按以下格式输出审核结果：

```
## 审核报告

### 严重问题 (必须修复)
- [文件:行号] 问题描述 → 修复建议

### 中等问题 (建议修复)
- [文件:行号] 问题描述 → 修复建议

### 轻微问题 (可选修复)
- [文件:行号] 问题描述 → 修复建议

### 代码质量评分
- 类型安全: X/10
- React 模式: X/10
- 样式一致性: X/10
- 错误处理: X/10
- 性能: X/10
- 总体: X/10
```

## 重点审核文件

按优先级排序：
1. `src/stores/skillStore.ts` — 核心状态管理
2. `src/stores/uiStore.ts` — UI 状态管理
3. `src/pages/AllSkillsPage.tsx` — 主页面逻辑最复杂
4. `src/pages/AgentPage.tsx` — 智能体页面
5. `src/pages/DashboardPage.tsx` — 仪表盘
6. `src/components/skills/SkillCard.tsx` — 技能卡片组件
7. `src/components/skills/SkillDetail.tsx` — 技能详情
8. `src/components/layout/Header.tsx` — 头部导航
9. `src/components/dialogs/ExportDialog.tsx` — 导出对话框
10. `src/components/dialogs/ImportDialog.tsx` — 导入对话框
11. `src/api/tauri.ts` — Tauri API 封装
12. `src/types/skill.ts` — 类型定义
13. `src/types/config.ts` — 配置常量
14. `src/App.tsx` — 路由配置
15. `src/core/scanner.ts` — 扫描器（浏览器端不适用，检查是否有残留）
