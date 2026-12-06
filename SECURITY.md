# Security and privacy

## Current prototype boundaries

- Academic, tutoring, app-catalog, media, and automation content shown in the UI is sample/demo content. No external services or OmniTutor repository are connected.
- The tutor prototype keeps entered questions in component memory for the current view; it does not send them to an AI provider.
- The Deck can call registered local actions. Automation previews display a local result when run manually.
- Appearance preferences, selected tabs and demo profiles, Deck pins, manual demo automation rules, and demo assignment completion are stored on the device in browser storage. The build is intended for sample data.
- The Windows shell exposes a small set of native commands for system status, master volume, and island resizing. Review Tauri capabilities and command validation whenever these are expanded.

## Not yet implemented

There is no secure credential storage, authenticated local IPC service, plugin permission system, Canvas connection, screen capture flow, account system, remote API, or plugin execution sandbox. These must not be represented as existing protections or capabilities.

## Development guidance

Keep native commands narrow and validate all values crossing the frontend/native boundary. Keep service integrations disabled until the user configures them; do not log credentials, screen content, or academic records. Add a reviewed Tauri capability for each new native API and document the data sent, storage location, and failure behavior. Treat any future plugin as untrusted until a permission and isolation design exists.

Report suspected vulnerabilities through the repository's private reporting channel once one is established. No private security contact is configured yet.
