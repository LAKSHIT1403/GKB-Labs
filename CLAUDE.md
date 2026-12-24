# CLAUDE.md

This file gives Claude (and any AI pair-programmer) the context needed to work on this codebase. Read this before making changes.

## Project

**GKB Labs — Knowledge Brain**, an internal AI-powered knowledge platform. One search/ask bar that returns cited, trustworthy answers by pulling from the tools GKB Labs already uses (Slack, Google Drive, GitHub/Confluence, etc.), instead of employees hunting across five disconnected tools.

Current stage: **v1 / MVP build**, scoped for a pilot team (~20–40 users), not company-wide rollout. Source of truth for scope is `docs/PRD_v1.md` — when in doubt about whether a feature belongs in this codebase yet, check that file before building it.

## Ground rules for this repo

- **Do not build ahead of scope.** The full product vision (personalization, workflows, analytics dashboards, bulk admin tools, browser extension, additional connectors) is intentionally deferred past v1. If a task looks like it belongs to that list, flag it instead of implementing it — see "Explicitly Deferred to v1.1 / v2" in the PRD.
- **Permissions are inherited, never widened.** A user must never see, search, or receive an AI answer built from content they don't already have access to in the source system (Slack channel, Drive doc, etc.). Any change touching search, indexing, or the answer pipeline must preserve this invariant — treat it as a correctness bug, not a nice-to-have, if it regresses.
- **AI answers must cite sources or say "I don't know."** Never let the answer pipeline return a synthesized answer with no linked source. Low-confidence retrieval should fall back to "no confident answer found" plus raw search results, not a guess.
- **Secrets never touch the codebase.** OAuth tokens (Slack, Google, GitHub) and LLM API keys live in the secrets manager / environment variables only — never committed, never logged in plaintext.

## Tech stack (target)

| Layer | Choice |
|---|---|
| Frontend | React / Next.js |
| Backend / API | Next.js route handlers (`frontend/app/api`) |
| Database | Supabase Postgres, server-only access (`supabase/schema.sql`); in-memory demo data when no key is set |
| Search index | Now: keyword scoring (`frontend/lib/server/engine.ts`). Target: hybrid with vector search |
| AI / answering | Now: curated answers with citations, no LLM. Target: RAG: retrieve top-k chunks → LLM with a strict "answer only from provided context, cite sources" prompt |
| Auth | Now: passwordless DEMO sign-in, not safe for real data. Target: Google Workspace SSO (OAuth/OIDC) |
| Connectors (v1) | Now: simulated. Target: Slack, Google Drive/Docs, + GitHub *or* Confluence/Notion (confirm which with pilot team before building) |
| Hosting | GKB Labs' existing cloud provider / DevOps patterns |

Update this table as real decisions are locked in — it should always reflect what the code actually does, not just what was proposed.

## Repo structure

```
/frontend
  /app             # Pages, plus /app/api route handlers
  /components
  /lib/server      # http (auth, logging), store (data access), engine (answers), seed (demo data)
  /tests           # Answer quality and permission tests
/supabase
  schema.sql       # Source of truth for the database
  setup.sql        # GENERATED: schema + demo data, pasted into the Supabase SQL editor
/docs
  PRD_v1.md        # MVP scope, acceptance criteria, milestones
```

## Commands

Run from `frontend/`:

```bash
npm install
npm run dev
npm test
npm run lint && npm run typecheck
npm run db:build   # after editing schema.sql or lib/server/seed
```

## Conventions

- Commit messages: describe *why*, not just *what* (this repo follows the same convention as the org's other repos — check `git log` for examples once history exists).
- One connector = one module with a consistent interface (`sync()`, `search()`, `getPermissions()`) so adding a connector in v1.1 doesn't require touching core search/RAG logic.
- Every new API endpoint that returns user-facing content must pass through the permission filter — no exceptions, no "trusted internal" bypass.
- Feedback (thumbs up/down) events should be logged from day one, even before there's a dashboard to view them — v2 analytics depends on this data existing.

## Key docs to reference

- `docs/PRD_v1.md` — MVP scope, user stories, acceptance criteria, milestones, success metrics.
- `docs/feature_blueprint.md` — full 9-category feature vision, useful context for why something is deferred rather than missing.

## Open decisions (check before assuming)

- Third core connector: GitHub/wiki vs. Confluence/Notion — confirm with the pilot team.
- LLM provider and per-query cost budget for the RAG answer layer — not yet locked.
- Whether Slack search covers private channels the user is in, or public channels only, for v1 (PRD currently scopes public channels only).
