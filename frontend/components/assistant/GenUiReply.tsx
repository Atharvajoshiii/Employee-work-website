"use client";

import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Loading and cleanup helpers for Pine Pal replies. Work answers (Jira, ServiceNow, Outlook, Teams, meetings...) arrive as
 * native result cards from the backend; everything else, including greetings, is plain text.
 */

/** Voice transcripts can carry delivery cues like "[warmly]"; they are not meant to be read. */
export const cleanReply = (text: string) => text.replace(/^\s*(\[[a-z ,'-]{2,24}\]\s*)+/i, "").trim();

function SkeletonCard({ wide }: { wide?: boolean }) {
  return (
    <div className="flex animate-pulse gap-3 rounded-xl border border-white/10 bg-navy-800/50 p-3">
      <span className="size-8 shrink-0 rounded-lg bg-white/10" />
      <div className="min-w-0 flex-1 space-y-2 pt-0.5">
        <span className="block h-2 w-16 rounded bg-white/10" />
        <span className="block h-2.5 w-full rounded bg-white/10" />
        <span className={cn("block h-2.5 rounded bg-white/10", wide ? "w-4/5" : "w-3/5")} />
      </div>
    </div>
  );
}

/** Placeholder cards while a spoken answer is still being prepared (after the user spoke, before the answer lands). */
export function GenUiPending({ label }: { label: string }) {
  return (
    <div className="flex gap-3" role="status" aria-label={label}>
      <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-linear-to-br from-aqua to-pulse text-navy-950">
        <Icon name="sparkle" size={14} />
      </span>
      <div className="min-w-0 flex-1 space-y-2.5">
        <p className="flex items-center gap-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-aqua">
          <span aria-hidden className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-pulse rounded-full bg-aqua" style={{ animationDelay: `${i * 180}ms` }} />
            ))}
          </span>
          {label}
        </p>
        <SkeletonCard wide />
        <SkeletonCard />
      </div>
    </div>
  );
}

/** Drop-in for any message list: renders skeleton cards while a spoken answer is on its way. */
export function VoicePending() {
  const label = useVoiceAwaitingReply();
  return label ? <GenUiPending label={label} /> : null;
}

/** True while a live voice call has heard the user but Pine Pal's answer has not arrived yet (or a tool is running). */
export function useVoiceAwaitingReply(): string | null {
  const { voice, messages, busy } = useAssistant();
  if (busy) return null; // typed chat shows its own status line
  if (voice.phase !== "listening" && voice.phase !== "speaking") return null;
  if (voice.working) return `${voice.working}…`;
  const last = messages[messages.length - 1];
  return last?.role === "user" ? "Pine Pal is preparing your answer…" : null;
}
