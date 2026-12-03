"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  ACTION_FILTERS,
  ACTION_ITEMS,
  FOLLOW_UP,
  RELEASE_PLAN,
  SENTIMENT_AFTERNOON,
  type ActionItem,
} from "./data";
import { SentimentCard } from "./MorningView";
import { Panel, PanelTitle, usePreviewAction } from "./ui";

const prio = {
  High: "border-coral/60 bg-coral/15 text-coral",
  Medium: "border-amber/60 bg-amber/15 text-amber",
  Low: "border-white/10 bg-navy-950/60 text-muted",
} as const;

type Filter = (typeof ACTION_FILTERS)[number];

const matches = (a: ActionItem, f: Filter) => (f === "All" ? true : f === "High priority" ? a.priority === "High" : a.due === "Today");

function FilterMenu({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => root.current && !root.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-pulse/60 bg-pulse/10 px-4 text-[13px] font-semibold text-pulse transition hover:bg-pulse/20"
      >
        <Icon name="filter" size={14} />
        {value === "All" ? "Filter" : value}
        <Icon name="chevron-down" size={13} />
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-xl border border-aqua/40 bg-navy-900 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
          {ACTION_FILTERS.map((f) => (
            <li key={f} role="option" aria-selected={f === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(f);
                  setOpen(false);
                }}
                className={cn("flex w-full items-center justify-between px-3.5 py-2 text-left text-[12px] hover:bg-white/5", f === value ? "text-pulse" : "text-ink")}
              >
                {f}
                {f === value && <Icon name="check" size={13} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ActionItems() {
  const [filter, setFilter] = useState<Filter>("All");
  const preview = usePreviewAction();
  const rows = ACTION_ITEMS.filter((a) => matches(a, filter));

  return (
    <Panel label="Action items requiring attention" className="p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-pulse">Priority follow-ups</p>
          <h2 className="mt-1 font-display text-[18px] font-semibold text-ink">Action Items Requiring Attention</h2>
        </div>
        <FilterMenu value={filter} onChange={setFilter} />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-left">
          <thead>
            <tr className="text-[10px] font-semibold text-muted">
              <th className="px-4 py-2 font-semibold">#</th>
              <th className="py-2 font-semibold">Action item</th>
              <th className="py-2 font-semibold">Description / Details</th>
              <th className="py-2 font-semibold">Task owner</th>
              <th className="py-2 font-semibold">Due date</th>
              <th className="py-2 pr-4 font-semibold">Priority</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="bg-navy-950/60 align-middle [&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl">
                <td className="px-4 py-3.5 text-[11px] font-semibold text-pulse">{a.n}</td>
                <td className="max-w-[170px] py-3.5 pr-3 text-[13px] font-semibold leading-5 text-ink">{a.title}</td>
                <td className="max-w-[260px] py-3.5 pr-4 text-[11px] leading-4 text-muted">{a.detail}</td>
                <td className="py-3.5 pr-3 text-[12px] font-semibold text-ink">{a.owner}</td>
                <td className="py-3.5 pr-3 text-[12px] font-semibold text-ink">{a.due}</td>
                <td className="py-3.5 pr-4">
                  <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", prio[a.priority])}>{a.priority}</span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="rounded-xl bg-navy-950/60 px-4 py-6 text-center text-[12px] text-muted">
                  No action items match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-pulse/25 bg-navy-950/50 p-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-pulse">AI insight</p>
          <p className="mt-1.5 text-[12px] font-semibold text-ink">2 launch-critical actions remain pending. Follow up before end of day.</p>
          <p className="mt-1 text-[11px] text-muted">Suggested priorities based on task context and due dates; confirm with task owners.</p>
        </div>
        <button
          type="button"
          onClick={() => preview("Update Jira")}
          className="inline-flex min-h-11 items-center rounded-xl bg-pulse px-7 text-[13px] font-semibold text-navy-950 transition hover:brightness-110"
        >
          Update Jira
        </button>
      </div>
    </Panel>
  );
}

export function AfternoonView() {
  const preview = usePreviewAction();
  return (
    <>
      <p className="font-display text-[17px] font-semibold text-ink">PineApp Release launch has been approved</p>
      <ActionItems />

      <div className="grid gap-4 @3xl:grid-cols-3">
        <SentimentCard rows={SENTIMENT_AFTERNOON} positive={4} />

        <Panel label="Release plan" className="h-full">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-aqua/30 bg-navy-950/60 text-aqua">
              <Icon name="trend" size={18} />
            </span>
            <PanelTitle>Release plan</PanelTitle>
          </div>
          <ul className="mt-4 divide-y divide-white/5">
            {RELEASE_PLAN.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-3 py-3 text-[12px] text-ink">
                {r.label}
                <span className="rounded-md bg-navy-950/80 px-2 py-0.5 text-[10px] font-semibold text-muted">{r.date}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel label="Outlook follow-up email" className="flex h-full flex-col">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl border border-aqua/30 bg-navy-950/60 text-aqua">
              <Icon name="mail" size={18} />
            </span>
            <div>
              <p className="text-[10px] font-semibold text-aqua">Outlook</p>
              <PanelTitle>Follow-up email</PanelTitle>
            </div>
          </div>
          <dl className="mt-4 flex-1 space-y-3">
            {FOLLOW_UP.map((f) => (
              <div key={f.who} className="grid grid-cols-[88px_1fr] gap-3 text-[11px]">
                <dt className="font-semibold text-ink">{f.who}</dt>
                <dd className="text-muted">{f.what}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => preview("Generate Outlook Follow-Up")}
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-aqua to-pulse px-5 text-[13px] font-semibold text-navy-950 transition hover:brightness-110"
          >
            <Icon name="sparkle" size={15} />
            Generate Outlook Follow-Up
          </button>
        </Panel>
      </div>
    </>
  );
}
