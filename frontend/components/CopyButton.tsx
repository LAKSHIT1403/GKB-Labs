"use client";

import { useApp } from "@/lib/app-context";

export default function CopyButton({ text }: { text: string }) {
  const { showToast } = useApp();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Answer copied to clipboard.");
    } catch {
      showToast("Couldn't copy — try selecting the text manually.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-caption text-on-primary-mute hover:text-on-primary transition-colors"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </svg>
      Copy
    </button>
  );
}
