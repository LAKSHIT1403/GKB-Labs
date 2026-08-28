"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { scoreDocs } from "@/lib/search";
import SourceIcon from "./SourceIcon";

interface NavCommand {
  id: string;
  label: string;
  hint: string;
  href: string;
}

const NAV_COMMANDS: NavCommand[] = [
  { id: "nav-dashboard", label: "Go to Dashboard", hint: "Overview", href: "/brain" },
  { id: "nav-ask", label: "Ask GKB Brain", hint: "Ask a question", href: "/brain/ask" },
  { id: "nav-documents", label: "Browse Documents", hint: "Library", href: "/brain/documents" },
  { id: "nav-saved", label: "Saved Answers", hint: "Bookmarks", href: "/brain/saved" },
  { id: "nav-history", label: "Query History", hint: "Past queries", href: "/brain/history" },
  { id: "nav-admin", label: "Admin Console", hint: "Pilot overview", href: "/admin" },
];

/**
 * Mounted only while the palette is open (see CommandPalette below), so its
 * query/activeIndex state is always fresh on open — no reset-on-open effect needed.
 */
function PaletteModal({ viewerEmail, onClose }: { viewerEmail: string; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const navMatches = useMemo(
    () =>
      query.trim()
        ? NAV_COMMANDS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
        : NAV_COMMANDS,
    [query]
  );

  const docMatches = useMemo(() => {
    if (!query.trim()) return [];
    return scoreDocs(query, viewerEmail).slice(0, 5);
  }, [query, viewerEmail]);

  const flatItems = useMemo(
    () => [
      ...navMatches.map((c) => ({ type: "nav" as const, command: c })),
      ...docMatches.map((r) => ({ type: "doc" as const, result: r })),
    ],
    [navMatches, docMatches]
  );

  function activate(index: number) {
    const item = flatItems[index];
    if (!item) return;
    if (item.type === "nav") {
      router.push(item.command.href);
      onClose();
    } else {
      window.open(item.result.doc.url, "_blank", "noopener,noreferrer");
      onClose();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flatItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      activate(activeIndex);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4">
      <div className="overlay-scrim" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-[560px] card-night-soft shadow-none animate-fade-up overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-hairline-dark">
          <span className="text-body-lg text-accent" aria-hidden>
            ⌘
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search documents or jump to a page…"
            className="flex-1 bg-transparent outline-none text-body-lg text-on-primary placeholder:text-ink-mute"
          />
          <kbd className="text-caption text-ink-mute border border-hairline-dark rounded-xs px-1.5 py-0.5">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto py-2">
          {flatItems.length === 0 && (
            <p className="px-4 py-6 text-body-md text-ink-mute text-center">No matches.</p>
          )}

          {navMatches.length > 0 && (
            <div className="px-2">
              <span className="text-micro-cap text-ink-mute px-2 block mt-1 mb-1">Navigate</span>
              {navMatches.map((c) => {
                const index = flatItems.findIndex((i) => i.type === "nav" && i.command.id === c.id);
                return (
                  <button
                    key={c.id}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => activate(index)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xs text-left text-body-md transition-colors ${
                      activeIndex === index ? "bg-accent/15 text-on-primary" : "text-on-primary-mute"
                    }`}
                  >
                    {c.label}
                    <span className="text-caption text-ink-mute">{c.hint}</span>
                  </button>
                );
              })}
            </div>
          )}

          {docMatches.length > 0 && (
            <div className="px-2 mt-1">
              <span className="text-micro-cap text-ink-mute px-2 block mt-1 mb-1">Documents</span>
              {docMatches.map((r) => {
                const index = flatItems.findIndex((i) => i.type === "doc" && i.result.doc.id === r.doc.id);
                return (
                  <button
                    key={r.doc.id}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => activate(index)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xs text-left transition-colors ${
                      activeIndex === index ? "bg-accent/15 text-on-primary" : "text-on-primary-mute"
                    }`}
                  >
                    <SourceIcon source={r.doc.source} showLabel={false} />
                    <span className="text-body-md truncate">{r.doc.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommandPalette() {
  const { user, viewAsUser, paletteOpen, setPaletteOpen } = useApp();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [paletteOpen, setPaletteOpen]);

  if (!paletteOpen || !user) return null;

  return <PaletteModal viewerEmail={viewAsUser.email} onClose={() => setPaletteOpen(false)} />;
}
