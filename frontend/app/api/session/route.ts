import { endSession, HttpError, publicRoute, readBody, readSession, startSession, adminRoute } from "@/lib/server/http";

/**
 * DEMO SIGN-IN: anyone can pick any demo account, with no password.
 * Replace with Google Workspace SSO before storing real company data.
 */
export const POST = publicRoute(async ({ req, store, log }) => {
  const { email } = await readBody(req);
  const user = (await store.users()).find((u) => u.email === email);
  if (!user) throw new HttpError(400, "Unknown demo account.");
  const res = await startSession(req, store, user);
  await store.touchUser(user.email);
  log("auth.sign_in", "Signed in", "info", user.email);
  return res;
});

/** Admin only: preview the app with another user's access. */
export const PATCH = adminRoute(async ({ req, store, session, log }) => {
  const { viewAs } = await readBody(req);
  const target = (await store.users()).find((u) => u.email === viewAs);
  if (!target) throw new HttpError(400, "Unknown user.");
  await store.setViewAs(session.tokenHash, target.email);
  log("admin.view_as", target.email === session.user.email ? "Stopped previewing" : `Previewing as ${target.name}`);
  return { ok: true };
});

export const DELETE = publicRoute(async ({ req, store, log }) => {
  const session = await readSession(req, store);
  if (session) {
    await store.deleteSession(session.tokenHash);
    log("auth.sign_out", "Signed out", "info", session.user.email);
  }
  return endSession();
});
