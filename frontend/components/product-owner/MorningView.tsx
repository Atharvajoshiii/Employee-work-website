"use client";

import { useAssistant } from "@/components/providers/AssistantProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProgressRing } from "@/components/ui/Progress";
import { cn } from "@/lib/cn";
import {
  DECISIONS,
  MORNING_TILES,
  PHASES,
  READINESS,
  READINESS_METRICS,
  SENTIMENT_MORNING,
  SPRINT_CAPACITY,
} from "./data";
import { Panel, PanelTitle } from "./ui";

const barTone = { pulse: "bg-pulse", aqua: "bg-aqua", amber: "bg-amber" } as const;
const textTone = { pulse: "text-pulse", aqua: "text-aqua", amber: "text-amber" } as const;

export function ReadinessHero({ pendingDecisions }: { pendingDecisions: number }) {
  const { ask } = useAssistant();
  return (
    <Panel label="Release readiness" className="bg-linear-to-br from-[#0f5a74]/80 via-navy-800/90 to-navy-900 p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-display text-[22px] font-semibold text-ink">{READINESS.title}</h2>
        <ProgressRing value={READINESS.value} size={64} stroke={6} tone="pulse" label={`${READINESS.value} percent ready`}>
          <span className="font-display text-[16px] font-semibold text-ink">{READINESS.value}%</span>
        </ProgressRing>
      </div>

      <div className="-mt-3 flex items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-950/40 text-aqua">
          <Icon name="calendar" size={18} />
        </span>
        <div className="shrink-0">
          <p className="text-[9px] font-bold uppercase tracking-wide text-aqua">Upcoming meeting</p>
          <p className="font-display text-[17px] font-semibold text-ink">{READINESS.meeting.time}</p>
        </div>
        <div className="min-w-0">
          <p className="font-display text-[16px] font-semibold text-ink">{READINESS.meeting.title}</p>
          <p className="mt-0.5 text-[12px] text-muted">{READINESS.meeting.detail}</p>
        </div>
      </div>

      <p className="mt-5 text-[13px] font-semibold text-aqua">Ask Pine Pal</p>
      <ul className="mt-2.5 grid gap-3 @2xl:grid-cols-3">
        {PHASES.morning.suggestions.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => void ask(s)}
              className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-aqua/40 bg-aqua/10 px-4 text-[13px] font-semibold text-ink transition hover:border-aqua hover:bg-aqua/20"
            >
              <Icon name="sparkle" size={16} className="shrink-0 text-ink" />
              <span className="truncate">{s}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-[13px] font-semibold text-ink">Today’s Snapshot</p>
      <ul className="mt-2.5 grid grid-cols-2 gap-3 @2xl:grid-cols-5">
        {MORNING_TILES.map((t) => {
          const value = t.id === "decisions" ? String(pendingDecisions) : t.value;
          return (
            <li key={t.id} className={cn("flex flex-col rounded-2xl border p-4", t.critical ? "border-coral/60 bg-[#2f1519]" : "border-aqua/30 bg-navy-900/70")}>
              <div className="flex items-baseline justify-between gap-2">
                <p className={cn("font-display text-[26px] font-semibold leading-8", t.critical ? "text-coral" : "text-ink")}>{value}</p>
                <span className={cn("text-[11px] font-semibold", t.critical ? "text-coral" : "text-pulse")}>{t.gain}</span>
              </div>
              <p className="mt-2 text-[13px] font-semibold text-ink">{t.label}</p>
              <p className="mt-3 text-[11px] leading-4 text-muted">{t.hint}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[11px] text-muted">{READINESS.footnote}</p>
    </Panel>
  );
}

export function ReadinessMetrics() {
  return (
    <ul className="grid gap-4 @3xl:grid-cols-3">
      {READINESS_METRICS.map((m) => (
        <li key={m.id}>
          <Panel className="h-full">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-aqua/30 bg-navy-950/60 text-aqua">
                <Icon name={m.icon as IconName} size={18} />
              </span>
              <PanelTitle>{m.title}</PanelTitle>
            </div>
            <p className="mt-4 flex flex-wrap items-baseline gap-2">
              <span className={cn("font-display text-[30px] font-semibold leading-8", textTone[m.tone])}>{m.value}%</span>
              <span className="text-[12px] text-muted">{m.caption}</span>
            </p>
            <div className="mt-3 h-2 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={m.value} aria-valuemin={0} aria-valuemax={100} aria-label={m.title}>
              <div className={cn("h-full rounded-full", barTone[m.tone])} style={{ width: `${m.value}%` }} />
            </div>
          </Panel>
        </li>
      ))}
    </ul>
  );
}

export function SentimentCard({ rows, positive }: { rows: readonly { name: string; status: string }[]; positive: number }) {
  return (
    <Panel label="Stakeholder sentiment" className="h-full">
      <PanelTitle>Stakeholder Sentiment</PanelTitle>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-[34px] font-semibold leading-9 text-pulse">{positive}</span>
        <span className="text-[12px] text-muted">of 4 positive</span>
      </p>
      <ul className="mt-3 divide-y divide-white/5">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-3 py-2.5 text-[12px] text-ink">
            {r.name}
            <span
              className={cn(
                "shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                r.status === "Confident" ? "border-pulse/40 bg-pulse/15 text-pulse" : "border-amber/50 bg-amber/15 text-amber",
              )}
            >
              {r.status}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function SprintCapacityCard() {
  return (
    <Panel label="Sprint capacity" className="h-full">
      <PanelTitle>Sprint Capacity</PanelTitle>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-[34px] font-semibold leading-9 text-aqua">{SPRINT_CAPACITY.value}%</span>
        <span className="text-[12px] text-muted">team allocation this sprint</span>
      </p>
      <ul className="mt-4 space-y-3">
        {SPRINT_CAPACITY.people.map((p) => (
          <li key={p.name} className="flex items-center gap-3 text-[11px] text-ink">
            <span aria-hidden className="grid size-5 place-items-center rounded-full bg-navy-950/80 text-[9px] font-bold text-aqua">
              {p.name[0]}
            </span>
            <span className="w-10 font-semibold">{p.name}</span>
            <span className="h-1.5 flex-1 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.name} allocation`}>
              <span className={cn("block h-full rounded-full", p.pct >= 100 ? "bg-pulse" : p.pct >= 90 ? "bg-pulse" : "bg-aqua")} style={{ width: `${Math.min(100, p.pct)}%` }} />
            </span>
            <span className="w-9 text-right text-muted">{p.pct}%</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function PendingDecisionsCard({ closed, onToggle }: { closed: string[]; onToggle: (id: string) => void }) {
  const open = DECISIONS.length - closed.length;
  return (
    <Panel label="Pending decisions" className="h-full">
      <PanelTitle>Pending Decisions</PanelTitle>
      <p className="mt-3 flex items-baseline gap-2">
        <span className={cn("font-display text-[34px] font-semibold leading-9", open === 0 ? "text-pulse" : "text-amber")}>{open}</span>
        <span className="text-[12px] text-muted">before 12 PM</span>
      </p>
      <ul className="mt-3 divide-y divide-white/5">
        {DECISIONS.map((d) => {
          const done = closed.includes(d.id);
          return (
            <li key={d.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                onClick={() => onToggle(d.id)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-[12px] text-ink transition hover:text-aqua"
              >
                <span className={cn(done && "text-muted line-through")}>{d.title}</span>
                <span className={cn("grid size-5 place-items-center rounded-full border", done ? "border-pulse bg-pulse text-navy-950" : "border-white/30")}>
                  {done && <Icon name="check" size={12} strokeWidth={3} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[10px] text-muted">{open === 0 ? "All decisions are closed." : "Select a decision to mark it closed."}</p>
    </Panel>
  );
}

export function MorningView({ closed, onToggle }: { closed: string[]; onToggle: (id: string) => void }) {
  return (
    <>
      <ReadinessHero pendingDecisions={DECISIONS.length - closed.length} />
      <ReadinessMetrics />
      <div className="grid gap-4 @3xl:grid-cols-3">
        <SentimentCard rows={SENTIMENT_MORNING} positive={2} />
        <SprintCapacityCard />
        <PendingDecisionsCard closed={closed} onToggle={onToggle} />
      </div>
    </>
  );
}
