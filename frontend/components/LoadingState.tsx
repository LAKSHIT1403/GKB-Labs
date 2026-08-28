export default function LoadingState({ label = "Searching connected sources" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-6" role="status" aria-live="polite">
      <span className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-on-primary thinking-dot" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-on-primary thinking-dot" style={{ animationDelay: "180ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-on-primary thinking-dot" style={{ animationDelay: "360ms" }} />
      </span>
      <span className="text-micro-cap text-on-primary-mute">{label}…</span>
    </div>
  );
}
