import { readBody, readQuery, userRoute } from "@/lib/server/http";
import { runQuery } from "@/lib/server/service";

export const POST = userRoute(async ({ req, store, session, log }) => {
  const body = await readBody(req);
  const query = readQuery(body);
  const context = typeof body.contextQuery === "string" ? body.contextQuery.slice(0, 500) : undefined;
  const turn = await runQuery("ask", query, session, store, context);
  log("query.ask", `${turn.confident ? "Answered" : "No confident answer"}: ${query}`);
  return turn;
});
