# 快速安装 C++ 编译工具

## 问题说明

Tauri 需要 MSVC C++ 编译器来编译 Rust 代码。当前 Visual Studio Build Tools 已安装，但缺少 C++ 组件。

**错误信息：**
```
error: linking with `link.exe` failed
note: ensure the "C++ build tools" workload is selected
```

---

## 快速解决方案（3 步）

### 步骤 1：运行安装脚本

**方法 A：双击运行（推荐）**
1. 打开文件夹：`D:\Users\ZEQ12\skill-manager`
2. 双击 `Install-CppTools.bat`
3. 在 UAC 提示框点击 **"是"**（需要管理员权限）
4. 等待安装完成（10-20 分钟，下载 2-3 GB）

**方法 B：PowerShell 运行**
1. **以管理员身份** 打开 PowerShell
   - 开始菜单搜索 "PowerShell"
   - 右键点击 → "以管理员身份运行"
2. 执行命令：
   ```powershell
   cd D:\Users\ZEQ12\skill-manager
   powershell -ExecutionPolicy Bypass -File Install-CppTools.ps1
   ```

### 步骤 2：等待安装完成

安装脚本会自动：
- ✅ 检查管理员权限
- ✅ 安装 C++ 桌面开发工作负载
- ✅ 下载必要的组件（MSVC 编译器、Windows SDK 等）
- ✅ 验证安装是否成功

**安装过程中：**
- ⏱️ 需要 10-20 分钟（取决于网速）
- 📥 下载约 2-3 GB 数据
- 💻 可能显示进度条或安装界面
- ⚠️ 请勿关闭窗口或中断安装

### 步骤 3：测试 Tauri 编译

安装完成后，打开 **新的 PowerShell 窗口**（必须新开！）：

```powershell
cd D:\Users\ZEQ12\skill-manager
npm run tauri dev
```

**预期结果：**
1. ✅ Rust 编译成功（首次 5-10 分钟）
2. ✅ Vite 开发服务器启动
3. ✅ Express API 启动
4. ✅ 原生窗口弹出，显示 Skill Manager 界面

---

## 手动安装（如果脚本失败）

### 方法 1：Visual Studio Installer GUI

1. **打开 Visual Studio Installer**
   - 开始菜单搜索 "Visual Studio Installer"
   - 或运行：
     ```
     C:\Program Files (x86)\Microsoft Visual Studio\Installer\vs_installer.exe
     ```

2. **修改 BuildTools 安装**
   - 找到 "Visual Studio Build Tools 2022"
   - 点击 **"修改"** 按钮

3. **选择工作负载**
   - 切换到 **"工作负载"** 标签页
   - 向下滚动找到 **"使用 C++ 的桌面开发"**
   - ✅ 勾选它

4. **确认组件（右侧）**
   确保以下组件被选中：
   - ✅ MSVC v143 - VS 2022 C++ x64/x86 生成工具
   - ✅ Windows 11 SDK (10.0.22621.0)
   - ✅ C++ CMake 工具
   - ✅ C++ ATL（可选）

5. **点击"修改"**
   - 开始下载和安装
   - 等待完成

6. **重启终端**
   - 关闭所有 PowerShell/CMD 窗口
   - 重新打开新窗口

### 方法 2：命令行安装

**以管理员身份运行 PowerShell：**

```powershell
# 方法 1：使用现有的 VS Installer
& 'C:\Program Files (x86)\Microsoft Visual Studio\Installer\vs_installer.exe' modify `
  --installPath 'C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools' `
  --add Microsoft.VisualStudio.Workload.VCTools `
  --includeRecommended `
  --passive `
  --wait

# 方法 2：下载并运行最新安装程序
# 先下载：https://visualstudio.microsoft.com/visual-cpp-build-tools/
# 然后运行：
vs_buildtools.exe --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended --passive --wait
```

---

## 验证安装

### 检查 1：文件是否存在

```powershell
# 检查 vcvarsall.bat
Test-Path "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvarsall.bat"

# 期望输出：True
```

### 检查 2：测试编译器

**打开新的 PowerShell：**

```powershell
# 设置 MSVC 环境
& "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvarsall.bat" x64

# 测试编译器
cl.exe

# 期望输出：
# Microsoft (R) C/C++ Optimizing Compiler Version 19.xx.xxxxx for x64
```

### 检查 3：编译 Tauri 项目

```powershell
cd D:\Users\ZEQ12\skill-manager
npm run tauri build --debug

# 或开发模式：
npm run tauri dev
```

---

## 常见问题

### Q1: 安装脚本没有反应
**原因**：UAC 权限被拒绝
**解决**：
- 右键 `Install-CppTools.bat` → "以管理员身份运行"
- 或手动打开管理员 PowerShell 执行脚本

### Q2: 下载速度很慢
**原因**：网络问题
**解决**：
- 确保 Clash/代理已开启
- 尝试使用国内镜像（如果可用）
- 耐心等待（可能需要 20-30 分钟）

### Q3: 安装完成后仍然报错
**原因**：终端环境变量未更新
**解决**：
- **关闭所有终端窗口**
- 重新打开 **新的** PowerShell
- 再次尝试编译

### Q4: 磁盘空间不足
**所需空间**：
- 安装包：约 2-3 GB
- 安装后：约 4-5 GB
- Rust 编译缓存：约 2-3 GB
- **总共需要：8-10 GB 可用空间**

### Q5: 安装过程中断
**解决**：
- 重新运行安装脚本
- 或打开 Visual Studio Installer → 继续/修复

---

## 安装内容说明

### C++ 桌面开发工作负载包含：

1. **MSVC 编译器**
   - `cl.exe` - C/C++ 编译器
   - `link.exe` - 链接器（**这个是关键！**）
   - `lib.exe` - 库管理器

2. **Windows SDK**
   - Windows 头文件（kernel32.lib, user32.lib 等）
   - 系统库文件
   - 调试工具

3. **CMake 工具**
   - 用于构建复杂的 C++ 项目
   - Tauri 依赖项可能需要

4. **C++ 标准库**
   - STL（标准模板库）
   - 运行时库

---

## 为什么需要这些？

### Tauri 的编译流程：

```
React 前端 (TypeScript)
      ↓
  Vite 编译
      ↓
  静态文件 (HTML/CSS/JS)
      ↓
Rust 代码 (src-tauri/)
      ↓
  Cargo 编译
      ↓
  需要 MSVC 链接器 (link.exe)  ← 这里出错！
      ↓
  原生 Windows 可执行文件 (.exe)
      ↓
  WebView2 加载前端
      ↓
  桌面应用窗口
```

**关键点**：Rust 在 Windows 上默认使用 MSVC 工具链来链接最终的 `.exe` 文件。没有 `link.exe`，编译就会失败。

---

## 下一步

### 安装成功后：

1. ✅ 验证 `cl.exe` 和 `link.exe` 可用
2. ✅ 运行 `npm run tauri dev`
3. ✅ 看到原生窗口弹出
4. ✅ 开始 Tauri 桌面应用开发！

### 后续开发：

1. 使用 Tauri Commands 替换 Express API
2. 添加原生功能（系统托盘、通知）
3. 打包和分发应用

---

## 文件说明

安装脚本位置：`D:\Users\ZEQ12\skill-manager\`

- `Install-CppTools.bat` - 双击运行（自动请求管理员权限）
- `Install-CppTools.ps1` - PowerShell 脚本（详细安装逻辑）
- `TAURI_CONFIG_FIX.md` - 完整的配置和故障排除文档

---

## 需要帮助？

如果安装仍然失败，请提供：
1. 运行 `Install-CppTools.bat` 的完整输出
2. `winget list | findstr "visual studio"` 的输出
3. 目录 `C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\` 的内容
4. 任何错误截图

---

**祝安装顺利！** 🚀
