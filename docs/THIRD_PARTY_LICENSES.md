# Third-Party Licenses & Asset Rights Register

Project: Byte Station
Project license: Apache-2.0 (see `LICENSE`)
Copyright holder: Ahnaf Alam Zarif
Audit date: 2026-12-26
Audit scope: source repo, dependency manifests/lockfiles, bundled/public assets, and Windows release artifacts present in `release/windows/`.

> Status meanings
> - **VERIFIED**: permission/terms established from primary evidence.
> - **VERIFIED WITH CONDITIONS**: redistribution permitted, but conditions/attribution apply.
> - **OWNER CONFIRMATION REQUIRED**: likely project-owned/supplied, but rights evidence is not documented.
> - **UNKNOWN**: insufficient evidence to confirm redistribution rights.
> - **BLOCKER**: known restriction prevents intended public distribution.

## 1) Application dependencies (npm)

Evidence: `package.json`, `package-lock.json` (310 package entries total, including transitive/dev). No GPL/AGPL/SSPL/BUSL/Commons-Clause license strings were detected by automated scan of lockfile license fields. This is a manifest/metadata audit, not a full source-file copyright scan of every dependency.

| Name | Version | Creator/Upstream | Source URL | License (declared) | Redistribution conditions | Required attribution | Evidence | Status |
|---|---:|---|---|---|---|---|---|---|
| @monaco-editor/react | 4.7.0 | Suren Atoyan / Microsoft ecosystem | https://github.com/suren-atoyan/monaco-react | MIT | Preserve copyright/license notice | Keep MIT notice in distributed copies where required | package-lock.json | VERIFIED WITH CONDITIONS |
| @tauri-apps/api | 2.13.0 | Tauri Programme | https://github.com/tauri-apps/tauri | Apache-2.0 OR MIT | Permissive; follow selected license terms | Preserve notices per selected license | package-lock.json | VERIFIED WITH CONDITIONS |
| @tauri-apps/plugin-dialog | 2.9.0 | Tauri Programme | https://github.com/tauri-apps/plugins-workspace | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | package-lock.json | VERIFIED WITH CONDITIONS |
| @tauri-apps/plugin-shell | 2.6.0 | Tauri Programme | https://github.com/tauri-apps/plugins-workspace | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | package-lock.json | VERIFIED WITH CONDITIONS |
| @xterm/xterm | 5.5.0 | xterm.js contributors | https://github.com/xtermjs/xterm.js | MIT | Preserve copyright/license notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| @xterm/addon-fit | 0.10.0 | xterm.js contributors | https://github.com/xtermjs/xterm.js | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| @xterm/addon-search | 0.16.0 | xterm.js contributors | https://github.com/xtermjs/xterm.js | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| @xterm/addon-web-links | 0.11.0 | xterm.js contributors | https://github.com/xtermjs/xterm.js | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| lucide-react | 0.511.0 | Lucide contributors | https://github.com/lucide-icons/lucide | ISC | Preserve copyright/permission notice | Keep ISC notice | package-lock.json | VERIFIED WITH CONDITIONS |
| motion | 15.0.3 | Motion (Framer/Motion One lineage) | https://github.com/motiondivision/motion | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| react | 18.3.1 | Meta / React contributors | https://github.com/facebook/react | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| react-dom | 18.3.1 | Meta / React contributors | https://github.com/facebook/react | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| three | 0.176.0 | three.js authors | https://github.com/mrdoob/three.js | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| zustand | 5.1.1 | Poimandres contributors | https://github.com/pmndrs/zustand | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| tailwindcss | 3.4.19 | Tailwind Labs | https://github.com/tailwindlabs/tailwindcss | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| vite | 6.4.6 | VoidZero/Vite contributors | https://github.com/vitejs/vite | MIT | Preserve notice | Keep MIT notice | package-lock.json | VERIFIED WITH CONDITIONS |
| typescript | 5.9.3 | Microsoft | https://github.com/microsoft/TypeScript | Apache-2.0 | Apache-2.0 terms apply | Preserve notices/license as required | package-lock.json | VERIFIED WITH CONDITIONS |
| Other transitive npm packages (294+) | various | various | see package-lock.json | Mostly MIT/ISC/BSD/Apache-2.0/CC0/BlueOak/Unlicense/MIT-0 (per lockfile metadata) | Per-package | Per-package | package-lock.json automated scan | VERIFIED WITH CONDITIONS (metadata-level) |

**npm audit notes:** No restrictive/copyleft license strings detected by scan. Full due diligence should still include reviewing package READMEs/LICENSE files for bundled assets/fonts inside dependencies (especially icon/font packages) before publication.

## 2) Rust dependencies (Cargo)

Evidence: `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `cargo metadata --format-version 1` (473 unique crate versions resolved including transitive deps). No GPL-only/AGPL/SSPL/BUSL found. One license expression requires attention because it includes LGPL as an option.

| Name | Version | Creator/Upstream | Source URL | License | Redistribution conditions | Required attribution | Evidence | Status |
|---|---:|---|---|---|---|---|---|---|
| tauri | 2.11.3 (resolved) | Tauri Programme | https://github.com/tauri-apps/tauri | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | cargo metadata | VERIFIED WITH CONDITIONS |
| tauri-build | 2.5.7 (resolved) | Tauri Programme | https://github.com/tauri-apps/tauri | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | cargo metadata | VERIFIED WITH CONDITIONS |
| tauri-plugin-dialog | 2.7.0 (resolved) | Tauri Programme | https://github.com/tauri-apps/plugins-workspace | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | cargo metadata | VERIFIED WITH CONDITIONS |
| tauri-plugin-shell | 2.3.5 (resolved) | Tauri Programme | https://github.com/tauri-apps/plugins-workspace | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | cargo metadata | VERIFIED WITH CONDITIONS |
| rusqlite | 0.32.1 | rusqlite contributors | https://github.com/rusqlite/rusqlite | MIT | Preserve notice | Keep MIT notice | cargo metadata | VERIFIED WITH CONDITIONS |
| portable-pty | 0.8.1 | Wez Furlong / wezterm project | https://github.com/wezterm/wezterm | MIT | Preserve notice | Keep MIT notice | cargo metadata | VERIFIED WITH CONDITIONS |
| sysinfo | 0.33.1 | Guillaume Gomez / sysinfo contributors | https://github.com/GuillaumeGomez/sysinfo | MIT | Preserve notice | Keep MIT notice | cargo metadata | VERIFIED WITH CONDITIONS |
| tokio | 1.52.3 (resolved) | Tokio contributors | https://github.com/tokio-rs/tokio | MIT | Preserve notice | Keep MIT notice | cargo metadata | VERIFIED WITH CONDITIONS |
| serde / serde_json | 1.x | Serde contributors | https://github.com/serde-rs | MIT OR Apache-2.0 | Permissive dual license | Preserve notices | cargo metadata | VERIFIED WITH CONDITIONS |
| r-efi | 5.3.0 / 7.2.0 | r-efi contributors | https://github.com/r-efi/r-efi | MIT OR Apache-2.0 OR LGPL-2.1-or-later | **OR** expression allows selecting MIT or Apache-2.0; do not select LGPL option for distribution | Preserve selected-license notices; document chosen license option in compliance records | cargo metadata | VERIFIED WITH CONDITIONS (license-choice attention) |
| Other transitive crates (460+) | various | various | crates.io / repos in cargo metadata | Mostly MIT/Apache-2.0/BSD/ISC/Zlib/Unicode/MPL-2.0/etc. | Per-crate; MPL-2.0 is file-level copyleft | Per-crate notices where required | cargo metadata automated scan | VERIFIED WITH CONDITIONS (metadata-level) |

**Rust audit notes:** The scan was metadata-based. A full release-grade audit should include `cargo deny`/license text collection and review for crates with MPL-2.0/Unicode/OFL-style terms if any fonts/data are embedded (none identified as embedded by Byte Station code).

## 3) Adapted UI components

| Name | Version | Creator | Source URL | License | Redistribution conditions | Required attribution | Evidence | Status |
|---|---:|---|---|---|---|---|---|---|
| Lamp Cord Theme Toggle | n/a (adapted snippet) | M. Taha / MC2 UI (mc2ui.dev) | https://www.mc2ui.dev/components/lamp-cord-theme-toggle | **UNKNOWN (no explicit license text found on page/site during audit)** | Not verified. Source is publicly displayed as copy-paste component, but no explicit redistribution/modification/commercial license grant was found. | Credit MC2 UI / M. Taha (already added); keep provenance note | Local file `src/components/ui/lamp-cord-theme-toggle.tsx`; mc2ui.dev page fetched 2026-12-26; no /terms page found (404) | **UNKNOWN / BLOCKER for public distribution until permission or explicit license is confirmed** |
| Generating Orb (+ utils) | n/a (adapted snippet) | M. Taha / MC2 UI (mc2ui.dev) | https://www.mc2ui.dev/components/generating-orb | **UNKNOWN** | Not verified. | Credit MC2 UI / M. Taha (already added); keep provenance note | Local files `src/components/ui/generating-orb.tsx`, `src/components/ui/generating-orb-utils/*`; mc2ui.dev page fetched 2026-12-26 | **UNKNOWN / BLOCKER for public distribution until permission or explicit license is confirmed** |
| Scramble Text | n/a (adapted snippet) | M. Taha / MC2 UI (mc2ui.dev) | https://www.mc2ui.dev/components/scramble-text | **UNKNOWN** | Not verified. | Credit MC2 UI / M. Taha (already added); keep provenance note | Local file `src/components/ui/scramble-text.tsx`; mc2ui.dev page fetched 2026-12-26 | **UNKNOWN / BLOCKER for public distribution until permission or explicit license is confirmed** |

**MC2 UI findings (important):** mc2ui.dev describes itself as a "free library" and provides "Copy code"/"Copy prompt" UI, but no explicit source-code license (MIT/Apache/etc.), no terms page, and no redistribution/modification grant was found during audit. "Free to view/copy from website" is not the same as a verified open-source redistribution license. Existing NOTICE/README credit is accurate as attribution but **not proof of permission**.

## 4) Fonts and icons

| Name | Version | Creator | Source URL | License | Redistribution conditions | Required attribution | Evidence | Status |
|---|---:|---|---|---|---|---|---|---|
| Lucide icon set (via lucide-react package) | 0.511.0 | Lucide contributors | https://lucide.dev / https://github.com/lucide-icons/lucide | ISC (package metadata) | Preserve ISC notice | Preserve notice in dependency/license materials | package-lock.json | VERIFIED WITH CONDITIONS |
| System fonts (Segoe UI/Consolas/Cascadia Code references) | n/a | Microsoft / system | n/a | Not bundled; system font names referenced in CSS | No font files redistributed by repo | None for references | `src/styles/globals.css` font-family stacks | VERIFIED (no bundled font files) |

No custom .ttf/.otf/.woff/.woff2 font files found in `public/` or `src-tauri/`.

## 5) Images and visual assets

| Name | Location | Creator/Source | Source URL | License | Commercial/modify/redistribute | Attribution required | Embedded in installer? | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
| Byte Station logo (source image) | `public/byte-station-logo.png` | Ahnaf Alam Zarif (owner-created, per owner confirmation) | n/a (owner-provided local asset) | Owner-owned (confirmation from owner) | Owner confirms creation/ownership; redistribution/modification permitted by owner for this project | No third-party attribution required (owner asset) | Yes, bundled by Vite into frontend assets / installer | file exists; owner stated "logo was made by me" (2026-12-26) | **VERIFIED (owner confirmation)** |
| Generated app icons (derived from logo) | `src-tauri/icons/*` (png/ico/icns/android/ios) | Generated from owner-made logo via Tauri icon tooling | n/a | Derivative of owner logo | Same as logo (owner-owned) | None | Yes (Windows icon resources/installer) | files exist; generation command used in project; logo owner-confirmed | **VERIFIED (owner confirmation, derived)** |
| code_on_screen.jpg | `public/hero/code_on_screen.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes (frontend bundle) | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| code_screen_1.jpg | `public/hero/code_screen_1.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| developer_coding.jpg | `public/hero/developer_coding.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| hands_typing_code.jpg | `public/hero/hands_typing_code.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| laptop_coffee_code.jpg | `public/hero/laptop_coffee_code.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| macbook_coding.jpg | `public/hero/macbook_coding.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| outdoor_coding_laptop.jpg | `public/hero/outdoor_coding_laptop.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| pointing_code.jpg | `public/hero/pointing_code.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| pointing_laptop_code.jpg | `public/hero/pointing_laptop_code.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |
| woman_programming.jpg | `public/hero/woman_programming.jpg` | Owner stated "from react" (exact source/package/license not specified) | Unknown / not documented | UNKNOWN (exact license not documented) | Not verified | Unknown | Yes | file exists; owner note "hero image is from react" (2026-12-26) | **OWNER CONFIRMATION REQUIRED / BLOCKER until exact source + license is documented** |

**Image audit note:** `coding_images_package` was not found in the workspace during this audit (path referenced in request but absent). No EXIF/source metadata was extracted; filenames appear generic/stock-like. Owner stated hero images are "from react" but did not specify exact source package/URL/license (React library itself does not provide these stock photos). Exact source + license must be documented before public release. Do not treat local presence as redistribution permission.

## 6) Other bundled third-party resources

| Name | Version | Creator | Source URL | License | Redistribution conditions | Required attribution | Evidence | Status |
|---|---:|---|---|---|---|---|---|---|
| WebView2 bootstrapper (runtime dependency, not bundled installer payload by this repo config) | n/a | Microsoft | https://developer.microsoft.com/microsoft-edge/webview2/ | Microsoft terms (separate) | Not bundled as redistributable by repo; NSIS uses webviewInstallMode downloadBootstrapper | Follow Microsoft WebView2 redistribution terms if packaging changes | `src-tauri/tauri.conf.json` (`webviewInstallMode: "downloadBootstrapper"`) | VERIFIED WITH CONDITIONS |
| NSIS/Tauri bundler-generated installer resources | n/a | Tauri/NSIS toolchain | Tauri/NSIS projects | toolchain licenses apply | Generated artifacts; ensure toolchain license compliance if redistributing bundled runtime components | N/A in source repo | `release/windows/Byte Station_0.1.0_x64-setup.exe` exists | VERIFIED WITH CONDITIONS (limited inspection) |

## 7) Windows installer distribution audit (limited)

Evidence inspected: local files `release/windows/Byte Station_0.1.0_x64-setup.exe`, `release/windows/byte-station.exe`, `release/windows/SHA256SUMS.txt`; config `src-tauri/tauri.conf.json`.

- The installer/exe were built locally and contain the bundled frontend assets (including hero images and logo/icons) and compiled Rust/JS dependency output. A full binary SBOM was **not** generated.
- NSIS installer internals were **not** fully unpacked in this audit (no NSIS extraction tooling used). Therefore, embedded resource/license text coverage inside the installer is **not fully verified**.
- Because source/asset provenance is unresolved for MC2 UI snippets and image assets, the current installer should be treated as **not cleared for public distribution**.
- WebView2 is configured as `downloadBootstrapper` (not an offline WebView2 runtime redistribution).

## 8) Compliance actions taken (safe)

- Confirmed root LICENSE is official Apache-2.0 text and copyright holder is Ahnaf Alam Zarif (2026).
- Added this third-party register.
- Updated NOTICE/README to make MC2 UI and image-asset rights explicitly "confirmation required / not verified for redistribution" (without removing components/assets).

## 9) Required owner actions before public release

1. **MC2 UI (BLOCKER):** obtain written permission from MC2 UI / M. Taha (mc2ui.dev) for redistribution/modification in a public Apache-2.0 GitHub project + bundled binaries, or replace the 3 components with clearly licensed alternatives.
2. **Logo (cleared by owner confirmation):** owner confirmed they made the logo. Keep this confirmation in project records.
3. **Hero images (BLOCKER):** document exact source URL/package/license for all `public/hero/*.jpg` (owner said "from react" — exact source not yet identified), or replace with images you own or that are licensed for redistribution (and keep attribution where required).
4. **Dependency notice packaging:** for a binary release, include/offer accessible third-party license notices (at minimum via repo + release notes; ideally generate a consolidated THIRD_PARTY_NOTICES for bundled deps).
5. **Re-run audit after replacements/permissions:** update this register with evidence links and change statuses from UNKNOWN/BLOCKER to VERIFIED/VERIFIED WITH CONDITIONS.
