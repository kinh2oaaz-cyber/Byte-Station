use tauri::State;
use crate::{AppState, projects, security};

#[tauri::command]
pub fn projects_scan(root: String, max_depth: Option<usize>, limit: Option<usize>, state: State<'_, AppState>) -> Result<Vec<projects::ProjectInfo>, String> {
    let normalized = security::normalize_path(&root).map_err(|e| e.to_string())?;
    let roots = state.allowed_roots();
    security::ensure_allowed(&normalized, &roots).map_err(|e| e.to_string())?;
    projects::scan_projects(&normalized, max_depth.unwrap_or(4), limit.unwrap_or(200))
}
