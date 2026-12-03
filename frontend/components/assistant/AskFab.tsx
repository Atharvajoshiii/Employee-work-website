"use client";

import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon } from "@/components/ui/Icon";

/** Floating "Ask" launcher, bottom-right. Hidden while the assistant panel is open. */
export function AskFab() {
  const { isOpen, setOpen, voice } = useAssistant();
  if (isOpen) return null;

  const inCall = voice.phase === "connecting" || voice.phase === "listening" || voice.phase === "speaking";

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={inCall ? "Open PinePal assistant (voice call active)" : "Ask PinePal"}
      className="fixed bottom-5 right-5 z-40 flex min-h-14 items-center gap-2.5 rounded-full bg-linear-to-r from-aqua to-pulse px-5 text-[14px] font-semibold text-navy-950 shadow-[0_10px_30px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.12)_inset] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua sm:bottom-7 sm:right-7"
    >
      <span className="relative grid size-6 place-items-center">
        {inCall && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-navy-950/30" />}
        <Icon name="mic" size={20} />
      </span>
      Ask
    </button>
  );
}
