import Link from "next/link";
import { SearchResult } from "@/lib/types";
import { highlightSegments } from "@/lib/text";
import { formatDate } from "@/lib/time";
import SourceIcon from "./SourceIcon";

function Highlighted({ text, query }: { text: string; query?: string }) {
  if (!query) return <>{text}</>;
  return (
    <>
      {highlightSegments(text, query).map((seg, i) =>
        seg.matched ? (
          <mark key={i} className="bg-accent/25 text-on-primary rounded-[2px] px-0.5">
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

export default function ResultCard({ result, index, query }: { result: SearchResult; index?: number; query?: string }) {
  const { doc } = result;
  return (
    <Link
      href={`/brain/documents/${doc.id}`}
      className="group block h-full card-night-soft p-4 md:p-5 hover:border-accent transition-colors"
    >
      <div className="flex items-center gap-2 mb-2">
        {typeof index === "number" && <span className="text-micro-cap text-on-primary-mute">[{index + 1}]</span>}
        <SourceIcon source={doc.source} />
        <span className="text-caption text-ink-mute ml-auto">{doc.department}</span>
      </div>
      <h3 className="text-body-md font-semibold text-on-primary line-clamp-2 group-hover:underline underline-offset-4">
        <Highlighted text={doc.title} query={query} />
      </h3>
      <p className="text-body-md text-on-primary-mute mt-1.5 line-clamp-2">
        <Highlighted text={doc.snippet} query={query} />
      </p>
      <div className="flex items-center gap-3 mt-3 text-caption text-ink-mute">
        <span>{doc.author}</span>
        <span aria-hidden>·</span>
        <span>Updated {formatDate(doc.lastUpdated)}</span>
      </div>
    </Link>
  );
}
