use tauri::State;
use crate::{AppState, git, security};

fn repo(state: &State<'_, AppState>, repo_path: &str) -> Result<std::path::PathBuf, String> {
    let p = security::normalize_path(repo_path).map_err(|e| e.to_string())?;
    let roots = state.allowed_roots();
    security::ensure_allowed(&p, &roots).map_err(|e| e.to_string())?;
    Ok(p)
}

#[tauri::command]
pub fn git_status(repo_path: String, state: State<'_, AppState>) -> Result<git::GitStatus, String> { git::status(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_log(repo_path: String, limit: Option<usize>, state: State<'_, AppState>) -> Result<Vec<git::GitCommit>, String> { git::log(&repo(&state, &repo_path)?, limit.unwrap_or(50)) }
#[tauri::command]
pub fn git_branches(repo_path: String, state: State<'_, AppState>) -> Result<Vec<git::GitBranch>, String> { git::branches(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_remotes(repo_path: String, state: State<'_, AppState>) -> Result<Vec<git::GitRemote>, String> { git::remotes(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_diff(repo_path: String, path: String, staged: bool, state: State<'_, AppState>) -> Result<String, String> { git::diff(&repo(&state, &repo_path)?, &path, staged) }
#[tauri::command]
pub fn git_stage(repo_path: String, path: String, state: State<'_, AppState>) -> Result<(), String> { git::stage(&repo(&state, &repo_path)?, &path) }
#[tauri::command]
pub fn git_stage_all(repo_path: String, state: State<'_, AppState>) -> Result<(), String> { git::stage_all(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_unstage(repo_path: String, path: String, state: State<'_, AppState>) -> Result<(), String> { git::unstage(&repo(&state, &repo_path)?, &path) }
#[tauri::command]
pub fn git_unstage_all(repo_path: String, state: State<'_, AppState>) -> Result<(), String> { git::unstage_all(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_discard(repo_path: String, path: String, state: State<'_, AppState>) -> Result<(), String> { git::discard(&repo(&state, &repo_path)?, &path) }
#[tauri::command]
pub fn git_commit(repo_path: String, message: String, state: State<'_, AppState>) -> Result<String, String> { git::commit(&repo(&state, &repo_path)?, &message) }
#[tauri::command]
pub fn git_create_branch(repo_path: String, name: String, state: State<'_, AppState>) -> Result<(), String> { git::create_branch(&repo(&state, &repo_path)?, &name) }
#[tauri::command]
pub fn git_switch_branch(repo_path: String, name: String, state: State<'_, AppState>) -> Result<(), String> { git::switch_branch(&repo(&state, &repo_path)?, &name) }
#[tauri::command]
pub fn git_fetch(repo_path: String, state: State<'_, AppState>) -> Result<String, String> { git::fetch(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_pull(repo_path: String, state: State<'_, AppState>) -> Result<String, String> { git::pull(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_push(repo_path: String, state: State<'_, AppState>) -> Result<String, String> { git::push(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_stash_list(repo_path: String, state: State<'_, AppState>) -> Result<Vec<git::GitStash>, String> { git::stash_list(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_stash_save(repo_path: String, message: Option<String>, state: State<'_, AppState>) -> Result<String, String> { git::stash_save(&repo(&state, &repo_path)?, message.as_deref()) }
#[tauri::command]
pub fn git_stash_apply(repo_path: String, index: String, state: State<'_, AppState>) -> Result<String, String> { git::stash_apply(&repo(&state, &repo_path)?, &index) }
#[tauri::command]
pub fn git_stash_pop(repo_path: String, index: String, state: State<'_, AppState>) -> Result<String, String> { git::stash_pop(&repo(&state, &repo_path)?, &index) }
#[tauri::command]
pub fn git_tags(repo_path: String, state: State<'_, AppState>) -> Result<Vec<String>, String> { git::tags(&repo(&state, &repo_path)?) }
#[tauri::command]
pub fn git_diagnostics(repo_path: String, state: State<'_, AppState>) -> Result<git::GitDiagnostics, String> { Ok(git::diagnostics(&repo(&state, &repo_path)?)) }

#[tauri::command]
pub fn git_remote_add(repo_path: String, name: String, url: String, state: State<'_, AppState>) -> Result<(), String> { git::remote_add(&repo(&state, &repo_path)?, &name, &url) }
#[tauri::command]
pub fn git_remote_remove(repo_path: String, name: String, state: State<'_, AppState>) -> Result<(), String> { git::remote_remove(&repo(&state, &repo_path)?, &name) }
#[tauri::command]
pub fn git_tag_create(repo_path: String, name: String, message: Option<String>, state: State<'_, AppState>) -> Result<(), String> { git::tag_create(&repo(&state, &repo_path)?, &name, message.as_deref()) }
#[tauri::command]
pub fn git_tag_delete(repo_path: String, name: String, state: State<'_, AppState>) -> Result<(), String> { git::tag_delete(&repo(&state, &repo_path)?, &name) }

#[tauri::command]
pub fn git_show_commit(repo_path: String, hash: String, state: State<'_, AppState>) -> Result<String, String> { git::show_commit(&repo(&state, &repo_path)?, &hash) }
#[tauri::command]
pub fn git_delete_branch(repo_path: String, name: String, state: State<'_, AppState>) -> Result<(), String> { git::delete_branch(&repo(&state, &repo_path)?, &name) }
#[tauri::command]
pub fn git_remote_branches(repo_path: String, state: State<'_, AppState>) -> Result<Vec<String>, String> { git::remote_branches(&repo(&state, &repo_path)?) }
