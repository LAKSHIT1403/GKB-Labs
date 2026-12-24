import { adminRoute } from "@/lib/server/http";
import { toFeedback, toUser } from "@/lib/server/service";
import type { AdminData } from "@/lib/types";

export const GET = adminRoute(async ({ store }): Promise<AdminData> => {
  const [users, feedback, gaps, logs] = await Promise.all([store.users(), store.feedback(), store.gaps(), store.logs()]);
  const counts = await Promise.all(users.map(async (u) => (await store.visibleDocuments([u.email])).length));
  return {
    users: users.map((u, i) => ({ ...toUser(u), visibleDocs: counts[i] })),
    feedback: feedback.map(toFeedback),
    gaps: gaps.map((g) => ({ id: g.id, query: g.query, askedAsEmail: g.asked_as_email, timestamp: g.created_at })),
    logs: logs.map((l) => ({
      id: l.id, timestamp: l.occurred_at, level: l.level, actorEmail: l.actor_email,
      action: l.action, detail: l.detail, durationMs: l.duration_ms,
    })),
  };
});
