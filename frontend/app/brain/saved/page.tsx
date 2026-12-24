"use client";

import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import AnswerPanel from "@/components/AnswerPanel";
import { useWorkspace } from "@/lib/app-context";

function SavedApp() {
  const { savedTurns } = useWorkspace();

  return (
    <main className="flex-1 flex flex-col">
      <div className="mx-auto w-full max-w-[860px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-10 flex-1">
        <div className="flex flex-col gap-2">
          <span className="text-micro-cap text-on-primary-mute">Workspace</span>
          <h1 className="text-display-lg" style={{ fontSize: 30 }}>
            Saved answers
          </h1>
          <p className="text-body-md text-on-primary-mute">
            {savedTurns.length} answer{savedTurns.length === 1 ? "" : "s"} bookmarked for later.
          </p>
        </div>

        {savedTurns.length === 0 ? (
          <div className="card-night-soft p-6 flex flex-col gap-3">
            <p className="text-body-md text-ink-mute">
              Nothing saved yet — hit the star on any answer in{" "}
              <Link href="/brain/ask" className="link-on-dark">
                Ask GKB Brain
              </Link>{" "}
              to keep it here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {savedTurns.map((turn) => (
              <AnswerPanel turn={turn} key={turn.id} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function SavedPage() {
  return (
    <AuthGuard>
      <AppShell>
        <SavedApp />
      </AppShell>
    </AuthGuard>
  );
}
