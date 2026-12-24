import { publicRoute } from "@/lib/server/http";

/** Open /api/health to check which storage is in use and whether the tables are ready. */
export const GET = publicRoute(async ({ store }) => {
  const [documents, users] = await Promise.all([store.documentIndex(), store.users()]);
  return { status: "ok", storage: store.mode, documents: documents.length, users: users.length };
});
