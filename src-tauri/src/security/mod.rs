use std::path::{Path, PathBuf};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum SecurityError {
    #[error("Path is not allowed: {0}")]
    NotAllowed(String),
    #[error("Invalid path: {0}")]
    Invalid(String),
    #[error("Path does not exist: {0}")]
    NotFound(String),
}

pub fn normalize_path(path: &str) -> Result<PathBuf, SecurityError> {
    let raw = path.trim();
    if raw.is_empty() {
        return Err(SecurityError::Invalid("Empty path".into()));
    }
    let p = PathBuf::from(raw);
    let canonical = dunce_or_normalize(&p)?;
    Ok(canonical)
}

fn dunce_or_normalize(p: &Path) -> Result<PathBuf, SecurityError> {
    // If path exists, canonicalize to resolve symlinks/junctions.
    if p.exists() {
        let c = std::fs::canonicalize(p).map_err(|e| SecurityError::Invalid(e.to_string()))?;
        // Strip Windows \\?\ prefix for consistency
        let s = c.to_string_lossy().to_string();
        let cleaned = s.strip_prefix(r"\\?\").unwrap_or(&s).to_string();
        return Ok(PathBuf::from(cleaned));
    }
    // For non-existent paths (create), canonicalize parent.
    let parent = p.parent().ok_or_else(|| SecurityError::Invalid("No parent".into()))?;
    let name = p.file_name().ok_or_else(|| SecurityError::Invalid("No file name".into()))?;
    let parent_canon = std::fs::canonicalize(parent).map_err(|e| SecurityError::Invalid(format!("Parent invalid: {e}")))?;
    let ps = parent_canon.to_string_lossy().to_string();
    let cleaned = ps.strip_prefix(r"\\?\").unwrap_or(&ps).to_string();
    Ok(PathBuf::from(cleaned).join(name))
}

pub fn is_allowed(path: &Path, roots: &[String]) -> bool {
    let p = path.to_string_lossy().to_lowercase();
    roots.iter().any(|r| {
        let root = r.trim_end_matches('\\').trim_end_matches('/').to_lowercase();
        if root.is_empty() { return false; }
        p == root || p.starts_with(&(root.clone() + "\\"))
    })
}

pub fn ensure_allowed(path: &Path, roots: &[String]) -> Result<(), SecurityError> {
    if is_allowed(path, roots) {
        Ok(())
    } else {
        Err(SecurityError::NotAllowed(path.to_string_lossy().to_string()))
    }
}
