"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import SearchAskBar from "@/components/SearchAskBar";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import TurnView from "@/components/TurnView";
import Notice from "@/components/Notice";
import Button from "@/components/Button";
import { api, ApiError, messageOf } from "@/lib/api";
import { useApp, useWorkspace } from "@/lib/app-context";
import { ConversationTurn } from "@/lib/types";

function BrainAskApp() {
  const { conversation, addTurn, newConversation, refresh } = useApp();
  const { user, viewAs } = useWorkspace();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const prefill = searchParams.get("q");
  const askedPrefill = useRef(false);

  async function handleSubmit(query: string, mode: "ask" | "search") {
    setError(null);
    setLoading(true);

    const contextQuery = conversation.findLast((t) => t.mode === "ask")?.query;
    try {
      addTurn(await api<ConversationTurn>(mode === "ask" ? "/api/ask" : "/api/search", "POST", { query, contextQuery }));
    } catch (err) {
      setError(messageOf(err));
      if (err instanceof ApiError && err.status === 401) await refresh();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (prefill && !askedPrefill.current) {
      askedPrefill.current = true;
      void handleSubmit(prefill, "ask");
      router.replace("/brain/ask"); // so a page refresh does not ask again
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  const viewingAsOther = viewAs.email !== user.email;

  return (
    <main className="flex-1 flex flex-col">
      <div className="mx-auto w-full max-w-[860px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-10 flex-1">
        {viewingAsOther && (
          <div className="card-night-soft px-4 py-3 flex items-center justify-between gap-3 border-dashed">
            <p className="text-caption text-on-primary-mute">
              Viewing results as <span className="text-on-primary">{viewAs.name}</span> ({viewAs.department}). Only documents you can both open are shown.
            </p>
          </div>
        )}

        {conversation.length === 0 && !loading && (
          <div className="flex flex-col gap-3 animate-fade-up">
            <span className="text-micro-cap text-on-primary-mute">Ask GKB Brain</span>
            <h1 className="text-display-lg" style={{ fontSize: 30 }}>
              What do you need to know?
            </h1>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-start gap-3">
          <div className="flex-1 min-w-0">
            <SearchAskBar ref={inputRef} onSubmit={handleSubmit} loading={loading} autoFocus />
          </div>
          {conversation.length > 0 && (
            <Button variant="ghost-dark" size="sm" onClick={newConversation} className="mt-1">
              New conversation
            </Button>
          )}
        </div>

        {conversation.length === 0 && !loading && !error && <EmptyState onPick={(q) => handleSubmit(q, "ask")} />}

        {error && (
          <Notice title="That didn't work" body={error} />
        )}

        <div className="flex flex-col gap-10">
          {conversation
            .slice()
            .reverse()
            .map((turn) =>
              (
              <TurnView turn={turn} key={turn.id} onFollowUp={(q) => handleSubmit(q, "ask")} />
            ))}

          {loading && <LoadingState label="Searching your sources" />}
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
