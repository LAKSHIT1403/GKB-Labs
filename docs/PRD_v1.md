# Product Requirements Document
## GKB Labs — Knowledge Brain (v1 / MVP)

**Status:** Draft for engineering kickoff
**Owner:** Product (GKB Labs)
**Version:** 1.0 (MVP)
**Last updated:** August 2026

---

## 1. Overview

Knowledge Brain is an internal, AI-powered knowledge platform for GKB Labs. It gives every employee one place to search company knowledge and ask questions in plain language, instead of hunting across Slack, Docs, GitHub, and Confluence/Notion.

Version 1 is the MVP: the smallest version of the product that proves the core value — **"ask a question, get a trustworthy, cited answer, in seconds"** — for a pilot group (recommended: Engineering + Product) before wider rollout.

## 2. Problem Statement

GKB Labs' knowledge is scattered across disconnected tools. New hires spend weeks asking questions that are already answered somewhere. The same question gets re-answered in five different Slack threads. Decisions get re-litigated because the original reasoning can't be found. The MVP exists to prove that a unified, AI-driven search and answer layer measurably reduces this cost.

## 3. Goals (v1)

- Prove that one search/ask experience across the pilot team's core tools returns accurate, trusted answers faster than manual searching.
- Get real usage data (queries, feedback, unanswered questions) to guide the v2 roadmap.
- Validate the core technical architecture (connectors → indexing → retrieval → AI answer) end-to-end in production, not just as a prototype.

### Non-Goals (explicitly out of scope for v1)

- Company-wide rollout (pilot team only, ~20–40 users).
- Advanced admin tooling (bulk operations, sandbox/staging mode, automated content audits).
- Personalization, onboarding tracks, and role-based learning paths.
- Analytics/knowledge-health dashboards beyond basic usage counts.
- Review/approval workflows and content publishing gates.
- Browser extension and native mobile app.
- Bi-directional sync (writing back into source systems).
- Multi-language support.

## 4. Target Users (v1 Pilot)

| Persona | Need |
|---|---|
| Software Engineer | Find past technical decisions, runbooks, and code-adjacent docs without pinging a teammate. |
| Product Manager | Find prior product decisions, specs, and customer context scattered across Docs/Slack. |
| New Hire (Eng/Product) | Self-serve answers during onboarding instead of relying entirely on a buddy. |
| Engineering/Product Manager (admin) | Connect the pilot team's tools and monitor basic usage. |

## 5. Success Metrics (v1 Exit Criteria)

| Metric | Target |
|---|---|
| Pilot adoption | ≥ 60% of pilot users perform at least one query per week by week 4 |
| Time-to-answer | Median under 30 seconds from question to accepted answer |
| Answer helpfulness | ≥ 80% thumbs-up rate on AI answers |
| Search coverage | 100% of pilot team's content in the 3 core connectors is indexed and searchable |
| Critical bugs | Zero P0/P1 bugs open at pilot exit |

## 6. MVP Feature Set

Only what's needed to deliver the core loop: **connect → index → search/ask → answer with sources → give feedback.**

### 6.1 Authentication & Access

- Google Workspace SSO login (single provider for v1).
- Each user's search/ask results are filtered to only the content they already have access to in the source system (permission inheritance) — no separate permission system to build for v1.

**Acceptance criteria**
- A user cannot see or receive answers built from a document/channel they don't have access to in the source tool.
- Login/logout works via Google SSO with no separate password.

### 6.2 Core Connectors (pick 3 for v1)

- Slack (public channels the user is a member of)
- Google Drive/Docs
- GitHub (README, wiki, merged PR descriptions) *or* Confluence/Notion — whichever the pilot team actually uses day to day

**Acceptance criteria**
- Each connector can complete an initial full sync and then incrementally sync new/changed content at least every 24 hours.
- A disconnected/failed connector is visibly flagged in the admin view, not silently broken.

### 6.3 Unified Search

- Single search bar; federated results across all connected sources, ranked by relevance.
- Each result shows source icon, title, snippet, last-updated date, and a deep link back to the original.

**Acceptance criteria**
- A query returns results from all connected sources in under 2 seconds (p95).
- Clicking a result opens the original document/message in a new tab.

### 6.4 "Ask GKB Brain" — AI Answer Assistant

- Natural-language question box (can be the same bar as search, with a toggle or auto-detect between "search" and "ask").
- Returns a direct, synthesized answer with inline citations linking to the source documents/messages used.
- Supports basic follow-up questions within the same session (short conversation memory).
- If confidence is low, responds with "I couldn't find a confident answer" instead of guessing, and shows the closest matching search results instead.

**Acceptance criteria**
- Every AI-generated answer includes at least one clickable source citation, or explicitly states no answer was found.
- Follow-up question in the same session correctly uses prior context at least for a 2-turn exchange.

### 6.5 Feedback Loop

- Thumbs-up / thumbs-down on every AI answer, with an optional one-line comment on negative feedback.
- Feedback is logged and visible to the admin/product owner (not yet a full analytics dashboard — a simple log/export is enough for v1).

**Acceptance criteria**
- Feedback is captured and retrievable (CSV export or simple internal view) for the product team to review weekly.

### 6.6 Minimal Admin Console

- Connect/disconnect the 3 core connectors (OAuth flow).
- View connector sync status (last synced, item count, errors).
- View/manage the list of pilot users with access.

**Acceptance criteria**
- A non-engineer admin (e.g., a PM) can connect a new source and see it become searchable within one sync cycle, without engineering help.

### 6.7 Core Web UI

- Clean, single-page web app: top search/ask bar, results/answer panel, source citations, feedback controls.
- Responsive layout (desktop-first for v1; usable, not necessarily optimized, on mobile browsers).
- Empty/loading/error states designed, not left blank.

**Acceptance criteria**
- Core flow (ask → answer → click source → give feedback) is usable end-to-end with no dead ends or unhandled errors.

## 7. Explicitly Deferred to v1.1 / v2

- Slack & Teams bot (ask questions from within chat tools)
- Additional connectors (Jira/Linear, Salesforce, Zendesk, Figma)
- Content capture tools (save-a-Slack-answer, templates, freshness scoring)
- Personalization, onboarding tracks, skill/expertise tagging
- Analytics & knowledge-health dashboard
- Review/approval workflows, notifications/digests
- Bulk admin operations, sandbox mode, automated duplicate detection
- SOC 2 / formal compliance certification work (security best practices still apply from day one; formal audit is post-pilot)

## 8. User Flows

**Flow A — Ask a question**
1. User lands on Knowledge Brain home, types a question into the bar.
2. System retrieves relevant content across connected sources.
3. AI composes an answer with citations, or returns "no confident answer" + closest search results.
4. User reads answer, optionally clicks a citation to verify, optionally asks a follow-up.
5. User gives thumbs-up/down feedback.

**Flow B — Admin connects a new source**
1. Admin opens the admin console, selects "Add connector."
2. Admin authorizes via OAuth for the chosen tool.
3. System runs an initial sync and shows progress/status.
4. Once synced, content becomes searchable for authorized users.

**Flow C — New hire onboarding search**
1. New hire logs in via Google SSO on day one.
2. Searches for a topic (e.g., "how does deploy work") instead of asking a teammate.
3. Gets an answer with a link to the actual runbook, saving a Slack interruption.

## 9. Technical Approach (High-Level)

| Layer | Suggested v1 approach |
|---|---|
| Frontend | React/Next.js single-page web app |
| Backend/API | Node.js or Python (FastAPI) service layer |
| Search/indexing | Managed vector DB (e.g., Pinecone/Weaviate) + keyword index for hybrid search |
| AI/answering | Retrieval-Augmented Generation (RAG): retrieve top-k relevant chunks, pass to an LLM with a strict "answer only from provided context, cite sources" prompt |
| Connectors | Official APIs for Slack, Google Drive, GitHub (OAuth 2.0), scheduled + webhook-based incremental sync |
| Auth | Google Workspace SSO (OAuth/OIDC) |
| Hosting | Cloud provider already used by GKB Labs (reuse existing infra/DevOps patterns) |
| Data storage | Encrypted at rest and in transit from day one, even pre-compliance-audit |

Architecture principle carried over from the v1 strategy blueprint: **permissions are inherited from the source system at query time — the Brain never stores a separate, broader access list than the source already grants.**

## 10. Non-Functional Requirements

- **Performance:** Search results in < 2s (p95); AI answers in < 6s (p95).
- **Availability:** 99% uptime target during the pilot (business-hours support acceptable at this stage).
- **Security:** Encrypted data at rest/in transit; no plaintext credential storage; OAuth tokens stored in a secrets manager, not in application code/config.
- **Auditability:** Basic access logging (who queried what, when) from day one, even before a full audit-log feature is built.

## 11. Milestones (Suggested)

| Milestone | Scope | Duration |
|---|---|---|
| M1 — Connectors & Indexing | 3 core connectors syncing; search index live | 3 weeks |
| M2 — Search UI | Federated search working end-to-end in the web app | 2 weeks |
| M3 — AI Answer Layer | RAG pipeline + cited answers + follow-up support | 3 weeks |
| M4 — Admin Console & Feedback | Connector management, user list, feedback logging | 2 weeks |
| M5 — Pilot Launch | Onboard 20–40 pilot users, monitor, collect feedback | 4 weeks |

**Total: ~14 weeks to pilot launch**, followed by a review against the Section 5 exit criteria before scoping v2.

## 12. Risks & Open Questions

- **Answer quality risk:** Early RAG answers may be low-confidence on messy/duplicate source content — mitigated by the "honest no-answer" behavior and feedback loop.
- **Connector choice:** Need to confirm with the pilot team whether GitHub/wiki or Confluence/Notion is the higher-value third connector before Sprint 1.
- **LLM provider/cost:** Need a decision on which model provider to use for the RAG answer layer, and expected per-query cost at pilot scale.
- **Data sensitivity:** Confirm no regulated/customer PII lives in the pilot team's Slack/Drive content before indexing, given compliance work is deferred past v1.
- **Ownership:** Confirm a single engineering owner and single product owner for the MVP before M1 starts.

## 13. Appendix — Relationship to Full Vision

This PRD scopes only the "Foundation" slice of the full Knowledge Brain vision described in the strategy blueprint (unified search, AI assistant, core connectors, basic governance). Features such as personalization, workflows, analytics, and advanced governance remain part of the long-term roadmap but are intentionally excluded here so the MVP can ship fast and be validated with real users before further investment.
