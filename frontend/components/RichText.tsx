import { Fragment } from "react";

/** Renders `code` spans and, when `citeHref` is given, [n] citation links. */
export default function RichText({ text, citeHref }: { text: string; citeHref?: (n: number) => string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\[\d+\])/g).map((part, i) => {
        if (part.startsWith("`") && part.length > 2) {
          return (
            <code key={i} className="font-mono text-[0.88em] px-1.5 py-0.5 rounded-xs border border-hairline-dark bg-canvas-night">
              {part.slice(1, -1)}
            </code>
          );
        }
        const cite = citeHref && /^\[(\d+)\]$/.exec(part);
        if (cite) {
          return (
            <a
              key={i}
              href={citeHref(Number(cite[1]))}
              aria-label={`Source ${cite[1]}`}
              className="inline-flex items-center justify-center align-super mx-0.5 w-4 h-4 text-[10px] font-bold rounded-full border border-accent text-accent hover:bg-accent hover:text-white transition-colors"
            >
              {cite[1]}
            </a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
