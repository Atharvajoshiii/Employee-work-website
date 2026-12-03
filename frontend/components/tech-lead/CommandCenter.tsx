"use client";

import { useState, type ReactNode } from "react";
import { OutlineButton, Panel, PanelTitle } from "@/components/product-owner/ui";
import { useToast } from "@/components/providers/ToastProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProgressRing } from "@/components/ui/Progress";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";
import { Eyebrow, TEXT_TONE } from "./MorningView";

/** Session-only state for the release command center. Real gates come from Jira / ServiceNow later. */
export type Res = { vendor: boolean; security: boolean; data: boolean; reassigned: boolean; deployed: ReleaseId[] };
export const NO_RES: Res = { vendor: false, security: false, data: false, reassigned: false, deployed: [] };

type ReleaseId = "pineapp" | "impact" | "apex";
type Blocker = "vendor" | "security" | "data";

const BLOCKERS: { key: Blocker; title: string; owner: string; release: string; severity: "High" | "Medium"; kind: string; impact: string; action: string; dep: string; depTag: string }[] = [
  { key: "vendor", title: "Vendor API recovery unverified", owner: "Alex", release: "PineApp", severity: "High", kind: "Release blocker", impact: "Booking flow may fail after deployment.", action: "Validate recovery evidence", dep: "Validation blocked", depTag: "coral" },
  { key: "security", title: "Security sign-off missing", owner: "Shreya", release: "PineApp", severity: "High", kind: "Release blocker", impact: "Change policy blocks the PineApp production gate.", action: "Record security approval", dep: "Approval pending", depTag: "amber" },
  { key: "data", title: "Data agreement not approved", owner: "Priya", release: "Impact AI", severity: "Medium", kind: "Approval risk", impact: "Impact AI cannot use the production data feed.", action: "Record data approval", dep: "Approval pending", depTag: "amber" },
];

const TAG: Record<string, string> = {
  coral: "border-coral/50 bg-coral/10 text-coral",
  amber: "border-amber/50 bg-amber/10 text-amber",
  pulse: "border-pulse/50 bg-pulse/10 text-pulse",
};

function Tag({ tone, children }: { tone: "coral" | "amber" | "pulse"; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", TAG[tone])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

function GhostButton({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-9 items-center justify-center rounded-full border border-pulse/50 px-4 text-[11px] font-semibold text-pulse transition hover:bg-pulse/10 disabled:border-white/10 disabled:text-muted disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

export function CommandCenter({ res, setRes, phase = "morning" }: { res: Res; setRes: (fn: (r: Res) => Res) => void; phase?: "morning" | "afternoon" | "evening" }) {
  const evening = phase === "evening";
  const toast = useToast();
  const [selected, setSelected] = useState<ReleaseId>("pineapp");

  const done = (k: Blocker) => res[k];
  const open = BLOCKERS.filter((b) => !done(b.key));
  const resolved = BLOCKERS.length - open.length;
  const pendingApprovals = (res.security ? 0 : 1) + (res.data ? 0 : 1);

  const readiness = 70 + resolved * 10;
  const confidence = readiness - (res.vendor ? 0 : 10) - (res.reassigned ? 0 : 5);

  const releases = {
    pineapp: {
      id: "pineapp" as const, name: "PineApp", version: "v2.8.0 · CHG-1042", window: "Today · 4:00–4:30 PM",
      gates: [
        { name: "Build verification", owner: "Alex", ok: true },
        { name: "UAT sign-off", owner: "Emma", ok: true },
        { name: "Security approval", owner: "Shreya", ok: res.security },
        { name: "Vendor API validation", owner: "Alex", ok: res.vendor },
      ],
    },
    impact: {
      id: "impact" as const, name: "Impact AI", version: "v1.4.2 · CHG-1043", window: "Today · 3:00–3:30 PM",
      gates: [
        { name: "Build verification", owner: "Noah", ok: true },
        { name: "Model validation", owner: "Emma", ok: true },
        { name: "Data authorization", owner: "Priya", ok: res.data },
      ],
    },
    apex: {
      id: "apex" as const, name: "Apex", version: "v3.2.1 · CHG-1041", window: "Today · 9:00–9:30 AM",
      gates: [
        { name: "Build verification", owner: "Alex", ok: true },
        { name: "UAT sign-off", owner: "Emma", ok: true },
        { name: "Security approval", owner: "Shreya", ok: true },
      ],
    },
  };
  const view = (id: ReleaseId) => {
    const r = releases[id];
    const cleared = r.gates.filter((g) => g.ok).length;
    const remaining = r.gates.length - cleared;
    const deployed = id === "apex" || res.deployed.includes(id);
    return { ...r, cleared, remaining, deployed, pct: Math.round((cleared / r.gates.length) * 100), status: deployed ? "Deployed" : remaining ? "Blocked" : "Ready" };
  };
  const list = (["pineapp", "impact", "apex"] as const).map(view);
  const cur = view(selected);
  const go = cur.status === "Ready";

  const clear = (k: Blocker) => {
    setRes((r) => ({ ...r, [k]: true }));
    const b = BLOCKERS.find((x) => x.key === k)!;
    toast.show(`“${b.action}” recorded for this session. No external system was contacted.`);
  };
  const escalate = () => toast.show("Escalation to the release lead is a preview action. Nothing was sent.");
  const nextBlocker = open[0];

  const owners = [
    { name: "Alex", pct: res.reassigned ? 92 : 112, note: "Vendor recovery + PineApp deployment · 1 blocked release task", label: res.reassigned ? "Within capacity" : "Overloaded", tone: res.reassigned ? "pulse" : "coral" },
    { name: "Sarah", pct: res.reassigned ? 92 : 72, note: "Available for release triage · 0 blocked release tasks", label: "Within capacity", tone: "pulse" },
    { name: "Shreya", pct: 89, note: "Security gate evidence review · 1 blocked release task", label: res.security ? "Within capacity" : "Blocked work", tone: res.security ? "pulse" : "amber" },
  ] as const;

  const completed = ["Apex", ...(["pineapp", "impact"] as const).filter((i) => res.deployed.includes(i)).map((i) => releases[i].name)];
  const notDeployed = (["pineapp", "impact"] as const).filter((i) => !res.deployed.includes(i)).map((i) => releases[i].name);
  const pine = view("pineapp");
  const pineSummary = pine.deployed ? "deployed." : pine.remaining ? `NO-GO — ${pine.remaining} required gate${pine.remaining > 1 ? "s" : ""} remain${pine.remaining > 1 ? "" : "s"}${res.reassigned ? "." : "; the recovery owner is overloaded."}` : "GO — every required gate is cleared.";
  const summary = `${completed.length} of 3 releases completed: ${completed.join(", ")}.${notDeployed.length ? ` ${notDeployed.length} ${evening ? "delayed" : "not yet deployed"}: ${notDeployed.join(", ")}.` : ""} ${open.length} active blocker${open.length === 1 ? "" : "s"}, ${pendingApprovals} pending approval${pendingApprovals === 1 ? "" : "s"}.${nextBlocker ? ` Next: ${nextBlocker.title} (${nextBlocker.owner}).` : " Nothing is blocking the window."}`;
  const advisor = evening ? `${summary}${open.length ? " Prepare a named-owner handoff before signing off." : ""}` : `PineApp: ${pineSummary} ${summary}`;

  const saveLocal = (key: string, text: string, message: string) => {
    try {
      window.localStorage.setItem(key, JSON.stringify({ savedAt: new Date().toISOString(), text }));
      toast.show(message);
    } catch {
      toast.show("Could not save a local copy in this browser. Nothing was sent.");
    }
  };
  const [draftSaved, setDraftSaved] = useState(false);
  const [handoffSaved, setHandoffSaved] = useState(false);
  const tomorrow = BLOCKERS.filter((b) => !done(b.key));

  const stats: { icon: IconName; value: string; label: string; hint: string; tone: Tone }[] = [
    { icon: "shield", value: `${readiness}%`, label: "Release Readiness Score", hint: `${7 + resolved}/10 required gates cleared`, tone: readiness === 100 ? "pulse" : "amber" },
    { icon: "alert", value: String(open.length), label: "Active Blockers", hint: "Unresolved release-stopping checks", tone: open.length ? "coral" : "pulse" },
    { icon: "check", value: String(pendingApprovals), label: "Pending Approvals", hint: "Security sign-off · Data authorization", tone: pendingApprovals ? "amber" : "pulse" },
    { icon: "target", value: `${confidence}%`, label: "Deployment Confidence", hint: "Gate score minus incident / owner risk", tone: confidence === 100 ? "pulse" : "amber" },
  ];

  return (
    <>
      <Panel label="Release command center" className="p-6">
        <div className="grid gap-6 @3xl:grid-cols-[1fr_1.4fr] @3xl:items-center">
          <div>
            <Eyebrow>Tech Lead / Release Command Center</Eyebrow>
            <h2 className="mt-3 font-display text-[28px] font-semibold leading-9 text-ink">{phase === "morning" ? "Good morning" : phase === "afternoon" ? "Good afternoon" : "Good evening"}, Daniel</h2>
            <p className="mt-3 text-[12px] text-muted">
              {phase === "morning"
                ? "Identify blockers. Assign owners. Protect the release window."
                : phase === "afternoon"
                  ? "Execution review · 1:30 PM · Decide whether production can proceed."
                  : "Release closeout · 4:30 PM · Carry risk forward with clear ownership."}
            </p>
            <OutlineButton className="mt-5" icon="chevron-right" onClick={() => document.getElementById("tl-decision")?.scrollIntoView({ behavior: "smooth", block: "center" })}>
              Review release decision
            </OutlineButton>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <li key={s.label} className="flex gap-3 rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy-950/60 text-muted">
                  <Icon name={s.icon} size={14} />
                </span>
                <div className="min-w-0">
                  <p className={cn("font-display text-[24px] font-semibold leading-7", TEXT_TONE[s.tone] ?? "text-ink")}>{s.value}</p>
                  <p className="mt-1 text-[11px] font-semibold text-ink">{s.label}</p>
                  <p className="text-[10px] text-muted">{s.hint}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      <section aria-label="Release portfolio status" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-ink">{evening ? "Release Outcomes · Completed vs Delayed" : "Release Portfolio Status"}</h2>
          <p className="text-[11px] text-muted">
            {evening ? `${list.filter((r) => r.deployed).length} completed · ${list.filter((r) => !r.deployed).length} delayed / held` : "Select a release to review its deployment decision"}
          </p>
        </div>
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {list.map((r) => {
            const tone: Tone = r.status === "Blocked" ? "coral" : "pulse";
            return (
              <li key={r.id}>
                <div className={cn("flex h-full flex-col rounded-2xl border bg-linear-to-br from-navy-800/80 to-navy-900/80 p-5", selected === r.id ? "border-pulse/70 shadow-[0_0_24px_rgba(126,226,155,0.12)]" : "border-aqua/25")}>
                  <div className="flex items-center gap-4">
                    <ProgressRing value={r.pct} size={60} stroke={6} tone={tone} label={`${r.name} ${r.pct} percent of gates cleared`}>
                      <span className="text-[12px] font-bold text-ink">{r.pct}%</span>
                    </ProgressRing>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-ink">{r.name}</p>
                      <p className="text-[10px] text-muted">{r.version}</p>
                      <div className="mt-1.5">
                        <Tag tone={r.status === "Blocked" ? "coral" : "pulse"}>{evening && r.status === "Blocked" ? "Delayed / held" : r.status}</Tag>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-ink">
                    <span>
                      <b className={r.remaining ? "text-coral" : "text-pulse"}>{r.remaining}</b> blocker{r.remaining === 1 ? "" : "s"}
                    </span>
                    <span>
                      <b>{r.remaining}</b> remaining gate{r.remaining === 1 ? "" : "s"}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] text-muted">Window · {r.window}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(r.id)}
                    className="mt-4 min-h-10 rounded-full border border-pulse/50 text-[11px] font-semibold text-pulse transition hover:bg-pulse/10"
                  >
                    {selected === r.id ? "Review selected release" : `Review ${r.name}`}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div id="tl-decision" className="grid scroll-mt-24 gap-4 @3xl:grid-cols-[1.6fr_1fr]">
        <Panel label="Go or no-go decision">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-aqua">Go / No-Go decision · {cur.name}</p>
              <h3 className="mt-1 font-display text-[22px] font-semibold text-ink">{cur.deployed ? "DEPLOYED · Release complete" : go ? "GO · Clear to deploy" : "NO-GO · Hold deployment"}</h3>
            </div>
            <Tag tone={cur.remaining ? "coral" : "pulse"}>{cur.remaining} gate{cur.remaining === 1 ? "" : "s"} outstanding</Tag>
          </div>
          <p className="mt-3 text-[12px] leading-5 text-muted">
            {cur.deployed
              ? "Released inside the window. Keep watching the release checks."
              : go
                ? "Every required gate is cleared. Daniel confirms the deployment."
                : "Do not proceed until every required gate is cleared and the recovery owner has capacity."}
          </p>
          <ul className="mt-4 grid gap-3 @2xl:grid-cols-2">
            {cur.gates.map((g) => (
              <li key={g.name} className={cn("rounded-xl border border-l-4 bg-navy-950/40 p-3.5", g.ok ? "border-pulse/30 border-l-pulse" : "border-coral/30 border-l-coral")}>
                <Tag tone={g.ok ? "pulse" : "coral"}>{g.ok ? "Cleared" : "Blocked"}</Tag>
                <p className="mt-2 text-[13px] font-semibold text-ink">{g.name}</p>
                <p className="text-[11px] text-muted">Owner · {g.owner}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 h-1.5 rounded-full bg-white/10" role="progressbar" aria-valuenow={cur.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Gates cleared">
            <div className="h-full rounded-full bg-pulse" style={{ width: `${cur.pct}%` }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <GhostButton
              disabled={!go}
              onClick={() => {
                setRes((r) => ({ ...r, deployed: [...r.deployed, selected] }));
                toast.show(`${cur.name} marked deployed for this session. Nothing was released.`);
              }}
            >
              Record demo deployment
            </GhostButton>
            <GhostButton onClick={() => toast.show("Hold decision recorded for this session only.")}>Record hold decision</GhostButton>
          </div>
          <p className="mt-3 text-[11px] text-muted">Daniel retains the decision. Pine Pal never bypasses required gates.</p>
        </Panel>

        <Panel label="Deployment confidence" className="flex flex-col">
          <PanelTitle>Deployment Confidence</PanelTitle>
          <p className={cn("mt-3 font-display text-[40px] font-semibold leading-none", confidence === 100 ? "text-pulse" : "text-amber")}>{confidence}%</p>
          <p className="mt-2 text-[11px] text-muted">Portfolio-wide decision support, not a guarantee.</p>
          <dl className="mt-4 flex-1 divide-y divide-white/10 text-[11px]">
            {[
              ["Required evidence", `${readiness}% gate completion`],
              ["Active incident penalty", res.vendor ? "0 points · Vendor API recovered" : "−10 points · Vendor API"],
              ["Owner execution penalty", res.reassigned ? "0 points · Alex within capacity" : "−5 points · Alex overloaded"],
            ].map(([k, v]) => (
              <div key={k} className="py-2.5">
                <dt className="font-semibold text-ink">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          <GhostButton disabled={!nextBlocker} onClick={() => nextBlocker && clear(nextBlocker.key)}>
            {nextBlocker ? "Clear the next blocker" : "All blockers cleared"}
          </GhostButton>
        </Panel>
      </div>

      <section aria-label="Immediate release actions" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-ink">{evening ? "Outstanding Release Actions" : "Immediate Release Actions"}</h2>
          <p className="text-[11px] text-muted">Ranked by severity · Owner · Impact · Next action</p>
        </div>
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {BLOCKERS.map((b, i) => (
            <li key={b.key} className={cn("flex flex-col rounded-2xl border border-t-4 bg-navy-900/60 p-4", done(b.key) ? "border-pulse/30 border-t-pulse" : b.severity === "High" ? "border-aqua/25 border-t-coral" : "border-aqua/25 border-t-amber")}>
              <div className="flex items-center justify-between">
                {done(b.key) ? <Tag tone="pulse">Resolved</Tag> : <Tag tone={b.severity === "High" ? "coral" : "amber"}>{b.severity} · {b.kind}</Tag>}
                <span className="text-[11px] text-muted">0{i + 1}</span>
              </div>
              <p className="mt-3 text-[14px] font-semibold text-ink">{b.title}</p>
              <p className="mt-1 text-[11px] text-muted">
                Owner · <b className="text-ink">{b.owner}</b>
              </p>
              <p className="mt-2 flex-1 text-[11px] leading-4 text-muted">{b.impact}</p>
              <div className="mt-3 flex flex-col gap-2">
                <GhostButton disabled={done(b.key)} onClick={() => clear(b.key)}>
                  {done(b.key) ? "Recorded" : b.action}
                </GhostButton>
                <GhostButton onClick={escalate}>Escalate to release lead</GhostButton>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Panel label="Dependency risks and remaining work">
        <PanelTitle>{evening ? "Tomorrow’s Approval & Dependency Risks" : "Dependency Risks & Remaining Work"}</PanelTitle>
        <ul className="mt-4 grid gap-3 @3xl:grid-cols-3">
          {BLOCKERS.map((b) => (
            <li key={b.key} className="flex flex-col rounded-xl border border-white/10 bg-navy-950/40 p-4">
              {done(b.key) ? <Tag tone="pulse">Resolved</Tag> : <Tag tone={b.depTag as "coral" | "amber"}>{b.dep}</Tag>}
              <p className="mt-3 text-[13px] font-semibold text-ink">{b.title}</p>
              <p className="text-[11px] text-muted">
                {b.release} · {b.owner}
              </p>
              <p className="mt-2 flex-1 text-[11px] text-muted">{b.impact}</p>
              <div className="mt-3">
                <GhostButton disabled={done(b.key)} onClick={() => clear(b.key)}>
                  {done(b.key) ? "Recorded" : b.action}
                </GhostButton>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {!evening && (
      <section aria-label="Release-critical systems" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-ink">{phase === "morning" ? "Release-Critical Systems" : "Active Release Incidents"}</h2>
          <p className="text-[11px] text-muted">Deployment impact and required verification — not general uptime</p>
        </div>
        <ul className="grid gap-4 @3xl:grid-cols-3">
          {[
            {
              name: "Vendor / Appointment API",
              owner: "Alex",
              ok: res.vendor,
              text: res.vendor ? "P2 · Recovery evidence validated. Booking transactions are cleared for deployment." : "P2 · Recovery evidence missing. Booking transactions are a deployment dependency.",
              action: res.vendor ? "Review release checks" : "Validate recovery evidence",
              run: () => (res.vendor ? toast.show("Release checks are sample data. Nothing was changed.") : clear("vendor")),
            },
            { name: "Employee Auth", owner: "Noah", ok: true, text: "Authentication smoke tests passed. Preserve the verified build; rerun checks after deployment.", action: "Review release checks", run: () => toast.show("Release checks are sample data. Nothing was changed.") },
            { name: "Notifications", owner: "Emma", ok: true, text: "Delivery smoke tests passed. Watch the notification queue during the release window.", action: "Review release checks", run: () => toast.show("Release checks are sample data. Nothing was changed.") },
          ].map((s) => (
            <li key={s.name} className="flex flex-col rounded-2xl border border-aqua/25 bg-navy-900/60 p-4">
              <Tag tone={s.ok ? "pulse" : "coral"}>{s.ok ? "Release check passed" : "Deployment at risk"}</Tag>
              <p className="mt-3 text-[14px] font-semibold text-ink">{s.name}</p>
              <p className="text-[11px] text-muted">Owner · {s.owner}</p>
              <p className="mt-2 flex-1 text-[11px] leading-4 text-muted">{s.text}</p>
              <div className="mt-3">
                <GhostButton onClick={s.run}>{s.action}</GhostButton>
              </div>
            </li>
          ))}
        </ul>
      </section>
      )}

      <Panel label="Delivery risk by owner">
        <PanelTitle>Delivery Risk by Owner</PanelTitle>
        <div className="mt-4 grid gap-5 @3xl:grid-cols-[1.5fr_1fr]">
          <ul className="divide-y divide-white/10">
            {owners.map((o) => (
              <li key={o.name} className="py-3 first:pt-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px] font-semibold text-ink">{o.name}</p>
                  <Tag tone={o.tone}>
                    {o.pct}% · {o.label}
                  </Tag>
                </div>
                <p className="mt-1 text-[11px] text-muted">{o.note}</p>
                <div className="mt-2 h-1.5 rounded-full bg-white/10" role="progressbar" aria-valuenow={o.pct} aria-valuemin={0} aria-valuemax={125} aria-label={`${o.name} workload`}>
                  <div className={cn("h-full rounded-full", o.tone === "coral" ? "bg-coral" : o.tone === "amber" ? "bg-amber" : "bg-pulse")} style={{ width: `${(o.pct / 125) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Next-best owner action</p>
            <p className="mt-2 text-[14px] font-semibold text-ink">{res.reassigned ? "Alex’s release focus is protected" : "Protect Alex’s release focus"}</p>
            <p className="mt-2 text-[11px] leading-5 text-muted">
              {res.reassigned ? "20 points of validation work now sit with Sarah. Both owners are inside capacity for the deployment window." : "Alex is 12 points over capacity. Move 20 points of validation work to Sarah before the deployment window."}
            </p>
            <div className="mt-3">
              <GhostButton
                disabled={res.reassigned}
                onClick={() => {
                  setRes((r) => ({ ...r, reassigned: true }));
                  toast.show("Validation work moved to Sarah for this session. Jira was not changed.");
                }}
              >
                {res.reassigned ? "Reassigned to Sarah" : "Reassign validation to Sarah"}
              </GhostButton>
            </div>
            <p className="mt-3 text-[10px] text-muted">Workload scale · 0–125%</p>
          </div>
        </div>
      </Panel>

      <Panel label="Pine Pal release advisor">
        <PanelTitle>Pine Pal / AI Release Advisor</PanelTitle>
        <p className="mt-3 flex gap-2.5 text-[12px] leading-5 text-ink">
          <Icon name="sparkle" size={16} className="mt-0.5 shrink-0 text-pulse" />
          {advisor}
        </p>
        <ul className="mt-4 grid gap-3 @3xl:grid-cols-3">
          <li className="flex flex-col rounded-xl border border-white/10 bg-navy-950/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Recommendation</p>
            <p className="mt-2 text-[14px] font-semibold text-ink">{pine.deployed ? "PineApp is deployed" : pine.remaining ? "Hold PineApp" : "Deploy PineApp"}</p>
            <p className="mt-1 flex-1 text-[11px] leading-4 text-muted">Do not use the readiness score to bypass any required gate.</p>
            <div className="mt-3">
              <GhostButton onClick={() => document.getElementById("tl-decision")?.scrollIntoView({ behavior: "smooth", block: "center" })}>Review decision</GhostButton>
            </div>
          </li>
          <li className="flex flex-col rounded-xl border border-white/10 bg-navy-950/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Escalation</p>
            <p className="mt-2 text-[14px] font-semibold text-ink">{nextBlocker ? nextBlocker.title : "No open escalations"}</p>
            <p className="mt-1 flex-1 text-[11px] leading-4 text-muted">{nextBlocker ? `Owner: ${nextBlocker.owner}. ${nextBlocker.impact}` : "Every release-stopping check is cleared."}</p>
            <div className="mt-3">
              <GhostButton disabled={!nextBlocker} onClick={escalate}>
                Record escalation
              </GhostButton>
            </div>
          </li>
          <li className="flex flex-col rounded-xl border border-white/10 bg-navy-950/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-aqua">Next-best action</p>
            <p className="mt-2 text-[14px] font-semibold text-ink">{evening ? "Prepare tomorrow’s handoff" : "Reduce owner execution risk"}</p>
            <p className="mt-1 flex-1 text-[11px] leading-4 text-muted">
              {evening ? "Keep unresolved approvals and validation tasks with named owners." : "Prioritize the next blocking action, not a general health check."}
            </p>
            <div className="mt-3">
              {evening ? (
                <GhostButton
                  onClick={() => {
                    saveLocal("tl-release-handoff", tomorrow.map((b) => `${b.action} — ${b.owner}`).join("\n"), "Handoff copy saved on this device. Nothing was sent.");
                    setHandoffSaved(true);
                  }}
                >
                  {handoffSaved ? "Handoff saved locally" : "Prepare handoff"}
                </GhostButton>
              ) : (
                <GhostButton
                  disabled={res.reassigned}
                  onClick={() => {
                    setRes((r) => ({ ...r, reassigned: true }));
                    toast.show("Validation work moved to Sarah for this session. Jira was not changed.");
                  }}
                >
                  {res.reassigned ? "Reassigned" : "Reassign validation"}
                </GhostButton>
              )}
            </div>
          </li>
        </ul>
        <p className="mt-4 text-[10px] text-muted">Scripted advisor · Recommendations are derived from this demo’s gate, dependency, incident, and owner state.</p>
      </Panel>

      {evening && (
        <div className="grid gap-4 @3xl:grid-cols-2">
          <Panel label="AI-generated leadership summary" className="flex flex-col">
            <PanelTitle>AI-Generated Leadership Summary</PanelTitle>
            <div className="mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber">
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {open.length ? "Release exceptions require attention" : "No release exceptions"}
              </span>
            </div>
            <p className="mt-4 text-[13px] leading-5 text-ink">{summary}</p>
            <p className="mt-4 text-[11px] leading-5 text-muted">
              Business impact: Unresolved release gates may delay planned production capability. Do not treat held releases as completed.
            </p>
            <div className="mt-4">
              <GhostButton
                onClick={() => {
                  saveLocal("tl-leadership-draft", `${summary}\nBusiness impact: Unresolved release gates may delay planned production capability.`, "Leadership draft saved on this device. Nothing was sent.");
                  setDraftSaved(true);
                }}
              >
                {draftSaved ? "Draft saved locally" : "Prepare leadership draft"}
              </GhostButton>
            </div>
            <p className="mt-3 text-[11px] text-muted">Review-only draft. No email or external message is sent.</p>
          </Panel>

          <Panel label="Prioritized actions for tomorrow" className="flex flex-col">
            <PanelTitle>Prioritized Actions for Tomorrow</PanelTitle>
            <div className="mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber">
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {tomorrow.length ? "Owner handoff needed" : "Nothing to hand off"}
              </span>
            </div>
            <ol className="mt-4 space-y-3">
              {tomorrow.map((b, i) => (
                <li key={b.key} className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
                  <p className="text-[13px] font-semibold text-ink">
                    <span className="mr-2 text-amber">0{i + 1}</span>
                    {b.action}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">{b.owner} · First release review, 9:00 AM</p>
                  <p className="text-[11px] text-muted">{b.impact}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex-1 text-[11px] leading-5 text-muted">
              {tomorrow.length ? "Then confirm new release windows for PineApp and Impact AI before communicating a deployment commitment." : "Every release-stopping check is cleared. Confirm the remaining release windows with the team."}
            </p>
            <div className="mt-4">
              <GhostButton
                onClick={() => {
                  saveLocal("tl-release-handoff", tomorrow.map((b) => `${b.action} — ${b.owner}`).join("\n"), "Handoff copy saved on this device. Nothing was sent.");
                  setHandoffSaved(true);
                }}
              >
                {handoffSaved ? "Handoff saved locally" : "Prepare local handoff"}
              </GhostButton>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}
