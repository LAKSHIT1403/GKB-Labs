"use client";

import { useState } from "react";
import { useApp } from "@/lib/app-context";

export default function FeedbackControls({ question }: { question: string }) {
  const { addFeedback } = useApp();
  const [choice, setChoice] = useState<"up" | "down" | null>(null);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleChoice(next: "up" | "down") {
    setChoice(next);
    if (next === "up") {
      addFeedback({ question, helpful: true });
      setSubmitted(true);
    }
  }

  function submitComment() {
    addFeedback({ question, helpful: false, comment: comment.trim() || undefined });
    setSubmitted(true);
  }

  if (submitted) {
    return <p className="text-caption text-on-primary-mute">Thanks — your feedback was logged.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-micro-cap text-on-primary-mute">Was this helpful?</span>
        <button
          type="button"
          aria-label="Helpful"
          onClick={() => handleChoice("up")}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
            choice === "up" ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark hover:border-on-primary"
          }`}
        >
          ↑
        </button>
        <button
          type="button"
          aria-label="Not helpful"
          onClick={() => handleChoice("down")}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
            choice === "down" ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark hover:border-on-primary"
          }`}
        >
          ↓
        </button>
      </div>

      {choice === "down" && (
        <div className="flex flex-col gap-2 animate-fade-up">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What went wrong? (optional)"
            maxLength={140}
            className="w-full bg-canvas-night-soft border border-hairline-dark rounded-xs px-3 py-2 text-body-md text-on-primary placeholder:text-ink-mute focus:outline-none focus:border-on-primary"
          />
          <div>
            <button
              type="button"
              onClick={submitComment}
              className="text-button-cap underline underline-offset-4 opacity-80 hover:opacity-100"
            >
              Submit feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
