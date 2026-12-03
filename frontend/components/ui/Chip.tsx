import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tone, toneSoft, toneText } from "@/lib/tone";

/** Static tag pill: counts, statuses, severities. */
export function Tag({
  children,
  tone,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        tone ? toneSoft[tone] : "border border-teal-600/70 bg-navy-950/40 text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Clickable suggestion chip. */
export function SuggestionChip({
  children,
  selected,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3.5 py-2 text-xs font-medium transition",
        selected
          ? "border-pulse bg-pulse/15 text-pulse"
          : "border-teal-600/80 bg-navy-900/60 text-ink hover:border-aqua/60 hover:text-aqua",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function StatusDot({ tone = "pulse", className }: { tone?: Tone; className?: string }) {
  const dot: Record<Tone, string> = {
    aqua: "bg-aqua",
    pulse: "bg-pulse",
    amber: "bg-amber",
    coral: "bg-coral",
    lilac: "bg-lilac",
    azure: "bg-azure",
    muted: "bg-muted",
  };
  return <span aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", dot[tone], className)} />;
}

export function ToneText({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cn(toneText[tone], className)}>{children}</span>;
}
