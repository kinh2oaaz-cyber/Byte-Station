# Contributing to Byte Station

Thanks for your interest in Byte Station.

## Before you start
- Read the [README](README.md), [Architecture](docs/ARCHITECTURE.md), and [Security](SECURITY.md).
- For large changes, open an issue first so the approach can be discussed.

## Local setup
1. Install Node.js (LTS), Rust stable, and Windows build tools.
2. Clone the repo and install dependencies:
   ```powershell
   npm install
   ```
3. Run desktop dev:
   ```powershell
   npm run tauri dev
   ```

## Development guidelines
- Keep changes focused and minimal.
- Preserve the Cloud Glass visual identity.
- Do not add fake/mock data for system, Git, terminal, or filesystem features.
- Do not bypass workspace-root path validation.
- Do not add destructive actions without confirmation.
- Do not commit secrets, local DBs, logs, build artifacts, or installer binaries.

## Verification
Run relevant checks before opening a PR:
```powershell
npx tsc --noEmit
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
```

If you touch Rust UI-adjacent behavior, also smoke-test with:
```powershell
npm run tauri dev
```

## License of contributions

By submitting a contribution (code, docs, or other material) to this repository, you agree that your contribution is licensed under the project's Apache License 2.0 terms (see [LICENSE](LICENSE)), unless you explicitly state otherwise in writing. Do not submit code you do not have the right to license.

## Pull requests
- Describe the problem and the solution.
- Include screenshots for UI changes.
- List what you tested.
- Call out limitations or follow-up work honestly.
