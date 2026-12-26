use serde::Serialize;
use tauri::{AppHandle, State};
use tauri_plugin_dialog::DialogExt;
use crate::{AppState, database};

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct WorkspaceRootDto {
    pub id: String,
    pub name: String,
    pub path: String,
    pub is_default: bool,
    pub exists: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkspaceStateDto {
    pub roots: Vec<WorkspaceRootDto>,
    pub active_root: Option<String>,
    pub last_picker_path: Option<String>,
}

fn to_dto(row: database::WorkspaceRootRow) -> WorkspaceRootDto {
    let exists = std::path::Path::new(&row.path).is_dir();
    WorkspaceRootDto { id: row.id, name: row.name, path: row.path, is_default: row.is_default, exists }
}

fn normalize_dir(path: &str) -> Result<std::path::PathBuf, String> {
    let p = std::path::PathBuf::from(path.trim());
    if !p.exists() { return Err("Path does not exist".into()); }
    if !p.is_dir() { return Err("Path is not a directory".into()); }
    let canonical = std::fs::canonicalize(&p).map_err(|e| format!("Cannot access path: {e}"))?;
    let s = canonical.to_string_lossy().to_string();
    let cleaned = s.strip_prefix(r"\\?\").unwrap_or(&s).to_string();
    Ok(std::path::PathBuf::from(cleaned))
}

fn name_for(path: &std::path::Path) -> String {
    path.file_name().and_then(|n| n.to_str()).filter(|s| !s.is_empty()).unwrap_or(&path.to_string_lossy()).to_string()
}

fn sync_state_roots(state: &State<'_, AppState>) -> Result<Vec<WorkspaceRootDto>, String> {
    let rows = database::list_workspace_roots(&state.db_path)?;
    let roots: Vec<String> = rows.iter().map(|r| r.path.clone()).collect();
    state.set_roots(roots);
    Ok(rows.into_iter().map(to_dto).collect())
}

#[tauri::command]
pub fn ws_get_state(state: State<'_, AppState>) -> Result<WorkspaceStateDto, String> {
    let roots = sync_state_roots(&state)?;
    let conn = database::open(&state.db_path)?;
    let mut active_root = database::get_setting(&conn, "active_workspace_path")?;
    let last_picker_path = database::get_setting(&conn, "last_folder_picker_path")?;
    // validate active root still exists and is authorized
    if let Some(ref ar) = active_root {
        let exists = roots.iter().any(|r| r.path.eq_ignore_ascii_case(ar) && r.exists);
        if !exists { active_root = None; }
    }
    if active_root.is_none() {
        // do not auto-select hardcoded path; leave None for first-launch picker
        // but keep previously selected valid root if present
        if let Some(first) = roots.iter().find(|r| r.exists) {
            // only auto-select if user had an active setting before (handled above) or there is exactly one? No.
            // keep None to honor "no automatic selection" on fresh state.
            let _ = first;
        }
    }
    Ok(WorkspaceStateDto { roots, active_root, last_picker_path })
}

#[tauri::command]
pub fn ws_get_roots(state: State<'_, AppState>) -> Result<Vec<WorkspaceRootDto>, String> {
    sync_state_roots(&state)
}

#[tauri::command]
pub fn ws_pick_folder(app: AppHandle, state: State<'_, AppState>) -> Result<Option<String>, String> {
    let conn = database::open(&state.db_path)?;
    let last = database::get_setting(&conn, "last_folder_picker_path")?;
    let mut dialog = app.dialog().file().set_title("Select Workspace Folder");
    if let Some(lp) = last {
        let p = std::path::PathBuf::from(&lp);
        if p.is_dir() { dialog = dialog.set_directory(p); }
    }
    let picked = dialog.blocking_pick_folder();
    let Some(folder) = picked else { return Ok(None); };
    let path = folder.into_path().map_err(|e| format!("Invalid selected folder: {e}"))?;
    let normalized = normalize_dir(&path.to_string_lossy())?;
    let cleaned = normalized.to_string_lossy().to_string();
    let conn = database::open(&state.db_path)?;
    database::set_setting(&conn, "last_folder_picker_path", &cleaned)?;
    Ok(Some(cleaned))
}

#[tauri::command]
pub fn ws_add_root(path: String, state: State<'_, AppState>) -> Result<WorkspaceRootDto, String> {
    let normalized = normalize_dir(&path)?;
    let cleaned = normalized.to_string_lossy().to_string();
    let name = name_for(&normalized);
    database::upsert_workspace_root(&state.db_path, &cleaned, &name, false)?;
    state.add_root(cleaned.clone());
    // keep picker path in sync
    let conn = database::open(&state.db_path)?;
    database::set_setting(&conn, "last_folder_picker_path", &cleaned)?;
    Ok(WorkspaceRootDto { id: format!("ws-{:x}", simple_hash(&cleaned)), name, path: cleaned, is_default: false, exists: true })
}

#[tauri::command]
pub fn ws_set_active(path: String, state: State<'_, AppState>) -> Result<WorkspaceRootDto, String> {
    let normalized = normalize_dir(&path)?;
    let cleaned = normalized.to_string_lossy().to_string();
    let name = name_for(&normalized);
    // ensure root is authorized/persisted
    database::upsert_workspace_root(&state.db_path, &cleaned, &name, false)?;
    state.add_root(cleaned.clone());
    let conn = database::open(&state.db_path)?;
    database::set_setting(&conn, "active_workspace_path", &cleaned)?;
    database::set_setting(&conn, "last_folder_picker_path", &cleaned)?;
    Ok(WorkspaceRootDto { id: format!("ws-{:x}", simple_hash(&cleaned)), name, path: cleaned, is_default: false, exists: true })
}

#[tauri::command]
pub fn ws_remove_root(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let cleaned = path.trim().trim_end_matches('\\').trim_end_matches('/').to_string();
    database::remove_workspace_root(&state.db_path, &cleaned)?;
    state.remove_root(&cleaned);
    let conn = database::open(&state.db_path)?;
    if let Some(active) = database::get_setting(&conn, "active_workspace_path")? {
        if active.eq_ignore_ascii_case(&cleaned) {
            // clear active if removed
            conn.execute("DELETE FROM settings WHERE key = 'active_workspace_path'", []).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

fn simple_hash(s: &str) -> u64 {
    let mut h: u64 = 1469598103934665603;
    for b in s.to_lowercase().as_bytes() { h ^= *b as u64; h = h.wrapping_mul(1099511628211); }
    h
}
