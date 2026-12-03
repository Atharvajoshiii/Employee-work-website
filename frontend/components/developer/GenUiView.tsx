"use client";

import { useProfile } from "@/components/providers/ProfileProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { T, WORKSPACE_TASKS, type Task } from "./flow";
import { SCHEDULE } from "./schedule";
import { BackButton } from "./parts";

export const GENUI_MOODS = [
  { id: "focused", label: "Focused", icon: "target" as IconName, chip: "I’m feeling focused" },
  { id: "busy", label: "Busy", icon: "gauge" as IconName, chip: "I’m busy today" },
  { id: "guidance", label: "Need Guidance", icon: "bulb" as IconName, chip: "I need guidance" },
  { id: "overwhelmed", label: "Overwhelmed", icon: "list" as IconName, chip: "I’m overwhelmed" },
] as const;
export type GenUiMood = (typeof GENUI_MOODS)[number]["id"];

const AFTER: Record<GenUiMood, { title: string; sub: string; tasks: Task[]; chips: string[] }> = {
  focused: {
    title: "2 things, 40 min, protected for deep work",
    sub: "Two things move today forward. Everything else is held until after the review.",
    tasks: [{ ...T.a11y, recommended: true }, T.prep],
    chips: ["5 held back", "45 min focus window"],
  },
  busy: {
    title: "3 things, 50 min, before the 12:00 PM release review",
    sub: "Only 3 things need you today. About 50 minutes.",
    tasks: [{ ...T.a11y, recommended: true }, T.training, T.prep],
    chips: ["4 can wait", "3 insight cards"],
  },
  guidance: {
    title: "3 steps, in order, before the review",
    sub: "Start with the accessibility checklist. I’ll walk you through each step.",
    tasks: [{ ...T.a11y, recommended: true }, T.prep, T.training],
    chips: ["Step-by-step", "3 insight cards"],
  },
  overwhelmed: {
    title: "1 thing now. The rest can wait.",
    sub: "Finish the accessibility checklist, then take a break. Nothing else is due before 12:00 PM.",
    tasks: [{ ...T.a11y, recommended: true }],
    chips: ["6 can wait", "Notifications paused"],
  },
};

const pill = { High: "border-coral/60 bg-coral/15 text-coral", Medium: "border-amber/60 bg-amber/15 text-amber", Low: "border-white/10 bg-navy-950/60 text-muted" } as const;
const bar = { High: "bg-coral", Medium: "bg-amber", Low: "bg-aqua/60" } as const;

/** "See the before and after": the same day for the role versus for the person who just checked in. */
export function GenUiView({ mood, onMood, onBack, onStart }: { mood: GenUiMood; onMood: (m: GenUiMood) => void; onBack: () => void; onStart: () => void }) {
  const { profile } = useProfile();
  const after = AFTER[mood];
  const events = SCHEDULE.flatMap((g) => g.items);
  const label = GENUI_MOODS.find((m) => m.id === mood)!.label;

  return (
    <div className="space-y-6">
      <BackButton onClick={onBack}>Back to afternoon</BackButton>

      <div>
        <p className="flex items-center gap-2 text-[11px] font-semibold text-pulse">
          <span aria-hidden className="grid size-3.5 place-items-center rounded-full border border-pulse">
            <span className="size-1.5 rounded-full bg-pulse" />
          </span>
          The GenUI moment
        </p>
        <h1 className="mt-3 font-display text-[34px] font-semibold leading-10 text-ink">
          Traditional UI responds to role.
          <span className="block text-pulse">GenUI responds to the human behind the role.</span>
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-muted">
        {["Developer", `Mood: ${label}`, "Calendar", "Priorities", "Context"].map((c, i) => (
          <span key={c} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>+</span>}
            <span className={cn("rounded-full border px-2.5 py-1", i === 1 ? "border-pulse/40 bg-pulse/15 text-pulse" : "border-white/10 bg-navy-800/80 text-ink")}>{c}</span>
          </span>
        ))}
        <span aria-hidden>=</span>
        <span className="rounded-full bg-pulse px-2.5 py-1 text-navy-950">Generated experience</span>
      </div>

      <div role="tablist" aria-label="Mood" className="flex flex-wrap gap-2.5">
        {GENUI_MOODS.map((m) => (
          <button
            key={m.id}
            role="tab"
            type="button"
            aria-selected={mood === m.id}
            onClick={() => onMood(m.id)}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-xl border px-4 text-[13px] font-semibold text-ink transition",
              mood === m.id ? "border-pulse bg-pulse/10" : "border-aqua/40 bg-navy-900/70 hover:border-aqua",
            )}
          >
            <Icon name={m.icon} size={14} className="text-muted" />
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 @3xl:grid-cols-2">
        <section aria-label="Before check-in" className="rounded-3xl border border-aqua/25 bg-navy-900/60 p-5 opacity-90">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-muted">Before check-in</p>
            <span className="rounded-full bg-navy-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-muted">Responds to role</span>
          </div>
          <h2 className="mt-3 font-display text-[16px] font-semibold text-ink">Welcome, {profile.firstName}</h2>
          <p className="text-[11px] text-muted">Developer dashboard</p>
          <ul className="mt-4 space-y-2">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between rounded-lg bg-navy-950/50 px-3 py-2 text-[11px] text-ink">
                {e.title}
                <span className="text-muted">{e.time.split(" · ")[0]}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {WORKSPACE_TASKS.concat([{ id: "docs", title: "Documentation edits", detail: "3 edits", priority: "Medium", est: "10 min" }]).map((t) => (
              <li key={t.id} className="rounded-lg border border-white/5 bg-navy-950/50 p-2.5">
                <Icon name="clipboard" size={12} className="text-muted" />
                <p className="mt-2 truncate text-[10px] font-semibold text-ink">{t.title}</p>
                <p className="text-[9px] text-muted">{t.detail}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[10px] text-muted">7 items · 5 events · equal weight</p>
        </section>

        <section aria-label="After check-in" className="rounded-3xl border border-pulse/60 bg-linear-to-br from-navy-800/90 to-navy-900/90 p-5 shadow-[0_0_30px_rgba(126,226,155,0.14)]">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-ink">
              <span aria-hidden className="grid size-3.5 place-items-center rounded-full border border-pulse">
                <span className="size-1.5 rounded-full bg-pulse" />
              </span>
              After check-in
            </p>
            <span className="rounded-full bg-pulse/20 px-2.5 py-0.5 text-[10px] font-semibold text-pulse">Responds to {profile.firstName}</span>
          </div>
          <h2 className="mt-4 font-display text-[16px] font-semibold leading-6 text-ink">{after.title}</h2>
          <p className="mt-1 text-[13px] text-ink">{after.sub}</p>
          <ul className="mt-4 space-y-2.5">
            {after.tasks.map((t) => (
              <li key={t.id} className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-aqua/30 bg-navy-900/70 py-3 pl-4 pr-3">
                <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", bar[t.priority])} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">{t.title}</span>
                  <span className="block text-[11px] text-muted">{t.detail}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="flex items-center gap-1.5">
                    {t.recommended && <span className="rounded-full bg-pulse/20 px-2 py-0.5 text-[10px] font-semibold text-pulse">Recommended</span>}
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", pill[t.priority])}>{t.priority}</span>
                  </span>
                  <span className="text-[11px] text-muted">{t.est}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {after.chips.map((c) => (
              <span key={c} className="rounded-full border border-white/10 bg-navy-800/80 px-2.5 py-1 text-[10px] font-semibold text-ink">
                {c}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-aqua/50 bg-navy-900 px-5 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
        >
          Start {profile.firstName}’s check-in
          <Icon name="chevron-right" size={14} className="text-pulse" />
        </button>
      </div>
    </div>
  );
}
