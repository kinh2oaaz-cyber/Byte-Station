# Installation

## Windows installer
1. Download `Byte Station_0.1.0_x64-setup.exe` from [GitHub Releases](https://github.com/kinh2oaaz-cyber/Byte-Station/releases/tag/ByteStation0.1).
2. Verify checksum (recommended):
   ```powershell
   Get-FileHash .\"Byte Station_0.1.0_x64-setup.exe\" -Algorithm SHA256
   ```
   Compare with `SHA256SUMS.txt` from the release.
3. Run the installer and follow prompts.
4. Start Byte Station and select a workspace folder.

## SmartScreen
The v0.1.0 build may be unsigned. Windows may show a SmartScreen warning. Verify the checksum and source before running.

## Uninstall
Use Windows Settings > Apps > Installed apps (or Control Panel) to uninstall Byte Station.
