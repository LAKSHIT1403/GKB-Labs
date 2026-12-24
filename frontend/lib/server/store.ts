import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { StorageMode } from "../types";
import type {
  ConnectorRow, DepartmentRow, DocumentRow, FeedbackRow, LogRow, QueryRow, QuestionRow, SessionRow,
  TemplateRow, UserRow,
} from "./rows";
import { buildSeed, type Seed } from "./seed";

export interface Store {
  mode: StorageMode;
  departments(): Promise<DepartmentRow[]>;
  users(): Promise<UserRow[]>;
  touchUser(email: string): Promise<void>;
  connectors(): Promise<ConnectorRow[]>;
  updateConnector(id: string, patch: Partial<ConnectorRow>): Promise<void>;
  /** Id, source and nothing else: used only for counts. */
  documentIndex(): Promise<{ id: string; source: string }[]>;
  /** Documents that every one of `emails` may see. The only way to read document content. */
  visibleDocuments(emails: string[]): Promise<DocumentRow[]>;
  templates(): Promise<TemplateRow[]>;
  questions(): Promise<QuestionRow[]>;
  createSession(row: SessionRow): Promise<void>;
  session(tokenHash: string): Promise<SessionRow | null>;
  setViewAs(tokenHash: string, email: string): Promise<void>;
  deleteSession(tokenHash: string): Promise<void>;
  addQuery(row: QueryRow): Promise<void>;
  query(id: string, userEmail: string): Promise<QueryRow | null>;
  /** Newest first, excluding cleared history. */
  history(userEmail: string): Promise<QueryRow[]>;
  clearHistory(userEmail: string): Promise<void>;
  gaps(): Promise<QueryRow[]>;
  saved(userEmail: string): Promise<QueryRow[]>;
  save(userEmail: string, queryId: string): Promise<void>;
  unsave(userEmail: string, queryId: string): Promise<void>;
  putFeedback(row: Omit<FeedbackRow, "id" | "created_at">): Promise<void>;
  feedback(userEmail?: string): Promise<FeedbackRow[]>;
  log(row: Omit<LogRow, "id" | "occurred_at">): Promise<void>;
  logs(): Promise<LogRow[]>;
}

const HISTORY_LIMIT = 50;
const ADMIN_LIMIT = 200;

export class StoreError extends Error {}

// ---------- Supabase ----------

function supabaseStore(db: SupabaseClient): Store {
  async function run<T>(request: PromiseLike<{ data: T; error: { message: string; code?: string } | null }>): Promise<T> {
    const { data, error } = await request;
    if (!error) return data;
    if (error.code === "PGRST205" || error.code === "PGRST202" || error.code === "42P01") {
      throw new StoreError("The database tables are missing. Run supabase/setup.sql in the Supabase SQL editor.");
    }
    if (/api key|jwt/i.test(error.message)) {
      throw new StoreError("Supabase rejected the key. Check SUPABASE_SECRET_KEY in frontend/.env.local.");
    }
    if (error.code === "42501") {
      throw new StoreError("Supabase denied access. SUPABASE_SECRET_KEY must be the secret key, not the publishable one.");
    }
    throw new StoreError(`Database error: ${error.message}`);
  }
  const t = (name: string) => db.from(name);

  return {
    mode: "supabase",
    departments: async () => (await run(t("departments").select("*").order("position"))) as DepartmentRow[],
    users: async () => (await run(t("pilot_users").select("*").order("name"))) as UserRow[],
    touchUser: async (email) => void (await run(t("pilot_users").update({ last_active_at: new Date().toISOString() }).eq("email", email))),
    connectors: async () => (await run(t("connectors").select("*").order("name", { ascending: false }))) as ConnectorRow[],
    updateConnector: async (id, patch) => void (await run(t("connectors").update(patch).eq("id", id))),
    documentIndex: async () => (await run(t("documents").select("id, source"))) as { id: string; source: string }[],
    visibleDocuments: async (emails) => (await run(db.rpc("visible_documents", { p_emails: emails }))) as DocumentRow[],
    templates: async () => (await run(t("answer_templates").select("*").order("position"))) as TemplateRow[],
    questions: async () => (await run(t("suggested_questions").select("*").order("position"))) as QuestionRow[],
    createSession: async (row) => void (await run(t("sessions").insert(row))),
    session: async (hash) =>
      (await run(t("sessions").select("*").eq("token_hash", hash).gt("expires_at", new Date().toISOString()).maybeSingle())) as SessionRow | null,
    setViewAs: async (hash, email) => void (await run(t("sessions").update({ view_as_email: email }).eq("token_hash", hash))),
    deleteSession: async (hash) => void (await run(t("sessions").delete().eq("token_hash", hash))),
    addQuery: async (row) => void (await run(t("queries").insert(row))),
    query: async (id, email) => (await run(t("queries").select("*").eq("id", id).eq("user_email", email).maybeSingle())) as QueryRow | null,
    history: async (email) =>
      (await run(t("queries").select("*").eq("user_email", email).is("hidden_at", null).order("created_at", { ascending: false }).limit(HISTORY_LIMIT))) as QueryRow[],
    clearHistory: async (email) =>
      void (await run(t("queries").update({ hidden_at: new Date().toISOString() }).eq("user_email", email).is("hidden_at", null))),
    gaps: async () =>
      (await run(t("queries").select("*").eq("mode", "ask").eq("confident", false).order("created_at", { ascending: false }).limit(ADMIN_LIMIT))) as QueryRow[],
    saved: async (email) => {
      const rows = await run(
        t("saved_answers").select("created_at, queries(*)").eq("user_email", email).order("created_at", { ascending: false })
      );
      return (rows as unknown as { queries: QueryRow }[]).map((r) => r.queries);
    },
    save: async (user_email, query_id) =>
      void (await run(t("saved_answers").upsert({ user_email, query_id }, { ignoreDuplicates: true }))),
    unsave: async (email, id) => void (await run(t("saved_answers").delete().eq("user_email", email).eq("query_id", id))),
    putFeedback: async (row) =>
      void (await run(t("feedback").upsert({ ...row, created_at: new Date().toISOString() }, { onConflict: "query_id,user_email" }))),
    feedback: async (email) => {
      let q = t("feedback").select("*").order("created_at", { ascending: false }).limit(ADMIN_LIMIT);
      if (email) q = q.eq("user_email", email);
      return (await run(q)) as FeedbackRow[];
    },
    log: async (row) => void (await run(t("activity_logs").insert(row))),
    logs: async () => (await run(t("activity_logs").select("*").order("occurred_at", { ascending: false }).limit(ADMIN_LIMIT))) as LogRow[],
  };
}

// ---------- In-memory demo data, used until Supabase keys are configured ----------

function demoStore(): Store {
  const db: Seed = buildSeed((m) => new Date(Date.now() - m * 60_000).toISOString());
  const sessions = new Map<string, SessionRow>();
  const now = () => new Date().toISOString();
  const newest = <K extends string>(key: K) => (a: Record<K, string>, b: Record<K, string>) => b[key].localeCompare(a[key]);

  return {
    mode: "demo",
    departments: async () => db.departments,
    users: async () => [...db.pilot_users].sort((a, b) => a.name.localeCompare(b.name)),
    touchUser: async (email) => {
      const user = db.pilot_users.find((u) => u.email === email);
      if (user) user.last_active_at = now();
    },
    connectors: async () => db.connectors.map((c) => ({ ...c })),
    updateConnector: async (id, patch) => void Object.assign(db.connectors.find((c) => c.id === id) ?? {}, patch),
    documentIndex: async () => db.documents.map(({ id, source }) => ({ id, source })),
    visibleDocuments: async (emails) => {
      if (emails.length === 0) return [];
      const off = new Set(db.connectors.filter((c) => c.status === "disconnected").map((c) => c.id));
      const allowed = new Set(db.document_access.map((a) => `${a.document_id}|${a.user_email}`));
      return db.documents
        .filter((d) => !off.has(d.source) && (d.is_public || emails.every((e) => allowed.has(`${d.id}|${e}`))))
        .sort((a, b) => b.last_updated.localeCompare(a.last_updated) || a.id.localeCompare(b.id));
    },
    templates: async () => db.answer_templates,
    questions: async () => db.suggested_questions,
    createSession: async (row) => void sessions.set(row.token_hash, { ...row }),
    session: async (hash) => {
      const s = sessions.get(hash);
      return s && s.expires_at > now() ? { ...s } : null;
    },
    setViewAs: async (hash, email) => {
      const s = sessions.get(hash);
      if (s) s.view_as_email = email;
    },
    deleteSession: async (hash) => void sessions.delete(hash),
    addQuery: async (row) => void db.queries.push(row),
    query: async (id, email) => db.queries.find((q) => q.id === id && q.user_email === email) ?? null,
    history: async (email) =>
      db.queries.filter((q) => q.user_email === email && !q.hidden_at).sort(newest("created_at")).slice(0, HISTORY_LIMIT),
    clearHistory: async (email) => db.queries.forEach((q) => { if (q.user_email === email) q.hidden_at ??= now(); }),
    gaps: async () => db.queries.filter((q) => q.mode === "ask" && !q.confident).sort(newest("created_at")).slice(0, ADMIN_LIMIT),
    saved: async (email) =>
      db.saved_answers.filter((s) => s.user_email === email).sort(newest("created_at"))
        .flatMap((s) => db.queries.find((q) => q.id === s.query_id) ?? []),
    save: async (user_email, query_id) => {
      if (!db.saved_answers.some((s) => s.user_email === user_email && s.query_id === query_id)) {
        db.saved_answers.push({ user_email, query_id, created_at: now() });
      }
    },
    unsave: async (email, id) => {
      db.saved_answers = db.saved_answers.filter((s) => !(s.user_email === email && s.query_id === id));
    },
    putFeedback: async (row) => {
      db.feedback = db.feedback.filter((f) => !(f.query_id === row.query_id && f.user_email === row.user_email));
      db.feedback.push({ ...row, id: crypto.randomUUID(), created_at: now() });
    },
    feedback: async (email) =>
      db.feedback.filter((f) => !email || f.user_email === email).sort(newest("created_at")).slice(0, ADMIN_LIMIT),
    log: async (row) => void db.activity_logs.push({ ...row, id: crypto.randomUUID(), occurred_at: now() }),
    logs: async () => [...db.activity_logs].sort(newest("occurred_at")).slice(0, ADMIN_LIMIT),
  };
}

// Kept on globalThis so demo data survives hot reloads and is shared between routes.
const cache = globalThis as unknown as { __brainStore?: { key: string; store: Store } };

export function getStore(): Store {
  const url = process.env.SUPABASE_URL?.trim();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  const key = url && secret ? `${url}|${secret}` : "demo";
  if (cache.__brainStore?.key !== key) {
    const store =
      url && secret
        ? supabaseStore(createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } }))
        : demoStore();
    cache.__brainStore = { key, store };
  }
  return cache.__brainStore.store;
}
