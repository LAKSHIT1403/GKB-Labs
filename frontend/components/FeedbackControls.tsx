"use client";

import { useState } from "react";
import { useApp } from "@/lib/app-context";
import Button from "./Button";

export default function FeedbackControls({ queryId }: { queryId: string }) {
  const { sendFeedback } = useApp();
  const [down, setDown] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit(helpful: boolean) {
    setBusy(true);
    if (await sendFeedback(queryId, helpful, helpful ? undefined : comment)) setSubmitted(true);
    setBusy(false);
  }

  if (submitted) return <p className="text-caption text-positive" role="status">Thanks, your feedback was recorded.</p>;

  const round = "w-8 h-8 rounded-full border border-hairline-dark flex items-center justify-center transition-colors hover:border-on-primary disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-micro-cap text-on-primary-mute">Was this helpful?</span>
        <button type="button" aria-label="Helpful" disabled={busy} onClick={() => submit(true)} className={round}>
          ↑
        </button>
        <button
          type="button"
          aria-label="Not helpful"
          aria-expanded={down}
          disabled={busy}
          onClick={() => setDown(true)}
          className={`${round} ${down ? "bg-on-primary text-canvas-night" : ""}`}
        >
          ↓
        </button>
      </div>
      {down && (
        <form
          className="flex flex-col items-start gap-2 animate-fade-up"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(false);
          }}
        >
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            aria-label="What went wrong?"
            placeholder="What went wrong? (optional)"
            maxLength={140}
            className="w-full bg-canvas-night-soft border border-hairline-dark rounded-xs px-3 py-2 text-body-md text-on-primary placeholder:text-ink-mute focus:outline-none focus:border-accent"
          />
          <Button type="submit" size="sm" disabled={busy}>
            Send feedback
          </Button>
        </form>
      )}
    </div>
  );
}
