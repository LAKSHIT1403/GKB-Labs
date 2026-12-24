"use client";

import { useWorkspace } from "@/lib/app-context";

export default function RelatedQuestions({ currentQuery, onPick }: { currentQuery: string; onPick: (q: string) => void }) {
  const { questionGroups } = useWorkspace();
  const group = questionGroups.find((g) => g.questions.some((q) => q.toLowerCase() === currentQuery.toLowerCase()));
  const pool = group ? group.questions : questionGroups.flatMap((g) => g.questions);
  const related = pool.filter((q) => q.toLowerCase() !== currentQuery.toLowerCase()).slice(0, 3);

  if (related.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-micro-cap text-on-primary-mute">Try asking next</span>
      <div className="flex flex-wrap gap-2">
        {related.map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="text-body-md text-on-primary-mute border border-hairline-dark rounded-full px-3.5 py-1.5 hover:border-accent hover:text-accent transition-colors"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
