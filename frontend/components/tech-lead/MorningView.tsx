"use client";

import { useState, type ReactNode } from "react";
import { OutlineButton, Panel } from "@/components/product-owner/ui";
import { useToast } from "@/components/providers/ToastProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProgressRing } from "@/components/ui/Progress";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";
import { Sparkline } from "./charts";
import type { Res } from "./data";

/** Small shared pieces for the Tech Lead views. */
export const TEXT_TONE: Record<string, string> = { pulse: "text-pulse", amber: "text-amber", coral: "text-coral", aqua: "text-aqua" };
export const BG_TONE: Record<string, string> = { pulse: "bg-pulse", amber: "bg-amber", coral: "bg-coral", aqua: "bg-aqua" };

const TAG: Record<string, string> = {
  coral: "border-coral/50 bg-coral/10 text-coral",
  amber: "border-amber/50 bg-amber/10 text-amber",
  pulse: "border-pulse/50 bg-pulse/10 text-pulse",
  aqua: "border-aqua/50 bg-aqua/10 text-aqua",
};

export function Tag({ tone, children, className }: { tone: "coral" | "amber" | "pulse" | "aqua"; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", TAG[tone], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function GhostButton({ children, onClick, disabled, className }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-9 items-center justify-center rounded-full border border-pulse/50 px-4 text-[11px] font-semibold text-pulse transition hover:bg-pulse/10 disabled:border-white/10 disabled:text-muted disabled:hover:bg-transparent",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[10px] font-bold uppercase tracking-[0.14em] text-aqua", className)}>{children}</p>;
}

export function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
      {note && <p className="text-[11px] text-muted">{note}</p>}
    </div>
  );
}

export function PhasePill({ children, tone = "pulse" }: { children: ReactNode; tone?: "pulse" | "aqua" }) {
  return (
    <p className={cn("inline-flex items-center gap-2 rounded-full border bg-navy-900/70 px-3.5 py-1.5 text-[11px] font-semibold text-ink", tone === "pulse" ? "border-pulse/40" : "border-aqua/40")}>
      <span aria-hidden className={cn("size-1.5 rounded-full", tone === "pulse" ? "bg-pulse" : "bg-aqua")} />
      {children}
    </p>
  );
}

/** Team capacity bars plus the Pine Pal recommendation, shared by the morning and afternoon. */
export function TeamBars({ title, caption, rows, recommendation, detail }: { title: string; caption: string; rows: readonly { name: string; pct: number; tone: string }[]; recommendation: string; detail: string }) {
  return (
    <Panel label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
        <p className="text-[11px] text-muted">{caption}</p>
      </div>
      <div className="mt-4 grid gap-5 @3xl:grid-cols-[1.7fr_1fr] @3xl:items-center">
        <ul className="space-y-3.5">
          {rows.map((r) => (
            <li key={r.name} className="grid grid-cols-[52px_1fr_38px] items-center gap-3 text-[12px]">
              <span className="text-ink">{r.name}</span>
              <div className="h-2 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.name} capacity`}>
                <div className={cn("h-full rounded-full transition-all", BG_TONE[r.tone])} style={{ width: `${r.pct}%` }} />
              </div>
              <span className={cn("text-right font-semibold", TEXT_TONE[r.tone])}>{r.pct}%</span>
            </li>
          ))}
        </ul>
        <div className="rounded-xl border border-aqua/30 bg-navy-950/40 p-4">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-aqua">
            <Icon name="sparkle" size={12} />
            Pine Pal recommendation
          </p>
          <p className="mt-2 text-[14px] font-semibold text-ink">{recommendation}</p>
          <p className="mt-1 text-[11px] leading-4 text-muted">{detail}</p>
        </div>
      </div>
    </Panel>
  );
}

export const FOOTNOTE = "Illustrative metrics and scripted recommendations. Actions change this session only, except locally saved digest copies.";

const PORTFOLIO: { name: string; sub: string; value: number; label: string; tone: Tone }[] = [
  { name: "PineApp", sub: "Release readiness", value: 94, label: "Healthy", tone: "pulse" },
  { name: "Impact AI", sub: "Deployment confidence", value: 81, label: "Watch", tone: "amber" },
  { name: "Apex", sub: "Project health", value: 88, label: "Healthy", tone: "pulse" },
];

const SYSTEMS: { name: string; uptime: string; metric: string; ok: boolean; color: string; series: number[] }[] = [
  { name: "Appointment API", uptime: "98.2%", metric: "+12% latency", ok: false, color: "#ff8a80", series: [6, 7, 6, 8, 7, 8, 7, 9, 8, 9, 8, 10] },
  { name: "Employee Auth", uptime: "99.9%", metric: "86 ms latency", ok: true, color: "#5ed6f0", series: [8, 9, 8, 9, 10, 9, 10, 9, 10, 9, 10, 10] },
  { name: "Notifications", uptime: "99.7%", metric: "124 ms latency", ok: true, color: "#5ed6f0", series: [8, 9, 8, 8, 9, 8, 9, 8, 9, 9, 8, 9] },
];

export function MorningView({ res, setRes }: { res: Res; setRes: (fn: (r: Res) => Res) => void }) {
  const toast = useToast();
  const [seen, setSeen] = useState(false);

  const approve = () => {
    setRes((r) => ({ ...r, approved: true }));
    toast.show("PineApp RC approval recorded for this session. No external system was contacted.");
  };
  const assign = () => {
    setRes((r) => ({ ...r, assigned: true }));
    toast.show("Latency triage assigned to Sarah for this session. Jira was not changed.");
  };
  const review = () => {
    setSeen(true);
    setRes((r) => ({ ...r, reviewed: true }));
    toast.show("Workload reviewed. Sample data, so nothing was changed.");
  };

  const stats: { icon: IconName; tone: string; value: string; label: string }[] = [
    { icon: "calendar", tone: "text-aqua", value: "2", label: "Releases planned today" },
    { icon: "clipboard", tone: "text-amber", value: String(res.approved ? 0 : 1), label: "Dependency requires approval" },
    { icon: "trend", tone: "text-coral", value: "+12%", label: "Appointment API latency" },
    { icon: "users", tone: "text-pulse", value: res.assigned ? "92%" : "86%", label: "Team readiness" },
  ];

  const cards: { tag: string; tone: "coral" | "aqua" | "amber"; title: string; text: string; done: boolean; action: string; doneLabel: string; run: () => void }[] = [
    { tag: "Critical", tone: "coral", title: "API Latency Alert", text: "Appointment API latency is up 12%.", done: res.assigned, action: "Investigate & assign Sarah", doneLabel: "Assigned to Sarah", run: assign },
    { tag: "Release", tone: "amber", title: "Approve PineApp RC", text: "One dependency needs approval.", done: res.approved, action: "Record demo approval", doneLabel: "Approval recorded", run: approve },
    { tag: "Team", tone: "aqua", title: "Alex capacity at 98%", text: "Alex is close to full capacity.", done: seen, action: "Review workload", doneLabel: "Workload reviewed", run: review },
  ];

  const rows = [
    { name: "Alex", pct: res.assigned ? 86 : 98, tone: res.assigned ? "pulse" : "coral" },
    { name: "Sarah", pct: res.assigned ? 84 : 72, tone: "pulse" },
    { name: "Shreya", pct: 89, tone: "amber" },
  ];

  return (
    <>
      <Panel label="Pine Pal morning briefing" className="p-6">
        <div className="grid gap-6 @3xl:grid-cols-[1fr_1.7fr] @3xl:items-center">
          <div>
            <Eyebrow className="flex items-center gap-2">
              <Icon name="trend" size={13} />
              Pine Pal / AI Morning Briefing
            </Eyebrow>
            <h1 className="mt-4 font-display text-[32px] font-semibold leading-10 text-ink">Good morning, Daniel</h1>
            <OutlineButton className="mt-4 min-h-10 rounded-full px-5" icon="chevron-right" onClick={() => document.getElementById("tl-attention")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              Review Priorities
            </OutlineButton>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <li key={s.label} className="flex items-center gap-3 rounded-xl border border-aqua/25 bg-navy-950/40 p-4">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg bg-navy-950/70", s.tone)}>
                  <Icon name={s.icon} size={15} />
                </span>
                <div className="min-w-0">
                  <p className={cn("font-display text-[26px] font-semibold leading-7", s.tone)}>{s.value}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      <section aria-label="Product portfolio health" className="space-y-3">
        <SectionHead title="Product Portfolio Health" note="Release readiness, deployment confidence & project health" />
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {PORTFOLIO.map((p) => (
            <li key={p.name} className="flex items-center gap-4 rounded-2xl border border-aqua/25 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-4">
              <ProgressRing value={p.value} size={64} stroke={6} tone={p.tone} label={`${p.name} ${p.sub} ${p.value} percent`}>
                <span className="text-[13px] font-bold text-ink">{p.value}%</span>
              </ProgressRing>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink">{p.name}</p>
                <p className="text-[11px] text-muted">{p.sub}</p>
                <Tag tone={p.tone === "amber" ? "amber" : "pulse"} className="mt-2">
                  {p.label}
                </Tag>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="tl-attention" aria-label="What needs attention today" className="scroll-mt-24 space-y-3">
        <SectionHead title="What Needs Attention Today" note="Ranked by urgency" />
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {cards.map((c, i) => (
            <li key={c.title} className="flex flex-col rounded-2xl border border-aqua/25 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-4">
              <div className="flex items-center justify-between">
                <Tag tone={c.tone}>{c.tag}</Tag>
                <span className="text-[11px] text-muted">0{i + 1}</span>
              </div>
              <p className="mt-3 text-[15px] font-semibold text-ink">{c.title}</p>
              <p className="mt-1 flex-1 text-[12px] text-muted">{c.text}</p>
              <GhostButton className="mt-3 min-h-10" disabled={c.done} onClick={c.run}>
                {c.done ? c.doneLabel : c.action}
              </GhostButton>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="System health" className="space-y-3">
        <SectionHead title="System Health" note="24-hour view · Sample telemetry" />
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {SYSTEMS.map((s) => {
            const ok = s.ok || (s.name === "Appointment API" && res.assigned);
            return (
              <li key={s.name} className="rounded-2xl border border-aqua/25 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold text-ink">{s.name}</p>
                  <Tag tone={ok ? "pulse" : "coral"}>{s.ok ? "Operational" : res.assigned ? "Being triaged" : "Degraded"}</Tag>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-[24px] font-semibold text-ink">
                    {s.uptime} <span className="text-[12px] font-normal text-muted">uptime</span>
                  </p>
                  <p className={cn("text-[11px]", s.ok ? "text-muted" : "text-coral")}>{s.metric}</p>
                </div>
                <div className="mt-2">
                  <Sparkline values={s.series} color={s.color} label={`${s.name} 24-hour trend`} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <TeamBars
        title="Team Capacity"
        caption="Engineering workload"
        rows={rows}
        recommendation={res.assigned ? "Sarah is triaging the API alert." : "Ask Sarah to triage the API alert."}
        detail={res.assigned ? "Alex is back under 90% capacity." : "Sarah has 28% capacity available; Alex is at 98%."}
      />
      <p className="text-[11px] text-muted">{FOOTNOTE}</p>
    </>
  );
}
