# Install-CppTools.ps1
# 安装 Visual Studio C++ 编译工具
# 必须以管理员身份运行！

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " 安装 Visual Studio C++ 编译工具" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查是否以管理员身份运行
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "错误：请以管理员身份运行此脚本！" -ForegroundColor Red
    Write-Host ""
    Write-Host "方法：右键点击 PowerShell -> 以管理员身份运行" -ForegroundColor Yellow
    Write-Host "然后执行：powershell -ExecutionPolicy Bypass -File Install-CppTools.ps1" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "✓ 管理员权限确认" -ForegroundColor Green
Write-Host ""

# VS Installer 路径
$vsInstaller = "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vs_installer.exe"
$installPath = "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools"

# 检查 VS Installer 是否存在
if (-not (Test-Path $vsInstaller)) {
    Write-Host "错误：找不到 Visual Studio Installer" -ForegroundColor Red
    Write-Host "路径：$vsInstaller" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "请先安装 Visual Studio Build Tools 2022" -ForegroundColor Yellow
    Write-Host "下载：https://visualstudio.microsoft.com/visual-cpp-build-tools/" -ForegroundColor Cyan
    pause
    exit 1
}

Write-Host "✓ 找到 Visual Studio Installer" -ForegroundColor Green
Write-Host ""

# 开始安装
Write-Host "开始安装 C++ 桌面开发工作负载..." -ForegroundColor Yellow
Write-Host "这需要下载约 2-3 GB，请耐心等待..." -ForegroundColor Gray
Write-Host ""
Write-Host "安装过程可能需要 10-20 分钟" -ForegroundColor Gray
Write-Host "请勿关闭此窗口！" -ForegroundColor Red
Write-Host ""

# 执行安装
$process = Start-Process -FilePath $vsInstaller -ArgumentList @(
    "modify",
    "--installPath", $installPath,
    "--add", "Microsoft.VisualStudio.Workload.VCTools",
    "--includeRecommended",
    "--passive",
    "--wait"
) -Wait -PassThru

Write-Host ""
if ($process.ExitCode -eq 0) {
    Write-Host "✓ 安装成功完成！" -ForegroundColor Green
} elseif ($process.ExitCode -eq 3010) {
    Write-Host "✓ 安装成功完成（需要重启）！" -ForegroundColor Yellow
    Write-Host "建议重启计算机后再编译 Tauri 项目" -ForegroundColor Yellow
} else {
    Write-Host "⚠ 安装可能未完成（退出码：$($process.ExitCode)）" -ForegroundColor Yellow
}

Write-Host ""

# 验证安装
Write-Host "验证安装..." -ForegroundColor Yellow
$vcvarsall = "$installPath\VC\Auxiliary\Build\vcvarsall.bat"

if (Test-Path $vcvarsall) {
    Write-Host "✓ vcvarsall.bat 已安装" -ForegroundColor Green
    Write-Host ""

    # 测试编译器
    Write-Host "测试 MSVC 编译器..." -ForegroundColor Yellow
    $env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"

    # 设置 MSVC 环境
    cmd.exe /c "`"$vcvarsall`" x64 && cl.exe" 2>&1 | Select-String "Microsoft"

    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ MSVC 编译器验证成功！" -ForegroundColor Green
        Write-Host ""
        Write-Host "现在可以编译 Tauri 项目了：" -ForegroundColor Cyan
        Write-Host "  cd D:\Users\ZEQ12\skill-manager" -ForegroundColor White
        Write-Host "  npm run tauri dev" -ForegroundColor White
    } else {
        Write-Host ""
        Write-Host "⚠ 编译器测试未通过，可能需要重启终端" -ForegroundColor Yellow
    }
} else {
    Write-Host "✗ vcvarsall.bat 未找到" -ForegroundColor Red
    Write-Host "安装可能未成功，请检查 Visual Studio Installer" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " 安装完成！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
pause
