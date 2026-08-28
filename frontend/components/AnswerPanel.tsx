import { ConversationTurn } from "@/lib/types";
import ResultCard from "./ResultCard";
import FeedbackControls from "./FeedbackControls";
import ConfidenceMeter from "./ConfidenceMeter";
import SaveButton from "./SaveButton";
import CopyButton from "./CopyButton";
import RelatedQuestions from "./RelatedQuestions";

function CitedText({ text, turnId }: { text: string; turnId: string }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <p className="text-body-lg text-on-primary leading-relaxed">
      {parts.map((part, i) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (match) {
          const n = match[1];
          return (
            <a
              key={i}
              href={`#src-${turnId}-${n}`}
              className="inline-flex items-center justify-center align-super mx-0.5 w-4 h-4 text-[10px] font-bold rounded-full border border-on-primary-mute text-on-primary-mute hover:bg-accent hover:text-white hover:border-accent transition-colors no-underline"
            >
              {n}
            </a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

export default function AnswerPanel({
  turn,
  onFollowUp,
}: {
  turn: ConversationTurn;
  onFollowUp?: (query: string) => void;
}) {
  const citedResults = turn.results.filter((r) => turn.citedDocIds.includes(r.doc.id));
  const otherResults = turn.results.filter((r) => !turn.citedDocIds.includes(r.doc.id));
  const plainAnswer = (turn.answer ?? "").replace(/\[\d+\]/g, "").trim();

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-micro-cap text-on-primary-mute">You asked</span>
        <h2 className="text-body-lg font-semibold text-on-primary">{turn.query}</h2>
      </div>

      {turn.confident ? (
        <>
          <div className="card-night-soft p-5 md:p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <span className="text-micro-cap text-on-primary-mute">GKB Brain answer</span>
              <ConfidenceMeter score={turn.confidenceScore} />
            </div>
            <CitedText text={turn.answer ?? ""} turnId={turn.id} />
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

          <FeedbackControls question={turn.query} />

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
              I couldn&apos;t find a confident answer to that in the connected sources. Here are the closest
              matches — one of them may still help.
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
              No matching content in Slack, Drive, or GitHub for this pilot team yet. Try rephrasing, or a
              broader term.
            </p>
          )}

          <FeedbackControls question={turn.query} />

          {onFollowUp && <RelatedQuestions currentQuery={turn.query} onPick={onFollowUp} />}
        </>
      )}
    </div>
  );
}
