"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import Button from "@/components/Button";

export default function LandingPage() {
  const { signedIn, hydrated, signIn } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && signedIn) router.replace("/brain");
  }, [hydrated, signedIn, router]);

  function handleSignIn() {
    signIn();
    router.push("/brain");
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
            <Button variant="ghost-dark" onClick={handleSignIn}>
              <GoogleGlyph />
              Sign in with Google
            </Button>
          </div>
          <p className="text-caption text-ink-mute animate-fade-up" style={{ animationDelay: "220ms" }}>
            GKB Labs Workspace account required · Engineering &amp; Product pilot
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

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="none">
      <path
        d="M22 12.2c0-.7-.06-1.4-.18-2H12v3.8h5.6a4.8 4.8 0 0 1-2.08 3.15v2.6h3.36C20.9 18 22 15.4 22 12.2Z"
        fill="currentColor"
      />
      <path
        d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.36-2.6c-.94.63-2.14 1-3.26 1-2.5 0-4.62-1.7-5.38-3.98H3.16v2.66A10 10 0 0 0 12 22Z"
        fill="currentColor"
        opacity="0.7"
      />
      <path
        d="M6.62 13.99a5.9 5.9 0 0 1 0-3.98V7.35H3.16a10 10 0 0 0 0 9.3l3.46-2.66Z"
        fill="currentColor"
        opacity="0.45"
      />
      <path
        d="M12 6.02c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.7 9.7 0 0 0 12 2 10 10 0 0 0 3.16 7.35l3.46 2.66C7.38 7.73 9.5 6.02 12 6.02Z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  );
}
