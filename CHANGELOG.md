# Changelog

All notable changes to this project should be documented in this file.

## [0.1.0] - 2026-12-26

### Licensing
- Project prepared for release under the Apache License, Version 2.0 (see LICENSE/NOTICE; copyright holder: Ahnaf Alam Zarif).

### Added
- Initial Byte Station desktop application (Tauri 2 + Rust + React/TypeScript).
- Cloud Glass UI with light/dark glass mode and startup loading screen.
- Workspace file explorer with real filesystem operations (create/rename/copy/move/delete with recycle bin where possible).
- Monaco-based editor foundation: tabs, split editor, save/save-all, workspace filename search, problems/output panels.
- Git Control Center using real Git CLI: status, diff, stage/unstage/discard, commit, log/details, branches, remotes, stash, tags, diagnostics.
- Real Windows interactive terminal via ConPTY: shell discovery, tabs, split pane, search, restart/clear.
- System monitor with real OS metrics (CPU/memory/disks/network/processes/system details) and confirmed process termination.
- Settings UI for theme, background quality, editor, terminal, and workspace root.
- Windows NSIS packaging configuration and app icons.

### Security
- Workspace-root path normalization/validation for filesystem and Git operations.
- Terminal working directory restricted to allowed roots; terminal shell restricted to known shell IDs.
- Restrictive Tauri capability set (core + fullscreen window APIs only).
- Content Security Policy enabled.

### Known limitations
- No full LSP server management/wiring.
- No DAP debugger integration.
- No test discovery/execution integration.
- No extension marketplace/runtime.
- No visual Git graph, line/hunk staging, or full merge-conflict UI.
- Terminal settings/session restoration incomplete.
- Hardware sensor coverage depends on platform/API availability.
- No full automated test suite yet.
