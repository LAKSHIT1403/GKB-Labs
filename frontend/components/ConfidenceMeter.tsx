export default function ConfidenceMeter({ score }: { score: number }) {
  const label = score >= 85 ? "High" : score >= 60 ? "Medium" : "Low";

  return (
    <div className="flex items-center gap-2.5 w-full max-w-[180px]">
      <div className="confidence-track flex-1">
        <div className="confidence-fill" style={{ width: `${score}%` }} />
      </div>
      <span className="text-caption text-on-primary-mute whitespace-nowrap">
        {label} · {score}%
      </span>
    </div>
  );
}
