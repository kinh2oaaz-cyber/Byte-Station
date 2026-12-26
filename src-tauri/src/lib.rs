// SPDX-License-Identifier: Apache-2.0
pub mod commands;
pub mod database;
pub mod filesystem;
pub mod projects;
pub mod search;
pub mod git;
pub mod security;
pub mod system;
pub mod terminal;
pub mod workspace;

use parking_lot::RwLock;
use std::path::PathBuf;

pub struct AppState {
    pub roots: RwLock<Vec<String>>,
    pub db_path: PathBuf,
}

impl AppState {
    pub fn new(db_path: PathBuf) -> Self {
        let roots = database::load_workspace_roots(&db_path).unwrap_or_default();
        Self {
            roots: RwLock::new(roots),
            db_path,
        }
    }
    pub fn allowed_roots(&self) -> Vec<String> {
        self.roots.read().clone()
    }
    pub fn set_roots(&self, next: Vec<String>) {
        *self.roots.write() = next;
    }
    pub fn add_root(&self, root: String) {
        let mut roots = self.roots.write();
        if !roots.iter().any(|r| r.eq_ignore_ascii_case(&root)) {
            roots.push(root);
        }
    }
    pub fn remove_root(&self, root: &str) {
        let mut roots = self.roots.write();
        roots.retain(|r| !r.eq_ignore_ascii_case(root));
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info")).init();

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .manage(terminal::TerminalState::new())
        .setup(|app| {
            use tauri::Manager;
            let app_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
            std::fs::create_dir_all(&app_dir).map_err(|e| e.to_string())?;
            let db_path = app_dir.join("byte-station.db");
            database::init(&db_path).map_err(|e| e.to_string())?;
            app.manage(AppState::new(db_path));
            log::info!("Byte Station started");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::fs::fs_list_dir,
            commands::fs::fs_read_text_file,
            commands::fs::fs_write_text_file,
            commands::fs::fs_create_file,
            commands::fs::fs_create_dir,
            commands::fs::fs_rename,
            commands::fs::fs_delete,
            commands::fs::fs_copy,
            commands::fs::fs_move,
            commands::fs::fs_open_in_os,
            commands::fs::fs_get_disks,
            commands::workspace::ws_get_state,
            commands::workspace::ws_get_roots,
            commands::workspace::ws_add_root,
            commands::workspace::ws_pick_folder,
            commands::workspace::ws_set_active,
            commands::workspace::ws_remove_root,
            commands::system::sys_snapshot,
            commands::system::sys_processes,
            commands::system::sys_details,
            commands::system::sys_kill_process,
            commands::projects::projects_scan,
            commands::search::search_names,
            commands::git::git_status,
            commands::git::git_log,
            commands::git::git_branches,
            commands::git::git_remotes,
            commands::git::git_diff,
            commands::git::git_stage,
            commands::git::git_stage_all,
            commands::git::git_unstage,
            commands::git::git_unstage_all,
            commands::git::git_discard,
            commands::git::git_commit,
            commands::git::git_create_branch,
            commands::git::git_switch_branch,
            commands::git::git_fetch,
            commands::git::git_pull,
            commands::git::git_push,
            commands::git::git_stash_list,
            commands::git::git_stash_save,
            commands::git::git_stash_apply,
            commands::git::git_stash_pop,
            commands::git::git_tags,
            commands::git::git_diagnostics,
            commands::git::git_remote_add,
            commands::git::git_remote_remove,
            commands::git::git_tag_create,
            commands::git::git_tag_delete,
            commands::git::git_show_commit,
            commands::git::git_delete_branch,
            commands::git::git_remote_branches,
            commands::settings::settings_get,
            commands::settings::settings_set,
            commands::terminal::terminal_create,
            commands::terminal::terminal_write,
            commands::terminal::terminal_resize,
            commands::terminal::terminal_kill,
            commands::terminal::terminal_shells,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Byte Station");
}
