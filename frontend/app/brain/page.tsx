"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import StatTile from "@/components/StatTile";
import { useApp } from "@/lib/app-context";
import { COMPANY, DEPARTMENTS, DOCS } from "@/lib/mockData";
import { filterByAccess } from "@/lib/search";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

const QUICK_ACTIONS = [
  { href: "/brain/ask", title: "Ask a question", body: "Start a new chat with GKB Brain.", glyph: "?" },
  { href: "/brain/documents", title: "Browse documents", body: "Explore the indexed knowledge base.", glyph: "▤" },
  { href: "/brain/history", title: "Query history", body: "Reopen past questions and answers.", glyph: "↺" },
  { href: "/brain/saved", title: "Saved answers", body: "Answers you've bookmarked for later.", glyph: "★" },
];

function DashboardApp() {
  const { user, turns, feedback, connectors, viewAsUser } = useApp();
  const router = useRouter();

  const askTurns = turns.filter((t) => t.mode === "ask");
  const helpfulCount = feedback.filter((f) => f.helpful).length;
  const helpfulRate = feedback.length ? Math.round((helpfulCount / feedback.length) * 100) : null;
  const connectedCount = connectors.filter((c) => c.status === "connected").length;
  const visibleDocs = filterByAccess(DOCS, viewAsUser.email);
  const knowledgeGaps = askTurns.filter((t) => !t.confident).length;
  const recent = turns.slice().reverse().slice(0, 4);

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-12">
        <div className="card-night-soft p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="badge-accent text-micro-cap w-fit">{COMPANY.name} · Knowledge Brain</span>
            <h1 className="text-display-lg" style={{ fontSize: 30 }}>
              Welcome back, {user?.name?.split(" ")[0]}.
            </h1>
            <p className="text-body-md text-on-primary-mute max-w-[520px]">{COMPANY.mission}</p>
          </div>
          <Link href="/brain/ask" className="btn btn-ghost-accent shrink-0">
            Ask a question
          </Link>
        </div>

        <section className="flex flex-col gap-5">
          <h2 className="text-micro-cap text-on-primary-mute">Your workspace</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Documents you can see" value={`${visibleDocs.length}`} hint={`of ${DOCS.length} indexed`} accent />
            <StatTile label="Questions asked" value={askTurns.length} hint="this session" />
            <StatTile
              label="Answer helpfulness"
              value={helpfulRate !== null ? `${helpfulRate}%` : "—"}
              hint={`${feedback.length} rated`}
            />
            <StatTile label="Connectors live" value={`${connectedCount}/${connectors.length}`} hint="Slack, Drive, GitHub" />
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <h2 className="text-micro-cap text-on-primary-mute">Quick actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((a) => (
              <Link key={a.href} href={a.href} className="stat-tile p-5 flex flex-col gap-3 group">
                <span className="w-9 h-9 rounded-full border border-hairline-dark flex items-center justify-center text-body-lg text-accent group-hover:border-accent transition-colors">
                  {a.glyph}
                </span>
                <span className="text-body-md font-semibold text-on-primary">{a.title}</span>
                <span className="text-caption text-ink-mute">{a.body}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-micro-cap text-on-primary-mute">Recent activity</h2>
              <Link href="/brain/history" className="text-caption text-accent hover:underline">
                View all
              </Link>
            </div>

            {recent.length === 0 ? (
              <div className="card-night-soft p-6">
                <p className="text-body-md text-ink-mute">
                  Nothing yet — questions and searches you run will show up here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {recent.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => router.push(`/brain/ask?q=${encodeURIComponent(t.query)}`)}
                    className="card-night-soft p-4 flex items-center justify-between gap-4 text-left hover:border-accent transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-body-md text-on-primary truncate">{t.query}</p>
                      <p className="text-caption text-ink-mute mt-0.5">{timeAgo(t.timestamp)}</p>
                    </div>
                    {t.mode === "ask" && (
                      <span
                        className={`text-micro-cap rounded-full px-2.5 py-1 border shrink-0 ${
                          t.confident ? "border-positive text-positive" : "border-negative text-negative"
                        }`}
                      >
                        {t.confident ? "Answered" : "No answer"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {knowledgeGaps > 0 && (
              <div className="badge-warm text-caption w-fit">
                {knowledgeGaps} question{knowledgeGaps === 1 ? "" : "s"} this session had no confident answer
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-micro-cap text-on-primary-mute">Browse by department</h2>
            <div className="flex flex-col gap-2">
              {DEPARTMENTS.map((d) => {
                const count = filterByAccess(
                  DOCS.filter((doc) => doc.department === d.name),
                  viewAsUser.email
                ).length;
                if (count === 0) return null;
                return (
                  <Link
                    key={d.name}
                    href={`/brain/documents?dept=${encodeURIComponent(d.name)}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xs border border-hairline-dark hover:border-accent transition-colors"
                  >
                    <span className="text-body-md text-on-primary">{d.name}</span>
                    <span className="text-caption text-ink-mute">{count}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function BrainDashboardPage() {
  return (
    <AuthGuard>
      <AppShell>
        <DashboardApp />
      </AppShell>
    </AuthGuard>
  );
}
