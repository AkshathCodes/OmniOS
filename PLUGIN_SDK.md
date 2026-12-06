# Plugin SDK direction (proposal only)

OmniOS does not currently load plugins or expose a plugin SDK. This document records a possible direction for future design; it is not a supported API or implementation guarantee.

## Proposed integration levels

1. Shortcut: launch an independently installed application.
2. Command: register a constrained action in the OmniOS command registry.
3. Widget: render a bounded status or action widget.
4. Module: provide a full application view through a versioned host contract.

## Design requirements before implementation

A future manifest should identify the plugin and version, minimum host version, requested capabilities, contributed views/widgets/commands, settings schema, and event subscriptions. Host approval should be specific to capabilities and revocable. Plugins must not receive arbitrary shell execution, raw credentials, or a general-purpose privileged native bridge. Local communication should be authenticated, versioned, and bound to the user's session. Failure, uninstall, compatibility, and data migration behavior must be defined before stabilizing a contract.

No manifest schema, event API, plugin runtime, sample plugin, permission UI, or compatibility promise exists yet. Do not build external integrations against this proposal.
