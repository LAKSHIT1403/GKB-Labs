import { ConversationTurn } from "@/lib/types";
import AnswerPanel from "./AnswerPanel";
import ResultCard from "./ResultCard";

/** One question or search, as shown on the Ask, History and Saved pages. */
export default function TurnView({ turn, onFollowUp }: { turn: ConversationTurn; onFollowUp?: (q: string) => void }) {
  if (turn.mode === "ask") return <AnswerPanel turn={turn} onFollowUp={onFollowUp} />;
  return (
    <div className="animate-fade-up flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-body-lg font-semibold">Results for &ldquo;{turn.query}&rdquo;</h2>
        <span className="text-caption text-ink-mute shrink-0">
          {turn.results.length} {turn.results.length === 1 ? "result" : "results"}
        </span>
      </div>
      {turn.results.length === 0 ? (
        <p className="text-body-md text-ink-mute">Nothing you have access to matches that. Try a different term.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {turn.results.map((r) => (
            <ResultCard result={r} key={r.doc.id} query={turn.query} />
          ))}
        </div>
      )}
    </div>
  );
}
