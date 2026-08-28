"use client";

import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import AnswerPanel from "@/components/AnswerPanel";
import ResultCard from "@/components/ResultCard";
import Button from "@/components/Button";
import { useApp } from "@/lib/app-context";

function HistoryApp() {
  const { turns, clearTurns } = useApp();
  const sorted = turns.slice().reverse();

  return (
    <main className="flex-1 flex flex-col">
      <div className="mx-auto w-full max-w-[860px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-10 flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-micro-cap text-on-primary-mute">Workspace</span>
            <h1 className="text-display-lg" style={{ fontSize: 30 }}>
              Query history
            </h1>
            <p className="text-body-md text-on-primary-mute">
              {turns.length} {turns.length === 1 ? "query" : "queries"} this session.
            </p>
          </div>
          {turns.length > 0 && (
            <Button variant="ghost-dark" size="sm" onClick={clearTurns}>
              Clear all
            </Button>
          )}
        </div>

        {sorted.length === 0 ? (
          <div className="card-night-soft p-6 flex flex-col gap-3">
            <p className="text-body-md text-ink-mute">
              Nothing here yet. Questions and searches you run show up in this list so you can find them again.
            </p>
            <Link href="/brain/ask" className="link-on-dark w-fit text-body-md">
              Ask GKB Brain →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {sorted.map((turn) =>
              turn.mode === "ask" ? (
                <AnswerPanel turn={turn} key={turn.id} />
              ) : (
                <div key={turn.id} className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-micro-cap text-on-primary-mute">
                      Search results for <span className="text-on-primary">&ldquo;{turn.query}&rdquo;</span>
                    </span>
                    <span className="text-caption text-ink-mute">{turn.results.length} results</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {turn.results.map((r) => (
                      <ResultCard result={r} key={r.doc.id} query={turn.query} />
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function HistoryPage() {
  return (
    <AuthGuard>
      <AppShell>
        <HistoryApp />
      </AppShell>
    </AuthGuard>
  );
}
