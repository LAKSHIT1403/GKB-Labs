import { HttpError, readBody, userRoute } from "@/lib/server/http";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const POST = userRoute(async ({ req, store, session, log }) => {
  const { queryId, helpful, comment } = await readBody(req);
  if (typeof queryId !== "string" || !UUID.test(queryId) || typeof helpful !== "boolean") {
    throw new HttpError(400, "Feedback needs an answer and a rating.");
  }
  const query = await store.query(queryId, session.user.email);
  if (!query) throw new HttpError(404, "That answer was not found.");
  const note = typeof comment === "string" ? comment.trim().slice(0, 140) : "";
  await store.putFeedback({
    query_id: query.id, user_email: session.user.email, question: query.query, helpful, comment: note || null,
  });
  log("feedback.submit", `${helpful ? "Helpful" : "Not helpful"}: ${query.query}`);
  return { ok: true };
});
