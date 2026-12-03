"use client";

import { ResultCard } from "@/components/assistant/ResultCard";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { MeetingBriefingCard, PINEAPP_REVIEW } from "./MeetingBriefingCard";
import { VoiceControls, type VoicePhase } from "./VoiceControls";

const STEPS = [
  "Tap microphone",
  "Live transcript",
  "Orchestrate 5 systems",
  "Structured spoken answer",
  "Follow-up or interrupt",
];

const SAMPLE_PROMPT = "Tell me more about today’s PineApp review meeting.";

/** The voice interaction: a real Azure voice session whose answer builds native cards alongside the speech. */
export function VoiceFlowScenario() {
  const { messages, voice, startVoice, stopVoice } = useAssistant();

  const phase: VoicePhase = voice.phase === "speaking" ? "speaking" : voice.phase === "listening" || voice.phase === "connecting" ? "listening" : "idle";
  const label =
    voice.phase === "connecting" ? "Connecting" : voice.phase === "speaking" ? "Speaking" : voice.phase === "listening" ? "Listening" : voice.phase === "error" ? "Voice unavailable" : "Ready";

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const latestCards = [...messages].reverse().find((m) => m.role === "assistant" && m.cards.length)?.cards ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold text-aqua">Voice Interaction Flows</p>
        <h1 className="font-display text-[34px] font-semibold leading-10">Talk to your workday</h1>
        <p className="mt-2 max-w-[60ch] text-sm text-muted">
          Ask out loud. The assistant answers in speech and builds the matching cards at the same time.
        </p>
      </div>

      <ol className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s} className="rounded-2xl border border-teal-600/70 bg-navy-800/60 p-4 font-display text-[13px] font-medium">
            <span className="block text-aqua">0{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="flex justify-end">
        <Button variant="confirm" icon="mic" onClick={() => void (phase === "idle" ? startVoice() : stopVoice())}>
          {phase === "idle" ? "Start voice session" : "End voice session"}
        </Button>
      </div>

      <Card className="p-6">
        <p
          role="status"
          className={cn(
            "flex items-center gap-2 text-[11px] font-semibold",
            phase === "speaking" ? "text-pulse" : phase === "listening" ? "text-aqua" : voice.phase === "error" ? "text-coral" : "text-muted",
          )}
        >
          <span className={cn("size-1.5 rounded-full bg-current", phase === "speaking" && "animate-pulse-ring")} />
          {label}
        </p>
        {voice.phase === "error" && voice.error && <p role="alert" className="mt-2 text-xs text-coral">{voice.error}</p>}

        <div className="mt-3 grid gap-6 @3xl:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-3xl border border-aqua/40 bg-navy-950/50 p-5">
              <p className="text-[11px] text-muted">You said</p>
              <p className="mt-1 font-display text-[24px] font-semibold leading-8">{lastUser?.text ?? SAMPLE_PROMPT}</p>
              <Waveform bars={36} active={phase !== "idle"} className="mt-4 h-8" />
            </div>
            <VoiceControls phase={phase} onStop={() => void stopVoice()} onSpeak={() => void startVoice()} />
          </div>

          {latestCards.length > 0 ? (
            <div className="space-y-4">
              {latestCards.map((c, i) => (
                <ResultCard key={`${c.event}-${i}`} card={c} />
              ))}
            </div>
          ) : (
            <div>
              <MeetingBriefingCard briefing={PINEAPP_REVIEW} />
              <p className="mt-2 text-center text-[11px] text-muted">Sample briefing. Live cards from your questions appear here.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
