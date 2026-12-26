# Byte Station

<p align="center">
  <img src="public/byte-station-logo.png" alt="Byte Station logo" width="140" />
</p>

<p align="center">
  <strong>Your development workspace, all in one place.</strong>
</p>

<p align="center">
  A native Windows developer workstation built with Rust, Tauri 2, and React.
</p>

<p align="center">
  <sub>Release: v0.1.0 · Platform: Windows 10/11 (x64) · Status: initial public release preparation</sub>
</p>

---

## Overview

Byte Station is a local-first desktop workstation for Windows that brings common development workflows into one native app: files, Git, terminal, editor, system monitoring, and workspace settings.

The goal is practical: reduce context switching between separate tools while keeping actions real, inspectable, and workspace-scoped.

## What’s in v0.1.0

### Implemented
- **Cloud Glass UI** — light/dark glass theme, translucent panels, soft depth, and a startup loading screen.
- **Workspace & file explorer** — browse allowed workspace roots, create/rename/copy/move/delete files (recycle bin where possible), open files in the editor.
- **Code editor (Monaco foundation)** — tabbed editing, split editor, file save/save-all, workspace filename search, syntax highlighting, problems/output panels, status bar, and Git/terminal integration points.
- **Git Control Center (real Git CLI)** — repo status, staged/unstaged/untracked changes, diff, stage/unstage/discard (confirmed), commit, log + commit details, branches (create/switch/safe delete), remotes (add/remove/fetch/pull/push), stash, tags, diagnostics.
- **Terminal (real ConPTY)** — interactive Windows shells (PowerShell/pwsh/cmd/Git Bash/WSL when available), tabs, split pane, search, restart/clear/close.
- **System monitor (real OS data)** — CPU/memory/disk/network/uptime/host info, process list with confirmed termination, system details (GPU/battery/dev tools where available).
- **Settings** — Cloud Glass mode toggle, background quality, editor/terminal preferences, workspace root selection.
- **Security hardening** — workspace-root path validation for FS/Git operations, terminal working-directory restriction to allowed roots, shell allowlist, restricted Tauri capabilities, CSP enabled.

### Partial / foundation (not complete yet)
- Editor language intelligence beyond Monaco basics (no full LSP server manager/wiring).
- Debugging/test integration UI is not wired to DAP/test runners.
- Git graph / line-hunk staging / full merge-conflict resolver UI.
- Persistent terminal settings/session restoration.

## Screenshots

> Add real screenshots from the running app before public launch.

Place screenshots in `docs/screenshots/`:

| Screen | File |
|---|---|
| Workstation / Home | `docs/screenshots/home.png` |
| Editor | `docs/screenshots/editor.png` |
| Git Control Center | `docs/screenshots/git.png` |
| Terminal | `docs/screenshots/terminal.png` |
| System Monitor | `docs/screenshots/system.png` |
| Settings | `docs/screenshots/settings.png` |
| Dark Glass | `docs/screenshots/dark-glass.png` |

## Installation (Windows)

### End users
1. Download the latest Windows installer from the **GitHub Releases** page (when published).
2. Run `Byte Station_<version>_x64-setup.exe`.
3. Launch **Byte Station**.

> v0.1.0 builds are currently unsigned. Windows SmartScreen may warn about an unsigned/low-reputation app.

### System requirements
- Windows 10/11 (x64)
- Git installed and available on PATH (for Git features)
- Optional: PowerShell 7, Git Bash, WSL, Node/Rust/Python/etc. depending on your workflow

Minimum/recommended RAM/CPU values are not formally benchmarked yet. The app is designed to run on modest Windows hardware; disable/reduce background animation in Settings for integrated graphics.

## Technology stack

- **Desktop:** Tauri 2, Rust
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Editor:** Monaco Editor
- **Terminal:** xterm.js + portable-pty (ConPTY)
- **UI/motion:** Motion, Lucide icons, custom Cloud Glass components
- **3D/background:** Three.js / custom ASCII gradient background
- **Local storage:** SQLite (rusqlite, bundled)

## Development setup

### Prerequisites
- Windows 10/11 x64
- [Node.js](https://nodejs.org/) (LTS recommended) + npm
- [Rust](https://rustup.rs/) stable toolchain
- A Windows C/C++ toolchain supported by Tauri/Rust on your machine (MSVC Build Tools or MinGW-w64 GNU toolchain)

### Install
```powershell
git clone https://github.com/kinh2oaaz-cyber/Byte-Station.git
cd BYTE-STATION
npm install
```

### Run (frontend only)
```powershell
npm run dev
```

### Run (desktop dev)
```powershell
npm run tauri dev
```

If you use a portable MinGW toolchain, make sure Rust/cargo and MinGW `bin` are on `PATH` before running Tauri commands.

### Checks / build
```powershell
npx tsc --noEmit
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
```

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

- React frontend renders the Cloud Glass workstation UI and calls typed Tauri commands.
- Rust/Tauri backend handles filesystem, Git CLI, ConPTY terminal sessions, system metrics, and local settings DB.
- Security boundary: backend validates/normalizes paths against allowed workspace roots.

## Security

See [SECURITY.md](SECURITY.md). Byte Station is a local desktop tool with real filesystem/process access; it applies workspace scoping and confirmations, but it is **not** a sandbox.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).

## Known limitations (v0.1.0)

- No full LSP server management/connection wiring yet (Monaco foundation only).
- No DAP debugger integration.
- No test discovery/execution integration.
- No extension marketplace/runtime.
- No visual Git commit graph, line/hunk staging, or full merge-conflict UI.
- Terminal settings/session restoration is incomplete.
- Hardware sensor coverage depends on what Windows/APIs expose.
- No full automated test suite yet (validation currently: typecheck, frontend build, cargo check, smoke test, release build).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Byte Station is licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).

The Apache 2.0 software license does not grant permission to use the Byte Station name, logo, or other branding for endorsement or misleading promotion. Trademark/branding rights are separate from the software license.

## Acknowledgments

Byte Station is built with open-source projects including Tauri, Rust, React, Vite, TypeScript, Tailwind CSS, Monaco Editor, xterm.js, Three.js, Motion, and Lucide. See dependency manifests for full lists.

UI component credit (permission review required before public distribution):
- Lamp Cord Theme Toggle — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/lamp-cord-theme-toggle
- Generating Orb — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/generating-orb
- Scramble Text — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/scramble-text

See [docs/THIRD_PARTY_LICENSES.md](docs/THIRD_PARTY_LICENSES.md) for the full third-party license/asset audit. MC2 UI component redistribution permission and hero image source/license documentation are still required before public release. Logo is owner-confirmed.
