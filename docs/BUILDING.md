# Building Byte Station (Windows)

## Prerequisites
- Windows 10/11 x64
- Node.js LTS + npm
- Rust stable (`rustup`)
- Tauri Windows prerequisites (WebView2 + C/C++ toolchain)

## Install dependencies
```powershell
npm install
```

## Dev
```powershell
npm run tauri dev
```

## Verification
```powershell
npx tsc --noEmit
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
```

## Release build (NSIS)
```powershell
npm run tauri build
```

Artifacts are produced by Tauri under `src-tauri/target/` (or `CARGO_TARGET_DIR` if set), typically:
- `release/byte-station.exe`
- `release/bundle/nsis/Byte Station_0.1.0_x64-setup.exe`

## Toolchain note
Local validation in this workspace used the Rust GNU target with a MinGW-w64 toolchain. MSVC may also work if properly installed, but validate on your machine/CI environment.
