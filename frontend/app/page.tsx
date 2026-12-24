"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import Button from "@/components/Button";
import Notice from "@/components/Notice";
import { messageOf } from "@/lib/api";

export default function LandingPage() {
  const { boot, bootError, refresh, signIn } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("ada@gkblabs.com");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signedIn = !!boot?.user;
  const accounts = boot && !boot.user ? boot.demoUsers : [];

  useEffect(() => {
    if (signedIn) router.replace("/brain");
  }, [signedIn, router]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(email);
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col">
      <section className="relative flex-1 flex flex-col min-h-[100svh] overflow-hidden">
        <div className="starfield" aria-hidden />

        <header className="relative z-10 flex items-center justify-between px-5 md:px-10 py-6">
          <span className="text-button-cap tracking-[1.5px]">GKB&nbsp;LABS</span>
          <span className="text-micro-cap text-on-primary-mute hidden sm:inline">Internal · Pilot</span>
        </header>

        <div className="relative z-10 flex-1 flex flex-col items-start justify-center gap-8 px-5 md:px-10 max-w-[1100px]">
          <span className="text-micro-cap text-on-primary-mute animate-fade-up">Knowledge Brain · v1 Pilot</span>
          <h1 className="text-display-xxl animate-fade-up" style={{ animationDelay: "60ms" }}>
            Ask a question.
            <br />
            Get a cited answer.
            <br />
            In seconds.
          </h1>
          <p
            className="text-body-lg text-on-primary-mute max-w-[560px] animate-fade-up"
            style={{ animationDelay: "120ms" }}
          >
            One search bar across Slack, Google Drive, and GitHub. No more re-answering the same question in
            five threads, or losing a decision no one can find again.
          </p>
          <div className="animate-fade-up" style={{ animationDelay: "180ms" }}>
            {bootError ? (
              <Notice title="Can't reach the workspace" body={bootError} onRetry={refresh} />
            ) : (
              <form onSubmit={handleSignIn} className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <label className="flex flex-col gap-1.5">
                  <span className="text-micro-cap text-on-primary-mute">Explore as</span>
                  <select
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={accounts.length === 0}
                    className="bg-canvas-night border border-hairline-dark rounded-full px-4 py-2.5 text-body-md text-on-primary focus:outline-none focus:border-accent sm:min-w-[320px]"
                  >
                    {accounts.length === 0 && <option value={email}>Loading accounts…</option>}
                    {accounts.map((u) => (
                      <option key={u.id} value={u.email}>
                        {u.name} · {u.title}{u.role === "admin" ? " (admin)" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <Button type="submit" disabled={busy || signedIn || accounts.length === 0}>
                  {busy || signedIn ? "Opening" : "Enter demo"}
                </Button>
              </form>
            )}
            {error && <p className="text-caption text-negative mt-3" role="alert">{error}</p>}
          </div>
          <p className="text-caption text-ink-mute animate-fade-up" style={{ animationDelay: "220ms" }}>
            Demo sign-in, no password. Each person sees only the documents they have access to.
          </p>
        </div>

        <div className="relative z-10 border-t border-hairline-dark px-5 md:px-10 py-5 flex flex-wrap gap-x-10 gap-y-2">
          {["Slack", "Google Drive", "GitHub"].map((s) => (
            <span key={s} className="text-micro-cap text-on-primary-mute">
              {s}
            </span>
          ))}
        </div>
      </section>

      <section className="bg-canvas-night-soft border-t border-hairline-dark px-5 md:px-10 py-16 md:py-24">
        <div className="max-w-[1100px] mx-auto grid gap-10 md:grid-cols-3">
          <Feature
            eyebrow="01"
            title="Ask, don't hunt"
            body="A single question box replaces manual searching across Slack, Docs, and GitHub."
          />
          <Feature
            eyebrow="02"
            title="Cited, or honest"
            body="Every answer links back to its source — or tells you plainly it couldn't find one."
          />
          <Feature
            eyebrow="03"
            title="Access, inherited"
            body="You only ever see what you already have access to in the source system. Nothing more."
          />
        </div>
      </section>

      <footer className="px-5 md:px-10 py-8 text-caption text-ink-mute border-t border-hairline-dark">
        GKB Labs Knowledge Brain — internal pilot build.
      </footer>
    </main>
  );
}

function Feature({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-micro-cap text-ink-mute">{eyebrow}</span>
      <h3 className="text-display-lg" style={{ fontSize: 22 }}>
        {title}
      </h3>
      <p className="text-body-md text-on-primary-mute">{body}</p>
    </div>
  );
}
