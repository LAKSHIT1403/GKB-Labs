import { SourceType } from "@/lib/types";

const LABEL: Record<SourceType, string> = {
  slack: "Slack",
  gdrive: "Drive",
  github: "GitHub",
};

const GLYPH: Record<SourceType, string> = {
  slack: "#",
  gdrive: "▲",
  github: "◆",
};

export default function SourceIcon({ source, showLabel = true }: { source: SourceType; showLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-micro-cap text-on-primary-mute">
      <span
        aria-hidden
        className="w-4 h-4 flex items-center justify-center rounded-xs border border-hairline-dark text-[9px] leading-none"
      >
        {GLYPH[source]}
      </span>
      {showLabel && LABEL[source]}
    </span>
  );
}
