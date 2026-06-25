@echo off
echo Starting Skill Manager in development mode...
echo.

cd /d "D:\Users\ZEQ12\skill-manager"

echo Starting frontend dev server and Tauri application...
echo This may take a few moments...
echo.

npm run tauri dev

pause
