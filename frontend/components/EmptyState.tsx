import { QUESTION_GROUPS } from "@/lib/search";

export default function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="flex flex-col gap-6 py-2">
      {QUESTION_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-3">
          <span className="text-micro-cap text-on-primary-mute">{group.label}</span>
          <div className="flex flex-wrap gap-2">
            {group.questions.map((q) => (
              <button
                key={q}
                onClick={() => onPick(q)}
                className="text-body-md text-on-primary-mute border border-hairline-dark rounded-full px-4 py-2 hover:border-on-primary hover:text-on-primary transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
