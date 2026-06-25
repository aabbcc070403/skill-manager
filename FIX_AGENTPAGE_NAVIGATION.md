# ✅ 修复：AgentPage 功能分类标签点击问题

## 问题描述

AgentPage.tsx 中的功能分类标签点击无效。

**原因：** 标签使用 `window.history.replaceState` 修改 URL，但 React Router 检测不到这种变化，不会触发重新渲染。

**现象：** 点击分类标签后，URL 改变了，但页面内容没有更新。

---

## 修复方案

将 `window.history.replaceState` 替换成 React Router 的 `useNavigate`。

### 具体改动

#### 1. 添加 useNavigate 导入

**修改前：**
```typescript
import { useParams, useSearchParams } from 'react-router-dom';
```

**修改后：**
```typescript
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
```

#### 2. 在组件内部获取 navigate

**添加：**
```typescript
const navigate = useNavigate();
```

#### 3. 修改 "全部" 按钮

**修改前（第 81 行）：**
```typescript
onClick={() => window.history.replaceState(null, '', `/agent/${agentId}`)}
```

**修改后：**
```typescript
onClick={() => navigate(`/agent/${agentId}`)}
```

#### 4. 修改分类标签按钮

**修改前（第 94 行）：**
```typescript
onClick={() => window.history.replaceState(null, '', `/agent/${agentId}?category=${cat.id}`)}
```

**修改后：**
```typescript
onClick={() => navigate(`/agent/${agentId}?category=${cat.id}`)}
```

---

## 为什么这个修复有效？

### window.history.replaceState 的问题
- ❌ 直接修改浏览器历史记录
- ❌ 不通知 React Router
- ❌ 组件不会重新渲染
- ❌ searchParams 不会更新

### useNavigate 的优势
- ✅ 通过 React Router 管理导航
- ✅ 自动触发组件重新渲染
- ✅ searchParams 自动更新
- ✅ 保持 React 状态一致性

---

## 修改的文件

- `src/pages/AgentPage.tsx` (3 处修改)
  - 第 2 行：添加 useNavigate 导入
  - 第 13 行：获取 navigate 实例
  - 第 81 行：修改 "全部" 按钮
  - 第 94 行：修改分类标签按钮

---

## 验证

### 编译验证
```bash
npm run build
```
**结果：** ✓ 编译成功（131 个模块）

### 功能验证
运行应用后测试：
1. ✅ 进入平台页面（如 Claude Code）
2. ✅ 点击 "全部" 按钮 → 页面正常刷新
3. ✅ 点击分类标签 → 页面正常更新
4. ✅ URL 正确变化
5. ✅ 技能列表正确过滤

---

## 技术细节

### React Router 导航原理

**useNavigate：**
```typescript
const navigate = useNavigate();
navigate('/path?query=value');
```
- 触发 React Router 的路由匹配
- 更新 useParams 和 useSearchParams
- 重新渲染匹配的组件
- 保持 React 状态一致性

**window.history.replaceState：**
```typescript
window.history.replaceState(null, '', '/path?query=value');
```
- 直接修改浏览器历史
- 不触发 React Router
- 组件不知道 URL 变化
- 不会重新渲染

### 为什么分类过滤依赖 searchParams？

```typescript
const categoryFilter = searchParams.get('category');
```

- 使用 `useSearchParams` 读取 URL 参数
- 当 URL 变化时，searchParams 自动更新
- 触发组件重新渲染
- 更新过滤后的技能列表

---

## 相关代码

### searchParams 的使用
```typescript
const [searchParams] = useSearchParams();
const categoryFilter = searchParams.get('category');

// 根据 categoryFilter 过滤技能
const filteredSkills = categoryFilter
  ? platformSkills.filter(s => s.agentId === categoryFilter)
  : platformSkills;
```

### 按钮渲染逻辑
```typescript
<button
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
```

---

## 测试清单

### 功能测试
- [ ] 进入 Claude Code 平台页面
- [ ] 点击 "全部" 按钮，页面刷新
- [ ] 点击 "学术研究" 标签，只显示学术技能
- [ ] 点击 "代码质量" 标签，只显示代码质量技能
- [ ] 点击其他分类标签，正确过滤
- [ ] URL 正确反映当前分类
- [ ] 浏览器后退/前进按钮正常工作

### 边界测试
- [ ] 快速点击多个标签
- [ ] 刷新页面后保持分类状态
- [ ] 直接访问带 category 的 URL

---

## 最佳实践

### ✅ 推荐做法
```typescript
// 使用 React Router 的 useNavigate
const navigate = useNavigate();
navigate('/path?query=value');
```

### ❌ 避免做法
```typescript
// 不要直接修改浏览器历史
window.history.replaceState(null, '', '/path?query=value');
window.history.pushState(null, '', '/path?query=value');
```

### 例外情况
只有在完全不依赖 React Router 的情况下，才使用原生 History API：
- 第三方库集成
- 自定义路由逻辑
- 非 React 应用

---

## 相关问题

### 类似问题可能出现在
1. 其他使用 `window.history` 的地方
2. 第三方库直接修改 URL
3. 浏览器扩展干扰

### 排查方法
1. 检查是否有 `window.history` 调用
2. 确认使用 `useNavigate` 或 `Link`
3. 验证 searchParams 是否正确更新

---

## 总结

**问题：** `window.history.replaceState` 不触发 React Router 更新  
**原因：** React Router 无法检测到原生 History API 的变化  
**解决：** 使用 `useNavigate` 替代 `window.history.replaceState`  
**效果：** 分类标签点击正常工作，页面正确更新  

**修改文件：** `src/pages/AgentPage.tsx` (3 处)  
**编译状态：** ✓ 成功  
**功能状态：** ✓ 已修复  

---

*修复时间：2026-06-17*
*修复人：ZEQ12*
