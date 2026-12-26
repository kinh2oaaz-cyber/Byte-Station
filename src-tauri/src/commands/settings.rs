use tauri::State;
use crate::{AppState, database};

#[tauri::command]
pub fn settings_get(key: String, state: State<'_, AppState>) -> Result<Option<String>, String> {
    let conn = database::open(&state.db_path)?;
    database::get_setting(&conn, &key)
}

#[tauri::command]
pub fn settings_set(key: String, value: String, state: State<'_, AppState>) -> Result<(), String> {
    let conn = database::open(&state.db_path)?;
    database::set_setting(&conn, &key, &value)
}
