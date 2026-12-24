"use client";

import { useMemo, useState } from "react";
import { timeAgo } from "@/lib/time";
import { ActivityLog, LogLevel } from "@/lib/types";
import Button from "./Button";

const LEVEL: Record<LogLevel, string> = {
  info: "border-hairline-dark text-on-primary-mute",
  warn: "border-warm text-warm",
  error: "border-negative text-negative",
};
const PAGE = 12;

export default function ActivityLogTable({ logs }: { logs: ActivityLog[] }) {
  const [level, setLevel] = useState<LogLevel | "all">("all");
  const [text, setText] = useState("");
  const [shown, setShown] = useState(PAGE);

  const rows = useMemo(() => {
    const q = text.trim().toLowerCase();
    return logs.filter(
      (l) =>
        (level === "all" || l.level === level) &&
        (!q || `${l.action} ${l.detail} ${l.actorEmail ?? "system"}`.toLowerCase().includes(q))
    );
  }, [logs, level, text]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "info", "warn", "error"] as const).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={level === l}
            onClick={() => { setLevel(l); setShown(PAGE); }}
            className={`text-caption capitalize rounded-full px-3 py-1.5 border transition-colors ${
              level === l ? "bg-on-primary text-canvas-night border-on-primary" : "border-hairline-dark text-on-primary-mute hover:border-accent"
            }`}
          >
            {l === "warn" ? "Warnings" : l === "error" ? "Errors" : l}
          </button>
        ))}
        <input
          value={text}
          onChange={(e) => { setText(e.target.value); setShown(PAGE); }}
          aria-label="Filter the activity log"
          placeholder="Filter by person, action, or detail…"
          className="flex-1 min-w-[200px] bg-canvas-night-soft border border-hairline-dark rounded-xs px-3 py-1.5 text-body-md placeholder:text-ink-mute focus:outline-none focus:border-accent"
        />
      </div>
      <div className="card-night-soft overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="text-micro-cap text-on-primary-mute border-b border-hairline-dark">
              {["When", "Level", "Who", "Action", "Detail", "Time"].map((h) => (
                <th key={h} className="px-4 py-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown).map((l) => (
              <tr key={l.id} className="border-b border-hairline-dark last:border-0 align-top text-caption">
                <td className="px-4 py-3 text-ink-mute whitespace-nowrap" title={new Date(l.timestamp).toLocaleString()}>{timeAgo(l.timestamp)}</td>
                <td className="px-4 py-3"><span className={`rounded-full border px-2 py-0.5 ${LEVEL[l.level]}`}>{l.level}</span></td>
                <td className="px-4 py-3 text-on-primary-mute whitespace-nowrap">{l.actorEmail ?? "System"}</td>
                <td className="px-4 py-3 font-mono whitespace-nowrap">{l.action}</td>
                <td className="px-4 py-3 text-on-primary-mute max-w-[380px] break-words">{l.detail}</td>
                <td className="px-4 py-3 text-ink-mute whitespace-nowrap">{l.durationMs === null ? "—" : `${l.durationMs} ms`}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-body-md text-ink-mute">No matching activity.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {rows.length > shown && (
        <Button size="sm" className="self-start" onClick={() => setShown(shown + 25)}>Show more ({rows.length - shown})</Button>
      )}
    </div>
  );
}
