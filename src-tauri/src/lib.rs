mod types;
mod parser;
mod scanner;
mod classifier;
mod registry;

use std::sync::Mutex;
use tauri::State;
use serde_json::Value;

use types::{Config, Agent, ScanResult, SkillEntry};
use registry::Registry;

/// 应用状态
pub struct AppState {
    registry: Mutex<Registry>,
}

#[tauri::command]
fn scan_skills(state: State<AppState>) -> Result<ScanResult, String> {
    // 在锁外执行扫描，避免阻塞其他命令
    let scan_result = scanner::scan_skills(None)?;

    // 只在更新结果时获取锁
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.update_scan_results(scan_result.clone())?;
    Ok(scan_result)
}

#[tauri::command]
fn get_all_skills(state: State<AppState>) -> Result<Vec<SkillEntry>, String> {
    let registry = state.registry.lock().map_err(|e| e.to_string())?;
    Ok(registry.get_all_skills())
}

#[tauri::command]
fn get_config(state: State<AppState>) -> Result<Config, String> {
    let registry = state.registry.lock().map_err(|e| e.to_string())?;
    Ok(registry.get_config())
}

#[tauri::command]
fn toggle_skill(state: State<AppState>, id: String, enabled: bool) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.toggle_skill(&id, enabled)
}

#[tauri::command]
fn move_skill(state: State<AppState>, id: String, target_agent: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.move_skill(&id, &target_agent)
}

#[tauri::command]
fn update_skill(state: State<AppState>, id: String, updates: Value) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.update_skill(&id, updates)
}

#[tauri::command]
fn add_tag(state: State<AppState>, id: String, tag: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.add_tag(&id, &tag)
}

#[tauri::command]
fn remove_tag(state: State<AppState>, id: String, tag: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.remove_tag(&id, &tag)
}

#[tauri::command]
fn update_notes(state: State<AppState>, id: String, notes: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.update_notes(&id, &notes)
}

#[tauri::command]
fn add_agent(state: State<AppState>, agent: Agent) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.add_agent(agent)
}

#[tauri::command]
fn delete_agent(state: State<AppState>, id: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.delete_agent(&id)
}

#[tauri::command]
fn update_agent(state: State<AppState>, id: String, updates: Value) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.update_agent(&id, updates)
}

#[tauri::command]
fn copy_skill(state: State<AppState>, id: String, target_platform: String, overwrite: bool) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.copy_skill(&id, &target_platform, overwrite)
}

#[tauri::command]
fn export_registry(state: State<AppState>) -> Result<String, String> {
    let registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.export_registry()
}

#[tauri::command]
fn import_registry(state: State<AppState>, data: String) -> Result<String, String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.import_registry(&data)
}

#[tauri::command]
fn get_scan_paths() -> Vec<String> {
    types::get_default_scan_paths()
}

#[tauri::command]
fn get_custom_scan_paths(state: State<AppState>) -> Result<Vec<String>, String> {
    let registry = state.registry.lock().map_err(|e| e.to_string())?;
    Ok(registry.get_custom_scan_paths())
}

#[tauri::command]
fn add_custom_scan_path(state: State<AppState>, path: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.add_custom_scan_path(&path)
}

#[tauri::command]
fn remove_custom_scan_path(state: State<AppState>, path: String) -> Result<(), String> {
    let mut registry = state.registry.lock().map_err(|e| e.to_string())?;
    registry.remove_custom_scan_path(&path)
}

#[tauri::command]
fn get_all_scan_paths(state: State<AppState>) -> Result<Vec<String>, String> {
    let registry = state.registry.lock().map_err(|e| e.to_string())?;
    let mut paths = types::get_default_scan_paths();
    paths.extend(registry.get_custom_scan_paths());
    Ok(paths)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 初始化注册表
    let registry = match Registry::new() {
        Ok(r) => r,
        Err(e) => {
            log::error!("Failed to initialize registry: {}", e);
            // 尝试创建空注册表作为 fallback
            match Registry::empty() {
                Ok(empty_registry) => {
                    log::warn!("Using empty registry as fallback");
                    empty_registry
                }
                Err(e2) => {
                    log::error!("Failed to create empty registry: {}", e2);
                    eprintln!("Fatal: Cannot initialize registry: {}", e);
                    std::process::exit(1);
                }
            }
        }
    };

    let app_state = AppState {
        registry: Mutex::new(registry),
    };

    tauri::Builder::default()
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            scan_skills,
            get_all_skills,
            get_config,
            toggle_skill,
            move_skill,
            update_skill,
            add_tag,
            remove_tag,
            update_notes,
            add_agent,
            delete_agent,
            update_agent,
            copy_skill,
            export_registry,
            import_registry,
            get_scan_paths,
            get_custom_scan_paths,
            add_custom_scan_path,
            remove_custom_scan_path,
            get_all_scan_paths,
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .unwrap_or_else(|e| {
            log::error!("Error while running tauri application: {}", e);
            eprintln!("Error while running tauri application: {}", e);
            std::process::exit(1);
        });
}
