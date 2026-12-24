import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import type { LogLevel } from "../types";
import type { UserRow } from "./rows";
import { getStore, StoreError, type Store } from "./store";

const COOKIE = "gkb_session";
const SESSION_DAYS = 7;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface Session {
  user: UserRow;
  viewAs: UserRow;
  /** Everyone whose access applies. Previewing someone can narrow what an admin sees, never widen it. */
  viewers: string[];
  tokenHash: string;
}

export async function readSession(req: NextRequest, store: Store): Promise<Session | null> {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  const row = await store.session(hash(token));
  if (!row) return null;
  const users = await store.users();
  const user = users.find((u) => u.email === row.user_email);
  if (!user) return null;
  const viewAs = (user.role === "admin" && users.find((u) => u.email === row.view_as_email)) || user;
  return { user, viewAs, viewers: [...new Set([user.email, viewAs.email])], tokenHash: row.token_hash };
}

export async function startSession(req: NextRequest, store: Store, user: UserRow): Promise<NextResponse> {
  const token = randomBytes(32).toString("base64url");
  const maxAge = SESSION_DAYS * 86_400;
  await store.createSession({
    token_hash: hash(token),
    user_email: user.email,
    view_as_email: user.email,
    expires_at: new Date(Date.now() + maxAge * 1000).toISOString(),
  });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge, secure: req.nextUrl.protocol === "https:",
  });
  return res;
}

export function endSession(): NextResponse {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}

export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Expected a JSON object.");
  return body as Record<string, unknown>;
}

export function readQuery(body: Record<string, unknown>): string {
  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query) throw new HttpError(400, "Please enter a question or search term.");
  if (query.length > 500) throw new HttpError(400, "Please keep it under 500 characters.");
  return query;
}

interface Context<S> {
  req: NextRequest;
  store: Store;
  session: S;
  params: Record<string, string>;
  /** Adds an entry to the activity log, with the actor and duration filled in. */
  log: (action: string, detail: string, level?: LogLevel, actor?: string) => void;
}
type RouteArgs = { params: Promise<Record<string, string>> };
type Handler<S> = (ctx: Context<S>) => Promise<unknown>;

function route<S>(authorize: (req: NextRequest, store: Store) => Promise<S>, handler: Handler<S>) {
  return async (req: NextRequest, args: RouteArgs): Promise<NextResponse> => {
    const started = performance.now();
    const store = getStore();
    let actorEmail: string | null = null;

    const log: Context<S>["log"] = (action, detail, level = "info", actor) => {
      const row = {
        level, action, detail: detail.slice(0, 600), actor_email: actor ?? actorEmail,
        duration_ms: Math.round(performance.now() - started),
      };
      // Written after the response is sent; a logging failure must never break the request.
      after(() => store.log(row).catch((e) => console.error("Could not write activity log:", e)));
    };

    try {
      const session = await authorize(req, store);
      actorEmail = (session as Session | null)?.user?.email ?? null;
      const result = await handler({ req, store, session, params: await args.params, log });
      return result instanceof NextResponse ? result : NextResponse.json(result);
    } catch (error) {
      if (error instanceof HttpError) {
        if (error.status === 403) log("access.denied", `${req.method} ${req.nextUrl.pathname}`, "warn");
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error(`${req.method} ${req.nextUrl.pathname} failed:`, error);
      if (error instanceof StoreError) return NextResponse.json({ error: error.message }, { status: 503 });
      log("server.error", `${req.method} ${req.nextUrl.pathname}`, "error");
      return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}

async function requireUser(req: NextRequest, store: Store): Promise<Session> {
  const session = await readSession(req, store);
  if (!session) throw new HttpError(401, "Your session has ended. Please sign in again.");
  return session;
}

export const publicRoute = (handler: Handler<null>) => route(async () => null, handler);
export const userRoute = (handler: Handler<Session>) => route(requireUser, handler);
export const adminRoute = (handler: Handler<Session>) =>
  userRoute(async (ctx) => {
    if (ctx.session.user.role !== "admin") throw new HttpError(403, "Admins only.");
    return handler(ctx);
  });
