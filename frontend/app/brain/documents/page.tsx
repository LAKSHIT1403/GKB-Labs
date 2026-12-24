"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import ResultCard from "@/components/ResultCard";
import LoadingState from "@/components/LoadingState";
import Notice from "@/components/Notice";
import { api, messageOf } from "@/lib/api";
import { useWorkspace } from "@/lib/app-context";
import { Department, KnowledgeDoc, SourceType } from "@/lib/types";

const SOURCES: { id: SourceType; label: string }[] = [
  { id: "slack", label: "Slack" },
  { id: "gdrive", label: "Drive" },
  { id: "github", label: "GitHub" },
];

function DocumentsApp() {
  const { departments } = useWorkspace();
  const [docs, setDocs] = useState<KnowledgeDoc[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<Department | "all">((searchParams.get("dept") as Department) || "all");
  const [source, setSource] = useState<SourceType | "all">("all");

  useEffect(() => {
    let current = true;
    api<{ documents: KnowledgeDoc[] }>("/api/documents")
      .then((d) => current && setDocs(d.documents))
      .catch((e) => current && setError(messageOf(e)));
    return () => {
      current = false;
    };
  }, []);

  const visibleDocs = useMemo(() => docs ?? [], [docs]);

  const filtered = useMemo(() => {
    return visibleDocs.filter((doc) => {
      if (dept !== "all" && doc.department !== dept) return false;
      if (source !== "all" && doc.source !== source) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (!doc.title.toLowerCase().includes(q) && !doc.snippet.toLowerCase().includes(q) && !doc.author.toLowerCase().includes(q) && !doc.tags.some((t) => t.includes(q))) {
          return false;
        }
      }
      return true;
    });
  }, [visibleDocs, dept, source, query]);

  const deptsInScope = departments.filter((d) => d.count > 0);

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-micro-cap text-on-primary-mute">Workspace</span>
          <h1 className="text-display-lg" style={{ fontSize: 30 }}>
            Documents
          </h1>
          <p className="text-body-md text-on-primary-mute">
            {docs ? `${filtered.length} of ${docs.length} documents you can open.` : "Everything you can open, from every connected source."}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter documents"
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

        {error ? (
          <Notice title="Can't load documents" body={error} />
        ) : !docs ? (
          <LoadingState label="Loading documents" />
        ) : filtered.length === 0 ? (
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
