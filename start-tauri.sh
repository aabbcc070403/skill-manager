#!/bin/bash

# Skill Manager Tauri 启动脚本
# 用于开发模式

echo "🚀 启动 Skill Manager Tauri 桌面应用..."
echo ""

# 检查 Rust 是否已安装
if ! command -v rustc &> /dev/null; then
    echo "❌ 错误：Rust 未安装"
    echo "请运行：curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
    exit 1
fi

# 检查 Node 是否已安装
if ! command -v node &> no; then
    echo "❌ 错误：Node.js 未安装"
    exit 1
fi

# 检查依赖是否安装
if [ ! -d "node_modules" ]; then
    echo "📦 安装 Node 依赖..."
    npm install
fi

# 确保 cargo 在 PATH 中
export PATH="$PATH:$HOME/.cargo/bin"

echo "✓ Rust $(rustc --version)"
echo "✓ Node $(node --version)"
echo "✓ npm $(npm --version)"
echo ""
echo "🌐 启动开发服务器..."
echo "  - 前端：http://localhost:3000"
echo "  - API：http://localhost:3001"
echo "  - Tauri 窗口将自动打开"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 启动 Tauri 开发模式
npm run tauri dev
