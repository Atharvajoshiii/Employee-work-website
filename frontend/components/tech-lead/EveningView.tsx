"use client";

import { useState } from "react";
import { Panel, PanelTitle } from "@/components/product-owner/ui";
import { useToast } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/cn";
import { TrendLines } from "./charts";
import type { Res } from "./data";
import { Eyebrow, FOOTNOTE, GhostButton, PhasePill, Tag } from "./MorningView";

const RELEASES = ["PineApp", "Impact AI", "Apex"];

/** Probability × impact grid: open-risk counts per cell (rows high → low, columns low → high). */
const MATRIX: { prob: string; cells: { n: number; tone: string }[] }[] = [
  { prob: "High", cells: [{ n: 0, tone: "" }, { n: 1, tone: "amber" }, { n: 0, tone: "" }] },
  { prob: "Med", cells: [{ n: 0, tone: "" }, { n: 1, tone: "amber" }, { n: 1, tone: "coral" }] },
  { prob: "Low", cells: [{ n: 1, tone: "pulse" }, { n: 0, tone: "" }, { n: 0, tone: "" }] },
];
const CELL: Record<string, string> = {
  amber: "border-amber/50 bg-amber/25 text-ink",
  coral: "border-coral/50 bg-coral/30 text-ink",
  pulse: "border-pulse/50 bg-pulse/20 text-ink",
  "": "border-white/10 bg-navy-950/50 text-muted",
};

const SUMMARY = ["Engineering performance remained stable.", "All 3 releases completed successfully.", "One dependency remains open for tomorrow."];
const PRIORITIES = ["Unblock ImpactAI data agreement", "Review FY27 Apex budget", "Recognize the PineApp team", "Block focus time"];

export function EveningView({ res, setRes }: { res: Res; setRes: (fn: (r: Res) => Res) => void }) {
  const toast = useToast();
  const [share, setShare] = useState(false);

  const saveLocal = (key: string, text: string, message: string) => {
    try {
      window.localStorage.setItem(key, JSON.stringify({ savedAt: new Date().toISOString(), text }));
      toast.show(message);
      return true;
    } catch {
      toast.show("Could not save a local copy in this browser. Nothing was sent.");
      return false;
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow>Evening review</Eyebrow>
          <h1 className="mt-2 font-display text-[30px] font-semibold leading-9 text-ink">Good evening, Daniel</h1>
          <p className="mt-2 text-[13px] text-muted">Review what shipped today and decide what needs attention tomorrow.</p>
        </div>
        <PhasePill tone="aqua">End of day · 4:30 PM</PhasePill>
      </div>

      <section aria-label="Day summary" className="space-y-3">
        <h2 className="font-display text-[15px] font-semibold text-ink">Day Summary</h2>
        <div className="grid gap-4 @3xl:grid-cols-3">
          <Panel label="Releases" className="p-5">
            <PanelTitle>Releases</PanelTitle>
            <p className="mt-4 font-display text-[40px] font-semibold leading-none text-ink">3</p>
            <p className="mt-2 text-[11px] text-muted">All releases completed successfully.</p>
            <ul className="mt-3 space-y-2">
              {RELEASES.map((r) => (
                <li key={r} className="flex items-center justify-between rounded-lg border border-aqua/25 bg-navy-950/40 px-3 py-2 text-[12px]">
                  <span className="text-ink">{r}</span>
                  <span className="font-semibold text-pulse">Succeeded</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel label="Stories delivered" className="flex flex-col p-5">
            <PanelTitle>Stories Delivered</PanelTitle>
            <div className="flex flex-1 flex-col justify-center py-4">
              <p className="font-display text-[44px] font-semibold leading-none text-ink">14</p>
              <p className="mt-3 text-[11px] text-muted">Completed across the engineering teams.</p>
              <p className="text-[11px] text-muted">End-of-day total</p>
            </div>
          </Panel>
          <Panel label="Incidents resolved" className="p-5">
            <PanelTitle>Incidents Resolved</PanelTitle>
            <p className="mt-4 font-display text-[40px] font-semibold leading-none text-ink">2</p>
            <p className="mt-2 text-[11px] text-muted">Service restored on both incidents.</p>
            <ul className="mt-3 space-y-2">
              {["Appointment API", "Vendor API"].map((r) => (
                <li key={r} className="flex items-center justify-between rounded-lg border border-aqua/25 bg-navy-950/40 px-3 py-2 text-[12px]">
                  <span className="text-ink">{r}</span>
                  <span className="font-semibold text-pulse">Service restored</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-muted">Recovery complete</p>
          </Panel>
        </div>
      </section>

      <div className="grid gap-4 @3xl:grid-cols-[1.5fr_1fr]">
        <Panel label="Tomorrow’s risk outlook" className="p-5">
          <div className="flex items-center justify-between gap-2">
            <PanelTitle>Tomorrow’s Risk Outlook</PanelTitle>
            <Tag tone="amber">4 open risks</Tag>
          </div>
          <div className="mt-4 grid gap-4 @4xl:grid-cols-[1fr_1fr]">
            <div className="rounded-xl border border-aqua/25 bg-navy-950/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Probability × Impact</p>
              <div className="mt-3 grid grid-cols-[34px_repeat(3,1fr)] items-center gap-2 text-center text-[10px] text-muted">
                <span>Prob.</span>
                {["Low", "Med", "High"].map((c) => (
                  <span key={c}>{c}</span>
                ))}
                {MATRIX.map((row) => (
                  <MatrixRow key={row.prob} {...row} />
                ))}
              </div>
              <p className="mt-3 text-[10px] text-muted">Numbers show open risks in each cell.</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Priority mitigations</p>
              <ul className="mt-3 space-y-3">
                <li className="rounded-xl border border-coral/40 bg-navy-950/40 p-3.5">
                  <p className="text-[13px] font-semibold text-ink">ImpactAI data agreement</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">Confirm approval before kickoff; escalate if it is still open.</p>
                </li>
                <li className="rounded-xl border border-pulse/40 bg-navy-950/40 p-3.5">
                  <p className="text-[13px] font-semibold text-ink">Apex budget approval</p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">Confirm the approver and decision time by 10 AM.</p>
                </li>
              </ul>
            </div>
          </div>
        </Panel>

        <Panel label="Leadership digest" className="flex flex-col p-5">
          <PanelTitle>Leadership Digest</PanelTitle>
          <div className="mt-3">
            <Tag tone="aqua">AI-generated · Draft</Tag>
          </div>
          <p className="mt-4 text-[13px] font-semibold text-ink">AI Leadership Summary</p>
          <p className="mt-2 space-y-1 text-[12px] leading-5 text-ink">
            {SUMMARY.map((s) => (
              <span key={s} className="block">
                {s}
              </span>
            ))}
          </p>
          <p className="mt-4 rounded-xl border border-aqua/25 bg-navy-950/40 px-3.5 py-2.5 text-[12px] text-ink">Tomorrow: ImpactAI data agreement</p>
          <div className="mt-4">
            <GhostButton
              className="min-h-10"
              disabled={share}
              onClick={() => {
                if (saveLocal("tl-leadership-draft", SUMMARY.join("\n"), "Leadership draft saved on this device. Nothing was sent.")) {
                  setShare(true);
                  setRes((r) => ({ ...r, digest: true }));
                }
              }}
            >
              {share || res.digest ? "Draft prepared" : "Prepare to share with leadership"}
            </GhostButton>
          </div>
          <p className="mt-3 text-[11px] text-muted">Review only. No message is sent.</p>
        </Panel>
      </div>

      <div className="grid gap-4 @3xl:grid-cols-[1.5fr_1fr]">
        <Panel label="Emerging trends" className="p-5">
          <PanelTitle>Emerging Trends</PanelTitle>
          <p className="mt-1 text-[11px] text-muted">Last 7 days · Nov 27–Dec 3</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
            {[
              ["Deployments", "3 / Day", "text-aqua"],
              ["MTTR", "24 Min", "text-ink"],
              ["Lead Time", "18 Hr", "text-aqua"],
              ["Defect Rate", "1.8%", "text-amber"],
            ].map(([k, v, c]) => (
              <li key={k} className="rounded-xl border border-aqua/25 bg-navy-950/40 p-3">
                <p className="text-[11px] font-semibold text-ink">{k}</p>
                <p className={cn("mt-1 font-display text-[16px] font-semibold", c)}>{v}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-wide text-muted">Index · Nov 27 = 100</p>
          <div className="mt-2">
            <TrendLines />
          </div>
          <p className="mt-3 rounded-xl border border-aqua/25 bg-navy-950/40 px-3.5 py-2.5 text-[12px] text-ink">
            <b className="mr-2 text-[10px] uppercase tracking-wide text-aqua">Key signal</b>
            Lead time ended at its lowest point in the seven-day view.
          </p>
        </Panel>

        <Panel label="Tomorrow’s strategic plan" className="flex flex-col p-5">
          <PanelTitle>Tomorrow’s Strategic Plan</PanelTitle>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-wide text-aqua">Priorities</p>
          <ol className="mt-2 space-y-2">
            {PRIORITIES.map((p, i) => (
              <li key={p} className="flex items-center gap-3 rounded-lg border border-aqua/25 bg-navy-950/40 px-3 py-2.5 text-[12px] text-ink">
                <span className={cn("text-[11px] font-bold", ["text-coral", "text-amber", "text-pulse", "text-aqua"][i])}>0{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-wide text-aqua">Leadership session · 3:00 PM</p>
          <div className="mt-2 rounded-xl border border-aqua/25 bg-navy-950/40 p-3.5">
            <p className="text-[13px] font-semibold text-ink">Workforce AI Adoption Planning</p>
            <p className="mt-1 text-[11px] leading-4 text-muted">Discuss enterprise adoption scenarios and investment trade-offs with leadership.</p>
          </div>
          <div className="mt-4">
            <GhostButton
              className="min-h-10"
              disabled={res.focus}
              onClick={() => {
                if (saveLocal("tl-focus-time", "Focus time blocked for tomorrow", "Focus time noted on this device. No calendar was changed.")) setRes((r) => ({ ...r, focus: true }));
              }}
            >
              {res.focus ? "Focus time blocked" : "Block demo focus time"}
            </GhostButton>
          </div>
        </Panel>
      </div>

      <p className="text-[11px] text-muted">{FOOTNOTE}</p>
    </>
  );
}

function MatrixRow({ prob, cells }: { prob: string; cells: { n: number; tone: string }[] }) {
  return (
    <>
      <span>{prob}</span>
      {cells.map((c, i) => (
        <span key={i} className={cn("grid h-9 place-items-center rounded-lg border text-[12px] font-semibold", CELL[c.tone])}>
          {c.n || "–"}
        </span>
      ))}
    </>
  );
}
