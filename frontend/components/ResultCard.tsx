import { SearchResult } from "@/lib/types";
import { highlightSegments } from "@/lib/search";
import SourceIcon from "./SourceIcon";

function Highlighted({ text, query }: { text: string; query?: string }) {
  if (!query) return <>{text}</>;
  return (
    <>
      {highlightSegments(text, query).map((seg, i) =>
        seg.matched ? (
          <mark key={i} className="bg-on-primary text-canvas-night rounded-[2px] px-0.5">
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

export default function ResultCard({
  result,
  index,
  query,
}: {
  result: SearchResult;
  index?: number;
  query?: string;
}) {
  const { doc } = result;
  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block card-night-soft p-4 md:p-5 hover:border-on-primary transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {typeof index === "number" && (
              <span className="text-micro-cap text-on-primary-mute">[{index + 1}]</span>
            )}
            <SourceIcon source={doc.source} />
          </div>
          <h3 className="text-body-md font-semibold text-on-primary truncate group-hover:underline underline-offset-4">
            <Highlighted text={doc.title} query={query} />
          </h3>
          <p className="text-body-md text-on-primary-mute mt-1.5 line-clamp-2">
            <Highlighted text={doc.snippet} query={query} />
          </p>
          <div className="flex items-center gap-3 mt-3 text-caption text-ink-mute">
            <span>{doc.author}</span>
            <span aria-hidden>·</span>
            <span>Updated {doc.lastUpdated}</span>
          </div>
        </div>
        <span className="shrink-0 text-body-md opacity-40 group-hover:opacity-100 transition-opacity" aria-hidden>
          ↗
        </span>
      </div>
    </a>
  );
}
