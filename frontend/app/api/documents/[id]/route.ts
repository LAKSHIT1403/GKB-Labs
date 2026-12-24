import { HttpError, userRoute } from "@/lib/server/http";
import { toDoc } from "@/lib/server/seed";

export const GET = userRoute(async ({ store, session, params, log }) => {
  const docs = await store.visibleDocuments(session.viewers);
  const row = docs.find((d) => d.id === params.id);
  if (!row) {
    // Same reply whether it is restricted or missing, so nobody can probe for restricted documents.
    log("document.denied", `Document ${params.id} is missing or restricted`, "warn");
    throw new HttpError(404, "This document doesn't exist, or you don't have access to it.");
  }
  log("document.view", row.title);
  const related = docs
    .filter((d) => d.id !== row.id)
    .map((d) => ({ d, score: d.tags.filter((t) => row.tags.includes(t)).length * 2 + (d.department === row.department ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ d }) => toDoc(d));
  return { document: toDoc(row), related };
});
