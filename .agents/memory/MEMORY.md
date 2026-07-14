# Memory Index

- [OpenAPI-derived response fields must be computed server-side](openapi-computed-fields.md) — a required response field with no matching DB column causes a 500 (Zod validation), not a silent gap.
- [Gemini integration blocked path](gemini-integration-blocked.md) — when a managed AI connector is `awaiting_account_upgrade`, don't block the build; ship a deterministic fallback and ask the user before requesting a key.
