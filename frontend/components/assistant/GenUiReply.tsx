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

/* ── Hybrid replies: the text stays, work answers also get components built from it ─────────────────────────────── */

const HOURS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const MINS: Record<string, number> = { "o'clock": 0, fifteen: 15, thirty: 30, "forty five": 45, "forty-five": 45 };
const TIME_WORDS = `(?:${Object.keys(HOURS).join("|")})(?:\\s+(?:o'clock|fifteen|thirty|forty[ -]five))?(?:\\s+in the (?:morning|afternoon|evening)|\\s+noon)?`;
const TIME_DIGITS = "\\d{1,2}(?::\\d{2})?\\s?(?:AM|PM|am|pm)";
const MEETING_RE = new RegExp(`((?:[A-Z][\\w'&/-]*)(?:\\s+[A-Z][\\w'&/-]*)*)\\s+at\\s+(${TIME_WORDS}|${TIME_DIGITS})`, "g");

/** "eleven thirty" -> "11:30 AM", "two in the afternoon" -> "2:00 PM", "twelve noon" -> "12:00 PM". */
function toClock(spoken: string): string {
  const s = spoken.toLowerCase().trim();
  if (/\d/.test(s)) return s.replace(/\s?(am|pm)/, " $1").toUpperCase();
  const hour = HOURS[s.split(/\s+/)[0]];
  const min = Object.entries(MINS).find(([k]) => s.includes(k))?.[1] ?? 0;
  let pm = /afternoon|evening|noon/.test(s);
  if (!/morning|afternoon|evening|noon/.test(s)) pm = hour === 12 || hour <= 6;
  return `${hour}:${String(min).padStart(2, "0")} ${pm ? "PM" : "AM"}`;
}

type Meeting = { time: string; title: string };
type Glance = { owners: string[]; due: string[]; points: string[] };
export type Blocks = { meetings?: { rows: Meeting[]; done: boolean }; glance?: Glance };

const NO_ACCESS = /don'?t have access|can'?t (?:see|access)|couldn'?t|unable to|not connected|sign in|connect your/i;
const WORK = /blocker|jira|ticket|issue|approval|servicenow|sprint|release|due |deliverable|accessibility|backlog/i;
const OWNER_RE = /\b(?:owned by|owner is|assigned to)\s+([A-Z][a-z]+)/g;
const DUE_RE = /\b(?:due|by)\s+((?:next\s+)?(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|tomorrow|today|end of day|EOD)/gi;

/** Builds components from a reply's text, or nothing when the answer is general chat (greetings, small talk, "no access"). */
export function extractBlocks(raw: string): Blocks | null {
  const text = cleanReply(raw);
  if (!text || text.length < 60 || NO_ACCESS.test(text)) return null;

  const rows: Meeting[] = [];
  for (const m of text.matchAll(MEETING_RE)) rows.push({ title: m[1].replace(/^(?:Your|The)\s+/, ""), time: toClock(m[2]) });
  if (rows.length >= 2 || (rows.length === 1 && /meeting|calendar|schedule/i.test(text))) {
    return { meetings: { rows, done: /already (?:concluded|ended|finished|passed)|has concluded|have concluded|have ended/i.test(text) } };
  }

  if (!WORK.test(text)) return null;
  const owners = [...new Set([...text.matchAll(OWNER_RE)].map((m) => m[1]))];
  const due = [...new Set([...text.matchAll(DUE_RE)].map((m) => m[1].replace(/^./, (c) => c.toUpperCase())))];
  const body = text.split(/(?<=[.!?])\s+/)[0] ?? text;
  const points = body
    .replace(/^.*?\b(?:are|is|include|includes)\s+(?:the\s+)?/i, "")
    .split(/,\s+(?:along with|and|plus)\s+(?:the\s+)?|,\s+and\s+(?:the\s+)?|\s+along with\s+(?:the\s+)?/i)
    .map((p) => p.replace(/[.,]$/, "").trim())
    .filter((p) => p.length > 8);
  if (!owners.length && !due.length && points.length < 2) return null;
  return { glance: { owners, due, points: points.slice(0, 5) } };
}

const Chip = ({ icon, children }: { icon: "users" | "calendar"; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
    <Icon name={icon} size={11} />
    {children}
  </span>
);

export function GenUiBlocks({ blocks }: { blocks: Blocks }) {
  if (blocks.meetings) {
    const { rows, done } = blocks.meetings;
    return (
      <div className="rounded-2xl border border-aqua/25 bg-navy-800/60 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl border border-aqua/30 bg-navy-950/60 text-aqua">
            <Icon name="calendar" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Outlook calendar</p>
            <p className="font-display text-[14px] font-semibold text-ink">Today’s meetings</p>
          </div>
          <span className="rounded-full border border-aqua/40 px-2.5 py-0.5 text-[11px] font-semibold text-ink">{rows.length}</span>
        </div>
        <ul className="mt-3 divide-y divide-white/10">
          {rows.map((r) => (
            <li key={`${r.time}-${r.title}`} className="flex items-center gap-3 py-2.5">
              <span className="w-[68px] shrink-0 font-display text-[13px] font-semibold text-aqua">{r.time}</span>
              <span className="min-w-0 flex-1 text-[13px] text-ink">{r.title}</span>
              <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold", done ? "bg-white/10 text-muted" : "bg-pulse/15 text-pulse")}>
                {done ? "Concluded" : "Upcoming"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const g = blocks.glance;
  if (!g) return null;
  return (
    <div className="rounded-2xl border border-aqua/25 bg-navy-800/60 p-4">
      <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">At a glance</p>
      {(g.owners.length > 0 || g.due.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {g.owners.map((o) => (
            <Chip key={o} icon="users">
              Owner · {o}
            </Chip>
          ))}
          {g.due.map((d) => (
            <Chip key={d} icon="calendar">
              Due · {d}
            </Chip>
          ))}
        </div>
      )}
      {g.points.length > 1 && (
        <ul className="mt-3 space-y-2">
          {g.points.map((p) => (
            <li key={p} className="flex gap-2.5 rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2 text-[12px] leading-5 text-ink">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber" />
              <span className="min-w-0">{p.charAt(0).toUpperCase() + p.slice(1)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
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
