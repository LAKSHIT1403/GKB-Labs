import { userRoute } from "@/lib/server/http";
import { search } from "@/lib/server/engine";
import { toDoc } from "@/lib/server/seed";

/** All documents the viewer can see, or the best matches when `q` is given. */
export const GET = userRoute(async ({ req, store, session }) => {
  const docs = (await store.visibleDocuments(session.viewers)).map(toDoc);
  const q = req.nextUrl.searchParams.get("q")?.trim().slice(0, 500);
  return { documents: q ? search(q, docs).map((r) => r.doc) : docs };
});
