use tauri::State;
use crate::{AppState, filesystem, security};

fn resolve_allowed(path: &str, state: &State<'_, AppState>) -> Result<std::path::PathBuf, String> {
    let normalized = security::normalize_path(path).map_err(|e| e.to_string())?;
    let roots = state.allowed_roots();
    security::ensure_allowed(&normalized, &roots).map_err(|e| e.to_string())?;
    Ok(normalized)
}

#[tauri::command]
pub fn fs_list_dir(path: String, show_hidden: bool, state: State<'_, AppState>) -> Result<Vec<filesystem::FileEntry>, String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::list_dir(&p, show_hidden)
}

#[tauri::command]
pub fn fs_read_text_file(path: String, max_bytes: Option<usize>, state: State<'_, AppState>) -> Result<String, String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::read_text_file(&p, max_bytes.unwrap_or(512 * 1024))
}

#[tauri::command]
pub fn fs_write_text_file(path: String, content: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::write_text_file(&p, &content)
}

#[tauri::command]
pub fn fs_create_file(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::create_file(&p)
}

#[tauri::command]
pub fn fs_create_dir(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::create_dir(&p)
}

#[tauri::command]
pub fn fs_rename(path: String, new_name: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::rename_entry(&p, &new_name)
}

#[tauri::command]
pub fn fs_delete(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::delete_entry(&p)
}

#[tauri::command]
pub fn fs_copy(path: String, dest_dir: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    let d = resolve_allowed(&dest_dir, &state)?;
    filesystem::copy_entry(&p, &d)
}

#[tauri::command]
pub fn fs_move(path: String, dest_dir: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    let d = resolve_allowed(&dest_dir, &state)?;
    filesystem::move_entry(&p, &d)
}

#[tauri::command]
pub fn fs_open_in_os(path: String, state: State<'_, AppState>) -> Result<(), String> {
    let p = resolve_allowed(&path, &state)?;
    filesystem::open_in_os(&p)
}

#[tauri::command]
pub fn fs_get_disks() -> Vec<filesystem::DiskInfo> {
    filesystem::get_disks()
}
