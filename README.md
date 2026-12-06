# OmniOS

OmniOS is a Windows desktop shell prototype with a compact top-center island, quick controls, and a multi-tab workspace. The current build is a demo: coursework, session history, media, some device status and app entries are sample content. No Canvas, AI tutoring, calendar, or OmniTutor service is connected.

The Cloud browser opens the dashboard for review. The Windows shell starts at the compact island. The browser UI includes Overview, OmniTutor, Academics, Legion, Deck, Automation, Apps, and Settings views. Local interactions include a 25-minute focus timer, appearance/layout preferences, a command registry, media demo controls, and a class reminder preview. The Tauri v2 Windows scaffold adds a tray, bounded island window resizing, system status, and master volume control/readback. System status/volume use native integration only in the Windows desktop build; browser preview reports unavailable where no native bridge exists.

## Run

Requirements: Node.js/npm for the frontend. To run the desktop shell, use Windows 10/11 with the Rust toolchain and Tauri v2 prerequisites installed.

```sh
npm ci
npm run dev
```

Vite serves the Cloud/browser UI on port 3000. For the native Windows app:

```powershell
npm ci
npm run tauri dev
```

Create a frontend production bundle with `npm run build`. Run the Cloud browser checks as described in [DEVELOPMENT.md](DEVELOPMENT.md). The Windows installer target is NSIS (`npm run tauri build`). Native Windows build/runtime verification depends on a Windows host with Rust and the required Tauri toolchain.

## Project status

This repository is an early prototype, not a complete operating environment. See [ROADMAP.md](ROADMAP.md) for what is present and what remains. [SECURITY.md](SECURITY.md) describes current data boundaries; [DEVELOPMENT.md](DEVELOPMENT.md) covers the code layout and commands; [PLUGIN_SDK.md](PLUGIN_SDK.md) is a proposal, not an implemented plugin API.

No source code from PILLAR, Islet, or Lenovo Legion Toolkit is incorporated. Their repositories were reviewed as design and architecture references; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
