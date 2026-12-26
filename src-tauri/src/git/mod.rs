use serde::Serialize;
use std::path::Path;
use std::process::Command;

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitFileChange {
    pub path: String,
    pub status: String,
    pub staged: bool,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitStatus {
    pub repo_path: String,
    pub branch: String,
    pub upstream: Option<String>,
    pub ahead: i32,
    pub behind: i32,
    pub staged: Vec<GitFileChange>,
    pub unstaged: Vec<GitFileChange>,
    pub untracked: Vec<String>,
    pub clean: bool,
    pub merge_in_progress: bool,
    pub rebase_in_progress: bool,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitBranch {
    pub name: String,
    pub current: bool,
    pub remote: bool,
    pub upstream: Option<String>,
    pub last_commit: Option<String>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitRemote {
    pub name: String,
    pub fetch_url: String,
    pub push_url: String,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitCommit {
    pub hash: String,
    pub short_hash: String,
    pub author: String,
    pub email: String,
    pub date: String,
    pub message: String,
    pub refs: String,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitStash {
    pub index: String,
    pub message: String,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GitDiagnostics {
    pub git_version: Option<String>,
    pub user_name: Option<String>,
    pub user_email: Option<String>,
    pub default_branch: Option<String>,
    pub is_repo: bool,
}

fn run_git(repo: &Path, args: &[&str]) -> Result<String, String> {
    let out = Command::new("git")
        .args(args)
        .current_dir(repo)
        .output()
        .map_err(|e| format!("Failed to run git: {e}"))?;
    if out.status.success() {
        Ok(String::from_utf8_lossy(&out.stdout).to_string())
    } else {
        let err = String::from_utf8_lossy(&out.stderr).to_string();
        let out_s = String::from_utf8_lossy(&out.stdout).to_string();
        Err(if err.trim().is_empty() { out_s.trim().to_string() } else { err.trim().to_string() })
    }
}

pub fn is_repo(path: &Path) -> bool {
    Command::new("git").args(["rev-parse", "--is-inside-work-tree"]).current_dir(path).output()
        .map(|o| o.status.success()).unwrap_or(false)
}

pub fn diagnostics(repo: &Path) -> GitDiagnostics {
    let git_version = Command::new("git").arg("--version").output().ok().and_then(|o| if o.status.success(){ Some(String::from_utf8_lossy(&o.stdout).trim().to_string()) } else { None });
    let user_name = run_git(repo, &["config", "--get", "user.name"]).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let user_email = run_git(repo, &["config", "--get", "user.email"]).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let default_branch = run_git(repo, &["config", "--get", "init.defaultBranch"]).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    GitDiagnostics { git_version, user_name, user_email, default_branch, is_repo: is_repo(repo) }
}

pub fn status(repo: &Path) -> Result<GitStatus, String> {
    if !is_repo(repo) { return Err("Not a Git repository".into()); }
    let branch = run_git(repo, &["rev-parse", "--abbrev-ref", "HEAD"]).unwrap_or_else(|_| "unknown".into()).trim().to_string();
    let upstream = run_git(repo, &["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let (ahead, behind) = if upstream.is_some() {
        let ab = run_git(repo, &["rev-list", "--left-right", "--count", "@{u}...HEAD"]).unwrap_or_default();
        let mut parts = ab.split_whitespace();
        let behind_n = parts.next().unwrap_or("0").parse().unwrap_or(0);
        let ahead_n = parts.next().unwrap_or("0").parse().unwrap_or(0);
        (ahead_n, behind_n)
    } else { (0, 0) };
    let raw = run_git(repo, &["status", "--porcelain"])?;
    let mut staged = Vec::new();
    let mut unstaged = Vec::new();
    let mut untracked = Vec::new();
    for line in raw.lines() {
        if line.len() < 3 { continue; }
        let x = line.chars().nth(0).unwrap_or(' ');
        let y = line.chars().nth(1).unwrap_or(' ');
        let path = line[3..].trim().to_string();
        if x == '?' && y == '?' { untracked.push(path); continue; }
        if x != ' ' { staged.push(GitFileChange { path: path.clone(), status: x.to_string(), staged: true }); }
        if y != ' ' { unstaged.push(GitFileChange { path, status: y.to_string(), staged: false }); }
    }
    let clean = staged.is_empty() && unstaged.is_empty() && untracked.is_empty();
    let git_dir = run_git(repo, &["rev-parse", "--git-dir"]).unwrap_or_default();
    let git_dir = git_dir.trim();
    let merge_in_progress = std::path::Path::new(git_dir).join("MERGE_HEAD").exists() || repo.join(git_dir).join("MERGE_HEAD").exists();
    let rebase_in_progress = std::path::Path::new(git_dir).join("rebase-apply").exists() || std::path::Path::new(git_dir).join("rebase-merge").exists() || repo.join(git_dir).join("rebase-apply").exists() || repo.join(git_dir).join("rebase-merge").exists();
    Ok(GitStatus { repo_path: repo.to_string_lossy().to_string(), branch, upstream, ahead, behind, staged, unstaged, untracked, clean, merge_in_progress, rebase_in_progress })
}

pub fn log(repo: &Path, limit: usize) -> Result<Vec<GitCommit>, String> {
    let fmt = "%H|%h|%an|%ae|%ad|%s|%D";
    let out = run_git(repo, &["log", &format!("-n{limit}"), &format!("--pretty=format:{fmt}"), "--date=short"])?;
    let mut items = Vec::new();
    for line in out.lines() {
        let parts: Vec<&str> = line.splitn(7, '|').collect();
        if parts.len() < 6 { continue; }
        items.push(GitCommit {
            hash: parts[0].to_string(),
            short_hash: parts[1].to_string(),
            author: parts[2].to_string(),
            email: parts[3].to_string(),
            date: parts[4].to_string(),
            message: parts[5].to_string(),
            refs: parts.get(6).unwrap_or(&"").to_string(),
        });
    }
    Ok(items)
}

pub fn branches(repo: &Path) -> Result<Vec<GitBranch>, String> {
    let out = run_git(repo, &["branch", "--all", "--format=%(HEAD)|%(refname:short)|%(upstream:short)|%(subject)"])?;
    let mut items = Vec::new();
    for line in out.lines() {
        let parts: Vec<&str> = line.splitn(4, '|').collect();
        if parts.len() < 2 { continue; }
        let name = parts[1].trim().to_string();
        let remote = name.starts_with("remotes/") || name.contains("origin/");
        items.push(GitBranch {
            current: parts[0].trim() == "*",
            name,
            remote,
            upstream: parts.get(2).map(|s| s.trim().to_string()).filter(|s| !s.is_empty()),
            last_commit: parts.get(3).map(|s| s.trim().to_string()).filter(|s| !s.is_empty()),
        });
    }
    Ok(items)
}

pub fn remotes(repo: &Path) -> Result<Vec<GitRemote>, String> {
    let out = run_git(repo, &["remote", "-v"])?;
    let mut map: std::collections::BTreeMap<String, GitRemote> = std::collections::BTreeMap::new();
    for line in out.lines() {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 3 { continue; }
        let name = parts[0].to_string();
        let url = parts[1].to_string();
        let kind = parts[2];
        let entry = map.entry(name.clone()).or_insert(GitRemote { name, fetch_url: String::new(), push_url: String::new() });
        if kind.contains("fetch") { entry.fetch_url = url.clone(); }
        if kind.contains("push") { entry.push_url = url; }
    }
    Ok(map.into_values().collect())
}

pub fn diff(repo: &Path, path: &str, staged: bool) -> Result<String, String> {
    if staged {
        run_git(repo, &["diff", "--staged", "--", path])
    } else {
        run_git(repo, &["diff", "--", path])
    }
}

pub fn stage(repo: &Path, path: &str) -> Result<(), String> { run_git(repo, &["add", "--", path]).map(|_| ()) }
pub fn stage_all(repo: &Path) -> Result<(), String> { run_git(repo, &["add", "-A"]).map(|_| ()) }
pub fn unstage(repo: &Path, path: &str) -> Result<(), String> { run_git(repo, &["restore", "--staged", "--", path]).map(|_| ()) }
pub fn unstage_all(repo: &Path) -> Result<(), String> { run_git(repo, &["reset"]).map(|_| ()) }
pub fn discard(repo: &Path, path: &str) -> Result<(), String> { run_git(repo, &["restore", "--", path]).map(|_| ()) }
pub fn commit(repo: &Path, message: &str) -> Result<String, String> {
    if message.trim().is_empty() { return Err("Commit message cannot be empty".into()); }
    run_git(repo, &["commit", "-m", message])
}
pub fn create_branch(repo: &Path, name: &str) -> Result<(), String> {
    if name.trim().is_empty() { return Err("Branch name cannot be empty".into()); }
    run_git(repo, &["branch", name]).map(|_| ())
}
pub fn switch_branch(repo: &Path, name: &str) -> Result<(), String> {
    run_git(repo, &["checkout", name]).map(|_| ())
}
pub fn fetch(repo: &Path) -> Result<String, String> { run_git(repo, &["fetch", "--all", "--prune"]) }
pub fn pull(repo: &Path) -> Result<String, String> { run_git(repo, &["pull"]) }
pub fn push(repo: &Path) -> Result<String, String> { run_git(repo, &["push"]) }
pub fn stash_list(repo: &Path) -> Result<Vec<GitStash>, String> {
    let out = run_git(repo, &["stash", "list", "--format=%gd|%s"]).unwrap_or_default();
    let mut items = Vec::new();
    for line in out.lines() {
        let parts: Vec<&str> = line.splitn(2,'|').collect();
        if parts.len() < 2 { continue; }
        items.push(GitStash { index: parts[0].to_string(), message: parts[1].to_string() });
    }
    Ok(items)
}
pub fn stash_save(repo: &Path, message: Option<&str>) -> Result<String, String> {
    match message.filter(|m| !m.trim().is_empty()) {
        Some(m) => run_git(repo, &["stash", "push", "-m", m]),
        None => run_git(repo, &["stash", "push"]),
    }
}
pub fn stash_apply(repo: &Path, index: &str) -> Result<String, String> { run_git(repo, &["stash", "apply", index]) }
pub fn stash_pop(repo: &Path, index: &str) -> Result<String, String> { run_git(repo, &["stash", "pop", index]) }
pub fn tags(repo: &Path) -> Result<Vec<String>, String> {
    let out = run_git(repo, &["tag", "--list", "--sort=-creatordate"]).unwrap_or_default();
    Ok(out.lines().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect())
}


pub fn remote_add(repo: &Path, name: &str, url: &str) -> Result<(), String> {
    if name.trim().is_empty() || url.trim().is_empty() { return Err("Remote name and URL are required".into()); }
    run_git(repo, &["remote", "add", name, url]).map(|_| ())
}
pub fn remote_remove(repo: &Path, name: &str) -> Result<(), String> {
    run_git(repo, &["remote", "remove", name]).map(|_| ())
}
pub fn tag_create(repo: &Path, name: &str, message: Option<&str>) -> Result<(), String> {
    if name.trim().is_empty() { return Err("Tag name is required".into()); }
    match message.filter(|m| !m.trim().is_empty()) {
        Some(m) => run_git(repo, &["tag", "-a", name, "-m", m]).map(|_| ()),
        None => run_git(repo, &["tag", name]).map(|_| ()),
    }
}
pub fn tag_delete(repo: &Path, name: &str) -> Result<(), String> {
    run_git(repo, &["tag", "-d", name]).map(|_| ())
}

pub fn show_commit(repo: &Path, hash: &str) -> Result<String, String> {
    run_git(repo, &["show", "--unified=3", "--format=commit %H%nAuthor: %an <%ae>%nDate: %ad%n%n    %s%n", "--date=short", hash])
}
pub fn delete_branch(repo: &Path, name: &str) -> Result<(), String> {
    run_git(repo, &["branch", "-d", name]).map(|_| ())
}
pub fn remote_branches(repo: &Path) -> Result<Vec<String>, String> {
    let out = run_git(repo, &["branch", "-r", "--format=%(refname:short)"]).unwrap_or_default();
    Ok(out.lines().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect())
}
