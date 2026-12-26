# Release Guide (v0.1.0)

Byte Station is licensed under the Apache License 2.0. Contributions are accepted under Apache 2.0 terms unless explicitly stated otherwise.

## Pre-release checklist
- [x] License selected: Apache-2.0 (LICENSE added; copyright holder: Ahnaf Alam Zarif)
- [ ] Real screenshots captured into `docs/screenshots/`
- [ ] README placeholders replaced (repo URL, screenshot images)
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` passes
- [ ] `cargo check --manifest-path src-tauri/Cargo.toml` passes
- [ ] `npm run tauri build` passes
- [ ] Smoke test installed/built app
- [ ] SHA256 checksums generated
- [ ] No secrets/local DB/logs/artifacts committed

## Suggested tag
`v0.1.0`

## Suggested release assets
- `Byte Station_0.1.0_x64-setup.exe`
- `SHA256SUMS.txt`

## Publish commands (owner-run only)
```powershell
# after license + screenshots + final review
git init                       # only if you decide to create a repo here
git add .
git commit -m "chore: prepare Byte Station v0.1.0 release"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
git tag v0.1.0
git push origin v0.1.0
```

> Do not push/publish without owner approval. This repo currently has no git history/remote configured.
