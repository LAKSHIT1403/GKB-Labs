import "server-only";
import type { Connector, ConversationTurn, KnowledgeDoc, PilotUser, QuestionGroup, SearchResult } from "../types";
import { ask, search } from "./engine";
import type { ConnectorRow, FeedbackRow, QueryRow, QuestionRow, TemplateRow, UserRow } from "./rows";
import { toDoc, toTemplate } from "./seed";
import type { Session } from "./http";
import type { Store } from "./store";

export const toUser = (u: UserRow): PilotUser => ({
  id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, title: u.title,
  lastActive: u.last_active_at, avatarInitials: u.avatar_initials,
});

export const toFeedback = (f: FeedbackRow) => ({
  id: f.id, question: f.question, helpful: f.helpful, comment: f.comment ?? undefined,
  timestamp: f.created_at, userEmail: f.user_email,
});

export const toConnector = (c: ConnectorRow, index: { source: string }[]): Connector => ({
  id: c.id, name: c.name, status: c.status, lastSynced: c.last_synced_at,
  itemCount: index.filter((d) => d.source === c.id).length, errorMessage: c.error_message ?? undefined,
});

/** Rebuilds stored queries for display, re-checking access now rather than trusting what was visible then. */
export async function toTurns(rows: QueryRow[], store: Store): Promise<ConversationTurn[]> {
  const pairs = new Map(rows.map((r) => [`${r.user_email}|${r.asked_as_email}`, [...new Set([r.user_email, r.asked_as_email])]]));
  const visible = new Map<string, Map<string, KnowledgeDoc>>();
  await Promise.all(
    [...pairs].map(async ([key, emails]) => {
      visible.set(key, new Map((await store.visibleDocuments(emails)).map((d) => [d.id, toDoc(d)])));
    })
  );
  return rows.map((r) => {
    const docs = visible.get(`${r.user_email}|${r.asked_as_email}`)!;
    const unavailable = r.cited_doc_ids.some((id) => !docs.has(id));
    return {
      id: r.id, mode: r.mode, query: r.query, timestamp: r.created_at, askedAsEmail: r.asked_as_email,
      confident: r.confident, confidenceScore: r.confidence_score, unavailable,
      answer: unavailable ? null : r.answer,
      citedDocIds: r.cited_doc_ids.filter((id) => docs.has(id)),
      results: r.results.flatMap(({ id, score }): SearchResult[] => {
        const doc = docs.get(id);
        return doc ? [{ doc, score }] : [];
      }),
    };
  });
}

export async function runQuery(
  mode: "ask" | "search", query: string, session: Session, store: Store, contextQuery?: string
): Promise<ConversationTurn> {
  const [rows, templates] = await Promise.all([
    store.visibleDocuments(session.viewers),
    mode === "ask" ? store.templates() : Promise.resolve([]),
  ]);
  const docs = rows.map(toDoc);
  const outcome =
    mode === "ask"
      ? ask(query, docs, templates.map(toTemplate), contextQuery)
      : { results: search(query, docs), answer: null, confident: true, confidenceScore: 100, citedDocIds: [] as string[] };

  const turn: ConversationTurn = {
    id: crypto.randomUUID(), mode, query, timestamp: new Date().toISOString(),
    askedAsEmail: session.viewAs.email, unavailable: false, ...outcome,
  };
  await store.addQuery({
    id: turn.id, user_email: session.user.email, asked_as_email: turn.askedAsEmail, mode, query,
    answer: turn.answer, confident: turn.confident, confidence_score: turn.confidenceScore,
    cited_doc_ids: turn.citedDocIds, results: turn.results.map((r) => ({ id: r.doc.id, score: r.score })),
    hidden_at: null, created_at: turn.timestamp,
  });
  return turn;
}

/** Only suggests questions this viewer can actually get an answer to. */
export function answerableGroups(questions: QuestionRow[], docs: KnowledgeDoc[], templates: TemplateRow[]): QuestionGroup[] {
  const converted = templates.map(toTemplate);
  const groups = new Map<string, string[]>();
  for (const q of questions) {
    if (!ask(q.question, docs, converted).confident) continue;
    groups.set(q.group_label, [...(groups.get(q.group_label) ?? []), q.question]);
  }
  return [...groups].map(([label, list]) => ({ label, questions: list }));
}
