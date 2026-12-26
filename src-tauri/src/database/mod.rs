use rusqlite::{params, Connection, OptionalExtension};
use std::path::Path;

pub fn init(db_path: &Path) -> Result<(), String> {
    let conn = Connection::open(db_path).map_err(|e| format!("DB open failed: {e}"))?;
    conn.execute_batch(
        "
        PRAGMA journal_mode=WAL;
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS workspace_roots (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            path TEXT NOT NULL UNIQUE,
            is_default INTEGER NOT NULL DEFAULT 0,
            created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS recent_files (
            path TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            opened_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS recent_projects (
            path TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            kind TEXT NOT NULL,
            opened_at INTEGER NOT NULL,
            pinned INTEGER NOT NULL DEFAULT 0
        );
        "
    ).map_err(|e| format!("DB init failed: {e}"))?;
    // ensure updated_at exists for compatibility with older DBs; ignore if already there
    let _ = conn.execute("ALTER TABLE settings ADD COLUMN updated_at INTEGER", []);
    Ok(())
}

pub fn open(db_path: &Path) -> Result<Connection, String> {
    Connection::open(db_path).map_err(|e| format!("DB open failed: {e}"))
}

fn has_column(conn: &Connection, table: &str, col: &str) -> bool {
    let sql = format!("PRAGMA table_info({})", table);
    if let Ok(mut stmt) = conn.prepare(&sql) {
        if let Ok(rows) = stmt.query_map([], |row| row.get::<_, String>(1)) {
            for r in rows.flatten() {
                if r.eq_ignore_ascii_case(col) { return true; }
            }
        }
    }
    false
}

pub fn get_setting(conn: &Connection, key: &str) -> Result<Option<String>, String> {
    let mut stmt = conn.prepare("SELECT value FROM settings WHERE key = ?1").map_err(|e| e.to_string())?;
    let val = stmt.query_row(params![key], |row| row.get::<_, String>(0)).optional().map_err(|e| e.to_string())?;
    Ok(val)
}

pub fn set_setting(conn: &Connection, key: &str, value: &str) -> Result<(), String> {
    let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs() as i64).unwrap_or(0);
    if has_column(conn, "settings", "updated_at") {
        conn.execute(
            "INSERT INTO settings(key, value, updated_at) VALUES(?1, ?2, ?3)
             ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at",
            params![key, value, now],
        ).map_err(|e| e.to_string())?;
    } else {
        conn.execute(
            "INSERT INTO settings(key, value) VALUES(?1, ?2)
             ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            params![key, value],
        ).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[derive(Clone, Debug)]
pub struct WorkspaceRootRow {
    pub id: String,
    pub name: String,
    pub path: String,
    pub is_default: bool,
}

pub fn list_workspace_roots(db_path: &Path) -> Result<Vec<WorkspaceRootRow>, String> {
    let conn = open(db_path)?;
    let mut stmt = conn.prepare("SELECT id, name, path, is_default FROM workspace_roots ORDER BY is_default DESC, created_at DESC").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(WorkspaceRootRow {
            id: row.get(0)?,
            name: row.get(1)?,
            path: row.get(2)?,
            is_default: row.get::<_, i64>(3)? != 0,
        })
    }).map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for r in rows { out.push(r.map_err(|e| e.to_string())?); }
    Ok(out)
}

pub fn load_workspace_roots(db_path: &Path) -> Result<Vec<String>, String> {
    Ok(list_workspace_roots(db_path)?.into_iter().map(|r| r.path).collect())
}

pub fn upsert_workspace_root(db_path: &Path, path: &str, name: &str, make_default: bool) -> Result<(), String> {
    let conn = open(db_path)?;
    let id = format!("ws-{:x}", md5_like(path));
    conn.execute(
        "INSERT INTO workspace_roots(id, name, path, is_default, created_at) VALUES(?1, ?2, ?3, ?4, strftime('%s','now'))
         ON CONFLICT(path) DO UPDATE SET name=excluded.name, is_default=CASE WHEN excluded.is_default=1 THEN 1 ELSE workspace_roots.is_default END",
        params![id, name, path, if make_default { 1 } else { 0 }],
    ).map_err(|e| e.to_string())?;
    if make_default {
        conn.execute("UPDATE workspace_roots SET is_default = CASE WHEN path = ?1 THEN 1 ELSE 0 END", params![path]).map_err(|e| e.to_string())?;
    }
    Ok(())
}

pub fn remove_workspace_root(db_path: &Path, path: &str) -> Result<(), String> {
    let conn = open(db_path)?;
    conn.execute("DELETE FROM workspace_roots WHERE path = ?1 COLLATE NOCASE", params![path]).map_err(|e| e.to_string())?;
    Ok(())
}

fn md5_like(s: &str) -> u64 {
    let mut h: u64 = 1469598103934665603;
    for b in s.to_lowercase().as_bytes() {
        h ^= *b as u64;
        h = h.wrapping_mul(1099511628211);
    }
    h
}
