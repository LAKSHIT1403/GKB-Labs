"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import AuthGuard from "@/components/AuthGuard";
import LoadingState from "@/components/LoadingState";
import Notice from "@/components/Notice";
import ResultCard from "@/components/ResultCard";
import RichText from "@/components/RichText";
import SourceIcon from "@/components/SourceIcon";
import { api, messageOf } from "@/lib/api";
import { SOURCE_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/time";
import { KnowledgeDoc } from "@/lib/types";

interface Loaded {
  document: KnowledgeDoc;
  related: KnowledgeDoc[];
}

function DocumentView({ id }: { id: string }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    api<Loaded>(`/api/documents/${encodeURIComponent(id)}`)
      .then((d) => current && setData(d))
      .catch((e) => current && setError(messageOf(e)));
    return () => {
      current = false;
    };
  }, [id]);

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[860px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-8">
        <Link href="/brain/documents" className="text-caption text-accent hover:underline w-fit">← All documents</Link>
        {error && <Notice title="Document unavailable" body={error} />}
        {!data && !error && <LoadingState label="Opening document" />}
        {data && (
          <>
            <article className="flex flex-col gap-6 animate-fade-up">
              <header className="flex flex-col gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <SourceIcon source={data.document.source} />
                  <span className="badge-accent text-caption">{data.document.department}</span>
                </div>
                <h1 className="text-[28px] md:text-[34px] leading-tight font-bold">{data.document.title}</h1>
                <p className="text-caption text-ink-mute">
                  {data.document.author} · Updated {formatDate(data.document.lastUpdated)}
                </p>
              </header>
              <div className="card-night-soft p-5 md:p-6 flex flex-col gap-2 border-l-2 border-l-accent">
                <h2 className="text-micro-cap text-accent">In short</h2>
                <p className="text-body-lg"><RichText text={data.document.answerSnippet} /></p>
              </div>
              <div className="flex flex-col gap-4 text-body-lg text-on-primary-mute">
                {data.document.body.split("\n\n").map((p, i) => (
                  <p key={i}><RichText text={p} /></p>
                ))}
              </div>
              <footer className="border-t border-hairline-dark pt-5 flex flex-col gap-3">
                <div className="flex flex-wrap gap-2">
                  {data.document.tags.map((t) => (
                    <span key={t} className="text-caption text-on-primary-mute border border-hairline-dark rounded-full px-3 py-1">{t}</span>
                  ))}
                </div>
                <p className="text-caption text-ink-mute">
                  Demo document. With a live connection, this would link to the original in {SOURCE_LABEL[data.document.source]}.
                </p>
              </footer>
            </article>
            {data.related.length > 0 && (
              <section className="flex flex-col gap-4">
                <h2 className="text-micro-cap text-on-primary-mute">Related documents</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {data.related.map((doc) => <ResultCard key={doc.id} result={{ doc, score: 0 }} />)}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <AuthGuard>
      <AppShell>
        <DocumentView id={id} key={id} />
      </AppShell>
    </AuthGuard>
  );
}
