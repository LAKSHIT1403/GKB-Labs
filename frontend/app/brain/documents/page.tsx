"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import ResultCard from "@/components/ResultCard";
import { useApp } from "@/lib/app-context";
import { DEPARTMENTS, DOCS } from "@/lib/mockData";
import { filterByAccess } from "@/lib/search";
import { Department, SourceType } from "@/lib/types";

const SOURCES: { id: SourceType; label: string }[] = [
  { id: "slack", label: "Slack" },
  { id: "gdrive", label: "Drive" },
  { id: "github", label: "GitHub" },
];

function DocumentsApp() {
  const { viewAsUser } = useApp();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<Department | "all">((searchParams.get("dept") as Department) || "all");
  const [source, setSource] = useState<SourceType | "all">("all");

  const visibleDocs = useMemo(() => filterByAccess(DOCS, viewAsUser.email), [viewAsUser.email]);

  const filtered = useMemo(() => {
    return visibleDocs.filter((doc) => {
      if (dept !== "all" && doc.department !== dept) return false;
      if (source !== "all" && doc.source !== source) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (!doc.title.toLowerCase().includes(q) && !doc.snippet.toLowerCase().includes(q) && !doc.tags.some((t) => t.includes(q))) {
          return false;
        }
      }
      return true;
    });
  }, [visibleDocs, dept, source, query]);

  const deptsInScope = DEPARTMENTS.filter((d) => visibleDocs.some((doc) => doc.department === d.name));

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-micro-cap text-on-primary-mute">Workspace</span>
          <h1 className="text-display-lg" style={{ fontSize: 30 }}>
            Documents
          </h1>
          <p className="text-body-md text-on-primary-mute">
            {visibleDocs.length} document{visibleDocs.length === 1 ? "" : "s"} you have access to, across Slack,
            Drive, and GitHub.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, snippet, or tag…"
            className="w-full bg-canvas-night-soft border border-hairline-dark rounded-md px-4 py-3 text-body-lg text-on-primary placeholder:text-ink-mute focus:outline-none focus:border-accent transition-colors"
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-micro-cap text-ink-mute mr-1">Source</span>
            <button
              onClick={() => setSource("all")}
              className={`text-caption rounded-full px-3 py-1.5 border transition-colors ${
                source === "all" ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark text-on-primary-mute hover:border-accent"
              }`}
            >
              All
            </button>
            {SOURCES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSource(s.id)}
                className={`text-caption rounded-full px-3 py-1.5 border transition-colors ${
                  source === s.id ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark text-on-primary-mute hover:border-accent"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-micro-cap text-ink-mute mr-1">Department</span>
            <button
              onClick={() => setDept("all")}
              className={`text-caption rounded-full px-3 py-1.5 border transition-colors ${
                dept === "all" ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark text-on-primary-mute hover:border-accent"
              }`}
            >
              All
            </button>
            {deptsInScope.map((d) => (
              <button
                key={d.name}
                onClick={() => setDept(d.name)}
                className={`text-caption rounded-full px-3 py-1.5 border transition-colors ${
                  dept === d.name ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark text-on-primary-mute hover:border-accent"
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-body-md text-ink-mute">No documents match those filters.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <ResultCard result={{ doc, score: 0 }} key={doc.id} query={query} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function DocumentsPage() {
  return (
    <AuthGuard>
      <AppShell>
        <Suspense fallback={null}>
          <DocumentsApp />
        </Suspense>
      </AppShell>
    </AuthGuard>
  );
}
