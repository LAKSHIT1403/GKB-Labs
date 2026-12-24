import { HttpError, userRoute } from "@/lib/server/http";
import type { Store } from "@/lib/server/store";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function ownQuery(store: Store, id: string, email: string) {
  const row = UUID.test(id) ? await store.query(id, email) : null;
  if (!row) throw new HttpError(404, "That answer was not found.");
  return row;
}

export const PUT = userRoute(async ({ store, session, params, log }) => {
  const row = await ownQuery(store, params.id, session.user.email);
  await store.save(session.user.email, row.id);
  log("answer.save", row.query);
  return { ok: true };
});

export const DELETE = userRoute(async ({ store, session, params, log }) => {
  const row = await ownQuery(store, params.id, session.user.email);
  await store.unsave(session.user.email, row.id);
  log("answer.unsave", row.query);
  return { ok: true };
});
