"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import SearchAskBar from "@/components/SearchAskBar";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import AnswerPanel from "@/components/AnswerPanel";
import ResultCard from "@/components/ResultCard";
import Button from "@/components/Button";
import { AskResponse } from "@/lib/search";
import { useApp } from "@/lib/app-context";
import { CURRENT_USER } from "@/lib/mockData";
import { SearchResult } from "@/lib/types";

function BrainAskApp() {
  const { turns, addTurn, clearTurns, viewAsUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const prefill = searchParams.get("q");
  const askedPrefill = useRef(false);

  async function handleSubmit(query: string, mode: "ask" | "search") {
    setError(null);
    setLoading(true);

    const priorAskTurns = turns.filter((t) => t.mode === "ask");
    const contextQuery = priorAskTurns.length > 0 ? priorAskTurns[priorAskTurns.length - 1].query : undefined;

    try {
      const res = await fetch(mode === "ask" ? "/api/ask" : "/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, viewerEmail: viewAsUser.email, contextQuery }),
      });

      if (!res.ok) {
        throw new Error("Couldn't reach connected sources right now. Check the admin console for connector status.");
      }

      if (mode === "ask") {
        const data: AskResponse = await res.json();
        addTurn({
          id: `t-${Date.now()}`,
          mode: "ask",
          query,
          timestamp: new Date().toISOString(),
          results: data.results,
          answer: data.answer,
          confident: data.confident,
          confidenceScore: data.confidenceScore,
          citedDocIds: data.citedDocIds,
          askedAsEmail: viewAsUser.email,
        });
      } else {
        const data: { results: SearchResult[] } = await res.json();
        addTurn({
          id: `t-${Date.now()}`,
          mode: "search",
          query,
          timestamp: new Date().toISOString(),
          results: data.results,
          answer: null,
          confident: true,
          confidenceScore: 100,
          citedDocIds: [],
          askedAsEmail: viewAsUser.email,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (prefill && !askedPrefill.current) {
      askedPrefill.current = true;
      handleSubmit(prefill, "ask");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  const viewingAsOther = viewAsUser.email !== CURRENT_USER.email;

  return (
    <main className="flex-1 flex flex-col">
      <div className="mx-auto w-full max-w-[860px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-10 flex-1">
        {viewingAsOther && (
          <div className="card-night-soft px-4 py-3 flex items-center justify-between gap-3 border-dashed">
            <p className="text-caption text-on-primary-mute">
              Viewing results as <span className="text-on-primary">{viewAsUser.name}</span> ({viewAsUser.role}) —
              permission-inheritance demo, set from the admin console.
            </p>
          </div>
        )}

        {turns.length === 0 && !loading && (
          <div className="flex flex-col gap-3 animate-fade-up">
            <span className="text-micro-cap text-on-primary-mute">Ask GKB Brain</span>
            <h1 className="text-display-lg" style={{ fontSize: 30 }}>
              What do you need to know?
            </h1>
          </div>
        )}

        <div className="flex items-start gap-3">
          <div className="flex-1">
            <SearchAskBar ref={inputRef} onSubmit={handleSubmit} loading={loading} autoFocus />
          </div>
          {turns.length > 0 && (
            <Button variant="ghost-dark" size="sm" onClick={clearTurns} className="mt-1">
              New conversation
            </Button>
          )}
        </div>

        {turns.length === 0 && !loading && !error && <EmptyState onPick={(q) => handleSubmit(q, "ask")} />}

        {error && (
          <div className="card-night-soft border-negative/40 p-5 flex flex-col gap-2">
            <span className="text-micro-cap text-negative">Something went wrong</span>
            <p className="text-body-md text-on-primary-mute">{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-10">
          {turns
            .slice()
            .reverse()
            .map((turn) =>
              turn.mode === "ask" ? (
                <AnswerPanel turn={turn} key={turn.id} onFollowUp={(q) => handleSubmit(q, "ask")} />
              ) : (
                <div key={turn.id} className="animate-fade-up flex flex-col gap-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-micro-cap text-on-primary-mute">
                      Search results for <span className="text-on-primary">&ldquo;{turn.query}&rdquo;</span>
                    </span>
                    <span className="text-caption text-ink-mute">{turn.results.length} results</span>
                  </div>
                  {turn.results.length === 0 ? (
                    <p className="text-body-md text-ink-mute">
                      No results across Slack, Drive, or GitHub. Try a different term.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {turn.results.map((r) => (
                        <ResultCard result={r} key={r.doc.id} query={turn.query} />
                      ))}
                    </div>
                  )}
                </div>
              )
            )}

          {loading && <LoadingState label="Retrieving from Slack, Drive & GitHub" />}
        </div>
      </div>
    </main>
  );
}

export default function BrainAskPage() {
  return (
    <AuthGuard>
      <AppShell>
        <Suspense fallback={null}>
          <BrainAskApp />
        </Suspense>
      </AppShell>
    </AuthGuard>
  );
}
