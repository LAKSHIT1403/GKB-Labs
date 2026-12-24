import { publicRoute, readSession } from "@/lib/server/http";
import { toDoc } from "@/lib/server/seed";
import { answerableGroups, toConnector, toTurns, toUser } from "@/lib/server/service";
import type { Bootstrap } from "@/lib/types";

/** Everything the app shell needs, in one request. */
export const GET = publicRoute(async ({ req, store }): Promise<Bootstrap> => {
  const session = await readSession(req, store);
  if (!session) return { user: null, mode: store.mode, demoUsers: (await store.users()).map(toUser) };

  const me = session.user.email;
  const [departments, index, visible, connectors, history, saved, feedback, questions, templates] = await Promise.all([
    store.departments(), store.documentIndex(), store.visibleDocuments(session.viewers), store.connectors(),
    store.history(me), store.saved(me), store.feedback(me), store.questions(), store.templates(),
  ]);
  const [turns, savedTurns] = await Promise.all([toTurns(history, store), toTurns(saved, store)]);

  return {
    user: toUser(session.user),
    viewAs: toUser(session.viewAs),
    mode: store.mode,
    departments: departments.map((d) => ({
      name: d.name, description: d.description, count: visible.filter((v) => v.department === d.name).length,
    })),
    visibleDocs: visible.length,
    totalDocs: index.length,
    connectors: connectors.map((c) => toConnector(c, index)),
    turns,
    savedTurns,
    feedbackStats: { total: feedback.length, helpful: feedback.filter((f) => f.helpful).length },
    questionGroups: answerableGroups(questions, visible.map(toDoc), templates),
  };
});
