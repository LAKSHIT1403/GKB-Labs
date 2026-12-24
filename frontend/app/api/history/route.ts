import { userRoute } from "@/lib/server/http";

/** Hides the user's history. The rows stay for the audit trail and knowledge-gap list. */
export const DELETE = userRoute(async ({ store, session, log }) => {
  await store.clearHistory(session.user.email);
  log("history.clear", "Cleared query history");
  return { ok: true };
});
