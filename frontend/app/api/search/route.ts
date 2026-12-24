import { readBody, readQuery, userRoute } from "@/lib/server/http";
import { runQuery } from "@/lib/server/service";

export const POST = userRoute(async ({ req, store, session, log }) => {
  const query = readQuery(await readBody(req));
  const turn = await runQuery("search", query, session, store);
  log("query.search", `${turn.results.length} results: ${query}`);
  return turn;
});
