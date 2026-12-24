import { adminRoute, HttpError, readBody } from "@/lib/server/http";

/**
 * Simulated: no OAuth or real sync happens yet. Disconnecting does hide that
 * source's documents from search, answers and history straight away.
 */
export const PATCH = adminRoute(async ({ req, store, params, log }) => {
  const { status } = await readBody(req);
  if (status !== "connected" && status !== "disconnected") throw new HttpError(400, "Unknown connector status.");
  const connector = (await store.connectors()).find((c) => c.id === params.id);
  if (!connector) throw new HttpError(404, "Unknown connector.");
  await store.updateConnector(connector.id, {
    status, error_message: null, ...(status === "connected" ? { last_synced_at: new Date().toISOString() } : {}),
  });
  log(`connector.${status === "connected" ? "connect" : "disconnect"}`, connector.name);
  return { ok: true };
});
