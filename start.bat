@echo off
echo Starting Skill Manager...
echo.

REM 检查是否已安装
if exist "%LOCALAPPDATA%\skill-manager\skill-manager.exe" (
    echo Found installed version, starting...
    start "" "%LOCALAPPDATA%\skill-manager\skill-manager.exe"
) else if exist "D:\Users\ZEQ12\skill-manager\src-tauri\target\release\skill-manager.exe" (
    echo Found development version, starting...
    start "" "D:\Users\ZEQ12\skill-manager\src-tauri\target\release\skill-manager.exe"
) else (
    echo Error: Skill Manager not found!
    echo Please run the installer first:
    echo   D:\Users\ZEQ12\skill-manager\src-tauri\target\release\bundle\nsis\Skill Manager_1.0.0_x64-setup.exe
    pause
    exit /b 1
)

echo Skill Manager started successfully!
