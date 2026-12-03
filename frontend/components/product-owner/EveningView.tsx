"use client";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { CAPACITY, PTO_REQUESTS, RECOGNITION, SERVICENOW_REQUESTS, TOMORROW, WORKLOAD } from "./data";
import { Avatar, OutlineButton, Panel, PanelTitle, usePreviewAction } from "./ui";

function Donut() {
  const size = 150;
  const stroke = 24;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = CAPACITY.people.reduce((n, p) => n + p.pct, 0);
  const gap = 4;
  const segments = CAPACITY.people.map((p, i) => ({
    ...p,
    len: (p.pct / total) * c,
    start: CAPACITY.people.slice(0, i).reduce((n, q) => n + (q.pct / total) * c, 0),
  }));

  return (
    <div role="img" aria-label={`${CAPACITY.value} percent of sprint capacity allocated`} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {segments.map((p) => (
          <circle
            key={p.name}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={p.color}
            strokeWidth={stroke}
            strokeDasharray={`${Math.max(0, p.len - gap)} ${c}`}
            strokeDashoffset={-p.start}
          />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center leading-tight">
        <span className="font-display text-[26px] font-semibold text-ink">{CAPACITY.value}%</span>
        <span className="text-[10px] text-muted">allocated</span>
        <span className="text-[10px] text-muted">this sprint</span>
      </div>
    </div>
  );
}

function TeamCapacity() {
  return (
    <Panel label="Team capacity" className="h-full">
      <PanelTitle>Team Capacity</PanelTitle>
      <div className="mt-4 flex flex-wrap items-center gap-5">
        <Donut />
        <div className="min-w-[150px] flex-1">
          <p className="text-[11px] font-semibold text-ink">Allocation details</p>
          <ul className="mt-2 divide-y divide-white/5">
            {CAPACITY.people.map((p) => (
              <li key={p.name} className="flex items-center justify-between gap-3 py-2 text-[12px] text-ink">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </span>
                <span className="font-semibold">{p.pct}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-4 text-[11px] font-semibold text-ink">This sprint · Allocation by employee</p>
      <p className="text-[10px] text-muted">In brackets: each employee’s share of the total.</p>
    </Panel>
  );
}

function Workload() {
  const preview = usePreviewAction();
  const { scaleMax, limit, rows, advice } = WORKLOAD;
  return (
    <Panel label="Workload distribution" className="flex h-full flex-col">
      <p className="text-[10px] font-semibold text-coral">Workload Distribution</p>
      <PanelTitle>Rebalance team workload</PanelTitle>
      <ul className="mt-4 space-y-4">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex items-center justify-between text-[12px] font-semibold">
              <span className="text-ink">{r.name}</span>
              <span className={r.tone === "coral" ? "text-coral" : "text-pulse"}>
                {r.pct}% · {r.label}
              </span>
            </div>
            <div className="relative mt-1.5 h-2 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={scaleMax} aria-label={`${r.name} workload`}>
              <div className={cn("h-full rounded-full", r.tone === "coral" ? "bg-coral" : "bg-pulse")} style={{ width: `${(r.pct / scaleMax) * 100}%` }} />
              <span aria-hidden className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${(limit / scaleMax) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex-1 text-[12px] leading-5 text-ink">{advice}</p>
      <p className="mt-2 text-[10px] text-muted">100% capacity limit · Scale: 0–125%</p>
      <button
        type="button"
        onClick={() => preview("Update Jira")}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-pulse/60 bg-pulse/10 px-5 text-[13px] font-semibold text-pulse transition hover:bg-pulse/20"
      >
        Update Jira
      </button>
    </Panel>
  );
}

function TomorrowFocus() {
  const preview = usePreviewAction();
  return (
    <Panel label="Tomorrow's focus agenda" className="flex h-full flex-col">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-aqua/30 bg-navy-950/60 text-aqua">
          <Icon name="calendar" size={18} />
        </span>
        <div>
          <p className="text-[10px] font-semibold text-aqua">Tomorrow’s Focus Agenda</p>
          <PanelTitle>{TOMORROW.title}</PanelTitle>
        </div>
      </div>
      <p className="mt-4 text-[12px] leading-5 text-muted">{TOMORROW.detail}</p>
      <div className="mt-4 flex flex-1 items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-wide text-aqua">Meeting scheduled</p>
          <p className="mt-1 text-[13px] font-semibold text-ink">{TOMORROW.when}</p>
        </div>
        <ul className="flex -space-x-2">
          {TOMORROW.attendees.map((a) => (
            <li key={a} className="grid size-8 place-items-center rounded-full border-2 border-navy-900 bg-aqua/30 text-[9px] font-bold text-ink">
              {a}
            </li>
          ))}
          <li className="grid size-8 place-items-center rounded-full border-2 border-navy-900 bg-navy-800 text-[9px] font-bold text-ink">+{TOMORROW.more}</li>
        </ul>
      </div>
      <button
        type="button"
        onClick={() => preview("Block focus time in calendar")}
        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-aqua/60 bg-aqua/10 px-5 text-[13px] font-semibold text-aqua transition hover:bg-aqua/20"
      >
        <Icon name="calendar" size={15} />
        Block focus time in calendar
        <Icon name="chevron-right" size={14} />
      </button>
    </Panel>
  );
}

function Approvals() {
  const preview = usePreviewAction();
  return (
    <section aria-label="My approvals" className="rounded-2xl border border-aqua/15 bg-navy-900/40 p-5">
      <h2 className="font-display text-[16px] font-semibold text-ink">My Approvals</h2>
      <div className="mt-4 grid gap-4 @3xl:grid-cols-3">
        <Panel label="PTO requests" className="flex flex-col">
          <PanelTitle>{PTO_REQUESTS.length} PTO Requests</PanelTitle>
          <ul className="mt-3 flex-1 divide-y divide-white/5 border-t border-white/10">
            {PTO_REQUESTS.map((p) => (
              <li key={p.name} className="flex items-center gap-3 py-3">
                <Avatar letter={p.initial} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">{p.name}</span>
                  <span className="block text-[10px] text-muted">{p.range}</span>
                </span>
                <span className="shrink-0 rounded-full bg-navy-950/80 px-2.5 py-1 text-[10px] font-semibold text-ink">{p.amount}</span>
              </li>
            ))}
          </ul>
          <OutlineButton className="mt-4 w-full" onClick={() => preview("Take Action")}>
            Take Action
          </OutlineButton>
        </Panel>

        <Panel label="ServiceNow requests" className="flex flex-col">
          <PanelTitle>{SERVICENOW_REQUESTS.length} ServiceNow Requests</PanelTitle>
          <ul className="mt-3 flex-1 divide-y divide-white/5 border-t border-white/10">
            {SERVICENOW_REQUESTS.map((s) => (
              <li key={s.name} className="flex items-center gap-3 py-3">
                <Avatar letter={s.initial} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">{s.name}</span>
                  <span className="block truncate text-[10px] text-muted">{s.what}</span>
                </span>
                <span className="shrink-0 rounded-full bg-navy-950/80 px-2.5 py-1 text-[10px] font-semibold text-ink">{s.amount}</span>
              </li>
            ))}
          </ul>
          <OutlineButton className="mt-4 w-full" onClick={() => preview("Open All Tickets")}>
            Open All Tickets
          </OutlineButton>
        </Panel>

        <Panel label="Team recognition" className="flex flex-col">
          <PanelTitle>Team Recognition</PanelTitle>
          <div className="mt-3 border-t border-white/10 pt-3">
            <p className="flex items-center gap-2 rounded-lg bg-navy-950/70 px-3 py-2 text-[12px] font-semibold text-ink">
              <span aria-hidden>🍍</span>
              {RECOGNITION.title}
            </p>
            <p className="mt-3 text-[11px] leading-5 text-muted">{RECOGNITION.body}</p>
          </div>
          <div aria-hidden className="my-3 flex flex-1 items-center justify-center text-[56px]">
            🍍
          </div>
          <OutlineButton className="w-full" onClick={() => preview("Review")}>
            Review
          </OutlineButton>
        </Panel>
      </div>
    </section>
  );
}

export function EveningView() {
  return (
    <>
      <div className="grid gap-4 @4xl:grid-cols-3">
        <TeamCapacity />
        <Workload />
        <TomorrowFocus />
      </div>
      <Approvals />
    </>
  );
}
