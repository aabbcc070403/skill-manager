# Tauri v2 配置修复总结

## ✅ 已完成的修改

### 1. src-tauri/tauri.conf.json ✓
- `identifier`: "com.tauri.dev" → "com.skillmanager.app"
- `beforeDevCommand`: "npm run dev" → "npm run dev:server"
- `devUrl`: 保持 "http://localhost:3000"
- `beforeBuildCommand`: 保持 "npm run build"

### 2. package.json ✓
新增脚本：
```json
{
  "dev:server": "npx tsx server.ts",      // 只启动后端
  "dev:ui": "vite --port 3000",           // 只启动前端
  "tauri": "npx tauri"                    // 快捷方式
}
```

### 3. src-tauri/Cargo.toml ✓
- `name`: "app" → "skill-manager"
- `authors`: ["you"] → ["ZEQ12"]
- `description`: 更新为中文描述

---

## ⚠️ 当前问题：链接器错误

编译时出现错误：
```
error: linking with `link.exe` failed: exit code: 1
note: in the Visual Studio installer, ensure the "C++ build tools" workload is selected
```

### 原因分析
1. **系统冲突**: Git Bash 中有 GNU 的 `link` 命令（来自 coreutils），与 MSVC 的 `link.exe` 冲突
2. **工具集不完整**: Visual Studio Build Tools 安装时没有包含完整的 C++ 工具集
3. **缺少 vcvarsall.bat**: 无法设置正确的 MSVC 编译环境

---

## 🔧 解决方案

### 方案 1：完整安装 Visual Studio Build Tools（推荐）

**步骤 1：打开 Visual Studio Installer**
```powershell
# 方法 1：从开始菜单打开
# 搜索 "Visual Studio Installer"

# 方法 2：命令行
& "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vs_installer.exe"
```

**步骤 2：修改 BuildTools 安装**
1. 找到 "Visual Studio Build Tools 2022"
2. 点击 "修改"（Modify）
3. 在 "工作负载"（Workloads）标签页：
   - ✅ 勾选 **"使用 C++ 的桌面开发"**（Desktop development with C++）
4. 在右侧 "安装详细信息" 中确保包含：
   - ✅ MSVC v143 - VS 2022 C++ x64/x86 生成工具
   - ✅ Windows 11 SDK (10.0.22621.0)
   - ✅ CMake 工具
5. 点击 "修改" 开始安装

**步骤 3：重启终端并测试**
```bash
# 关闭所有终端，重新打开
cd D:\Users\ZEQ12\skill-manager
npm run tauri dev
```

---

### 方案 2：使用 VS Developer Command Prompt

**步骤 1：打开 Developer Command Prompt**
- 开始菜单 → 搜索 "Developer Command Prompt for VS 2022"
- 或：`C:\ProgramData\Microsoft\Windows\Start Menu\Programs\Visual Studio 2022\Visual Studio Tools\Developer Command Prompt for VS 2022.lnk`

**步骤 2：在 Developer Command Prompt 中运行**
```batch
cd /d D:\Users\ZEQ12\skill-manager
npm run tauri dev
```

这样会自动使用正确的 MSVC 环境。

---

### 方案 3：配置 PATH 优先级（临时方案）

**创建启动脚本** `start-dev.bat`：
```batch
@echo off
REM 设置 MSVC 环境
call "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvarsall.bat" x64

REM 添加 Rust 到 PATH
set PATH=%USERPROFILE%\.cargo\bin;%PATH%

REM 启动 Tauri 开发模式
npm run tauri dev
```

---

## 🧪 测试步骤

### 测试 1：验证修改是否正确

```bash
cd D:\Users\ZEQ12\skill-manager

# 检查配置
cat src-tauri/tauri.conf.json | grep -E "(identifier|beforeDevCommand|devUrl)"
cat package.json | grep -E "(dev:server|dev:ui|tauri)"
cat src-tauri/Cargo.toml | grep -E "(name|authors)"

# 期望输出：
# identifier: "com.skillmanager.app"
# beforeDevCommand: "npm run dev:server"
# devUrl: "http://localhost:3000"
# name = "skill-manager"
# authors = ["ZEQ12"]
```

### 测试 2：启动开发模式

**终端 1 - 启动后端（可选，tauri dev 会自动启动）：**
```bash
npm run dev:server
# 期望：Skill Manager API server running at http://localhost:3001
```

**终端 2 - 启动 Tauri：**
```bash
npm run tauri dev
# 期望：
# 1. 编译 Rust 代码（首次 5-10 分钟）
# 2. 启动 Vite 开发服务器
# 3. 打开原生窗口显示 Skill Manager 界面
```

### 测试 3：验证功能

窗口打开后检查：
- ✅ 窗口大小：1200x800
- ✅ 最小尺寸：900x600
- ✅ 标题：Skill Manager
- ✅ 界面正常加载（无白屏）
- ✅ API 请求正常（查看网络面板）

---

## 📁 项目结构（更新后）

```
skill-manager/
├── src/                        # React 前端
│   ├── pages/
│   ├── components/
│   ├── stores/
│   └── ...
├── src-tauri/                  # Tauri Rust 后端
│   ├── tauri.conf.json        # ← 已修改（identifier, commands）
│   ├── Cargo.toml             # ← 已修改（name, authors）
│   ├── src/
│   │   ├── main.rs
│   │   └── lib.rs
│   └── target/                # 编译产物
├── server.ts                   # Express API（端口 3001）
├── package.json                # ← 已修改（新增脚本）
├── build.ps1                   # PowerShell 构建脚本
└── TAURI_SETUP.md              # 设置文档
```

---

## 🚀 快速启动（一旦环境配置完成）

### 开发模式（推荐）
```bash
npm run tauri dev
```

这会自动：
1. 启动 Express 后端（端口 3001）- `beforeDevCommand`
2. 启动 Vite 开发服务器（端口 3000）- Tauri CLI
3. 编译并启动 Rust 应用
4. 打开原生窗口加载 http://localhost:3000

### 浏览器调试模式
```bash
npm run dev
```
同时启动前后端，在浏览器中访问 http://localhost:3000

---

## 💡 故障排除

### 问题 1：link.exe 错误
**症状**: `error: linking with 'link.exe' failed`
**解决**:
1. 安装完整的 C++ 工具集（见方案 1）
2. 或使用 VS Developer Command Prompt（见方案 2）

### 问题 2：WebView2 错误
**症状**: WebView2 相关错误
**解决**: Windows 11 自带 WebView2，通常不需要额外安装。如果出错：
```powershell
# 下载并安装 WebView2 Runtime
# https://developer.microsoft.com/en-us/microsoft-edge/webview2/
```

### 问题 3：端口被占用
**症状**: `EADDRINUSE: address already in use`
**解决**:
```bash
# 查找占用端口的进程
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# 杀掉进程
taskkill /PID <PID> /F
```

### 问题 4：Rust 编译慢
**建议**:
- 首次编译需要 5-10 分钟（下载并编译 371 个依赖）
- 后续编译会快很多（增量编译）
- 使用 SSD 可以显著加快编译速度

---

## 📊 配置对比

| 配置项 | 修改前 | 修改后 |
|--------|--------|--------|
| identifier | com.tauri.dev | com.skillmanager.app |
| beforeDevCommand | npm run dev | npm run dev:server |
| Cargo name | app | skill-manager |
| Cargo authors | ["you"] | ["ZEQ12"] |
| 新增脚本 | - | dev:server, dev:ui, tauri |

---

## 🎯 下一步

### 完成环境配置后：
1. ✅ 安装完整的 C++ 工具集
2. ✅ 测试 `npm run tauri dev`
3. ✅ 验证原生窗口正常显示

### 后续开发：
1. 使用 Tauri Commands 替换 Express API
2. 集成 @tauri-apps/api 前端包
3. 添加原生功能（系统托盘、通知等）
4. 配置打包和签名

---

## 📞 需要帮助？

如果按照上述步骤仍然无法编译，请提供：
1. Visual Studio Installer 截图（显示已安装的组件）
2. 完整的错误日志
3. `rustc --version` 输出
4. `npm run tauri --version` 输出

---

**配置文件修改已完成！现在需要配置完整的 C++ 编译环境。** 🔧
