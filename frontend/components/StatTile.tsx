export default function StatTile({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="stat-tile p-5 flex flex-col gap-2 animate-count">
      <span className="text-micro-cap text-on-primary-mute">{label}</span>
      <span className={`text-display-lg ${accent ? "text-accent" : ""}`} style={{ fontSize: 34, textTransform: "none", letterSpacing: 0 }}>
        {value}
      </span>
      {hint && <span className="text-caption text-ink-mute">{hint}</span>}
    </div>
  );
}
