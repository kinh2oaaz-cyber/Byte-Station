# Byte Station

<p align="center">
  <img src="public/byte-station-logo.png" alt="Byte Station logo" width="132" />
</p>

<p align="center">
  <strong>Your Developer Workstation.</strong><br/>
  A native Windows developer workstation built with Rust, Tauri 2, React, and TypeScript.
</p>

<p align="center">
  <sub>v0.1.0 &nbsp;•&nbsp; Windows 10/11 (x64) &nbsp;•&nbsp; Apache-2.0 &nbsp;•&nbsp; Local-first desktop app</sub>
</p>

---

## Overview

Byte Station is a local-first Windows workstation that brings common development workflows into one native app: files, editor, Git, terminal, system monitoring, and workspace settings.

It is designed to be practical and transparent: real filesystem access (scoped to workspaces you select), real Git CLI operations, real ConPTY terminals, and real OS metrics. The UI uses a Cloud Glass visual style (light/dark), with performance controls for ordinary Windows hardware.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/Screenshot%20(365).png" alt="Byte Station workspace home" width="100%"/><br/><sub>Workspace</sub></td>
    <td align="center"><img src="docs/screenshots/Screenshot%20(366).png" alt="Byte Station editor" width="100%"/><br/><sub>Editor</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/Screenshot%20(367).png" alt="Byte Station git" width="100%"/><br/><sub>Git</sub></td>
    <td align="center"><img src="docs/screenshots/Screenshot%20(368).png" alt="Byte Station terminal" width="100%"/><br/><sub>Terminal</sub></td>
  </tr>
</table>

<details>
<summary>More screenshots</summary>

| Screen | Preview |
|---|---|
| System / Settings | ![System](docs/screenshots/Screenshot%20(369).png) |
| Additional view | ![View](docs/screenshots/Screenshot%20(370).png) |
| Additional view | ![View](docs/screenshots/Screenshot%20(371).png) |
| Additional view | ![View](docs/screenshots/Screenshot%20(372).png) |
| Additional view | ![View](docs/screenshots/Screenshot%20(373).png) |

</details>

## Features (v0.1.0)

### Implemented

| Area | What works |
|---|---|
| **Workspace selection** | Native folder picker, recent workspaces, active workspace switching/removal, backend path authorization scoped to selected roots. |
| **Files** | Browse workspace directories, create/rename/copy/move/delete (recycle bin where supported), open files in editor. |
| **Editor (Monaco foundation)** | Tabbed editing, dirty indicators, save/save all, split editor, command palette, workspace filename search, syntax highlighting, problems/output panels, status bar. |
| **Git (real Git CLI)** | Repo status, staged/unstaged/untracked changes, diff, stage/unstage/discard (confirmed), commit, log/details, branches (create/switch/safe delete), remotes (add/remove/fetch/pull/push), stash, tags, diagnostics. |
| **Terminal (real ConPTY)** | Interactive Windows shells (PowerShell/pwsh/cmd/Git Bash/WSL when available), tabs, split pane, search, restart/clear/close, shell allowlist, cwd restricted to allowed workspace roots. |
| **System monitor (real OS data)** | CPU/memory/disk/network/uptime/host info, process list with confirmed termination, GPU/battery/dev-tool details where available. |
| **Cloud Glass UI** | Light/Dark Glass theme, translucent panels, soft depth, startup screen, dock navigation, lazy-loaded modules. |
| **Performance settings** | Graphics quality (Performance/Balanced/High), cloud background on/off, animation quality, reduced motion, pause background when hidden, integrated-GPU optimization, render resolution scale. Settings persist locally. |
| **Security** | Backend path validation against allowed workspace roots, terminal cwd/shell restrictions, restricted Tauri capabilities, CSP enabled. |

### Partial / foundation

- Editor language intelligence beyond Monaco basics (no full LSP server manager/wiring yet).
- Debug/test UI is not wired to DAP/test runners.
- Git graph / line-hunk staging / full merge-conflict resolver UI.
- Terminal session restoration/persistence across app restarts (sessions persist across module switches inside a running app).

### Not implemented yet

- Full LSP integration.
- DAP debugger integration.
- Test discovery/execution.
- Extension/plugin marketplace/runtime.
- Visual commit graph, hunk staging, merge-conflict UI.
- Full automated test suite.

## Technology stack

- **Desktop:** Tauri 2, Rust
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Editor:** Monaco Editor (`@monaco-editor/react`)
- **Terminal:** xterm.js + `portable-pty` (ConPTY)
- **UI/motion:** Motion, Lucide icons, custom Cloud Glass components
- **3D/background:** Three.js / custom WebGL ASCII-gradient background (adaptive quality)
- **Local storage:** SQLite (`rusqlite`, bundled)

## System requirements

- **OS:** Windows 10/11 (x64)
- **WebView2:** required by Tauri (installer uses bootstrapper download mode)
- **Git:** required for Git features (must be available on PATH)
- **Optional tools:** PowerShell 7, Git Bash, WSL, Node/Rust/Python/Cargo etc. depending on your workflow

Minimum/recommended RAM/CPU are not formally benchmarked. The app is designed for modest Windows hardware; use **Settings → Performance/Appearance** (Performance graphics, reduced motion, lower render resolution, or disable cloud background) on integrated GPUs.

## Installation (Windows)

### End users
1. Download the latest installer from [GitHub Releases](https://github.com/kinh2oaaz-cyber/Byte-Station/releases/tag/ByteStation0.1).
2. Run `Byte Station_0.1.0_x64-setup.exe`.
3. Launch **Byte Station**.

> v0.1.0 builds are currently **unsigned**. Windows SmartScreen may warn about an unsigned/low-reputation app. Verify checksums before running.

Verify checksum (PowerShell):
```powershell
Get-FileHash .\"Byte Station_0.1.0_x64-setup.exe\" -Algorithm SHA256
```
Compare with `SHA256SUMS.txt` from the release.

### First-time setup
1. Launch Byte Station.
2. Choose a workspace folder (any accessible Windows directory).
3. The selected folder becomes the active workspace root for Files/Editor/Git/Terminal/Search.
4. You can switch or remove recent workspaces from Settings.

## Development setup

### Prerequisites
- Windows 10/11 x64
- [Node.js](https://nodejs.org/) (LTS recommended) + npm
- [Rust](https://rustup.rs/) stable toolchain
- Tauri Windows prerequisites (WebView2 + C/C++ toolchain). This repo was validated with Rust GNU target + MinGW-w64; MSVC may also work if configured.

### Install
```powershell
git clone https://github.com/kinh2oaaz-cyber/Byte-Station.git
cd Byte-Station
npm install
```

### Run
```powershell
# frontend only (Vite)
npm run dev

# desktop dev (Tauri)
npm run tauri dev
```

If using a portable MinGW toolchain, ensure Rust/cargo and MinGW `bin` are on `PATH` before running Tauri commands.

### Checks / build
```powershell
npx tsc --noEmit
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
```

Release artifacts (default Tauri target dir): `src-tauri/target/release/` (or `CARGO_TARGET_DIR` if set), including the NSIS installer under `bundle/nsis/`.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

- React frontend renders the Cloud Glass workstation UI and calls typed Tauri commands.
- Rust/Tauri backend handles filesystem, Git CLI, ConPTY terminal sessions, system metrics, and local settings DB.
- Security boundary: backend validates/normalizes paths against allowed workspace roots.

## Configuration & settings

Settings are stored locally (SQLite app data). Key settings:
- **Workspace:** active root, recent workspaces, show hidden files.
- **Appearance:** Light/Dark Glass, animation quality.
- **Performance:** graphics quality, cloud background, reduced motion, pause background when hidden, optimize for integrated graphics, render resolution scale.
- **Editor:** font size, word wrap, minimap.
- **Terminal:** font size, default shell.

## Security & privacy

See [SECURITY.md](SECURITY.md).

- Byte Station is **local-first**. It does not include telemetry.
- Filesystem/Git/terminal operations are constrained to user-authorized workspace roots (backend validation).
- Terminal uses an allowlisted shell ID (not arbitrary executable paths).
- The app is **not a sandbox**. Opening a workspace grants the app access to that workspace scope.

## Performance notes

- The Cloud Glass background uses an adaptive WebGL renderer (DPR/FPS caps, pause-when-hidden, reduced effects on lower quality modes).
- Modules are lazy-loaded to reduce startup cost.
- For integrated GPUs (e.g. Ryzen 5 PRO 4650U class), use **Performance** graphics quality or disable cloud background.

## Known limitations (v0.1.0)

- No full LSP server management/wiring (Monaco foundation only).
- No DAP debugger integration.
- No test discovery/execution integration.
- No extension marketplace/runtime.
- No visual Git commit graph, line/hunk staging, or full merge-conflict UI.
- Terminal settings/session restoration across restarts is incomplete.
- Hardware sensor coverage depends on what Windows/APIs expose.
- No full automated test suite yet (validation currently: typecheck, frontend build, cargo check, smoke/manual checks, release build).
- Windows builds are unsigned (SmartScreen warning possible).

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions are accepted under the Apache-2.0 project license terms.

## License

Copyright © 2026 Ahnaf Alam Zarif.

Byte Station is licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The Apache 2.0 software license does not grant permission to use the Byte Station name, logo, or other branding for endorsement or misleading promotion. Trademark/branding rights are separate from the software license.

## Third-party credits

Built with open-source projects including Tauri, Rust, React, Vite, TypeScript, Tailwind CSS, Monaco Editor, xterm.js, Three.js, Motion, and Lucide. See dependency manifests and [docs/THIRD_PARTY_LICENSES.md](docs/THIRD_PARTY_LICENSES.md).

UI component credit (permission review required before public distribution):
- Lamp Cord Theme Toggle — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/lamp-cord-theme-toggle
- Generating Orb — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/generating-orb
- Scramble Text — MC2 UI / M. Taha (adapted). Source: https://www.mc2ui.dev/components/scramble-text

## Support

- Issues: https://github.com/kinh2oaaz-cyber/Byte-Station/issues
- Security reports: see [SECURITY.md](SECURITY.md) (please do not open public issues for sensitive reports)
