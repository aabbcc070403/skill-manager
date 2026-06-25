# Skill Manager - 快速启动指南

## 安装和运行

### 方法 1: 使用安装包（推荐）

1. 运行安装程序：
   ```
   D:\Users\ZEQ12\skill-manager\src-tauri\target\release\bundle\nsis\Skill Manager_1.0.0_x64-setup.exe
   ```

2. 按照安装向导完成安装

3. 从开始菜单或桌面快捷方式启动应用

### 方法 2: 使用启动脚本

#### 生产版本
```bash
# 双击运行
start.bat
```

#### 开发版本
```bash
# 双击运行
dev.bat
```

### 方法 3: 命令行启动

#### 生产版本
```bash
# 直接运行可执行文件
"D:\Users\ZEQ12\skill-manager\src-tauri\target\release\skill-manager.exe"
```

#### 开发版本
```bash
cd D:\Users\ZEQ12\skill-manager
npm run tauri dev
```

## 功能说明

### 新增功能

1. **Hermes Agent 支持**
   - 自动扫描 `%LOCALAPPDATA%\hermes\skills\` 目录
   - 支持复制 skills 到 Hermes Agent

2. **更多 AI 平台支持**
   - OpenCode: `~/.opencode/skills/`
   - Continue: `~/.continue/skills/`
   - Cursor: `~/.cursor/skills/`

3. **自定义扫描路径**
   - 点击设置按钮（齿轮图标）
   - 添加自定义扫描路径
   - 管理已添加的路径

4. **设置页面**
   - 查看默认扫描路径
   - 管理自定义扫描路径
   - 路径验证和错误提示

## 支持的 AI 平台

| 平台 | 扫描路径 |
|------|----------|
| Claude Code | `~/.claude/plugins/` |
| Codex | `~/.codex/skills/` |
| OpenClaw | `~/.qclaw/skills/` |
| Hermes Agent | `%LOCALAPPDATA%\hermes\skills\` |
| OpenCode | `~/.opencode/skills/` |
| Continue | `~/.continue/skills/` |
| Cursor | `~/.cursor/skills/` |

## 故障排除

### 应用无法启动

1. 检查是否已安装所有依赖
2. 尝试以管理员身份运行
3. 检查防火墙设置

### 扫描不到 skills

1. 确认目录存在且有 SKILL.md 文件
2. 检查目录权限
3. 在设置中添加自定义路径

### 复制功能不工作

1. 确认目标平台目录存在
2. 检查磁盘空间
3. 确认有写入权限

## 开发信息

- **技术栈**: Tauri + React + TypeScript + Rust
- **版本**: 1.0.0
- **构建时间**: 2026-06-25

## 更多信息

- 项目目录: `D:\Users\ZEQ12\skill-manager`
- 测试报告: `TEST_REPORT.md`
- 功能检查: `FUNCTIONALITY_CHECK_REPORT.md`
