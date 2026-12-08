# Development

## Prerequisites

- Node.js/npm compatible with the Vite toolchain.
- For the native desktop shell: Windows 10/11, Rust, and the platform prerequisites listed in the [Tauri v2 setup guide](https://v2.tauri.app/start/prerequisites/).

## Commands

```sh
npm ci
npm run dev       # Vite browser UI on port 3000
npm run build     # TypeScript check and Vite production bundle
npm run preview   # Serve the built frontend
```

On Windows, start the Tauri application with:

```powershell
npm run tauri dev
npm run tauri build -- --target x86_64-pc-windows-msvc
```

Build before browser tests. Install the test browser once with `npx playwright install chromium`, then run `npm run test:browser`. The suite starts a preview server on port 4173.

In Codex Cloud, use the installed browser with `OMNIOS_BROWSER_PATH=/usr/bin/chromium npm run test:browser`. To serve the built UI through an authenticated Cloud preview, bind port 3000 and set `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` to the environment’s verified preview hostname.

## Windows Store build

Run these commands from the repository root in a Visual Studio Developer PowerShell with the `x86_64-pc-windows-msvc` Rust toolchain installed. This builds the executable for the MSIX without generating an NSIS installer.

```powershell
npm ci
npm run build
cargo build --manifest-path src-tauri/Cargo.toml --release --locked --target x86_64-pc-windows-msvc --features tauri/custom-protocol --bin omnios
python .\store\verify_omnios_imports.py .\src-tauri\target\x86_64-pc-windows-msvc\release\omnios.exe
```

The import check catches the orphaned `GetCurrentThreadId` import that crashed the original Windows preview at startup. A passing result is a static check. Verify launch and tray behavior on Windows with the signed package. If Smart App Control blocks unsigned build tools or build scripts, build in a separate environment that targets Windows x64 MSVC.

## Layout

- `src/model.ts`: tabs, preferences, demo commands/media, and shared helpers.
- `src/Overview.tsx`: overview widgets and local interactions.
- `src/modules/`: OmniTutor, Academics, Legion, Deck, Automation, Apps, and Settings views.
- `src-tauri/`: Tauri v2 window, tray, command handlers, and Windows native implementation.
- `vite.config.ts`: browser dev server configuration (port 3000).

Keep demo data clearly identified. An integration is not complete until its real service/native behavior, unavailable/error states, and privacy boundary are implemented and verified. Cloud browser results do not establish Windows hardware behavior.
