"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAssistant, type ChatMessage } from "@/components/providers/AssistantProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { Button, IconButton } from "@/components/ui/Button";
import { SuggestionChip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { GenUiBlocks, VoicePending, cleanReply, extractBlocks } from "./GenUiReply";
import { Markdown } from "./Markdown";
import { ResultCard } from "./ResultCard";

const STARTERS = [
  "Show my pending ServiceNow approvals",
  "What’s on my calendar today?",
  "Show my Jira issues in progress",
  "Show my recent Teams chats",
];

export function Thinking({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2 text-[13px] text-muted">
      <span aria-hidden className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-pulse rounded-full bg-aqua" style={{ animationDelay: `${i * 180}ms` }} />
        ))}
      </span>
      {label}…
    </span>
  );
}

/** User messages are bubbles; assistant replies are open, formatted text (like Claude / ChatGPT). */
export function Bubble({ message }: { message: ChatMessage }) {
  const mine = message.role === "user";
  // Hybrid: the text always shows. Native cards (Jira, ServiceNow, ...) follow it; when the backend sent none, work answers
  // such as a meeting list or owners and due dates get components built from the text. Greetings and general chat stay text.
  const showText = !mine && !!message.text;
  const blocks = !mine && !message.error && !message.streaming && message.cards.length === 0 ? extractBlocks(message.text) : null;
  return (
    <div className={cn("flex flex-col gap-3", mine ? "items-end" : "items-stretch")}>
      {mine && message.text && (
        <p className="max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-aqua/15 px-4 py-2.5 text-[14px] leading-6 text-ink">
          {message.text}
        </p>
      )}
      {showText && (
        <div className="flex gap-3">
          <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-linear-to-br from-aqua to-pulse text-navy-950">
            <Icon name="sparkle" size={14} />
          </span>
          {message.error ? (
            <p role="alert" className="min-w-0 flex-1 pt-1 text-[14px] leading-6 text-coral">
              {message.text}
            </p>
          ) : (
            <Markdown className="min-w-0 flex-1">{cleanReply(message.text)}</Markdown>
          )}
        </div>
      )}
      {!mine && message.streaming && (
        <div className={message.text ? "pl-10" : ""}>
          <Thinking label={message.status ?? "Thinking"} />
        </div>
      )}
      {blocks && (
        <div className="w-full sm:pl-10">
          <GenUiBlocks blocks={blocks} />
        </div>
      )}
      {message.cards.map((card, i) => (
        <div key={`${card.event}-${i}`} className="w-full">
          <ResultCard card={card} />
        </div>
      ))}
    </div>
  );
}

/** Slide-over assistant: typed chat (streamed from the backend), native result cards, and the voice call. */
export function AssistantPanel() {
  const { isOpen, setOpen, messages, busy, ask, stop, clear, voice, startVoice, stopVoice } = useAssistant();
  const { profile } = useProfile();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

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

  if (!isOpen) return null;

  const inCall = voice.phase === "connecting" || voice.phase === "listening" || voice.phase === "speaking";

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    void ask(text);
  };

  return (
    <aside
      role="dialog"
      aria-label="PinePal assistant"
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l border-teal-600/60 bg-navy-950/95 shadow-[-20px_0_50px_rgba(0,0,0,0.45)] backdrop-blur"
    >
      <header className="flex items-center gap-3 border-b border-teal-600/40 px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-linear-to-br from-aqua to-pulse text-navy-950">
          <Icon name="sparkle" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[16px] font-semibold leading-5">PinePal</h2>
          <p className="truncate text-[11px] text-muted">Working as {profile.name} · {profile.role}</p>
        </div>
        <IconButton icon="refresh" label="New conversation" onClick={clear} className="size-9" disabled={busy || !messages.length} />
        <IconButton icon="x" label="Close assistant" onClick={() => setOpen(false)} className="size-9" />
      </header>

      {voice.phase !== "idle" && (
        <div
          role="status"
          className={cn(
            "flex items-center gap-3 border-b border-teal-600/40 px-5 py-3 text-xs",
            voice.phase === "error" ? "bg-coral/10 text-coral" : "bg-pulse/10 text-pulse",
          )}
        >
          {voice.phase === "error" ? (
            <>
              <Icon name="alert" size={15} />
              <span className="min-w-0 flex-1">{voice.error ?? "The voice session ended."}</span>
              <Button variant="secondary" className="min-h-8 px-3 text-xs" onClick={() => void stopVoice()}>
                Dismiss
              </Button>
            </>
          ) : (
            <>
              <Waveform bars={10} className="h-5" active={voice.phase !== "connecting"} />
              <span className="flex-1 font-semibold">
                {voice.working
                  ? `${voice.working}…`
                  : voice.phase === "connecting"
                    ? "Connecting voice…"
                    : voice.phase === "speaking"
                      ? "PinePal is speaking"
                      : "Listening…"}
              </span>
              <span className="rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-semibold">Azure</span>
              <Button variant="secondary" className="min-h-8 px-3 text-xs" icon="stop" onClick={() => void stopVoice()}>
                End call
              </Button>
            </>
          )}
        </div>
      )}

      <div ref={listRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="space-y-4 pt-6 text-center">
            <p className="font-display text-lg font-semibold">How can I help, {profile.firstName}?</p>
            <p className="mx-auto max-w-xs text-xs text-muted">
              Ask about approvals, requests, calendar, Teams or Jira. Changes always wait for your confirmation.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {STARTERS.map((s) => (
                <SuggestionChip key={s} onClick={() => void ask(s)}>
                  {s}
                </SuggestionChip>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((m) => (
              <Bubble key={m.id} message={m} />
            ))}
            <VoicePending />
          </>
        )}
      </div>

      <form
        className="flex items-center gap-2 border-t border-teal-600/40 px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Message PinePal
        </label>
        <input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask anything…"
          autoComplete="off"
          className="min-h-11 min-w-0 flex-1 rounded-full border border-teal-600/60 bg-navy-900/70 px-4 text-[13px] text-ink placeholder:text-muted/70 focus:border-aqua focus:outline-none"
        />
        <IconButton
          icon="mic"
          label={inCall ? "End voice call" : "Start voice call"}
          tone="pulse"
          onClick={() => void (inCall ? stopVoice() : startVoice())}
        />
        {busy ? (
          <IconButton icon="stop" label="Stop" tone="light" onClick={stop} />
        ) : (
          <IconButton icon="arrow-up" label="Send" tone="light" type="submit" disabled={!draft.trim()} />
        )}
      </form>
    </aside>
  );
}
