@echo off
:: Install-CppTools.bat
:: 双击运行此文件即可安装 C++ 编译工具
:: 会自动请求管理员权限

echo ========================================
echo  Visual Studio C++ Build Tools Installer
echo ========================================
echo.

:: 检查管理员权限
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo Requesting administrator privileges...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)

:: 以管理员身份运行 PowerShell 脚本
powershell.exe -ExecutionPolicy Bypass -File "%~dp0Install-CppTools.ps1"

echo.
echo Press any key to exit...
pause >nul
