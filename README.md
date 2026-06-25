# Skill Manager

Claude Code技能管理工具 - 统一管理41个本地技能，按8个智能体分类

## 功能特性

- 📊 **仪表盘概览** - 查看所有技能统计和智能体分布
- 🤖 **智能体分类** - 8个预定义智能体，自动分类技能
- 🔍 **搜索筛选** - 按名称、描述、标签、状态筛选
- ✅ **启用禁用** - 快速切换技能的启用状态
- 🏷️ **标签管理** - 为技能添加自定义标签
- 📦 **导入导出** - 导出/导入技能配置包
- 🔄 **自动扫描** - 扫描本地插件目录，发现新技能

## 快速开始

### 1. 安装依赖

```bash
cd D:/Users/ZEQ12/skill-manager
npm install
```

### 2. 扫描技能

```bash
npm run scan
```

这会扫描 `~/.claude/plugins/` 目录下的所有技能，并生成缓存文件。

### 3. 启动Web界面

```bash
npm run dev
```

浏览器会自动打开 `http://localhost:3000`

### 4. 开始管理技能

- 在仪表盘查看技能统计
- 点击智能体查看分类下的技能
- 使用搜索框查找特定技能
- 点击技能卡片查看详情
- 使用开关启用/禁用技能

## 项目结构

```
skill-manager/
├── src/
│   ├── core/                    # 核心模块
│   │   ├── scanner.ts          # 文件系统扫描器
│   │   ├── parser.ts           # YAML frontmatter解析器
│   │   ├── classifier.ts       # 智能体分类器
│   │   ├── registry.ts         # 注册表管理器
│   │   └── exporter.ts         # 导入导出功能
│   ├── stores/                  # Zustand状态管理
│   │   ├── skillStore.ts       # 技能状态管理
│   │   └── uiStore.ts          # UI状态管理
│   ├── components/              # React组件
│   │   ├── layout/             # 布局组件
│   │   ├── skills/             # 技能相关组件
│   │   └── agents/             # 智能体相关组件
│   ├── pages/                   # 页面组件
│   │   ├── DashboardPage.tsx   # 仪表盘页面
│   │   ├── AgentPage.tsx       # 智能体页面
│   │   └── AllSkillsPage.tsx   # 所有技能页面
│   └── types/                   # TypeScript类型定义
├── scripts/
│   └── scan.js                  # 扫描脚本
├── data/
│   └── default-agents.json      # 默认智能体配置
└── skill/
    └── SKILL.md                 # Claude Code Skill定义
```

## 智能体分类

| 智能体 | 图标 | 颜色 | 包含的技能 |
|--------|------|------|-----------|
| Academic Research | 📚 | #6366f1 | scientific-toolkit, research-writing, office-academic等 |
| Development Methodology | 🔧 | #10b981 | superpowers的13个技能, autoresearch |
| Code Quality | ✅ | #f59e0b | code-review |
| Architecture Documentation | 📐 | #06b6d4 | graphify |
| Context Optimizer | ⚡ | #8b5cf6 | 上下文管理相关技能 |
| Browser Automation | 🌐 | #f43f5e | playwright等浏览器自动化技能 |
| Document Processing | 📄 | #ec4899 | pdf, xlsx等文档处理技能 |
| System Administration | ⚙️ | #64748b | 系统配置、调度相关技能 |

## 命令说明

### 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 扫描技能
npm run scan
```

### 扫描脚本

扫描脚本会：
1. 遍历 `~/.claude/plugins/` 目录
2. 查找所有SKILL.md文件
3. 解析YAML frontmatter
4. 分类到对应的智能体
5. 保存结果到 `~/.claude/skill-manager/scan-cache.json`

## 配置文件

### registry.json

用户配置存储在 `~/.claude/skill-manager/registry.json`:

```json
{
  "version": "1.0",
  "agents": [...],
  "skills": {
    "skill-id": {
      "enabled": true,
      "agentId": "dev-methodology",
      "tags": ["planning"],
      "notes": ""
    }
  },
  "customAgents": [],
  "lastScan": "2026-06-17T...",
  "scanPaths": ["C:/Users/ZEQ12/.claude/plugins/"]
}
```

### scan-cache.json

扫描缓存存储在 `~/.claude/skill-manager/scan-cache.json`:

```json
{
  "skills": [...],
  "scanTime": "2026-06-17T...",
  "scanPaths": [...],
  "totalFound": 41,
  "newSkills": 0,
  "missingSkills": 0
}
```

## 导入导出

### 导出技能包

1. 点击头部"导出"按钮
2. 选择要导出的技能
3. 下载 `.skillpack.json` 文件

### 导入技能包

1. 点击头部"导入"按钮
2. 选择 `.skillpack.json` 文件
3. 选择合并策略（合并或覆盖）

## 作为Claude Code Skill使用

这个工具本身也可以作为Claude Code的一个skill使用：

### 安装为Skill

将 `skill/SKILL.md` 复制到 `~/.claude/skills/skill-manager/SKILL.md`

### 调用方式

```bash
# 在Claude Code中
/skill-manager

# 或使用自然语言
"manage skills"
"show skill overview"
"list all skills"
```

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **路由**: React Router 6
- **YAML解析**: gray-matter + js-yaml

## 开发指南

### 添加新的智能体

1. 在 `src/types/config.ts` 中添加智能体定义
2. 更新 `KEYWORD_TO_AGENT` 映射
3. 更新 `PLUGIN_TO_AGENT` 映射
4. 重新扫描技能

### 修改分类规则

编辑 `src/core/classifier.ts`:

```typescript
// 修改路径匹配规则
export const PATH_PATTERNS_TO_AGENT = [
  { pattern: 'academic-skills', agentId: 'academic' },
  // 添加新规则...
];

// 修改关键词匹配规则
export const KEYWORD_TO_AGENT = {
  research: 'academic',
  // 添加新关键词...
};
```

### 自定义UI主题

编辑 `tailwind.config.ts` 修改颜色配置:

```typescript
theme: {
  extend: {
    colors: {
      agent: {
        academic: '#6366f1',
        // 修改颜色...
      }
    }
  }
}
```

## 故障排除

### 技能未显示

1. 检查 `~/.claude/plugins/` 目录是否存在
2. 运行 `npm run scan` 刷新缓存
3. 检查SKILL.md文件的YAML frontmatter格式

### Web界面无法启动

1. 确保Node.js已安装（v16或更高）
2. 运行 `npm install` 安装依赖
3. 检查端口3000是否被占用

### 配置未保存

1. 检查 `~/.claude/skill-manager/` 目录权限
2. 确保registry.json文件不是只读
3. 检查浏览器控制台错误信息

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！
