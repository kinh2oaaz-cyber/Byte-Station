use tauri::State;
use crate::{AppState, search, security};

#[tauri::command]
pub fn search_names(root: String, query: String, limit: Option<usize>, state: State<'_, AppState>) -> Result<Vec<search::SearchResult>, String> {
    let normalized = security::normalize_path(&root).map_err(|e| e.to_string())?;
    let roots = state.allowed_roots();
    security::ensure_allowed(&normalized, &roots).map_err(|e| e.to_string())?;
    search::search_names(&normalized, &query, limit.unwrap_or(200))
}
