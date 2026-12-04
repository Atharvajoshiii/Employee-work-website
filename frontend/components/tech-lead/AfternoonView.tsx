"use client";

import { Panel, PanelTitle } from "@/components/product-owner/ui";
import { useToast } from "@/components/providers/ToastProvider";
import { ProgressRing } from "@/components/ui/Progress";
import { cn } from "@/lib/cn";
import { Burndown } from "./charts";
import type { Res } from "./data";
import { FOOTNOTE, GhostButton, PhasePill, Tag, TeamBars, TEXT_TONE } from "./MorningView";

export function AfternoonView({ res, setRes }: { res: Res; setRes: (fn: (r: Res) => Res) => void }) {
  const toast = useToast();
  const ok = res.approved;

  const approve = () => {
    setRes((r) => ({ ...r, approved: true }));
    toast.show("Security approval recorded for this session. No external system was contacted.");
  };
  const escalate = () => {
    setRes((r) => ({ ...r, escalated: true }));
    toast.show("Escalation to the incident lead is a preview action. Nothing was sent.");
  };

  const steps: { time: string; name: string; state: string; tone: string; dot: string }[] = [
    { time: "10:00 AM", name: "Build Complete", state: "Cleared", tone: "text-pulse", dot: "bg-pulse" },
    { time: "12:00 PM", name: "Testing", state: "Cleared", tone: "text-pulse", dot: "bg-pulse" },
    { time: "2:00 PM", name: "Security Review", state: ok ? "Cleared" : "Awaiting approval", tone: ok ? "text-pulse" : "text-amber", dot: ok ? "bg-pulse" : "bg-amber" },
    { time: "4:00 PM", name: "Production Release", state: ok ? "Ready to deploy" : "Scheduled", tone: ok ? "text-pulse" : "text-muted", dot: ok ? "bg-pulse" : "bg-white/40" },
  ];

  const gates = [
    ["Build Complete", "Passed", true],
    ["Testing", "Passed", true],
    ["Security approval", ok ? "Passed" : "Pending", ok],
  ] as const;

  const deps: { tag: string; tone: "pulse" | "amber" | "aqua"; title: string; text: string }[] = [
    { tag: ok ? "Completed" : "Pending", tone: ok ? "pulse" : "amber", title: "Security Approval", text: ok ? "Approved for this session" : "Required before production release" },
    { tag: "In Progress", tone: "aqua", title: "Vendor API Validation", text: "Integration checks underway" },
    { tag: "Completed", tone: "pulse", title: "UAT Signoff", text: "Acceptance criteria met" },
  ];

  const rows = [
    { name: "Alex", pct: res.assigned ? 86 : 98, tone: res.assigned ? "pulse" : "coral" },
    { name: "Sarah", pct: res.assigned ? 84 : 72, tone: "pulse" },
    { name: "Shreya", pct: 89, tone: "amber" },
  ];

  const sev: { p: string; n: number; color: string; text: string }[] = [
    { p: "P1", n: 0, color: "bg-amber", text: "text-amber" },
    { p: "P2", n: 1, color: "bg-amber", text: "text-amber" },
    { p: "P3", n: 4, color: "bg-aqua", text: "text-aqua" },
    { p: "P4", n: 7, color: "bg-aqua/60", text: "text-aqua" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[30px] font-semibold leading-9 text-ink">Good afternoon, Daniel</h1>
          <p className="mt-2 text-[13px] text-muted">Here’s what needs your attention before the production release.</p>
        </div>
        <PhasePill>Execution mode · 1:30 PM</PhasePill>
      </div>

      <div className="grid gap-4 @3xl:grid-cols-[1.7fr_1fr]">
        <Panel label="Release command center" className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <PanelTitle>Release Command Center</PanelTitle>
              <p className="mt-1 text-[11px] text-muted">PineApp · Production release today</p>
            </div>
            <p className="text-[11px] font-semibold text-pulse">{ok ? "3 of 3 gates cleared" : "2 of 3 gates cleared"}</p>
          </div>
          <ol className="mt-5 grid grid-cols-4 gap-3">
            {steps.map((s) => (
              <li key={s.name} className="min-w-0">
                <p className="text-[11px] text-muted">{s.time}</p>
                <div className="relative my-2 h-px bg-white/15">
                  <span aria-hidden className={cn("absolute -top-[4px] left-0 size-2.5 rounded-full", s.dot)} />
                </div>
                <p className="text-[13px] font-semibold text-ink">{s.name}</p>
                <p className={cn("text-[11px]", s.tone)}>{s.state}</p>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-aqua/25 bg-navy-950/40 px-4 py-3">
            <p className="text-[12px] text-ink">{ok ? "No release blocker · Every gate is cleared for production." : "Release blocker · Security approval must clear before production."}</p>
            <GhostButton className="min-h-10" disabled={ok} onClick={approve}>
              {ok ? "Approval recorded" : "Record demo approval"}
            </GhostButton>
          </div>
        </Panel>

        <Panel label="Deployment confidence" className="p-6">
          <PanelTitle>Deployment Confidence</PanelTitle>
          <p className="mt-3 text-[11px] text-muted">Readiness score</p>
          <div className="mt-2 flex items-center gap-5">
            <ProgressRing value={ok ? 100 : 92} size={104} stroke={9} tone="aqua" label={`Readiness score ${ok ? 100 : 92} percent`}>
              <span className="font-display text-[24px] font-semibold text-ink">{ok ? 100 : 92}%</span>
            </ProgressRing>
            <dl className="min-w-0 flex-1 divide-y divide-white/10 text-[12px]">
              {gates.map(([k, v, pass]) => (
                <div key={k} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <dt className="text-ink">{k}</dt>
                  <dd className={cn("font-semibold", pass ? TEXT_TONE.pulse : TEXT_TONE.amber)}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      </div>

      <Panel label="Dependency tracker" className="p-5">
        <PanelTitle>Dependency Tracker</PanelTitle>
        <ul className="mt-4 grid gap-3 @3xl:grid-cols-3">
          {deps.map((d) => (
            <li key={d.title} className="rounded-xl border border-aqua/25 bg-navy-950/40 p-4">
              <Tag tone={d.tone}>{d.tag}</Tag>
              <p className="mt-3 text-[14px] font-semibold text-ink">{d.title}</p>
              <p className="mt-1 text-[11px] text-muted">{d.text}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-4 @3xl:grid-cols-[1fr_1.5fr]">
        <Panel label="Incident monitoring" className="p-5">
          <PanelTitle>Incident Monitoring</PanelTitle>
          <div className="mt-4 flex items-baseline justify-between text-[11px] text-muted">
            <span>Incident severity</span>
            <span className="font-semibold text-ink">12 total</span>
          </div>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-navy-950/80" role="img" aria-label="12 incidents: P1 0, P2 1, P3 4, P4 7">
            {sev.map((s) => (
              <div key={s.p} className={s.color} style={{ width: `${(s.n / 12) * 100}%` }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-semibold">
            {sev.map((s) => (
              <span key={s.p} className={s.text}>
                {s.p} · {s.n}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] text-muted">MTTR</p>
              <p className="font-display text-[22px] font-semibold text-ink">38 min</p>
            </div>
            <div>
              <p className="text-[11px] text-muted">Active alerts</p>
              <p className="font-display text-[22px] font-semibold text-amber">1</p>
            </div>
          </div>
          <p className="mt-3 rounded-xl border border-aqua/25 bg-navy-950/40 px-3.5 py-2.5 text-[12px] text-ink">P2 · Elevated vendor API latency</p>
          <GhostButton className="mt-3 min-h-10" disabled={res.escalated} onClick={escalate}>
            {res.escalated ? "Escalated to incident lead" : "Escalate to incident lead"}
          </GhostButton>
        </Panel>

        <Panel label="Team delivery progress" className="p-5">
          <PanelTitle>Team Delivery Progress</PanelTitle>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
            <span>Sprint burndown · Stories remaining</span>
            <span className="flex items-center gap-3">
              <span className="text-pulse">Actual</span>
              <span className="text-aqua">— Forecast</span>
            </span>
          </div>
          <div className="mt-3">
            <Burndown />
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-3 text-[11px]">
            {[
              ["Completed stories", "70 / 100"],
              ["Velocity", "34 stories / sprint"],
              ["Forecast completion", "Day 10"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="mt-0.5 text-[13px] font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <TeamBars
        title="Team Support"
        caption="Keep delivery moving"
        rows={rows}
        recommendation={res.assigned ? "Sarah is triaging the API alert." : "Ask Sarah to triage the API alert."}
        detail={res.assigned ? "Alex is back under 90% capacity." : "Sarah has 28% capacity available; Alex is at 98%."}
      />
      <p className="text-[11px] text-muted">{FOOTNOTE}</p>
    </>
  );
}
