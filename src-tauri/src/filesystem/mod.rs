use serde::Serialize;
use std::fs;
use std::path::Path;
use std::time::UNIX_EPOCH;

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub is_hidden: bool,
    pub is_symlink: bool,
    pub size: u64,
    pub modified: Option<i64>,
    pub created: Option<i64>,
    pub extension: String,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct DiskInfo {
    pub name: String,
    pub mount_point: String,
    pub total_bytes: u64,
    pub available_bytes: u64,
    pub file_system: String,
    pub is_removable: bool,
}

fn to_unix(ts: std::io::Result<std::time::SystemTime>) -> Option<i64> {
    ts.ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map(|d| d.as_secs() as i64)
}

fn is_hidden(path: &Path) -> bool {
    let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
    if name.starts_with('.') { return true; }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        if let Ok(meta) = fs::metadata(path) {
            const FILE_ATTRIBUTE_HIDDEN: u32 = 0x2;
            const FILE_ATTRIBUTE_SYSTEM: u32 = 0x4;
            let attrs = meta.file_attributes();
            return (attrs & FILE_ATTRIBUTE_HIDDEN) != 0 || (attrs & FILE_ATTRIBUTE_SYSTEM) != 0;
        }
    }
    false
}

pub fn list_dir(path: &Path, show_hidden: bool) -> Result<Vec<FileEntry>, String> {
    let rd = fs::read_dir(path).map_err(|e| format!("Failed to read directory: {e}"))?;
    let mut entries: Vec<FileEntry> = Vec::new();
    for item in rd {
        let item = match item { Ok(v) => v, Err(_) => continue };
        let p = item.path();
        let meta = match fs::symlink_metadata(&p) { Ok(m) => m, Err(_) => continue };
        let hidden = is_hidden(&p);
        if !show_hidden && hidden { continue; }
        let is_symlink = meta.file_type().is_symlink();
        let is_dir = meta.is_dir();
        let name = item.file_name().to_string_lossy().to_string();
        let ext = if is_dir { String::new() } else { p.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase() };
        entries.push(FileEntry {
            name,
            path: p.to_string_lossy().to_string(),
            is_dir,
            is_hidden: hidden,
            is_symlink,
            size: if is_dir { 0 } else { meta.len() },
            modified: to_unix(meta.modified()),
            created: to_unix(meta.created()),
            extension: ext,
        });
    }
    entries.sort_by(|a, b| b.is_dir.cmp(&a.is_dir).then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())));
    Ok(entries)
}

pub fn read_text_file(path: &Path, max_bytes: usize) -> Result<String, String> {
    let meta = fs::metadata(path).map_err(|e| format!("Cannot read file: {e}"))?;
    if meta.is_dir() { return Err("Path is a directory".into()); }
    let mut bytes = fs::read(path).map_err(|e| format!("Cannot read file: {e}"))?;
    let truncated = bytes.len() > max_bytes;
    if truncated { bytes.truncate(max_bytes); }
    let mut text = String::from_utf8_lossy(&bytes).to_string();
    if truncated { text.push_str("\n\n[Preview truncated]"); }
    Ok(text)
}

pub fn write_text_file(path: &Path, content: &str) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Cannot create parent directory: {e}"))?;
    }
    let tmp = path.with_extension("bytestation.tmp");
    fs::write(&tmp, content).map_err(|e| format!("Cannot write temp file: {e}"))?;
    fs::rename(&tmp, path).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        format!("Cannot save file: {e}")
    })?;
    Ok(())
}

pub fn create_file(path: &Path) -> Result<(), String> {
    if path.exists() { return Err("File already exists".into()); }
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Cannot create parent directory: {e}"))?;
    }
    fs::write(path, "").map_err(|e| format!("Cannot create file: {e}"))
}

pub fn create_dir(path: &Path) -> Result<(), String> {
    fs::create_dir_all(path).map_err(|e| format!("Cannot create directory: {e}"))
}

pub fn rename_entry(path: &Path, new_name: &str) -> Result<(), String> {
    if new_name.contains('\\') || new_name.contains('/') || new_name.trim().is_empty() {
        return Err("Invalid name".into());
    }
    let parent = path.parent().ok_or("No parent directory")?;
    let dest = parent.join(new_name);
    if dest.exists() { return Err("Target already exists".into()); }
    fs::rename(path, dest).map_err(|e| format!("Cannot rename: {e}"))
}

pub fn delete_entry(path: &Path) -> Result<(), String> {
    // Prefer recycle bin for safety.
    trash::delete(path).map_err(|e| format!("Cannot delete (recycle bin): {e}"))
}

pub fn copy_entry(src: &Path, dest_dir: &Path) -> Result<(), String> {
    let name = src.file_name().ok_or("Invalid source name")?;
    let dest = dest_dir.join(name);
    if dest.exists() { return Err("Destination already exists".into()); }
    if src.is_dir() {
        copy_dir_recursive(src, &dest)
    } else {
        fs::copy(src, &dest).map(|_| ()).map_err(|e| format!("Cannot copy: {e}"))
    }
}

fn copy_dir_recursive(src: &Path, dest: &Path) -> Result<(), String> {
    fs::create_dir_all(dest).map_err(|e| format!("Cannot create directory: {e}"))?;
    for entry in fs::read_dir(src).map_err(|e| format!("Cannot read directory: {e}"))? {
        let entry = entry.map_err(|e| format!("Cannot read entry: {e}"))?;
        let p = entry.path();
        let d = dest.join(entry.file_name());
        if p.is_dir() { copy_dir_recursive(&p, &d)?; }
        else { fs::copy(&p, &d).map_err(|e| format!("Cannot copy file: {e}"))?; }
    }
    Ok(())
}

pub fn move_entry(src: &Path, dest_dir: &Path) -> Result<(), String> {
    let name = src.file_name().ok_or("Invalid source name")?;
    let dest = dest_dir.join(name);
    if dest.exists() { return Err("Destination already exists".into()); }
    fs::rename(src, &dest).map_err(|e| format!("Cannot move: {e}"))
}

pub fn open_in_os(path: &Path) -> Result<(), String> {
    open::that_detached(path).map_err(|e| format!("Cannot open: {e}"))
}

pub fn get_disks() -> Vec<DiskInfo> {
    use sysinfo::Disks;
    let disks = Disks::new_with_refreshed_list();
    disks.iter().map(|d| DiskInfo {
        name: d.name().to_string_lossy().to_string(),
        mount_point: d.mount_point().to_string_lossy().to_string(),
        total_bytes: d.total_space(),
        available_bytes: d.available_space(),
        file_system: d.file_system().to_string_lossy().to_string(),
        is_removable: d.is_removable(),
    }).collect()
}
