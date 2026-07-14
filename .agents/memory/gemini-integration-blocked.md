---
name: Gemini integration blocked path
description: What to do when the Replit-managed Gemini (or similar AI) integration is not usable during a build.
---

The Replit-managed Gemini AI integration can be in an `awaiting_account_upgrade` state that blocks use entirely — not a missing-key state that `requestSecrets` can immediately resolve.

**Why:** Blocking a whole feature (e.g. an "AI Copilot" chat) on account-level upgrade status the agent cannot resolve wastes the build session. The user may not want to upgrade, or may want to supply their own provider key instead.

**How to apply:** Ship a deterministic, data-grounded fallback that answers real questions from real data using rule-based matching, with a sensible default response for unmatched queries. Do not call `requestSecrets` for an AI provider key mid-build. Once the rest of the build is confirmed working, ask the user via `AskQuestion` whether they want true generative responses (and with which provider/key) as a separate, explicit follow-up — only then request the secret.
