use serde::Serialize;
use std::fs;
use std::path::Path;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ProjectInfo {
    pub name: String,
    pub path: String,
    pub kind: String,
    pub markers: Vec<String>,
}

fn detect_markers(dir: &Path) -> (String, Vec<String>) {

    let mut markers = Vec::new();
    let mut kind = String::from("Folder");

    if let Ok(entries) = fs::read_dir(dir) {
        for e in entries.flatten() {
            let name = e.file_name().to_string_lossy().to_string();
            let lower = name.to_lowercase();
            match lower.as_str() {
                "cargo.toml" => { markers.push(name); kind = "Rust".into(); }
                "package.json" => { markers.push(name); if kind == "Folder" { kind = "Node.js".into(); } }
                "pyproject.toml" | "requirements.txt" => { markers.push(name); if kind == "Folder" { kind = "Python".into(); } }
                "go.mod" => { markers.push(name); if kind == "Folder" { kind = "Go".into(); } }
                "pom.xml" => { markers.push(name); if kind == "Folder" { kind = "Java".into(); } }
                "build.gradle" | "build.gradle.kts" => { markers.push(name); if kind == "Folder" { kind = "Java".into(); } }
                ".git" => { markers.push(".git".into()); }
                _ => {
                    if lower.ends_with(".sln") || lower.ends_with(".csproj") {
                        markers.push(name);
                        if kind == "Folder" { kind = ".NET".into(); }
                    }
                }
            }
        }
    }
    // if it only has .git, call it Git repo
    if kind == "Folder" && markers.iter().any(|m| m == ".git") {
        kind = "Git Repository".into();
    }
    (kind, markers)
}

pub fn scan_projects(root: &Path, max_depth: usize, limit: usize) -> Result<Vec<ProjectInfo>, String> {
    let mut out = Vec::new();
    let mut seen = std::collections::HashSet::new();
    let walker = WalkDir::new(root).max_depth(max_depth).follow_links(false).into_iter().filter_entry(|e| {
        if !e.file_type().is_dir() { return false; }
        let name = e.file_name().to_string_lossy().to_lowercase();
        !matches!(name.as_str(), "node_modules" | "target" | "dist" | "build" | ".git" | ".next" | "__pycache__" | "vendor" | ".cache")
    });

    for entry in walker.flatten() {
        if out.len() >= limit { break; }
        let p = entry.path();
        let (kind, markers) = detect_markers(p);
        if markers.is_empty() { continue; }
        let path_str = p.to_string_lossy().to_string();
        if !seen.insert(path_str.to_lowercase()) { continue; }
        let name = p.file_name().and_then(|n| n.to_str()).unwrap_or(&path_str).to_string();
        out.push(ProjectInfo { name, path: path_str, kind, markers });
    }
    out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(out)
}
