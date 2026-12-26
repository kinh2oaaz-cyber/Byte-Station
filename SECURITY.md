# Security Policy

## Supported version

| Version | Supported |
|---|---|
| 0.1.0 | Current pre-release/public-launch preparation |

## Reporting a vulnerability

Do **not** open a public issue for a suspected security vulnerability.

Instead, contact the repository owner privately (GitHub Security Advisory/private contact) with:
- a clear description of the issue,
- affected component/file,
- reproduction steps or proof of concept,
- impact assessment,
- suggested fix if available.

## Security model (v0.1.0)

Byte Station is a local Windows desktop application with real system access. It is **not a sandbox**.

Current controls:
- **Filesystem/Git path scoping:** backend normalizes paths and restricts operations to allowed workspace roots.
- **Terminal:** working directory is validated against allowed roots; shell launch is restricted to known shell IDs; terminal input goes to a real local PTY process.
- **Process control:** process termination is explicit and confirmed in UI; critical PIDs are refused by backend.
- **Tauri permissions:** restrictive capability set (core default + fullscreen window permissions only).
- **CSP:** enabled in Tauri config.
- **No plaintext credential store added by the app.**

## Known security considerations
- Terminal provides real shell access inside allowed workspace contexts by design.
- Process kill can terminate user processes (intentional feature; confirmation required in UI).
- Git push/pull/fetch use local Git credentials/configuration.
- Release builds are currently unsigned (SmartScreen/reputation warnings possible).
- Shell/dialog Tauri plugins remain in dependencies/build but are not granted broad frontend permissions.

## Safe use guidance
- Only add trusted workspace roots.
- Review destructive actions (delete/discard/kill/push/pull) before confirming.
- Do not run Byte Station as Administrator unless required.
