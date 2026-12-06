# Roadmap

This roadmap tracks the prototype as it exists. A visible UI control does not imply a working external integration.

## Phase 0 — Discovery and architecture

- Done: inspect PILLAR, Islet, and Lenovo Legion Toolkit repositories, revisions, architecture, and license terms.
- Done: document architecture, roadmap, third-party review, security boundaries, development, and a provisional plugin direction.
- Blocked by unavailable source: no OmniTutor repository or repository metadata was present in the permitted workspace, so its stack, APIs, and integration compatibility remain unknown.

## Phase 1 — OmniShell prototype

- Present: React/Vite interface with Overview, quick controls, and dashboard tabs; theme/layout preferences; demo data labels; local focus timer; command palette/registry and class reminder preview.
- Present in Tauri scaffold: Windows transparent top-center shell, tray, bounded resize command, system status, and master volume set/readback.
- Verification: TypeScript and Vite production build passed. Nine Playwright tests passed against the production preview in Cloud Chromium, covering the island states, controls, keyboard navigation, mobile layouts, preferences, and local workflows. The native Windows build and runtime remain unverified.
- Remaining: Windows validation, screen scaling/multiple monitor review, global shortcut, focus/fullscreen behavior, native status behavior, and tray/window lifecycle checks on actual Windows.

## Next milestones

1. Validate the shell on Windows; correct lifecycle, window positioning, accessibility, keyboard, and DPI behavior.
2. Extend the existing local preferences and typed prototype adapter to native services with explicit unavailable and error states.
3. Inspect OmniTutor when its source is available, then define an adapter without replacing its existing application.
4. Implement real academic service connections only after credentials, service APIs, privacy boundaries, and error handling are available.
5. Add hardware integration after checking Lenovo model and driver support and the official LLT documentation.
6. Design and implement a permissioned extension API only after core interfaces are stable.

Performance, installer, synchronization, authentication, broad device integrations, and production readiness have not been measured or completed.
