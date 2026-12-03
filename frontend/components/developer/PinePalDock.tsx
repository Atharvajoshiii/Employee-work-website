"use client";

import { useId, useState } from "react";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon } from "@/components/ui/Icon";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { DOCK_CHIPS } from "./flow";
import { useVoiceToggle } from "./PinePalInline";

/**
 * Collapsed PinePal pinned to the bottom of the page. Typing sends a real chat message,
 * the mic starts the real voice call (the waveform animates while it is live), and the chips open scripted views.
 */
export function PinePalDock({
  onChip,
  showChips = true,
  chips = DOCK_CHIPS,
  placeholder = "Type your question here, or tap the mic to speak…",
}: {
  onChip: (id: string, label: string) => void;
  showChips?: boolean;
  /** Replaces the default question chips. */
  chips?: { id: string; label: string }[];
  placeholder?: string;
}) {
  const { ask, busy, stop } = useAssistant();
  const { voice, phase, inCall, toggle, stop: endCall } = useVoiceToggle();
  const [draft, setDraft] = useState("");
  const inputId = useId();

  const status =
    voice.working
      ? `${voice.working}…`
      : phase === "connecting"
        ? "Connecting voice…"
        : phase === "speaking"
          ? "Pine Pal is speaking"
          : "Listening…";

  const submit = () => {
    const q = draft.trim();
    if (!q || busy) return;
    setDraft("");
    void ask(q);
  };

  return (
    <div className="sticky bottom-4 z-20 space-y-3">
      <div
        className={cn(
          "flex items-center gap-4 rounded-2xl border bg-navy-900 px-4 py-3 transition",
          inCall ? "border-pulse/70 shadow-[0_8px_30px_rgba(0,0,0,0.55),0_0_0_1px_rgba(126,226,155,0.25)]" : "border-aqua/40 shadow-[0_8px_30px_rgba(0,0,0,0.55)]",
        )}
      >
        <Waveform bars={7} tone="pulse" active={inCall && phase !== "connecting"} className="h-8 shrink-0 self-center" />

        <div className="min-w-0 flex-1">
          <label htmlFor={inputId} className="flex items-center gap-1.5 text-[10px] font-semibold text-pulse">
            Ask Pine Pal
            <span aria-hidden className={cn("size-1.5 rounded-full bg-pulse", inCall && "animate-pulse")} />
          </label>
          {phase === "error" ? (
            <p role="alert" className="flex items-center gap-2 text-[13px] text-coral">
              <span className="min-w-0 flex-1 truncate">{voice.error ?? "The voice session ended."}</span>
              <button type="button" onClick={endCall} className="shrink-0 text-xs font-semibold underline">
                Dismiss
              </button>
            </p>
          ) : inCall ? (
            <p role="status" className="text-[13px] font-semibold text-ink">
              {status}
            </p>
          ) : (
            <input
              id={inputId}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder={placeholder}
              autoComplete="off"
              className="mt-1.5 min-h-10 w-full rounded-lg border border-aqua/40 bg-navy-950/70 px-3 text-[13px] text-ink placeholder:text-muted focus:border-aqua focus:outline-none focus:ring-2 focus:ring-aqua/30"
            />
          )}
        </div>

        <button
          type="button"
          aria-label={inCall ? "End voice call" : "Start voice call"}
          aria-pressed={inCall}
          onClick={toggle}
          className={cn(
            "grid size-10 shrink-0 place-items-center self-end rounded-xl border transition",
            inCall ? "border-pulse bg-pulse/20 text-pulse" : "border-aqua/50 bg-navy-800/70 text-pulse hover:border-pulse",
          )}
        >
          <Icon name={inCall ? "stop" : "mic"} size={17} />
        </button>
        {busy ? (
          <button
            type="button"
            aria-label="Stop"
            onClick={stop}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/10 text-ink hover:bg-white/15"
          >
            <Icon name="stop" size={15} />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Send"
            onClick={submit}
            disabled={!draft.trim() || inCall}
            className="grid size-10 shrink-0 place-items-center self-end rounded-xl border border-aqua/40 bg-aqua/15 text-aqua transition hover:bg-aqua/25 disabled:border-white/10 disabled:bg-navy-800/70 disabled:text-muted"
          >
            <Icon name="arrow-up" size={17} />
          </button>
        )}
      </div>

      {showChips && (
        <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChip(c.id, c.label)}
              className="shrink-0 rounded-xl border border-aqua/40 bg-navy-900 px-4 py-2.5 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
