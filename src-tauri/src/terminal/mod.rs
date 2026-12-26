use portable_pty::{native_pty_system, CommandBuilder, PtySize, MasterPty, Child};
use std::collections::HashMap;
use std::io::{Read, Write};
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, State};
use uuid::Uuid;

pub struct PtySession {
    pub master: Box<dyn MasterPty + Send>,
    pub writer: Box<dyn Write + Send>,
    pub child: Box<dyn Child + Send>,
    pub shell: String,
    pub cwd: String,
}

pub struct TerminalState {
    pub sessions: Mutex<HashMap<String, PtySession>>,
}

impl TerminalState {
    pub fn new() -> Self {
        Self { sessions: Mutex::new(HashMap::new()) }
    }
}

#[derive(serde::Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ShellInfo {
    pub id: String,
    pub name: String,
    pub path: String,
    pub available: bool,
}

fn command_exists(cmd: &str) -> Option<String> {
    // try `where` on windows
    let out = std::process::Command::new("where").arg(cmd).output().ok()?;
    if !out.status.success() { return None; }
    let s = String::from_utf8_lossy(&out.stdout);
    s.lines().next().map(|l| l.trim().to_string()).filter(|l| !l.is_empty())
}

fn git_bash_path() -> Option<String> {
    // common locations
    let candidates = [
        "C:\\Program Files\\Git\\bin\\bash.exe",
        "C:\\Program Files (x86)\\Git\\bin\\bash.exe",
    ];
    for c in candidates { if std::path::Path::new(c).exists() { return Some(c.to_string()); } }
    command_exists("bash.exe")
}

pub fn discover_shells() -> Vec<ShellInfo> {
    let mut out = Vec::new();
    let pwsh = command_exists("pwsh.exe").or_else(|| command_exists("pwsh"));
    out.push(ShellInfo { id: "pwsh".into(), name: "PowerShell 7".into(), path: pwsh.clone().unwrap_or_default(), available: pwsh.is_some() });
    let ps = command_exists("powershell.exe").or_else(|| command_exists("powershell"));
    out.push(ShellInfo { id: "powershell".into(), name: "Windows PowerShell".into(), path: ps.clone().unwrap_or_default(), available: ps.is_some() });
    let cmd = command_exists("cmd.exe").or_else(|| command_exists("cmd"));
    out.push(ShellInfo { id: "cmd".into(), name: "Command Prompt".into(), path: cmd.clone().unwrap_or_default(), available: cmd.is_some() });
    let bash = git_bash_path();
    out.push(ShellInfo { id: "gitbash".into(), name: "Git Bash".into(), path: bash.clone().unwrap_or_default(), available: bash.is_some() });
    let wsl = command_exists("wsl.exe").or_else(|| command_exists("wsl"));
    out.push(ShellInfo { id: "wsl".into(), name: "WSL".into(), path: wsl.clone().unwrap_or_default(), available: wsl.is_some() });
    out
}

fn shell_command(shell: &str) -> Result<(String, Vec<String>), String> {
    match shell.to_lowercase().as_str() {
        "cmd" => Ok(("cmd.exe".into(), vec![])),
        "gitbash" | "bash" => {
            let p = git_bash_path().ok_or("Git Bash not found on this system")?;
            Ok((p, vec!["--login".into(), "-i".into()]))
        }
        "wsl" => Ok(("wsl.exe".into(), vec![])),
        "pwsh" => Ok(("pwsh.exe".into(), vec!["-NoLogo".into()])),
        "powershell" | "ps" | "" => Ok(("powershell.exe".into(), vec!["-NoLogo".into()])),
        other => Err(format!("Unknown or unavailable shell: {other}")),
    }
}

pub fn create_session(app: AppHandle, state: &State<'_, TerminalState>, shell: String, cwd: String) -> Result<String, String> {
    let pty_system = native_pty_system();
    let pair = pty_system.openpty(PtySize { rows: 30, cols: 120, pixel_width: 0, pixel_height: 0 })
        .map_err(|e| format!("Failed to open PTY: {e}"))?;

    let (cmd_name, args) = shell_command(&shell)?;
    let mut cmd = CommandBuilder::new(&cmd_name);
    cmd.args(args);
    let cwd_path = if cwd.trim().is_empty() { std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")) } else { PathBuf::from(&cwd) };
    if cwd_path.exists() {
        cmd.cwd(&cwd_path);
    } else {
        return Err(format!("Working directory does not exist: {}", cwd_path.display()));
    }

    let child = pair.slave.spawn_command(cmd).map_err(|e| format!("Failed to spawn shell '{}': {e}", cmd_name))?;
    drop(pair.slave);

    let mut reader = pair.master.try_clone_reader().map_err(|e| format!("Failed to clone PTY reader: {e}"))?;
    let writer = pair.master.take_writer().map_err(|e| format!("Failed to take PTY writer: {e}"))?;
    let id = Uuid::new_v4().to_string();
    let id_clone = id.clone();
    let app_clone = app.clone();

    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        loop {
            match reader.read(&mut buf) {
                Ok(0) => break,
                Ok(n) => {
                    let data = String::from_utf8_lossy(&buf[..n]).to_string();
                    let _ = app_clone.emit(&format!("terminal-output-{}", id_clone), data);
                }
                Err(_) => break,
            }
        }
        let _ = app_clone.emit(&format!("terminal-exit-{}", id_clone), "");
    });

    let session = PtySession { master: pair.master, writer, child, shell: shell.clone(), cwd: cwd_path.to_string_lossy().to_string() };
    state.sessions.lock().map_err(|_| "Terminal state lock poisoned".to_string())?.insert(id.clone(), session);
    Ok(id)
}

pub fn write_session(state: &State<'_, TerminalState>, id: &str, data: &str) -> Result<(), String> {
    let mut sessions = state.sessions.lock().map_err(|_| "Terminal state lock poisoned".to_string())?;
    let session = sessions.get_mut(id).ok_or("Terminal session not found")?;
    session.writer.write_all(data.as_bytes()).map_err(|e| format!("Failed to write to PTY: {e}"))?;
    session.writer.flush().map_err(|e| format!("Failed to flush PTY: {e}"))
}

pub fn resize_session(state: &State<'_, TerminalState>, id: &str, cols: u16, rows: u16) -> Result<(), String> {
    let sessions = state.sessions.lock().map_err(|_| "Terminal state lock poisoned".to_string())?;
    let session = sessions.get(id).ok_or("Terminal session not found")?;
    session.master.resize(PtySize { rows, cols, pixel_width: 0, pixel_height: 0 }).map_err(|e| format!("Failed to resize PTY: {e}"))
}

pub fn kill_session(state: &State<'_, TerminalState>, id: &str) -> Result<(), String> {
    let mut sessions = state.sessions.lock().map_err(|_| "Terminal state lock poisoned".to_string())?;
    if let Some(mut session) = sessions.remove(id) {
        let _ = session.child.kill();
    }
    Ok(())
}
