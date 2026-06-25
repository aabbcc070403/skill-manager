# Skill Manager Tauri Build Script (PowerShell)
# Uses Visual Studio Developer Command Prompt environment

Write-Host "Building Skill Manager Tauri application..." -ForegroundColor Cyan
Write-Host ""

# Find vcvarsall.bat
$vcvarsall = "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvarsall.bat"

if (-not (Test-Path $vcvarsall)) {
    Write-Host "Error: Visual Studio Build Tools not found" -ForegroundColor Red
    Write-Host "Install: winget install Microsoft.VisualStudio.2022.BuildTools" -ForegroundColor Yellow
    exit 1
}

# Setup MSVC environment
Write-Host "Setting up MSVC build environment..." -ForegroundColor Yellow
cmd.exe /c "`"$vcvarsall`" x64 && set" | ForEach-Object {
    if ($_ -match "^(.+?)=(.*)$") {
        [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
    }
}

# Add Rust to PATH
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"

# Verify tools
Write-Host "Rust $(rustc --version)" -ForegroundColor Green
Write-Host "MSVC environment configured" -ForegroundColor Green
Write-Host ""

# Clean old build cache
Write-Host "Cleaning build cache..." -ForegroundColor Yellow
cd src-tauri
cargo clean
cd ..

# Run Tauri build
Write-Host "Starting compilation..." -ForegroundColor Cyan
Write-Host "(First build may take 5-10 minutes)" -ForegroundColor Gray
Write-Host ""

npm run tauri build --debug

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Build successful!" -ForegroundColor Green
    Write-Host "Output location: src-tauri\target\debug\" -ForegroundColor Cyan

    # Find generated exe file
    $exe = Get-ChildItem -Path "src-tauri\target\debug" -Filter "*.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($exe) {
        Write-Host "Executable: $($exe.FullName)" -ForegroundColor Green
    }
} else {
    Write-Host ""
    Write-Host "Build failed" -ForegroundColor Red
    exit 1
}
