"use client";

import { useWorkspace } from "@/lib/app-context";

export default function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  const { questionGroups } = useWorkspace();
  return (
    <div className="flex flex-col gap-6 py-2">
      {questionGroups.map((group) => (
        <div key={group.label} className="flex flex-col gap-3">
          <span className="text-micro-cap text-on-primary-mute">{group.label}</span>
          <div className="flex flex-wrap gap-2">
            {group.questions.slice(0, 4).map((q) => (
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
