# Third-party notices

## Upstream projects reviewed (no source reused)

The following projects were inspected as references. No files, assets, or code from them were copied into OmniOS.

| Project | Inspected revision | License observed | Source |
|---|---|---|---|
| PILLAR — Dynamic Island for Windows | `4017de9ee1c83d156952771a9f685175bbb27e9f` | MIT | [GitHub](https://github.com/warpirate/pillar-dynamic-island-for-windows) |
| Islet | `61c86806623b2a82ca65ca23585505f4fb32035e` | MIT | [GitHub](https://github.com/goprocker/Islet) |
| Lenovo Legion Toolkit (Team fork) | `ab16eb1b7972eee998cd845a7ca0b2c5c5e67997` | GPL-3.0 with an additional linking exception in the repository license | [GitHub](https://github.com/LenovoLegionToolkit-Team/LenovoLegionToolkit) |

Repository revisions were resolved from upstream `HEAD` and shallow clones on 2026-12-06. Recheck before any later reuse. The LLT repository describes itself as community-maintained and not officially affiliated with Lenovo. Its source has not been included; any future linking, adaptation, or distribution requires a separate license review.

## Current application dependencies

The frontend directly declares React, React DOM, Geist fontsource, lucide-react, Vite, TypeScript, and Tauri API/CLI packages in `package.json`. The native scaffold declares Tauri, Serde, and the Windows crate in `src-tauri/Cargo.toml`. Their transitive dependency licenses are not enumerated here; regenerate and review a complete dependency/license inventory before distributing a build. Preserve upstream notices for any assets or components introduced later.

License text for the bundled React, Lucide icons, and Geist font is included in [public/licenses](public/licenses). The aurora wallpaper was generated for this prototype. The application mark was created for the prototype.

## Branding

OmniOS is an independent prototype. PILLAR, Islet, Lenovo Legion Toolkit, and Lenovo marks remain the property of their respective owners. No third-party branding or assets are claimed as OmniOS assets.
