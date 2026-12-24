import { ConversationTurn } from "@/lib/types";
import ResultCard from "./ResultCard";
import FeedbackControls from "./FeedbackControls";
import ConfidenceMeter from "./ConfidenceMeter";
import SaveButton from "./SaveButton";
import CopyButton from "./CopyButton";
import RichText from "./RichText";
import RelatedQuestions from "./RelatedQuestions";

export default function AnswerPanel({
  turn,
  onFollowUp,
}: {
  turn: ConversationTurn;
  onFollowUp?: (query: string) => void;
}) {
  const citedResults = turn.citedDocIds.flatMap((id) => turn.results.find((r) => r.doc.id === id) ?? []);
  const otherResults = turn.results.filter((r) => !turn.citedDocIds.includes(r.doc.id));
  const plainAnswer = (turn.answer ?? "").replace(/\s*\[\d+\]/g, "").trim();

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-micro-cap text-on-primary-mute">You asked</span>
        <h2 className="text-body-lg font-semibold text-on-primary">{turn.query}</h2>
      </div>

      {turn.unavailable ? (
        <div className="card-night-soft p-5 md:p-6 border-dashed flex flex-col items-start gap-3">
          <p className="text-body-md text-on-primary-mute">
            This answer is hidden because you can&apos;t currently open one of its sources. Access may have changed, or the source may be disconnected.
          </p>
          <SaveButton turn={turn} />
        </div>
      ) : turn.confident ? (
        <>
          <div className="card-night-soft p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <span className="text-micro-cap text-on-primary-mute">GKB Brain answer</span>
              <ConfidenceMeter score={turn.confidenceScore} />
            </div>
            <p className="text-body-lg text-on-primary">
              <RichText text={turn.answer ?? ""} citeHref={(n) => `#src-${turn.id}-${n}`} />
            </p>
            <div className="flex items-center gap-4 pt-1">
              <SaveButton turn={turn} />
              <CopyButton text={plainAnswer} />
            </div>
          </div>

          {citedResults.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="text-micro-cap text-on-primary-mute">Sources</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {citedResults.map((r, i) => (
                  <div id={`src-${turn.id}-${i + 1}`} key={r.doc.id} className="scroll-mt-24">
                    <ResultCard result={r} index={i} query={turn.query} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <FeedbackControls queryId={turn.id} />

          {onFollowUp && <RelatedQuestions currentQuery={turn.query} onPick={onFollowUp} />}

          {otherResults.length > 0 && (
            <details className="group">
              <summary className="text-micro-cap text-on-primary-mute cursor-pointer select-none list-none flex items-center gap-2">
                <span className="transition-transform group-open:rotate-90">▸</span>
                More related results ({otherResults.length})
              </summary>
              <div className="grid gap-3 sm:grid-cols-2 mt-3">
                {otherResults.map((r) => (
                  <ResultCard result={r} key={r.doc.id} query={turn.query} />
                ))}
              </div>
            </details>
          )}
        </>
      ) : (
        <>
          <div className="card-night-soft p-5 md:p-6 border-dashed flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <span className="text-micro-cap text-on-primary-mute">GKB Brain answer</span>
              <ConfidenceMeter score={turn.confidenceScore} />
            </div>
            <p className="text-body-lg text-on-primary-mute">
              I couldn&apos;t find a confident answer in the sources you have access to, so I won&apos;t guess.
            </p>
          </div>

          {turn.results.length > 0 ? (
            <div className="flex flex-col gap-3">
              <span className="text-micro-cap text-on-primary-mute">Closest search results</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {turn.results.map((r) => (
                  <ResultCard result={r} key={r.doc.id} query={turn.query} />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-body-md text-ink-mute">
              Nothing you have access to matches this. Try rephrasing, or use a broader term.
            </p>
          )}

          <FeedbackControls queryId={turn.id} />

          {onFollowUp && <RelatedQuestions currentQuery={turn.query} onPick={onFollowUp} />}
        </>
      )}
    </div>
  );
}
