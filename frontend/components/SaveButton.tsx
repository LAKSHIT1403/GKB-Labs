"use client";

import { useApp } from "@/lib/app-context";
import { ConversationTurn } from "@/lib/types";

export default function SaveButton({ turn }: { turn: ConversationTurn }) {
  const { isSaved, toggleSaved, showToast } = useApp();
  const saved = isSaved(turn.id);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved" : "Save this answer"}
      aria-pressed={saved}
      onClick={() => {
        toggleSaved(turn);
        showToast(saved ? "Removed from saved answers." : "Saved — find it under Saved.");
      }}
      className={`star-btn ${saved ? "is-saved" : ""} flex items-center gap-1.5 text-caption`}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
        <path
          d="M12 2.5l2.9 6.1 6.6.7-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.1 1.3-6.6-4.9-4.6 6.6-.7L12 2.5z"
          strokeLinejoin="round"
        />
      </svg>
      {saved ? "Saved" : "Save"}
    </button>
  );
}
