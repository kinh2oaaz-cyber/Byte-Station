# Architecture

## High level

Byte Station is a Tauri 2 desktop app:

- **Frontend (WebView):** React + TypeScript + Vite + Tailwind. Renders UI and calls Tauri commands.
- **Backend (Rust):** Tauri commands/services for filesystem, search, projects, Git CLI, terminal PTY, system metrics, and local settings storage.
- **Desktop shell:** Tauri window/runtime.

## Frontend

- `src/app/App.tsx` — app shell, global keybindings, boot screen, background.
- `src/layouts/` — workstation layout.
- `src/components/` — shared UI (dock, status bar, boot screen, etc.).
- `src/modules/` — feature modules (home/files/search/projects/editor/terminal/git/system/settings).
- `src/services/` — typed Tauri service wrappers.
- `src/stores/` — Zustand app/editor state.
- `src/styles/` — Cloud Glass global styles.

## Backend

- `src-tauri/src/lib.rs` — Tauri setup, state, command registration.
- `src-tauri/src/security/` — path normalization and workspace-root allow checks.
- `src-tauri/src/filesystem/` + `commands/fs.rs` — file operations.
- `src-tauri/src/git/` + `commands/git.rs` — Git CLI operations.
- `src-tauri/src/terminal/` + `commands/terminal.rs` — ConPTY sessions.
- `src-tauri/src/system/` + `commands/system.rs` — system metrics/processes.
- `src-tauri/src/database/` + `commands/settings.rs` — SQLite settings storage.

## Security boundary

The frontend is untrusted input. The backend validates paths against allowed roots before filesystem/Git operations and validates terminal working directories.
