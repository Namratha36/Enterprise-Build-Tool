# GraphGST AI

An autonomous AI "compliance employee" for Indian GST (GST Return) reconciliation: it ingests GSTR-1/2B/3B filings, detects invoice mismatches, calculates ITC (Input Tax Credit) at risk, opens compliance cases, drafts recovery actions, and routes judgment calls to a human via an approvals queue.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/graphgst-ai run dev` — run the frontend (artifact `graphgst-ai`, previewPath `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas after editing `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (`artifacts/api-server`)
- DB: PostgreSQL + Drizzle ORM (`lib/db/src/schema`: vendors, invoices, complianceCases, caseActions, approvals, alerts, uploads)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API contract-first: OpenAPI spec (`lib/api-spec/openapi.yaml`) → Orval codegen → `@workspace/api-zod` (validation schemas) + `@workspace/api-client-react` (React Query hooks)
- Frontend: React + Vite + Tailwind + shadcn/ui, `wouter` routing, `@xyflow/react` for the knowledge graph, `jspdf` for client-side report export (artifact `graphgst-ai`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for the entire API contract (schemas + paths). Edit here, then run codegen.
- `artifacts/api-server/src/lib/domain.ts` — all core business logic: mission-control summary, knowledge-graph construction, report generation, CSV parsing/ingestion, reconciliation pass, deterministic Copilot Q&A.
- `artifacts/api-server/src/lib/seed.ts` — idempotent demo-data seeder (runs at server startup if the `vendors` table is empty).
- `artifacts/api-server/src/routes/*` — one Express router per resource, mounted in `routes/index.ts`.
- `artifacts/graphgst-ai/src/pages/*` — one page per nav item (Mission Control, Cases, Operations, Action Center, Knowledge Graph, Vendors, Approvals, Copilot, Reports, Alerts, Uploads); shared `<Shell>` layout with persistent side nav.

## Architecture decisions

- **Knowledge graph is computed on the fly** from existing relational tables (`buildKnowledgeGraph` in `domain.ts`) rather than stored in a separate graph database — there was no requirement to persist graph topology independently of the source records.
- **Mission Control metrics are derived, not logged** — `computeMissionSummary` computes ITC at risk, recoverable ITC, pending approvals, timeline, etc. directly from live case/action/approval rows. There is no separate activity-log table.
- **CSV upload avoids multipart** — the client reads the CSV as text and posts JSON `{type, fileName, content}`; the server hand-parses simple comma-delimited rows. No file-upload middleware is used.
- **Reports are generated server-side from real DB data** as structured text; the frontend exports that content to PDF client-side via `jspdf` (no backend PDF renderer) and to CSV via a dedicated export endpoint.
- Any field the frontend consumes as part of a list/detail response (e.g. a vendor's `pendingCases` count) must be computed server-side even if it isn't a stored column — the OpenAPI schema is the contract the frontend relies on, and a required field missing from a DB row will fail Zod validation with a 500.

## Product

- **Mission Control** — real-time KPI overview (ITC at risk, recoverable ITC, resolved cases, approvals awaiting the user) plus a live feed of AI actions and active threads.
- **Compliance Cases** — table of auto-generated cases from reconciliation mismatches, with priority, status, and ITC exposure.
- **Operations Board** — drag-and-drop Kanban across queued → planning → executing → waiting → escalated → resolved.
- **Action Center** — the AI's executable task queue (start/complete actions).
- **Knowledge Graph** — interactive node graph (buyer, vendors, invoices, cases, actions, approvals, resolutions) with a click-to-inspect detail panel.
- **Vendor Intelligence** — vendor risk/compliance scoring, recovery probability, and per-vendor drill-down.
- **Approvals** — human-in-the-loop queue where the AI explains its reasoning and requests authorize/modify/reject decisions.
- **AI Copilot** — chat interface answering natural-language questions grounded in live case/vendor/ITC data (see Gotchas — not yet a generative model).
- **Reports** — on-demand executive summary / risk / compliance reports generated from live data, exportable to PDF (client-side) and CSV.
- **Uploads** — CSV ingestion for GSTR-1/2B/3B returns, followed by an autonomous reconciliation pass that opens new cases for unmatched invoices.
- **Alerts** — real-time notification feed (e.g. vendor risk reclassification) with read/unread state.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- **AI Copilot is deterministic, not generative.** Replit's managed Gemini integration was unavailable (account upgrade required) during the build, so `answerCopilotQuery` in `domain.ts` answers from real seeded/live data using rule-based matching (highest-risk vendor, recoverable ITC, pending approvals, vendor lookups, executive summary, etc.), with a fallback response for anything it can't match. Ask the user before wiring up a real LLM provider — it requires a user-supplied API key via `requestSecrets`.
- **`/login` is a stylish pass-through gate, not real authentication.** Any submission succeeds; there is no backend session/auth check yet. Flag this to the user before considering the app production-ready.
- Original spec requested FastAPI/Python + Neo4j + Vercel; this build adapts the same product to the Replit pnpm-monorepo stack (Express, Postgres/Drizzle, React+Vite). No functional scope was dropped in the adaptation.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
