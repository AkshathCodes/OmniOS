# Architecture

## Current prototype

OmniOS has a React + TypeScript frontend built with Vite and a separate Tauri v2 desktop shell. `src/model.ts` holds shared tab, preference, command, demo media, and formatting definitions. `src/Overview.tsx` and `src/modules/` contain the overview and feature views. The browser build is served on port 3000; it can render demo UI without native Windows services.

The Tauri scaffold lives in `src-tauri/`. The main window is configured as a small, transparent, always-on-top island window, hidden from the taskbar and without decorations. Rust commands in `src-tauri/src/lib.rs` expose system status, master volume, and bounded island-state resizing to the frontend. Windows master volume is backed by Windows Core Audio; system status reads battery where available. The tray can reopen/restore the shell. The Tauri capability file is the boundary for frontend native access.

## Data and integration boundaries

The current interface is mostly local presentation state and browser `localStorage` preferences. Demo course, assignment, session, media, app-catalog, and automation content is not fetched from services. The tutor view does not call an AI provider. Deck actions do not invoke shell commands. The Legion view's profile controls are a UI demo, not a Lenovo hardware integration.

The local OmniTutor adapter in `src/integrations/omniTutor.ts` holds session questions in memory. The external OmniTutor connection, plugin loader, general event bus, database, authentication flows, Canvas adapter, and credential store are deferred.

## Upstream research and direction

PILLAR is the closest architecture reference: Tauri 2, React/TypeScript, Rust, Vite, and native Windows integration. Islet is an Electron application with interaction patterns and features that may inform future work. Lenovo Legion Toolkit is a separate .NET 9 WPF utility with its own hardware support and a GPL-3.0 license plus linking exception. OmniOS has not incorporated their source code. Future Lenovo support should use documented, supported interfaces and keep compatibility and licensing review separate from this UI prototype.

The current boundary is intentionally simple: React owns view state and demo interactions; narrowly scoped Tauri commands own native status, volume, and window operations. Any future service or plugin boundary needs explicit data contracts, permissions, error behavior, and migration support before implementation.
