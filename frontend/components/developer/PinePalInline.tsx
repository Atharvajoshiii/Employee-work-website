"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Bubble } from "@/components/assistant/AssistantPanel";
import { VoicePending } from "@/components/assistant/GenUiReply";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { Icon } from "@/components/ui/Icon";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { GENERIC_MOOD_REPLY, GOALS, GOAL_QUESTION, MOODS, MOOD_REPLY, type Mood } from "./flow";
import { useGreeting } from "./useGreeting";

export type CheckinMood = { text: string; key: Mood | null };

/** Step 1 (mood) and step 2 (goal) of the morning check-in, shown inside the PinePal card. */
export function PinePalInline({
  mood,
  onMood,
  onGoal,
  loading,
}: {
  mood: CheckinMood | null;
  onMood: (mood: CheckinMood) => void;
  onGoal: (goal: string) => void;
  loading?: ReactNode;
}) {
  const { messages, busy } = useAssistant();
  const { profile } = useProfile();
  const greeting = useGreeting();
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const voiceMic = useVoiceToggle();

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const goalStep = mood !== null;

  const submit = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setDraft("");
    if (goalStep) onGoal(t);
    else onMood({ text: t, key: (MOODS as readonly string[]).includes(t) ? (t as Mood) : null });
  };

  return (
    <section aria-label="Ask PinePal" className="rounded-3xl border border-aqua/40 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-6">
      <div className="flex gap-5">
        <Waveform bars={9} tone="aqua" active={voiceMic.inCall && voiceMic.phase !== "connecting"} className="hidden h-10 shrink-0 self-start opacity-70 sm:flex" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-pulse">Ask Pine Pal</p>
          <p className="mt-2 text-[13px] leading-6 text-ink">
            {greeting} {profile.firstName}. I’ve reviewed today’s calendar, Jira items, emails, release milestones, and team
            dependencies. You’re progressing well toward the 12:00 PM review.
          </p>

          {!goalStep ? (
            <>
              <p className="mt-4 font-display text-[14px] font-semibold leading-6 text-ink">
                The 12:00 PM release review is the big one today. How are you feeling about getting your work ready for it?
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onMood({ text: m, key: m })}
                    className="rounded-xl border border-aqua/50 bg-navy-900/70 px-4 py-2 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="flex justify-end">
                <p className="rounded-full bg-navy-950/80 px-4 py-2 text-[13px] font-semibold text-ink ring-1 ring-aqua/30">{mood.text}</p>
              </div>
              <div className="flex gap-3">
                <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2 border-pulse/70 bg-pulse/20">
                  <span className="size-2.5 rounded-full bg-pulse" />
                </span>
                <p className="text-[13px] font-semibold leading-6 text-ink">
                  {mood.key ? MOOD_REPLY[mood.key] : GENERIC_MOOD_REPLY}
                  <br />
                  {GOAL_QUESTION}
                </p>
              </div>
              <ul className="space-y-2.5 sm:pl-10">
                {GOALS.map((g) => (
                  <li key={g}>
                    <button
                      type="button"
                      onClick={() => onGoal(g)}
                      className="flex w-full items-center justify-between rounded-xl border border-aqua/40 bg-navy-900/70 px-4 py-3 text-left text-[13px] font-semibold text-ink transition hover:border-aqua hover:bg-navy-900"
                    >
                      {g}
                      <Icon name="chevron-right" size={15} className="text-pulse" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* loading line sits directly under the options that were just used */}
          {loading && <div className="mt-3 sm:pl-10">{loading}</div>}

          {messages.length > 0 && (
            <div ref={listRef} aria-live="polite" className="mt-5 max-h-[420px] space-y-5 overflow-y-auto border-t border-white/10 pr-1 pt-5">
              {messages.map((m) => (
                <Bubble key={m.id} message={m} />
              ))}
              <VoicePending />
            </div>
          )}

          <form
            className="mt-5 border-t border-white/10 pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <label htmlFor={inputId} className="text-[12px] font-semibold text-ink">
              {goalStep ? "Or type your own goal" : "Or type how you feel"}
            </label>
            <div className="mt-2 flex items-center gap-2.5">
              <input
                id={inputId}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={goalStep ? GOAL_QUESTION : "Type how you’re feeling…"}
                autoComplete="off"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-aqua/50 bg-navy-950/70 px-4 text-[13px] text-ink placeholder:text-muted/70 focus:border-aqua focus:outline-none"
              />
              <button
                type="button"
                aria-label={voiceMic.inCall ? "End voice call" : "Start voice call"}
                aria-pressed={voiceMic.inCall}
                onClick={voiceMic.toggle}
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-xl border transition",
                  voiceMic.inCall ? "border-pulse bg-pulse/20 text-pulse" : "border-aqua/50 bg-navy-900/70 text-pulse hover:border-pulse",
                )}
              >
                <Icon name="mic" size={18} />
              </button>
              <button
                type="submit"
                aria-label="Send"
                disabled={!draft.trim() || busy}
                className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-navy-900/70 text-ink transition hover:bg-white/10 disabled:opacity-50"
              >
                <Icon name="arrow-up" size={18} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/** Shared mic behaviour: the existing assistant voice session, unchanged. */
export function useVoiceToggle() {
  const { voice, startVoice, stopVoice } = useAssistant();
  const inCall = voice.phase === "connecting" || voice.phase === "listening" || voice.phase === "speaking";
  return {
    voice,
    phase: voice.phase,
    inCall,
    toggle: () => void (inCall ? stopVoice() : startVoice()),
    stop: () => void stopVoice(),
  };
}
