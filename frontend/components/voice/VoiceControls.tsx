"use client";

import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/ui/Icon";

export type VoicePhase = "idle" | "listening" | "speaking" | "interrupted";

function Control({
  icon,
  label,
  primary,
  disabled,
  onClick,
}: {
  icon: IconName;
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          "grid place-items-center rounded-full transition disabled:opacity-40",
          primary
            ? "size-16 bg-linear-to-br from-pulse to-aqua text-navy-950 shadow-[0_0_30px_rgba(126,226,155,0.35)] hover:brightness-110"
            : "size-11 bg-white/10 text-ink hover:bg-white/15",
        )}
      >
        <Icon name={icon} size={primary ? 24 : 17} />
      </button>
      <span className={cn("text-[11px] font-semibold", primary ? "text-ink" : "text-muted")}>{label}</span>
    </div>
  );
}

/** Stop / Speak / Interrupt row. Purely presentational: parent owns the phase. */
export function VoiceControls({
  phase,
  onStop,
  onSpeak,
  onInterrupt,
}: {
  phase: VoicePhase;
  onStop?: () => void;
  onSpeak?: () => void;
  onInterrupt?: () => void;
}) {
  return (
    <div className="flex items-end justify-center gap-6">
      <Control icon="stop" label="Stop" onClick={onStop} disabled={phase === "idle"} />
      <Control icon="mic" label="Speak" primary onClick={onSpeak} />
      <Control icon="hand" label="Interrupt" onClick={onInterrupt} disabled={!onInterrupt || phase !== "speaking"} />
    </div>
  );
}
