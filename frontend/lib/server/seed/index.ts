import type { Department, KnowledgeDoc } from "../../types";
import { ask } from "../engine";
import type {
  AccessRow, ConnectorRow, DepartmentRow, DocumentRow, FeedbackRow, LogRow, QueryRow, QuestionRow,
  SavedRow, TemplateRow, UserRow,
} from "../rows";
import { ANSWER_TEMPLATES, DEPARTMENTS, DOCS, QUESTION_GROUPS } from "./base";
import { EXTRA_DOCS } from "./extra";

type UserSeed = [name: string, email: string, department: Department, title: string, activeMinsAgo: number | null, admin?: true];

const USERS: UserSeed[] = [
  ["Ada Chen", "ada", "Product", "Head of Product", 3, true],
  ["Marcus Webb", "marcus", "Engineering", "Staff Engineer", 24],
  ["Priya Raman", "priya", "Engineering", "Security Engineer", 960],
  ["Sam Okafor", "sam", "Engineering", "SRE / On-call Lead", 3000],
  ["Lena Fischer", "lena", "Design", "Product Designer", 1500],
  ["Devon Park", "devon", "Engineering", "Software Engineer", 4320],
  ["Grace Kim", "grace", "People", "People Ops Lead", 45],
  ["Owen Brooks", "owen", "Finance & Legal", "Finance Manager", 300],
  ["Talia Nunez", "talia", "Marketing", "Marketing Lead", 2880],
  ["Ravi Shah", "ravi", "Sales", "Account Executive", 480],
  ["Kenji Tanaka", "kenji", "Engineering", "Search Engineer", 130],
  ["Zara Ali", "zara", "Product", "Product Manager", 75],
  ["Mina Costa", "mina", "Design", "UX Researcher", 1100],
  ["Hugo Lind", "hugo", "Sales", "Solutions Consultant", 700],
  ["Noah Patel", "noah", "Support", "Support Lead", 15],
  ["Isla Moreno", "isla", "Leadership", "Chief Operating Officer", 210],
];

const email = (name: string) => `${name}@gkblabs.com`;

/** Who asked what: [person, question, minutes ago, thumbs, comment]. Answers come from the real engine. */
const ACTIVITY: [who: string, question: string, minsAgo: number, helpful?: boolean, comment?: string][] = [
  ["kenji", "How do I deploy to production?", 18900, true],
  ["devon", "How do I set up my local dev environment?", 18200, true],
  ["lena", "How do design reviews work?", 17300, true],
  ["grace", "What is the interview process?", 16100, true],
  ["ravi", "Who approves discounts?", 15000, true],
  ["mina", "Can I bring my dog to the office?", 13900, false, "I needed the pet policy, not opening hours"],
  ["sam", "What caused the Redis outage?", 12800, true],
  ["owen", "How does vendor contract approval work?", 11500, true],
  ["talia", "What are the social media guidelines?", 10300, true],
  ["zara", "What are the pilot success metrics?", 9100, true],
  ["hugo", "How should I run a sales demo?", 8000, true],
  ["devon", "Where is the Kubernetes cluster upgrade guide?", 7200, false, "No guide exists yet, please add one"],
  ["noah", "What is the refund policy?", 6100, true],
  ["priya", "How do we manage API keys and secrets?", 5000, true],
  ["marcus", "How does the search pipeline work?", 4100, true],
  ["lena", "What is the learning budget?", 3300, true],
  ["ravi", "Do we have a parking permit form?", 2700],
  ["isla", "What are the company goals for 2027?", 2100, true],
  ["zara", "What did pilot users say in interviews?", 1500, true],
  ["grace", "What are the company holidays?", 1200, true],
  ["noah", "How do I escalate a support ticket?", 900, true],
  ["kenji", "Where do I find monitoring dashboards?", 600, true],
  ["ada", "What are the pilot success metrics?", 420, true],
  ["ada", "What is the travel policy?", 300],
  ["ada", "Which visa sponsorship lawyer handles relocation?", 180],
  ["ada", "How does the search pipeline work?", 60, true],
];

const uuid = (kind: number, n: number) => `00000000-0000-4000-8${String(kind).padStart(3, "0")}-${String(n).padStart(12, "0")}`;

export interface Seed {
  departments: DepartmentRow[];
  pilot_users: UserRow[];
  connectors: ConnectorRow[];
  documents: DocumentRow[];
  document_access: AccessRow[];
  answer_templates: TemplateRow[];
  suggested_questions: QuestionRow[];
  queries: QueryRow[];
  saved_answers: SavedRow[];
  feedback: FeedbackRow[];
  activity_logs: LogRow[];
}

/** `ago` turns "N minutes ago" into a timestamp. The SQL generator passes its own version. */
export function buildSeed(ago: (minutes: number) => string): Seed {
  const users: UserRow[] = USERS.map(([name, handle, department, title, active, admin], i) => ({
    id: `u${i + 1}`,
    name,
    email: email(handle),
    role: admin ? "admin" : "member",
    department,
    title,
    avatar_initials: name.split(" ").map((p) => p[0]).join(""),
    last_active_at: active === null ? null : ago(active),
  }));
  const admins = users.filter((u) => u.role === "admin").map((u) => u.email);

  const documents: DocumentRow[] = [];
  const access: AccessRow[] = [];
  const allow = (documentId: string, emails: string[]) =>
    new Set(emails).forEach((user_email) => access.push({ document_id: documentId, user_email }));

  for (const d of DOCS) {
    documents.push({
      id: d.id, source: d.source, department: d.department, title: d.title, snippet: d.snippet,
      answer_snippet: d.answerSnippet, body: d.body, tags: d.tags, author: d.author,
      last_updated: d.lastUpdated, url: d.url, is_public: d.access === "all",
    });
    if (d.access !== "all") allow(d.id, d.access);
  }
  for (const d of EXTRA_DOCS) {
    documents.push({
      id: d.id, source: d.source, department: d.department, title: d.title, snippet: d.snippet,
      answer_snippet: d.answer, body: d.body, tags: d.tags, author: d.author, last_updated: d.lastUpdated,
      url: `demo://${d.source}/${d.id}`, is_public: !d.who,
    });
    if (d.who) {
      const authorEmail = users.find((u) => u.name === d.author)?.email;
      const readers = users.filter((u) => d.who!.includes(u.department)).map((u) => u.email);
      allow(d.id, [...admins, ...readers, ...(authorEmail ? [authorEmail] : [])]);
    }
  }

  const templates: TemplateRow[] = [
    ...EXTRA_DOCS.map((d) => ({ keywords: d.keywords, answer: `${d.answer} [1]`, source_ids: [d.id] })),
    ...ANSWER_TEMPLATES.map((t) => ({ keywords: t.keywords, answer: t.answer, source_ids: t.docIds })),
  ].map((t, i) => ({ id: `t${i + 1}`, position: i, ...t }));

  const groups = new Map<string, string[]>(QUESTION_GROUPS.map((g) => [g.label, [...g.questions]]));
  const groupOf: Partial<Record<Department, string>> = {
    Marketing: "Sales & Marketing", Sales: "Sales & Marketing",
    Security: "Security & Leadership", Leadership: "Security & Leadership",
  };
  for (const d of EXTRA_DOCS) {
    if (!d.question) continue;
    const label = groupOf[d.department] ?? d.department;
    groups.set(label, [...(groups.get(label) ?? []), d.question]);
  }
  const questions: QuestionRow[] = [...groups].flatMap(([group_label, list]) =>
    list.map((question) => ({ group_label, question }))
  ).map((q, i) => ({ id: `q${i + 1}`, position: i, ...q }));

  const queries: QueryRow[] = [];
  const feedback: FeedbackRow[] = [];
  const saved: SavedRow[] = [];
  const logs: LogRow[] = [];
  const log = (minutes: number, level: LogRow["level"], actor_email: string | null, action: string, detail: string, duration_ms: number | null = null) =>
    logs.push({ id: uuid(4, logs.length + 1), occurred_at: ago(minutes), level, actor_email, action, detail, duration_ms });

  const accessKeys = new Set(access.map((a) => `${a.document_id}|${a.user_email}`));
  ACTIVITY.forEach(([who, question, minutes, helpful, comment], i) => {
    const user = email(who);
    const docs = documents.filter((d) => d.is_public || accessKeys.has(`${d.id}|${user}`)).map(toDoc);
    const result = ask(question, docs, templates.map(toTemplate));
    const id = uuid(1, i + 1);
    queries.push({
      id, user_email: user, asked_as_email: user, mode: "ask", query: question, answer: result.answer,
      confident: result.confident, confidence_score: result.confidenceScore, cited_doc_ids: result.citedDocIds,
      results: result.results.map((r) => ({ id: r.doc.id, score: r.score })), hidden_at: null, created_at: ago(minutes),
    });
    log(minutes + 2, "info", user, "auth.sign_in", "Signed in");
    log(minutes, "info", user, "query.ask", `${result.confident ? "Answered" : "No confident answer"}: ${question}`, 90 + ((i * 37) % 160));
    if (helpful !== undefined) {
      feedback.push({ id: uuid(2, i + 1), query_id: id, user_email: user, question, helpful, comment: comment ?? null, created_at: ago(minutes - 1) });
      log(minutes - 1, "info", user, "feedback.submit", `${helpful ? "Helpful" : "Not helpful"}: ${question}`, 41);
    }
    if (who === "ada" && result.confident) saved.push({ user_email: user, query_id: id, created_at: ago(minutes - 1) });
  });
  log(840, "error", null, "connector.sync", "GitHub: token expired, sync stopped");
  log(64, "info", null, "connector.sync", "Google Drive: sync finished");
  log(32, "info", null, "connector.sync", "Slack: sync finished");
  log(2650, "warn", email("ravi"), "document.denied", "Requested a document without access");

  return {
    departments: DEPARTMENTS.map((d, i) => ({ ...d, position: i })),
    pilot_users: users,
    connectors: [
      { id: "slack", name: "Slack", status: "connected", last_synced_at: ago(32), error_message: null },
      { id: "gdrive", name: "Google Drive", status: "connected", last_synced_at: ago(64), error_message: null },
      { id: "github", name: "GitHub", status: "error", last_synced_at: ago(840), error_message: "Token expired. Reconnect to resume syncing." },
    ],
    documents, document_access: access, answer_templates: templates, suggested_questions: questions,
    queries, saved_answers: saved, feedback, activity_logs: logs,
  };
}

export function toDoc(r: DocumentRow): KnowledgeDoc {
  return {
    id: r.id, source: r.source, department: r.department, title: r.title, snippet: r.snippet,
    answerSnippet: r.answer_snippet, body: r.body, tags: r.tags, author: r.author,
    lastUpdated: r.last_updated, url: r.url,
  };
}

export const toTemplate = (t: TemplateRow) => ({ keywords: t.keywords, answer: t.answer, docIds: t.source_ids });
