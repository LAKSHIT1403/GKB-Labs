"use client";

import { FormEvent, forwardRef, useEffect, useState } from "react";
import { isQuestionLike } from "@/lib/search";
import Button from "./Button";

type Mode = "ask" | "search";

interface Props {
  onSubmit: (query: string, mode: Mode) => void;
  loading: boolean;
  placeholder?: string;
  autoFocus?: boolean;
}

const SearchAskBar = forwardRef<HTMLInputElement, Props>(function SearchAskBar(
  { onSubmit, loading, placeholder, autoFocus },
  ref
) {
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<Mode>("ask");
  const [userSetMode, setUserSetMode] = useState(false);

  useEffect(() => {
    if (!userSetMode) {
      setMode(isQuestionLike(value) || value.trim() === "" ? "ask" : mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || loading) return;
    onSubmit(q, mode);
    setValue("");
    setUserSetMode(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex items-center gap-1 rounded-full border border-hairline-dark p-1 w-fit">
        {(["ask", "search"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setUserSetMode(true);
            }}
            className={`text-button-cap px-4 py-1.5 rounded-full transition-colors ${
              mode === m ? "bg-on-primary text-canvas-night" : "text-on-primary-mute hover:text-on-primary"
            }`}
          >
            {m === "ask" ? "Ask" : "Search"}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 bg-canvas-night-soft border border-hairline-dark rounded-md px-4 py-3 focus-within:border-on-primary transition-colors">
        <span className="text-body-lg text-on-primary-mute" aria-hidden>
          {mode === "ask" ? "?" : "⌕"}
        </span>
        <input
          ref={ref}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            placeholder ?? (mode === "ask" ? "Ask GKB Brain a question…" : "Search Slack, Drive, GitHub…")
          }
          className="flex-1 bg-transparent outline-none text-body-lg text-on-primary placeholder:text-ink-mute"
        />
        <kbd className="hidden sm:inline text-caption text-ink-mute border border-hairline-dark rounded-xs px-1.5 py-0.5">
          ⌘K
        </kbd>
        <Button type="submit" variant="ghost-dark" size="sm" disabled={!value.trim() || loading}>
          {loading ? "Working" : mode === "ask" ? "Ask" : "Search"}
        </Button>
      </div>
    </form>
  );
});

export default SearchAskBar;
