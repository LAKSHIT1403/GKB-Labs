import { AnswerTemplate, Connector, Department, KnowledgeDoc, PilotUser } from "./types";

export const CURRENT_USER = {
  name: "Ada Chen",
  email: "ada@gkblabs.com",
  role: "admin" as const,
  avatarInitials: "AC",
};

export const COMPANY = {
  name: "GKB Labs",
  founded: "2021",
  hq: "Austin, TX (remote-first)",
  mission: "Give every employee one trustworthy place to ask a question and get a cited answer — in seconds.",
  headcount: 118,
  stage: "Series B",
};

export const DEPARTMENTS: { name: Department; description: string }[] = [
  { name: "Engineering", description: "Infra, backend, and the connectors/search/RAG pipeline." },
  { name: "Product", description: "Roadmap, pilot feedback, and feature scoping." },
  { name: "Design", description: "Design system, UX research, and product surface." },
  { name: "People", description: "Handbook, benefits, hiring, and performance process." },
  { name: "Finance & Legal", description: "Budget, contracts, equity, and compliance." },
  { name: "Marketing", description: "Brand, campaigns, and external messaging." },
  { name: "Sales", description: "Playbook, pricing, CRM, and renewals." },
  { name: "Security", description: "Incident response, access reviews, and disclosure process." },
  { name: "Support", description: "Customer-facing SLAs, escalation, and known issues." },
  { name: "Leadership", description: "Company-wide direction, board updates, and org structure." },
];

const minutesAgo = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

export const CONNECTORS: Connector[] = [
  {
    id: "slack",
    name: "Slack",
    status: "connected",
    lastSynced: minutesAgo(32),
    itemCount: 4218,
  },
  {
    id: "gdrive",
    name: "Google Drive",
    status: "connected",
    lastSynced: minutesAgo(64),
    itemCount: 1032,
  },
  {
    id: "github",
    name: "GitHub",
    status: "error",
    lastSynced: minutesAgo(14 * 60),
    itemCount: 861,
    errorMessage: "Token expired — reconnect via OAuth to resume sync.",
  },
];

export const PILOT_USERS: PilotUser[] = [
  { id: "u1", name: "Ada Chen", email: "ada@gkblabs.com", role: "admin", department: "Product", title: "Head of Product", lastActive: minutesAgo(3), avatarInitials: "AC" },
  { id: "u2", name: "Marcus Webb", email: "marcus@gkblabs.com", role: "member", department: "Engineering", title: "Staff Engineer", lastActive: minutesAgo(24), avatarInitials: "MW" },
  { id: "u3", name: "Priya Raman", email: "priya@gkblabs.com", role: "member", department: "Engineering", title: "Security Engineer", lastActive: minutesAgo(16 * 60), avatarInitials: "PR" },
  { id: "u4", name: "Sam Okafor", email: "sam@gkblabs.com", role: "member", department: "Engineering", title: "SRE / On-call Lead", lastActive: minutesAgo(50 * 60), avatarInitials: "SO" },
  { id: "u5", name: "Lena Fischer", email: "lena@gkblabs.com", role: "member", department: "Design", title: "Product Designer", lastActive: null, avatarInitials: "LF" },
  { id: "u6", name: "Devon Park", email: "devon@gkblabs.com", role: "member", department: "Engineering", title: "Software Engineer", lastActive: minutesAgo(3 * 24 * 60), avatarInitials: "DP" },
  { id: "u7", name: "Grace Kim", email: "grace@gkblabs.com", role: "member", department: "People", title: "People Ops Lead", lastActive: minutesAgo(45), avatarInitials: "GK" },
  { id: "u8", name: "Owen Brooks", email: "owen@gkblabs.com", role: "member", department: "Finance & Legal", title: "Finance Manager", lastActive: minutesAgo(5 * 60), avatarInitials: "OB" },
  { id: "u9", name: "Talia Nunez", email: "talia@gkblabs.com", role: "member", department: "Marketing", title: "Marketing Lead", lastActive: minutesAgo(2 * 24 * 60), avatarInitials: "TN" },
  { id: "u10", name: "Ravi Shah", email: "ravi@gkblabs.com", role: "member", department: "Sales", title: "Account Executive", lastActive: minutesAgo(8 * 60), avatarInitials: "RS" },
];

const ADA = "ada@gkblabs.com";
/** Everyone in Engineering — infra/eng-only content, used to demo permission inheritance. */
const ENG_ACCESS = [ADA, "marcus@gkblabs.com", "priya@gkblabs.com", "sam@gkblabs.com", "devon@gkblabs.com"];
const SECURITY_ACCESS = [ADA, "priya@gkblabs.com", "sam@gkblabs.com", "marcus@gkblabs.com"];
const PEOPLE_ACCESS = [ADA, "grace@gkblabs.com"];
const FINANCE_ACCESS = [ADA, "owen@gkblabs.com"];
const MARKETING_ACCESS = [ADA, "talia@gkblabs.com"];
const SALES_ACCESS = [ADA, "ravi@gkblabs.com"];
const LEADERSHIP_ACCESS = [ADA];

export const DOCS: KnowledgeDoc[] = [
  // ---------- Engineering ----------
  {
    id: "d1",
    source: "github",
    department: "Engineering",
    title: "Deploy Runbook — Production Releases",
    snippet: "Push to main triggers CI, which auto-deploys to staging. Production requires a manual approval step posted in #deploys.",
    answerSnippet:
      "Push to `main` and CI auto-deploys to staging. Production deploys need a manual approval — post in `#deploys` and a release owner will promote the build.",
    body: "Full deploy runbook covering staging auto-deploy, production approval gate, rollback command (`./deploy rollback <service>`), and on-call escalation if a deploy fails health checks.",
    tags: ["deploy", "release", "ci", "production", "runbook"],
    author: "Marcus Webb",
    lastUpdated: "2026-08-20",
    url: "https://github.com/gkb-labs/infra/wiki/deploy-runbook",
    access: ENG_ACCESS,
  },
  {
    id: "d2",
    source: "github",
    department: "Engineering",
    title: "Rollback Procedure",
    snippet: "Run ./deploy rollback <service> to revert to the last known-good build. Rollbacks page the on-call engineer automatically.",
    answerSnippet:
      "To roll back, run `./deploy rollback <service>` — it reverts to the last known-good build and automatically pages the on-call engineer for visibility.",
    body: "Rollback procedure, safe rollback windows, and how rollback interacts with database migrations (migrations are never auto-reverted).",
    tags: ["deploy", "rollback", "on-call", "incident"],
    author: "Marcus Webb",
    lastUpdated: "2026-08-18",
    url: "https://github.com/gkb-labs/infra/wiki/rollback",
    access: ENG_ACCESS,
  },
  {
    id: "d3",
    source: "gdrive",
    department: "Engineering",
    title: "Auth Service Architecture",
    snippet: "Design doc for the auth service: OAuth/OIDC via Google Workspace, session tokens stored in Redis, permission inheritance model.",
    answerSnippet:
      "The auth service uses Google Workspace OAuth/OIDC for SSO, issues short-lived session tokens stored in Redis, and enforces permission inheritance — a user only ever sees content they already have source-system access to.",
    body: "Deep dive into token issuance, refresh flow, Redis session store TTLs, and the permission-inheritance invariant carried through to the search/RAG layer.",
    tags: ["auth", "oauth", "sso", "security", "permissions"],
    author: "Priya Raman",
    lastUpdated: "2026-08-15",
    url: "https://drive.google.com/gkb-labs/auth-architecture",
    access: ENG_ACCESS,
  },
  {
    id: "d4",
    source: "slack",
    department: "Engineering",
    title: "#incidents — Redis outage postmortem thread",
    snippet: "Root cause: Redis eviction policy misconfigured, causing session drops under load. Fixed by switching to noeviction + alerting on memory.",
    answerSnippet:
      "The August Redis outage was caused by a misconfigured eviction policy that silently dropped active sessions under load. Fix: switched to `noeviction` and added a memory-usage alert so it pages before sessions are affected.",
    body: "Full incident thread: detection, timeline, root cause (eviction policy), remediation, and the two follow-up action items (alerting + capacity review).",
    tags: ["incident", "redis", "postmortem", "outage", "on-call"],
    author: "Sam Okafor",
    lastUpdated: "2026-08-10",
    url: "https://gkblabs.slack.com/archives/incidents/p1723300000",
    access: ENG_ACCESS,
  },
  {
    id: "d5",
    source: "gdrive",
    department: "Engineering",
    title: "New Hire Onboarding Guide (Eng)",
    snippet: "Day-one checklist: laptop setup, repo access, Slack channels to join, first PR walkthrough, and who to ask for what.",
    answerSnippet:
      "New engineering hires: complete laptop setup via the IT checklist, request repo access from your manager, join `#eng-general` and `#deploys`, then ship a small first PR in week one following the buddy walkthrough.",
    body: "Full onboarding guide including local dev environment setup, architecture overview links, and a suggested first-two-weeks task list.",
    tags: ["onboarding", "new hire", "setup", "engineering"],
    author: "Priya Raman",
    lastUpdated: "2026-08-05",
    url: "https://drive.google.com/gkb-labs/eng-onboarding",
    access: "all",
  },
  {
    id: "d7",
    source: "slack",
    department: "Engineering",
    title: "#eng — flaky test discussion",
    snippet: "search_ranking_test.py flakes ~5% of runs due to a timing race in the async indexer mock. Fix landed in PR #482.",
    answerSnippet:
      "`search_ranking_test.py` was flaking about 5% of the time from a timing race in the async indexer mock — fixed in PR #482 by awaiting the indexer's ready signal instead of a fixed sleep.",
    body: "Thread covering the investigation, the flamegraph that pointed at the race, and the eventual fix plus a follow-up to audit other tests using fixed sleeps.",
    tags: ["testing", "ci", "flaky", "bug"],
    author: "Devon Park",
    lastUpdated: "2026-08-24",
    url: "https://gkblabs.slack.com/archives/eng/p1724500000",
    access: ENG_ACCESS,
  },
  {
    id: "d8",
    source: "github",
    department: "Engineering",
    title: "Code Review Guidelines",
    snippet: "PRs need one approval, must include a test for behavior changes, and should stay under ~400 lines where possible.",
    answerSnippet:
      "PRs require at least one approval before merge, must include a test for any behavior change, and should be kept under ~400 lines — split larger changes where possible to keep review quality high.",
    body: "Guidelines on PR size, review turnaround expectations (within one business day), and how to request an expedited review for hotfixes.",
    tags: ["code review", "pr", "engineering", "process"],
    author: "Marcus Webb",
    lastUpdated: "2026-07-30",
    url: "https://github.com/gkb-labs/handbook/blob/main/code-review.md",
    access: ENG_ACCESS,
  },
  {
    id: "d9",
    source: "gdrive",
    department: "Engineering",
    title: "On-Call Rotation & Escalation Policy",
    snippet: "Weekly rotation via PagerDuty. P0/P1 pages must be acknowledged within 10 minutes; escalates to secondary after 15.",
    answerSnippet:
      "On-call runs a weekly rotation in PagerDuty. P0/P1 pages must be acknowledged within 10 minutes or they escalate automatically to the secondary on-call.",
    body: "Escalation policy, rotation schedule link, and the incident-commander handoff process for multi-hour incidents.",
    tags: ["on-call", "incident", "pagerduty", "escalation"],
    author: "Sam Okafor",
    lastUpdated: "2026-08-12",
    url: "https://drive.google.com/gkb-labs/on-call-policy",
    access: ENG_ACCESS,
  },
  {
    id: "d11",
    source: "github",
    department: "Engineering",
    title: "API Rate Limiting",
    snippet: "Default limit is 100 req/min per API key, 429 responses include a Retry-After header. Burst allowance of 20.",
    answerSnippet:
      "The API enforces 100 requests/minute per key with a burst allowance of 20; once exceeded you'll get a `429` with a `Retry-After` header telling you when to retry.",
    body: "Rate limiting implementation notes: token bucket per API key, Redis-backed counters, and how to request a higher limit for internal services.",
    tags: ["api", "rate limit", "backend"],
    author: "Devon Park",
    lastUpdated: "2026-08-14",
    url: "https://github.com/gkb-labs/api/blob/main/docs/rate-limiting.md",
    access: ENG_ACCESS,
  },
  {
    id: "d13",
    source: "github",
    department: "Engineering",
    title: "Database Migration Runbook",
    snippet: "All migrations run via the migrate CLI in a pre-deploy step; backward-incompatible migrations require a two-step rollout.",
    answerSnippet:
      "Migrations run through the `migrate` CLI as a pre-deploy step. Backward-incompatible schema changes require a two-step rollout — deploy the compatible schema first, ship the code, then drop old columns in a follow-up.",
    body: "Migration tooling, rollback limitations, and the two-step pattern for breaking schema changes with examples.",
    tags: ["database", "migration", "deploy", "backend"],
    author: "Priya Raman",
    lastUpdated: "2026-08-09",
    url: "https://github.com/gkb-labs/infra/wiki/db-migrations",
    access: ENG_ACCESS,
  },
  {
    id: "d15",
    source: "github",
    department: "Engineering",
    title: "Feature Flag System Guide",
    snippet: "Flags are defined in flags.yaml, roll out by percentage or user cohort, and default to off in production.",
    answerSnippet:
      "Feature flags live in `flags.yaml` and can roll out by percentage or by user cohort. Every new flag defaults to off in production until explicitly enabled.",
    body: "How to add a flag, target cohorts (pilot team, internal, beta), kill-switch behavior, and the quarterly flag-cleanup process for stale flags.",
    tags: ["feature flag", "rollout", "engineering", "config"],
    author: "Devon Park",
    lastUpdated: "2026-08-21",
    url: "https://github.com/gkb-labs/infra/wiki/feature-flags",
    access: ENG_ACCESS,
  },
  {
    id: "d16",
    source: "github",
    department: "Engineering",
    title: "Local Dev Environment Setup",
    snippet: "docker compose up brings up Postgres, Redis, and the API locally; seed data loads automatically on first boot.",
    answerSnippet:
      "Run `docker compose up` to bring up Postgres, Redis, and the API locally — seed data loads automatically on first boot, so you can start hitting the API within a couple of minutes.",
    body: "Prerequisites, environment variables, common Docker issues on Apple Silicon, and how to reset the local database.",
    tags: ["dev environment", "setup", "docker", "engineering"],
    author: "Marcus Webb",
    lastUpdated: "2026-08-06",
    url: "https://github.com/gkb-labs/infra/wiki/local-dev-setup",
    access: "all",
  },
  {
    id: "d17",
    source: "gdrive",
    department: "Engineering",
    title: "Incident Severity Definitions (P0–P3)",
    snippet: "P0: full outage, page immediately. P1: major degradation. P2: minor, user-visible. P3: internal-only, no urgency.",
    answerSnippet:
      "Severity is P0 (full outage, page immediately), P1 (major degradation, most users affected), P2 (minor, user-visible but workaround exists), or P3 (internal-only, no urgency).",
    body: "Definitions, examples of past incidents at each level, and who has authority to declare/downgrade severity mid-incident.",
    tags: ["incident", "severity", "on-call", "process"],
    author: "Sam Okafor",
    lastUpdated: "2026-08-13",
    url: "https://drive.google.com/gkb-labs/incident-severity",
    access: ENG_ACCESS,
  },

  // ---------- Product ----------
  {
    id: "d10",
    source: "gdrive",
    department: "Product",
    title: "Q3 Product Roadmap",
    snippet: "Q3 priorities: Knowledge Brain pilot launch, search latency improvements, and the Confluence connector evaluation.",
    answerSnippet:
      "Q3 priorities are the Knowledge Brain pilot launch, search-latency work to hit the sub-2s p95 target, and evaluating a Confluence connector as the third core source.",
    body: "Roadmap doc with milestone owners, target dates, and dependencies across the connectors, search, and RAG workstreams.",
    tags: ["roadmap", "product", "planning", "q3"],
    author: "Ada Chen",
    lastUpdated: "2026-08-01",
    url: "https://drive.google.com/gkb-labs/q3-roadmap",
    access: "all",
  },
  {
    id: "d12",
    source: "slack",
    department: "Product",
    title: "#product — customer interview notes (pilot feedback)",
    snippet: "Engineers want search to surface Slack threads, not just docs. PMs want citations to be clickable, not just referenced.",
    answerSnippet:
      "Pilot interview takeaway: engineers specifically want Slack threads (not just formal docs) to show up in search, and PMs want every citation to be clickable, not just named — both are why v1 ships inline citation links.",
    body: "Notes from five pilot-user interviews, synthesized themes, and how they map to the v1 feature set (unified search, cited answers).",
    tags: ["customer", "feedback", "product", "research"],
    author: "Ada Chen",
    lastUpdated: "2026-08-19",
    url: "https://gkblabs.slack.com/archives/product/p1724000000",
    access: "all",
  },
  {
    id: "d18",
    source: "gdrive",
    department: "Product",
    title: "v1.1 Feature Backlog",
    snippet: "Deferred from v1: Slack/Teams bot, Jira/Linear connector, analytics dashboard, review workflows — prioritized for v1.1.",
    answerSnippet:
      "The v1.1 backlog is led by the Slack/Teams bot and a Jira/Linear connector, followed by the knowledge-health analytics dashboard and review/approval workflows — all explicitly deferred out of the v1 pilot scope.",
    body: "Backlog grooming notes, rough sizing, and which items depend on pilot exit-criteria results before they can be greenlit.",
    tags: ["backlog", "v1.1", "roadmap", "product"],
    author: "Ada Chen",
    lastUpdated: "2026-08-23",
    url: "https://drive.google.com/gkb-labs/v1.1-backlog",
    access: "all",
  },
  {
    id: "d19",
    source: "gdrive",
    department: "Product",
    title: "Beta Program Guidelines",
    snippet: "Beta features are opt-in per user via feature flag, require a feedback channel, and get removed if unused after 6 weeks.",
    answerSnippet:
      "Beta features are opt-in per user via a feature flag, must have a dedicated feedback channel, and get pulled if they see no usage after six weeks.",
    body: "How to propose a beta, required instrumentation before launch, and the graduation checklist to move a beta to GA.",
    tags: ["beta", "product", "process"],
    author: "Ada Chen",
    lastUpdated: "2026-07-28",
    url: "https://drive.google.com/gkb-labs/beta-guidelines",
    access: "all",
  },

  // ---------- Design ----------
  {
    id: "d6",
    source: "gdrive",
    department: "Design",
    title: "Knowledge Brain — Design System Reference",
    snippet: "Component tokens, spacing scale, and typography rules used across the product surface (search UI, admin console).",
    answerSnippet:
      "The product design system uses a monochrome-first palette with a condensed uppercase display type, ghost-pill buttons as the primary CTA, and minimal shadows — depth comes mostly from hairline borders and contrast.",
    body: "Design tokens: color roles, typography scale (display/body/caption), spacing scale, radii, and component specs for buttons, cards, nav, and inputs.",
    tags: ["design", "design system", "ui", "frontend"],
    author: "Lena Fischer",
    lastUpdated: "2026-08-22",
    url: "https://drive.google.com/gkb-labs/design-system",
    access: "all",
  },
  {
    id: "d20",
    source: "gdrive",
    department: "Design",
    title: "Accessibility Checklist (WCAG AA)",
    snippet: "Every shipped surface needs 4.5:1 text contrast, visible focus states, and full keyboard navigation before merge.",
    answerSnippet:
      "Ship checklist: 4.5:1 minimum text contrast, a visible focus state on every interactive element, and full keyboard navigation — sign-off happens before merge, not after.",
    body: "Full WCAG AA checklist, common failure patterns from past reviews, and the screen-reader smoke-test script.",
    tags: ["accessibility", "design", "wcag", "ui"],
    author: "Lena Fischer",
    lastUpdated: "2026-08-16",
    url: "https://drive.google.com/gkb-labs/accessibility-checklist",
    access: "all",
  },

  // ---------- People ----------
  {
    id: "d21",
    source: "gdrive",
    department: "People",
    title: "Employee Handbook",
    snippet: "Covers PTO (unlimited, 15-day min encouraged), remote-work policy, code of conduct, and core working hours overlap.",
    answerSnippet:
      "PTO is unlimited with a strongly encouraged 15-day annual minimum. Remote work is the default; the only requirement is a 4-hour overlap with 10am–2pm Central for meetings.",
    body: "Full handbook: PTO, remote-work expectations, code of conduct, expense basics, and who to contact for HR questions.",
    tags: ["handbook", "pto", "remote work", "people"],
    author: "Grace Kim",
    lastUpdated: "2026-08-11",
    url: "https://drive.google.com/gkb-labs/employee-handbook",
    access: "all",
  },
  {
    id: "d22",
    source: "gdrive",
    department: "People",
    title: "Benefits & Compensation Bands",
    snippet: "Compensation bands by level and location tier, health/dental/vision coverage, and the annual comp review cycle.",
    answerSnippet:
      "Compensation is set by level and location tier, reviewed annually every October, with health/dental/vision fully covered for employees and 75% covered for dependents.",
    body: "Detailed comp bands (confidential), benefits enrollment windows, and how leveling decisions get made in the annual cycle.",
    tags: ["compensation", "benefits", "people", "confidential"],
    author: "Grace Kim",
    lastUpdated: "2026-08-02",
    url: "https://drive.google.com/gkb-labs/comp-bands",
    access: PEOPLE_ACCESS,
  },
  {
    id: "d23",
    source: "gdrive",
    department: "People",
    title: "Performance Review Cycle Guide",
    snippet: "Two cycles a year (April/October): self-review, manager review, peer feedback, then a calibration session.",
    answerSnippet:
      "Performance reviews run twice a year (April and October): you write a self-review, your manager writes theirs, two peers give feedback, then managers calibrate ratings together before results go out.",
    body: "Full cycle timeline, rating scale definitions, and how promotion packets get built from the same review inputs.",
    tags: ["performance review", "people", "process"],
    author: "Grace Kim",
    lastUpdated: "2026-08-07",
    url: "https://drive.google.com/gkb-labs/performance-review-guide",
    access: "all",
  },
  {
    id: "d24",
    source: "gdrive",
    department: "People",
    title: "Q3 Hiring Plan",
    snippet: "12 open reqs for Q3: 6 Engineering, 2 Product, 2 Sales, 1 Design, 1 Marketing. Hiring freeze on Support.",
    answerSnippet:
      "Q3 has 12 open reqs — 6 in Engineering, 2 each in Product and Sales, and 1 each in Design and Marketing. Support is under a hiring freeze pending the Q3 roadmap review.",
    body: "Req-by-req hiring plan, budget approval status per role, and target start dates by team.",
    tags: ["hiring", "recruiting", "people", "headcount"],
    author: "Grace Kim",
    lastUpdated: "2026-08-17",
    url: "https://drive.google.com/gkb-labs/q3-hiring-plan",
    access: PEOPLE_ACCESS,
  },
  {
    id: "d25",
    source: "slack",
    department: "People",
    title: "#people — parental leave policy update",
    snippet: "Parental leave increased to 16 weeks fully paid for all parents, regardless of gender or primary/secondary caregiver status.",
    answerSnippet:
      "Parental leave is 16 weeks fully paid for every parent, with no distinction between primary and secondary caregiver — updated company-wide as of this quarter.",
    body: "Announcement thread with the policy change, effective date, and how to coordinate leave timing with your manager.",
    tags: ["parental leave", "benefits", "people"],
    author: "Grace Kim",
    lastUpdated: "2026-08-03",
    url: "https://gkblabs.slack.com/archives/people/p1723000000",
    access: "all",
  },

  // ---------- Finance & Legal ----------
  {
    id: "d26",
    source: "gdrive",
    department: "Finance & Legal",
    title: "Expense Policy & Reimbursement",
    snippet: "Expenses under $100 auto-approve; over $100 needs manager sign-off. Reimbursement runs within 5 business days.",
    answerSnippet:
      "Expenses under $100 auto-approve; anything over needs your manager's sign-off in the expense tool. Reimbursements land within 5 business days of approval.",
    body: "Category-by-category guidance (travel, software, meals), the expense tool walkthrough, and receipt requirements.",
    tags: ["expenses", "reimbursement", "finance"],
    author: "Owen Brooks",
    lastUpdated: "2026-08-04",
    url: "https://drive.google.com/gkb-labs/expense-policy",
    access: "all",
  },
  {
    id: "d27",
    source: "gdrive",
    department: "Finance & Legal",
    title: "Q2 Financial Summary (Internal)",
    snippet: "Q2 revenue up 18% QoQ, burn rate steady at $410K/month, 22 months of runway at current spend.",
    answerSnippet:
      "Q2 revenue grew 18% quarter-over-quarter with burn holding steady around $410K/month — that puts runway at roughly 22 months at the current spend rate.",
    body: "Full internal financial summary: revenue by segment, headcount cost breakdown, and the updated runway model.",
    tags: ["finance", "revenue", "burn rate", "confidential"],
    author: "Owen Brooks",
    lastUpdated: "2026-07-25",
    url: "https://drive.google.com/gkb-labs/q2-financial-summary",
    access: FINANCE_ACCESS,
  },
  {
    id: "d28",
    source: "gdrive",
    department: "Finance & Legal",
    title: "Vendor Contract Approval Process",
    snippet: "Contracts under $10K need manager approval; over $10K need Finance + Legal review, minimum 5 business days.",
    answerSnippet:
      "Vendor contracts under $10K just need manager approval. Anything above that needs both Finance and Legal review, which takes a minimum of 5 business days — start early.",
    body: "Approval workflow, standard contract templates, and the security-review requirement for any vendor touching customer data.",
    tags: ["contracts", "legal", "vendor", "finance"],
    author: "Owen Brooks",
    lastUpdated: "2026-08-08",
    url: "https://drive.google.com/gkb-labs/vendor-approval-process",
    access: FINANCE_ACCESS,
  },
  {
    id: "d29",
    source: "gdrive",
    department: "Finance & Legal",
    title: "Equity & Stock Options FAQ",
    snippet: "4-year vesting, 1-year cliff, standard ISO grants for new hires; exercise window is 10 years post-termination.",
    answerSnippet:
      "Standard equity grants vest over 4 years with a 1-year cliff, issued as ISOs. GKB Labs extended the post-termination exercise window to 10 years, well beyond the typical 90-day default.",
    body: "Full FAQ: grant sizing by level, refresh grant timing, tax implications (consult a tax advisor), and how to read your Carta account.",
    tags: ["equity", "stock options", "finance", "confidential"],
    author: "Owen Brooks",
    lastUpdated: "2026-07-19",
    url: "https://drive.google.com/gkb-labs/equity-faq",
    access: FINANCE_ACCESS,
  },

  // ---------- Marketing ----------
  {
    id: "d30",
    source: "gdrive",
    department: "Marketing",
    title: "Brand Voice & Messaging Guide",
    snippet: "Direct, technical-but-warm, no hype adjectives. \"We built it because we needed it\" is the core narrative.",
    answerSnippet:
      "Brand voice is direct and technical-but-warm — no hype adjectives like \"revolutionary\" or \"seamless.\" The core narrative is \"we built it because we needed it ourselves.\"",
    body: "Full voice guide with do/don't examples, approved terminology for the product (\"Knowledge Brain,\" never \"the AI\"), and boilerplate company description.",
    tags: ["brand", "messaging", "marketing"],
    author: "Talia Nunez",
    lastUpdated: "2026-08-06",
    url: "https://drive.google.com/gkb-labs/brand-voice-guide",
    access: "all",
  },
  {
    id: "d31",
    source: "gdrive",
    department: "Marketing",
    title: "Q3 Campaign Calendar",
    snippet: "Pilot case-study launch in Sept, developer-conference sponsorship in Oct, year-end recap content in Nov.",
    answerSnippet:
      "Q3 marketing calendar: the pilot case-study launches in September, a developer-conference sponsorship runs in October, and year-end recap content ships in November.",
    body: "Campaign-by-campaign owners, budget allocation, and target channels (newsletter, LinkedIn, conference booth).",
    tags: ["campaign", "marketing", "calendar", "q3"],
    author: "Talia Nunez",
    lastUpdated: "2026-08-14",
    url: "https://drive.google.com/gkb-labs/q3-campaign-calendar",
    access: MARKETING_ACCESS,
  },
  {
    id: "d32",
    source: "slack",
    department: "Marketing",
    title: "#marketing — press contact list update",
    snippet: "Updated media contact sheet: 12 reporters covering enterprise AI/search, sorted by outlet and last-contacted date.",
    answerSnippet:
      "The press contact list was refreshed to 12 reporters covering enterprise AI and search tooling, sorted by outlet and last-contacted date — check it before reaching out to avoid duplicate outreach.",
    body: "Thread with the updated sheet link, notes on which reporters responded to the last pitch, and embargo etiquette reminders.",
    tags: ["press", "media", "marketing"],
    author: "Talia Nunez",
    lastUpdated: "2026-08-20",
    url: "https://gkblabs.slack.com/archives/marketing/p1724400000",
    access: MARKETING_ACCESS,
  },

  // ---------- Sales ----------
  {
    id: "d33",
    source: "gdrive",
    department: "Sales",
    title: "Sales Playbook — Objection Handling",
    snippet: "Top 5 objections: \"we already have Confluence,\" data security, price, integration effort, and change management.",
    answerSnippet:
      "The top objections are \"we already have Confluence,\" data-security concerns, price, integration effort, and internal change management — the playbook has a scripted response and a proof point for each.",
    body: "Full objection-handling scripts, competitive positioning vs. Confluence/Notion search, and case-study links to use mid-call.",
    tags: ["sales", "objection handling", "playbook"],
    author: "Ravi Shah",
    lastUpdated: "2026-08-05",
    url: "https://drive.google.com/gkb-labs/sales-objection-playbook",
    access: SALES_ACCESS,
  },
  {
    id: "d34",
    source: "gdrive",
    department: "Sales",
    title: "Pricing Tiers (External) Cheat Sheet",
    snippet: "Starter $12/seat/mo, Growth $24/seat/mo, Enterprise custom — annual billing gets a 15% discount at any tier.",
    answerSnippet:
      "External pricing is Starter at $12/seat/month, Growth at $24/seat/month, and custom Enterprise pricing — annual billing gets a 15% discount at every tier.",
    body: "Full pricing sheet with feature gating per tier, discount approval limits for AEs, and the enterprise quoting process.",
    tags: ["pricing", "sales", "external"],
    author: "Ravi Shah",
    lastUpdated: "2026-08-18",
    url: "https://drive.google.com/gkb-labs/external-pricing-sheet",
    access: SALES_ACCESS,
  },
  {
    id: "d35",
    source: "gdrive",
    department: "Sales",
    title: "Renewal & Churn Process",
    snippet: "Renewal outreach starts 90 days out. At-risk accounts get flagged in CRM at <50% weekly active usage.",
    answerSnippet:
      "Renewal outreach starts 90 days before contract end. Accounts get auto-flagged as at-risk in the CRM once weekly active usage drops below 50% of seats.",
    body: "Renewal playbook, churn-save escalation path to Customer Success, and the quarterly churn-reason reporting template.",
    tags: ["renewal", "churn", "sales", "crm"],
    author: "Ravi Shah",
    lastUpdated: "2026-07-29",
    url: "https://drive.google.com/gkb-labs/renewal-churn-process",
    access: SALES_ACCESS,
  },

  // ---------- Security ----------
  {
    id: "d36",
    source: "gdrive",
    department: "Security",
    title: "Incident Response Plan",
    snippet: "Security incidents page the on-call security engineer directly; customer notification required within 72 hours if data-affecting.",
    answerSnippet:
      "Security incidents page the on-call security engineer directly (separate from the infra on-call rotation). If customer data is affected, notification is required within 72 hours per the incident response plan.",
    body: "Full IR plan: detection sources, containment steps, the comms template for customer notification, and post-incident review requirements.",
    tags: ["security", "incident response", "compliance"],
    author: "Priya Raman",
    lastUpdated: "2026-08-11",
    url: "https://drive.google.com/gkb-labs/security-incident-response",
    access: SECURITY_ACCESS,
  },
  {
    id: "d37",
    source: "gdrive",
    department: "Security",
    title: "Data Retention & Deletion Policy",
    snippet: "Query logs retained 90 days, indexed content deleted within 24h of source deletion, backups purged after 30 days.",
    answerSnippet:
      "Query logs are retained for 90 days. When content is deleted at the source, it's removed from the index within 24 hours, and backups are purged after 30 days.",
    body: "Full data retention schedule by data type, the deletion-on-request process for departed employees, and audit-log retention (kept longer, for compliance).",
    tags: ["data retention", "deletion", "security", "compliance"],
    author: "Priya Raman",
    lastUpdated: "2026-08-09",
    url: "https://drive.google.com/gkb-labs/data-retention-policy",
    access: "all",
  },
  {
    id: "d38",
    source: "gdrive",
    department: "Security",
    title: "Quarterly Access Review Runbook",
    snippet: "Every connector and admin permission gets re-certified quarterly by the resource owner; stale access is revoked automatically after 7 days.",
    answerSnippet:
      "Every quarter, connector and admin permissions get re-certified by the resource owner. Anything not re-certified within 7 days is automatically revoked — no exceptions, even for admins.",
    body: "Runbook for running the review, the tooling used to generate the access report, and escalation path for disputed revocations.",
    tags: ["access review", "security", "compliance", "audit"],
    author: "Priya Raman",
    lastUpdated: "2026-08-01",
    url: "https://drive.google.com/gkb-labs/access-review-runbook",
    access: SECURITY_ACCESS,
  },

  // ---------- Support ----------
  {
    id: "d39",
    source: "gdrive",
    department: "Support",
    title: "SLA Commitments by Plan Tier",
    snippet: "Starter: 24h response, business hours. Growth: 8h response. Enterprise: 1h response + 99.9% uptime SLA credit.",
    answerSnippet:
      "SLA response times are 24 hours for Starter (business hours only), 8 hours for Growth, and 1 hour for Enterprise — Enterprise also carries a 99.9% uptime SLA with service credits for breaches.",
    body: "Full SLA table, the service-credit calculation formula, and how support tickets get routed by plan tier automatically.",
    tags: ["sla", "support", "enterprise"],
    author: "Ada Chen",
    lastUpdated: "2026-08-15",
    url: "https://drive.google.com/gkb-labs/sla-by-tier",
    access: "all",
  },
  {
    id: "d40",
    source: "slack",
    department: "Support",
    title: "#support — common customer issues (running FAQ)",
    snippet: "Top ticket driver this month: SSO login loop on Safari, fixed by clearing the gkb_session cookie. Fix doc linked in-thread.",
    answerSnippet:
      "This month's top support ticket driver was an SSO login loop on Safari — resolved by clearing the `gkb_session` cookie. A permanent fix shipped in the following release.",
    body: "Running FAQ thread of the most common customer-reported issues, workarounds, and links to the permanent fixes once shipped.",
    tags: ["support", "faq", "customer", "sso"],
    author: "Ada Chen",
    lastUpdated: "2026-08-22",
    url: "https://gkblabs.slack.com/archives/support/p1724600000",
    access: "all",
  },

  // ---------- Leadership ----------
  {
    id: "d41",
    source: "gdrive",
    department: "Leadership",
    title: "Company Mission & Values",
    snippet: "Mission: give every employee one trustworthy place to ask a question. Values: ship honestly, cite your sources, default to access.",
    answerSnippet:
      "The mission is to give every employee one trustworthy place to ask a question and get a cited answer. The three values behind it: ship honestly, cite your sources, and default to access over gatekeeping.",
    body: "Full mission/values doc with the founding story and how each value shows up in day-to-day decisions (e.g., why the product refuses to guess).",
    tags: ["mission", "values", "leadership", "culture"],
    author: "Ada Chen",
    lastUpdated: "2026-07-15",
    url: "https://drive.google.com/gkb-labs/mission-values",
    access: "all",
  },
  {
    id: "d42",
    source: "gdrive",
    department: "Leadership",
    title: "All-Hands Notes — August",
    snippet: "Pilot launch on track for M5, Q2 revenue up 18%, two new hires starting in Engineering and Sales next month.",
    answerSnippet:
      "August all-hands recap: the Knowledge Brain pilot is on track for the M5 launch milestone, Q2 revenue was up 18% QoQ, and two new hires start next month in Engineering and Sales.",
    body: "Full all-hands notes: metrics reviewed, Q&A summary, and the recording link for anyone who missed it live.",
    tags: ["all-hands", "leadership", "company update"],
    author: "Ada Chen",
    lastUpdated: "2026-08-25",
    url: "https://drive.google.com/gkb-labs/all-hands-august",
    access: "all",
  },
  {
    id: "d43",
    source: "gdrive",
    department: "Leadership",
    title: "Org Chart & Reporting Lines",
    snippet: "10 pilot-team members across 8 departments, all reporting up through function leads into the founding team.",
    answerSnippet:
      "The current org has pilot-team members across 8 departments, each reporting through a function lead into the founding team — the full interactive chart is linked in this doc.",
    body: "Org chart doc with reporting lines, function-lead contacts, and how to request an org-chart correction.",
    tags: ["org chart", "leadership", "people"],
    author: "Ada Chen",
    lastUpdated: "2026-08-10",
    url: "https://drive.google.com/gkb-labs/org-chart",
    access: "all",
  },
  {
    id: "d44",
    source: "gdrive",
    department: "Leadership",
    title: "FY26 Board Deck Summary",
    snippet: "Board update: pilot metrics, runway (22 months), and the case for a Series B extension vs. new raise.",
    answerSnippet:
      "The FY26 board deck covers pilot adoption metrics, the current 22-month runway, and lays out the case for a Series B extension rather than kicking off a new fundraise this year.",
    body: "Confidential board materials: financial model, competitive landscape slide, and the fundraise timeline options presented.",
    tags: ["board", "leadership", "fundraise", "confidential"],
    author: "Ada Chen",
    lastUpdated: "2026-07-31",
    url: "https://drive.google.com/gkb-labs/fy26-board-deck-summary",
    access: LEADERSHIP_ACCESS,
  },

  // ---------- Pricing (business decision, kept close to Finance) ----------
  {
    id: "d14",
    source: "gdrive",
    department: "Finance & Legal",
    title: "Pricing & Packaging Decision Log",
    snippet: "Decision: pilot stays free internally; external pricing model deferred until after v1 exit-criteria review.",
    answerSnippet:
      "Pricing decision: the pilot remains free/internal for GKB Labs staff, and any external pricing or packaging model is explicitly deferred until after the v1 pilot exit-criteria review.",
    body: "Log of the pricing discussion, options considered, and why the decision was deferred rather than locked pre-pilot.",
    tags: ["pricing", "decision", "product", "business"],
    author: "Ada Chen",
    lastUpdated: "2026-07-22",
    url: "https://drive.google.com/gkb-labs/pricing-decision-log",
    access: FINANCE_ACCESS,
  },
];

export const ANSWER_TEMPLATES: AnswerTemplate[] = [
  {
    keywords: ["deploy", "release", "ship", "production", "push"],
    answer:
      "Push to `main` and CI auto-deploys to staging. Production deploys need a manual approval posted in `#deploys` before a release owner promotes the build [1]. If something goes wrong after a deploy, run `./deploy rollback <service>` to revert to the last known-good build — this also pages the on-call engineer automatically [2].",
    docIds: ["d1", "d2"],
  },
  {
    keywords: ["auth", "login", "sso", "oauth", "permission", "access"],
    answer:
      "Authentication runs through Google Workspace OAuth/OIDC, with short-lived session tokens stored in Redis [1]. Permissions are inherited from the source system at query time — Knowledge Brain never grants broader access than a user already has in Slack, Drive, or GitHub.",
    docIds: ["d3"],
  },
  {
    keywords: ["redis", "outage", "incident", "postmortem"],
    answer:
      "The most recent Redis-related incident was caused by a misconfigured eviction policy that silently dropped active sessions under load. The fix switched Redis to `noeviction` and added a memory-usage alert so on-call is paged before sessions are affected [1].",
    docIds: ["d4"],
  },
  {
    keywords: ["onboard", "onboarding", "new hire", "setup", "first week"],
    answer:
      "New engineering hires start with the IT laptop-setup checklist, then request repo access from their manager and join `#eng-general` and `#deploys` [1]. The goal is to ship a small first PR in week one, following the buddy walkthrough.",
    docIds: ["d5"],
  },
  {
    keywords: ["design system", "design tokens", "ui", "button", "colors"],
    answer:
      "The product design system is monochrome-first, with a condensed uppercase display type and ghost-pill buttons as the primary CTA. Depth comes mostly from hairline borders and contrast rather than shadows [1].",
    docIds: ["d6"],
  },
  {
    keywords: ["flaky", "test", "ci", "failing"],
    answer:
      "`search_ranking_test.py` was flaking about 5% of the time due to a timing race in the async indexer mock. It was fixed in PR #482 by awaiting the indexer's ready signal instead of relying on a fixed sleep [1].",
    docIds: ["d7"],
  },
  {
    keywords: ["code review", "pr size", "approval", "merge"],
    answer:
      "PRs need at least one approval before merge and must include a test for any behavior change. Keep PRs under roughly 400 lines where possible — split larger changes so review quality doesn't suffer [1].",
    docIds: ["d8"],
  },
  {
    keywords: ["on-call", "oncall", "pagerduty", "escalation", "page"],
    answer:
      "On-call runs a weekly rotation in PagerDuty. P0/P1 pages must be acknowledged within 10 minutes, or they auto-escalate to the secondary on-call engineer [1].",
    docIds: ["d9"],
  },
  {
    keywords: ["roadmap", "q3", "priorities", "next quarter"],
    answer:
      "Q3 priorities are the Knowledge Brain pilot launch, search-latency work to hit the sub-2s p95 target, and evaluating a Confluence connector as the third core source [1].",
    docIds: ["d10"],
  },
  {
    keywords: ["rate limit", "429", "api limit", "throttle"],
    answer:
      "The API enforces 100 requests/minute per key with a burst allowance of 20. Once you exceed that, you'll get a `429` response with a `Retry-After` header telling you when to retry [1].",
    docIds: ["d11"],
  },
  {
    keywords: ["migration", "database", "schema", "migrate"],
    answer:
      "Migrations run through the `migrate` CLI as a pre-deploy step. Backward-incompatible schema changes need a two-step rollout: ship the compatible schema first, deploy the code, then drop old columns in a follow-up [1].",
    docIds: ["d13"],
  },
  {
    keywords: ["pricing", "packaging", "cost", "price"],
    answer:
      "The pilot stays free/internal for GKB Labs staff. External pricing or packaging is explicitly deferred until after the v1 pilot exit-criteria review [1].",
    docIds: ["d14"],
  },
  {
    keywords: ["feature flag", "rollout", "flags.yaml"],
    answer:
      "Feature flags live in `flags.yaml` and can roll out by percentage or by user cohort. Every new flag defaults to off in production until explicitly enabled [1].",
    docIds: ["d15"],
  },
  {
    keywords: ["local dev", "dev environment", "docker"],
    answer:
      "Run `docker compose up` to bring up Postgres, Redis, and the API locally — seed data loads automatically on first boot [1].",
    docIds: ["d16"],
  },
  {
    keywords: ["severity", "p0", "p1", "sev"],
    answer:
      "Severity is P0 (full outage, page immediately), P1 (major degradation), P2 (minor, user-visible), or P3 (internal-only, no urgency) [1].",
    docIds: ["d17"],
  },
  {
    keywords: ["pto", "vacation", "remote work", "handbook", "code of conduct"],
    answer:
      "PTO is unlimited with a strongly encouraged 15-day annual minimum. Remote work is the default, with just a 4-hour overlap required during 10am–2pm Central [1].",
    docIds: ["d21"],
  },
  {
    keywords: ["compensation", "salary", "comp band", "pay"],
    answer:
      "Compensation is set by level and location tier, reviewed annually every October, with health/dental/vision fully covered for employees [1].",
    docIds: ["d22"],
  },
  {
    keywords: ["performance review", "review cycle", "calibration"],
    answer:
      "Performance reviews run twice a year (April and October): a self-review, manager review, and peer feedback, followed by a calibration session before ratings go out [1].",
    docIds: ["d23"],
  },
  {
    keywords: ["hiring", "headcount", "open roles", "recruiting"],
    answer:
      "Q3 has 12 open reqs — 6 in Engineering, 2 each in Product and Sales, and 1 each in Design and Marketing. Support is under a hiring freeze pending the roadmap review [1].",
    docIds: ["d24"],
  },
  {
    keywords: ["parental leave", "maternity", "paternity"],
    answer:
      "Parental leave is 16 weeks fully paid for every parent, with no distinction between primary and secondary caregiver [1].",
    docIds: ["d25"],
  },
  {
    keywords: ["expense", "reimbursement"],
    answer:
      "Expenses under $100 auto-approve; anything over needs manager sign-off. Reimbursements land within 5 business days of approval [1].",
    docIds: ["d26"],
  },
  {
    keywords: ["revenue", "burn rate", "runway", "financials"],
    answer:
      "Q2 revenue grew 18% quarter-over-quarter with burn holding steady around $410K/month — that's roughly 22 months of runway at the current spend rate [1].",
    docIds: ["d27"],
  },
  {
    keywords: ["vendor", "contract approval", "legal review"],
    answer:
      "Vendor contracts under $10K just need manager approval. Anything above that needs both Finance and Legal review, which takes a minimum of 5 business days [1].",
    docIds: ["d28"],
  },
  {
    keywords: ["equity", "stock options", "vesting", "cliff"],
    answer:
      "Standard equity grants vest over 4 years with a 1-year cliff, issued as ISOs, with a post-termination exercise window extended to 10 years [1].",
    docIds: ["d29"],
  },
  {
    keywords: ["brand voice", "messaging", "tone"],
    answer:
      "Brand voice is direct and technical-but-warm — no hype adjectives. The core narrative is \"we built it because we needed it ourselves\" [1].",
    docIds: ["d30"],
  },
  {
    keywords: ["campaign", "marketing calendar"],
    answer:
      "Q3 marketing calendar: the pilot case-study launches in September, a developer-conference sponsorship runs in October, and year-end recap content ships in November [1].",
    docIds: ["d31"],
  },
  {
    keywords: ["objection", "sales playbook", "competitor"],
    answer:
      "The top objections are \"we already have Confluence,\" data-security concerns, price, integration effort, and change management — each has a scripted response in the playbook [1].",
    docIds: ["d33"],
  },
  {
    keywords: ["external pricing", "seat price", "tiers"],
    answer:
      "External pricing is Starter at $12/seat/month, Growth at $24/seat/month, and custom Enterprise pricing — annual billing gets a 15% discount at every tier [1].",
    docIds: ["d34"],
  },
  {
    keywords: ["renewal", "churn"],
    answer:
      "Renewal outreach starts 90 days before contract end. Accounts get auto-flagged as at-risk once weekly active usage drops below 50% of seats [1].",
    docIds: ["d35"],
  },
  {
    keywords: ["security incident", "data breach", "notification"],
    answer:
      "Security incidents page the on-call security engineer directly. If customer data is affected, notification is required within 72 hours per the incident response plan [1].",
    docIds: ["d36"],
  },
  {
    keywords: ["data retention", "deletion policy"],
    answer:
      "Query logs are retained for 90 days. When content is deleted at the source, it's removed from the index within 24 hours, and backups are purged after 30 days [1].",
    docIds: ["d37"],
  },
  {
    keywords: ["access review", "revoke access", "recertify"],
    answer:
      "Every quarter, connector and admin permissions get re-certified by the resource owner. Anything not re-certified within 7 days is automatically revoked [1].",
    docIds: ["d38"],
  },
  {
    keywords: ["sla", "uptime", "response time"],
    answer:
      "SLA response times are 24 hours for Starter, 8 hours for Growth, and 1 hour for Enterprise — Enterprise also carries a 99.9% uptime SLA with service credits [1].",
    docIds: ["d39"],
  },
  {
    keywords: ["mission", "values", "culture"],
    answer:
      "The mission is to give every employee one trustworthy place to ask a question and get a cited answer. The values behind it: ship honestly, cite your sources, and default to access over gatekeeping [1].",
    docIds: ["d41"],
  },
  {
    keywords: ["all-hands", "company update"],
    answer:
      "August all-hands recap: the Knowledge Brain pilot is on track for the M5 launch milestone, Q2 revenue was up 18% QoQ, and two new hires start next month [1].",
    docIds: ["d42"],
  },
  {
    keywords: ["org chart", "reporting lines", "who reports to"],
    answer:
      "Pilot-team members are spread across 8 departments, each reporting through a function lead into the founding team [1].",
    docIds: ["d43"],
  },
  {
    keywords: ["board", "fundraise", "series b"],
    answer:
      "The FY26 board deck covers pilot adoption metrics, the current 22-month runway, and the case for a Series B extension rather than a new raise this year [1].",
    docIds: ["d44"],
  },
];

export const QUESTION_GROUPS: { label: string; questions: string[] }[] = [
  {
    label: "Engineering",
    questions: [
      "How do I deploy to production?",
      "What caused the Redis outage?",
      "How does auth / SSO work?",
      "What are the code review guidelines?",
    ],
  },
  {
    label: "Operations",
    questions: ["How does on-call escalation work?", "What's the API rate limit?", "How do database migrations work?"],
  },
  {
    label: "Product",
    questions: ["What's on the Q3 roadmap?", "What did pilot users say in interviews?"],
  },
  {
    label: "People",
    questions: ["What's the PTO policy?", "How does the performance review cycle work?", "What's the parental leave policy?"],
  },
  {
    label: "Finance & Legal",
    questions: ["How does expense reimbursement work?", "How does vendor contract approval work?"],
  },
  {
    label: "Sales & Marketing",
    questions: ["What's the external pricing?", "What's the Q3 marketing calendar?"],
  },
  {
    label: "Security & Leadership",
    questions: ["What's the data retention policy?", "What's the company mission?"],
  },
];

export const EXAMPLE_QUESTIONS = QUESTION_GROUPS.flatMap((g) => g.questions);
