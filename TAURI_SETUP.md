# Tauri v2 桌面应用初始化完成

## ✅ 已完成的工作

### 1. Rust 安装
- **版本：** rustc 1.96.0 (2026-05-25)
- **镜像：** 使用 rsproxy.cn 国内镜像
- **路径：** ~/.cargo/bin/

### 2. Visual Studio Build Tools 安装
- **版本：** BuildTools 2022 (17.14.34)
- **用途：** 提供 MSVC 链接器和 C++ 编译工具

### 3. Tauri 项目初始化
- **方式：** npx tauri init（npm 方式）
- **配置文件：** src-tauri/tauri.conf.json

### 4. 窗口配置
```json
{
  "width": 1200,
  "height": 800,
  "minWidth": 900,
  "minHeight": 600,
  "title": "Skill Manager"
}
```

### 5. 开发服务器配置
- **前端：** http://localhost:3000 (Vite)
- **后端：** http://localhost:3001 (Express)
- **Tauri 开发命令：** npm run tauri dev

## 📁 项目结构

```
skill-manager/
├── src/                    # React 前端代码
├── src-tauri/              # Tauri Rust 后端
│   ├── Cargo.toml         # Rust 依赖配置
│   ├── tauri.conf.json    # Tauri 配置
│   ├── capabilities/      # 权限配置
│   ├── icons/             # 应用图标
│   └── src/
│       ├── main.rs        # Rust 入口
│       └── lib.rs         # Tauri 逻辑
├── server.ts              # Express API
├── package.json           # Node 依赖
└── vite.config.ts         # Vite 配置
```

## 🚀 启动方式

### 开发模式（推荐）
```bash
npm run tauri dev
```

这会同时启动：
1. Vite 前端开发服务器 (端口 3000)
2. Express API 服务器 (端口 3001)
3. Tauri 原生窗口

### 构建生产版本
```bash
npm run tauri build
```

产物位于 `src-tauri/target/release/`

## 🔧 已知问题

### Rust 工具链问题
如果遇到 `link.exe` 错误：
- 确保 Visual Studio Build Tools 已安装
- 重启终端使 PATH 生效
- 或使用 VS Developer Command Prompt

### 前端构建
当前使用 npm 方式管理 Tauri CLI（@tauri-apps/cli@2.11.2）

## 📝 后续步骤

### 阶段 2：Tauri API 集成（待完成）
1. 添加 @tauri-apps/api 依赖
2. 在前端调用原生功能
3. 使用 Rust 实现文件系统操作
4. 替换 Express API 为 Tauri commands

### 阶段 3：打包分发（待完成）
1. 配置应用图标
2. 设置签名证书
3. 生成安装包（MSI/EXE）

## 💡 提示

- Tauri 窗口会自动加载 http://localhost:3000
- 前端修改会热重载（HMR）
- Rust 修改需要重新编译（约 30-60 秒）

## 📚 参考资源

- [Tauri v2 官方文档](https://v2.tauri.app/)
- [Rust 国内镜像](https://rsproxy.cn/)
- [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
