use serde::Serialize;
use std::path::Path;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct SearchResult {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub extension: String,
}

pub fn search_names(root: &Path, query: &str, limit: usize) -> Result<Vec<SearchResult>, String> {
    let q = query.trim().to_lowercase();
    if q.is_empty() { return Ok(vec![]); }
    let mut out = Vec::new();
    let walker = WalkDir::new(root).follow_links(false).into_iter().filter_entry(|e| {
        let name = e.file_name().to_string_lossy().to_lowercase();
        !matches!(name.as_str(), "node_modules" | "target" | "dist" | "build" | ".git" | ".next" | "__pycache__" | ".cache" | "vendor")
    });
    for entry in walker.flatten() {
        if out.len() >= limit { break; }
        let p = entry.path();
        let name = p.file_name().and_then(|n| n.to_str()).unwrap_or("").to_string();
        if name.is_empty() { continue; }
        let lower = name.to_lowercase();
        if !lower.contains(&q) { continue; }
        let is_dir = p.is_dir();
        let ext = if is_dir { String::new() } else { p.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase() };
        out.push(SearchResult { name, path: p.to_string_lossy().to_string(), is_dir, extension: ext });
    }
    Ok(out)
}
