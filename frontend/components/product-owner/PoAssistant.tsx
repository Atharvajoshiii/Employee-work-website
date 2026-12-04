"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Bubble } from "@/components/assistant/AssistantPanel";
import { VoicePending } from "@/components/assistant/GenUiReply";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon } from "@/components/ui/Icon";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/providers/ToastProvider";

export type AssistantConfig = {
  /** Suggested question shown on the floating pill and prefilled when the drawer opens. */
  quote: string;
  suggestions: string[];
  /** Opening message from Pine Pal, with optional quick actions. */
  intro: { text: string; actions?: string[] };
};

/**
 * Floating "Ask Pine Pal" pill plus the side drawer. This is the same assistant session as everywhere else,
 * so typed chat (streamed, with native result cards) and the Azure voice call work exactly as before.
 */
export function PoAssistant({ config }: { config: AssistantConfig }) {
  const toast = useToast();
  const { isOpen, setOpen, messages, busy, ask, stop, clear, voice, startVoice, stopVoice } = useAssistant();
  const cfg = config;
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

  const inCall = voice.phase === "connecting" || voice.phase === "listening" || voice.phase === "speaking";

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, setOpen]);

  const submit = (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setDraft("");
    void ask(q);
  };

  const status = voice.working
    ? `${voice.working}…`
    : voice.phase === "connecting"
      ? "Connecting voice…"
      : voice.phase === "speaking"
        ? "Pine Pal is speaking"
        : "Listening…";

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            setDraft((d) => d || cfg.quote);
            setOpen(true);
          }}
          aria-label={inCall ? "Open Ask Pine Pal (voice call active)" : `Ask Pine Pal: ${cfg.quote}`}
          className="fixed bottom-5 right-5 z-40 flex w-[min(92vw,330px)] items-center gap-3 rounded-2xl border border-aqua/50 bg-navy-800 px-3.5 py-3 text-left shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition hover:-translate-y-0.5 hover:border-aqua"
        >
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-pulse text-navy-950">
            {inCall && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-pulse/40" />}
            <Icon name="mic" size={18} className="relative" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-aqua">Ask Pine Pal</span>
            <span className="block text-[12px] font-semibold leading-4 text-ink">“{cfg.quote}”</span>
          </span>
          <Waveform bars={7} tone="pulse" active={inCall && voice.phase !== "connecting"} className="h-6 shrink-0" />
        </button>
      )}

      {isOpen && (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-navy-950/60" />
          <aside
            role="dialog"
            aria-label="Ask Pine Pal"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-aqua/40 bg-navy-900 shadow-[-20px_0_50px_rgba(0,0,0,0.5)]"
          >
            <header className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <span className="grid size-10 place-items-center rounded-full bg-pulse text-navy-950">
                <Icon name="mic" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[16px] font-semibold leading-5 text-ink">Ask Pine Pal</h2>
                <p className="text-[11px] text-muted">Type or use your voice</p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  disabled={busy}
                  aria-label="New conversation"
                  className="grid size-9 place-items-center rounded-full text-muted transition hover:text-aqua disabled:opacity-50"
                >
                  <Icon name="refresh" size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Ask Pine Pal"
                className="grid size-10 place-items-center rounded-full border border-aqua/40 text-ink transition hover:border-aqua"
              >
                <Icon name="x" size={16} />
              </button>
            </header>

            {voice.phase !== "idle" && (
              <div
                role="status"
                className={cn("flex items-center gap-3 border-b border-white/10 px-5 py-2.5 text-xs", voice.phase === "error" ? "bg-coral/10 text-coral" : "bg-pulse/10 text-pulse")}
              >
                {voice.phase === "error" ? (
                  <>
                    <Icon name="alert" size={15} />
                    <span className="min-w-0 flex-1">{voice.error ?? "The voice session ended."}</span>
                    <button type="button" onClick={() => void stopVoice()} className="font-semibold underline">
                      Dismiss
                    </button>
                  </>
                ) : (
                  <>
                    <Waveform bars={10} className="h-5" active={voice.phase !== "connecting"} />
                    <span className="flex-1 font-semibold">{status}</span>
                    <button type="button" onClick={() => void stopVoice()} className="inline-flex items-center gap-1.5 font-semibold">
                      <Icon name="stop" size={13} /> End call
                    </button>
                  </>
                )}
              </div>
            )}

            <div ref={listRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <div className="rounded-xl border border-white/5 bg-navy-800/80 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Pine Pal</p>
                <p className="mt-1.5 text-[13px] font-semibold leading-5 text-ink">{cfg.intro.text}</p>
                {cfg.intro.actions && (
                  <div className="mt-3 space-y-2">
                    {cfg.intro.actions.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => toast.show(`“${a}” is a preview action. This is sample data, so nothing was changed in any system.`)}
                        className="block w-full rounded-lg border border-pulse/50 bg-pulse/5 px-3 py-2 text-left text-[12px] font-semibold text-pulse transition hover:bg-pulse/15"
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {messages.map((m) => (
                <Bubble key={m.id} message={m} />
              ))}
              <VoicePending />
            </div>

            <div className="border-t border-white/10 px-5 pb-5 pt-4">
              <form
                className="flex items-center gap-2.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(draft);
                }}
              >
                <label htmlFor={inputId} className="sr-only">
                  Message Pine Pal
                </label>
                <input
                  id={inputId}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type your question…"
                  autoComplete="off"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-aqua/50 bg-navy-950/70 px-4 text-[13px] text-ink placeholder:text-muted focus:border-aqua focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={inCall ? "End voice call" : "Start voice call"}
                  aria-pressed={inCall}
                  onClick={() => void (inCall ? stopVoice() : startVoice())}
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-full border transition",
                    inCall ? "border-pulse bg-pulse/20 text-pulse" : "border-aqua/50 bg-navy-800 text-pulse hover:border-pulse",
                  )}
                >
                  <Icon name={inCall ? "stop" : "mic"} size={17} />
                </button>
                {busy ? (
                  <button type="button" aria-label="Stop" onClick={stop} className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-ink hover:bg-white/15">
                    <Icon name="stop" size={15} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    aria-label="Send"
                    disabled={!draft.trim()}
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-navy-800 text-ink transition hover:bg-white/10 disabled:text-muted"
                  >
                    <Icon name="arrow-up" size={17} />
                  </button>
                )}
              </form>

              <p className="mt-4 text-[10px] font-bold uppercase tracking-wide text-muted">Suggested</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {cfg.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={busy}
                    onClick={() => submit(s)}
                    className="rounded-full border border-aqua/50 bg-aqua/10 px-3.5 py-2 text-[12px] font-semibold text-ink transition hover:border-aqua hover:text-aqua disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
