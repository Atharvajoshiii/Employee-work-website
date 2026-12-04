"use client";

import { useEffect, useState } from "react";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { toneBorder, toneSoft, toneText, type Tone } from "@/lib/tone";

/**
 * Generative-UI style replies. Pine Pal's text (typed or voice) is split into typed component cards instead of one
 * block of prose. This is purely a presentation layer over the existing message text; nothing is sent or changed.
 */

type Kind = { re: RegExp; icon: IconName; tone: Tone; label: string };

const KINDS: Kind[] = [
  { re: /block|stuck|at risk|risk|fail|degrad|latency|overdue|incident/i, icon: "alert", tone: "coral", label: "Blocker" },
  { re: /approv|sign-?off|pending|waiting on/i, icon: "clipboard", tone: "amber", label: "Needs approval" },
  { re: /decision|decide|go-live|go\/no-go|choose/i, icon: "flag", tone: "aqua", label: "Decision" },
  { re: /outstanding|refresh|remaining|still|to do|todo|follow[- ]?up|next step/i, icon: "list", tone: "lilac", label: "To do" },
  { re: /done|complete|cleared|passed|resolved|on track|ready|healthy/i, icon: "check-circle", tone: "pulse", label: "On track" },
];
const DEFAULT_KIND: Kind = { re: /./, icon: "info", tone: "aqua", label: "Update" };

const PEOPLE = /\b(Alex|Sarah|Shreya|Daniel|Priya|Emma|Noah|Sophia|Marcus|Liam)\b/;
const OWNER = /\b(?:owned? by|owning|assigned to|owner is)\s+([A-Z][a-z]+)|\b([A-Z][a-z]+)\s+(?:is|are)\s+(?:owning|on it|handling)/;
const DUE = /\b(?:due|by|before|until)\s+((?:next\s+)?(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|tomorrow|today|end of day|EOD|\d{1,2}(?::\d{2})?\s?(?:AM|PM)|\w+ \d{1,2})/i;

type Item = { text: string; kind: Kind; owner?: string; due?: string };

const MD = /(^|\n)\s*([-*•]\s|\d+[.)]\s|#{1,6}\s|>\s|\|)|```|\*\*|\[[^\]]+\]\(/;

/** Voice transcripts can carry delivery cues like "[warmly]"; they are not meant to be read. */
export const cleanReply = (text: string) => text.replace(/^\s*(\[[a-z ,'-]{2,24}\]\s*)+/i, "").trim();

export function parseReply(raw: string): Item[] | null {
  const text = cleanReply(raw);
  if (!text || MD.test(text)) return null;
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z0-9“"])/).filter(Boolean);
  const parts: string[] = [];
  for (const s of sentences) {
    const cut = s.length > 140 ? s.search(/,\s+and\s+(?:the|that|a|an|\w+\s+(?:still|is|are))\b/) : -1;
    if (cut > 40) {
      parts.push(`${s.slice(0, cut).trim()}.`);
      const rest = s.slice(cut).replace(/^,\s+and\s+/, "").trim();
      parts.push(rest.charAt(0).toUpperCase() + rest.slice(1));
    } else parts.push(s);
  }
  if (parts.length < 2 && text.length <= 90) return null;
  return parts.map((p) => {
    const t = p.trim();
    const kind = KINDS.find((k) => k.re.test(t)) ?? DEFAULT_KIND;
    const o = OWNER.exec(t);
    const owner = o?.[1] ?? o?.[2] ?? (/\bowning|owner|assigned/i.test(t) ? PEOPLE.exec(t)?.[1] : undefined);
    const due = DUE.exec(t)?.[1];
    return { text: t, kind, owner, due };
  });
}

function Reveal({ index, children }: { index: number; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOn(true), 60 + index * 110);
    return () => window.clearTimeout(id);
  }, [index]);
  return <div className={cn("transition duration-300", on ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>{children}</div>;
}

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

export function GenUiReply({ items, streaming }: { items: Item[]; streaming?: boolean }) {
  return (
    <div className="min-w-0 flex-1 space-y-2.5">
      <p className="flex items-center gap-2 pt-1 text-[10px] font-bold uppercase tracking-wide text-aqua">
        Pine Pal summary
        <span className="rounded-full bg-aqua/15 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-aqua">
          {items.length} {items.length === 1 ? "point" : "points"}
        </span>
      </p>
      {items.map((it, i) => (
        <Reveal key={i} index={i}>
          <div className={cn("flex gap-3 rounded-xl border bg-navy-800/60 p-3", toneBorder[it.kind.tone])}>
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", toneSoft[it.kind.tone])}>
              <Icon name={it.kind.icon} size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("text-[10px] font-bold uppercase tracking-wide", toneText[it.kind.tone])}>{it.kind.label}</p>
              <p className="mt-1 text-[13px] leading-5 text-ink">{it.text}</p>
              {(it.owner || it.due) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {it.owner && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
                      <Icon name="users" size={11} />
                      {it.owner}
                    </span>
                  )}
                  {it.due && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
                      <Icon name="calendar" size={11} />
                      {it.due}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      ))}
      {streaming && <SkeletonCard />}
    </div>
  );
}

/** Placeholder cards while a spoken answer is still being prepared (after the user spoke, before the text lands). */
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
