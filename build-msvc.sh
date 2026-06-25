#!/bin/bash
# 设置 MSVC 环境
eval "$('/c/Program Files (x86)/Microsoft Visual Studio/2022/BuildTools/VC/Auxiliary/Build/vcvarsall.bat' x64 2>/dev/null | tr '\r\n' ' ' | sed 's/\(.*\)/\1/')"

# 清理并编译
cd src-tauri
cargo clean
cargo build
