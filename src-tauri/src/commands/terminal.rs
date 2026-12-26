use tauri::{AppHandle, State};
use crate::{terminal::{self, TerminalState}, AppState, security};

#[tauri::command]
pub fn terminal_create(app: AppHandle, state: State<'_, TerminalState>, app_state: State<'_, AppState>, shell: String, cwd: String) -> Result<String, String> {
    let cwd_norm = security::normalize_path(&cwd).map_err(|e| e.to_string())?;
    let roots = app_state.allowed_roots();
    security::ensure_allowed(&cwd_norm, &roots).map_err(|e| e.to_string())?;
    terminal::create_session(app, &state, shell, cwd_norm.to_string_lossy().to_string())
}

#[tauri::command]
pub fn terminal_write(state: State<'_, TerminalState>, id: String, data: String) -> Result<(), String> {
    terminal::write_session(&state, &id, &data)
}

#[tauri::command]
pub fn terminal_resize(state: State<'_, TerminalState>, id: String, cols: u16, rows: u16) -> Result<(), String> {
    terminal::resize_session(&state, &id, cols, rows)
}

#[tauri::command]
pub fn terminal_kill(state: State<'_, TerminalState>, id: String) -> Result<(), String> {
    terminal::kill_session(&state, &id)
}

#[tauri::command]
pub fn terminal_shells() -> Vec<terminal::ShellInfo> {
    terminal::discover_shells()
}
