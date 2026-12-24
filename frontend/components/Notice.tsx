import Button from "./Button";

export default function Notice({ title, body, onRetry }: { title: string; body: string; onRetry?: () => void }) {
  return (
    <div className="card-night-soft border-negative/40 p-5 flex flex-col items-start gap-3 max-w-[560px]" role="alert">
      <span className="text-micro-cap text-negative">{title}</span>
      <p className="text-body-md text-on-primary-mute">{body}</p>
      {onRetry && (
        <Button size="sm" onClick={() => onRetry()}>
          Try again
        </Button>
      )}
    </div>
  );
}
