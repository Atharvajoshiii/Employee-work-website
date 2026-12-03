"use client";

import { Panel, PanelTitle } from "@/components/product-owner/ui";
import { cn } from "@/lib/cn";

/** Small shared pieces for the Tech Lead views. The morning itself lives in CommandCenter.tsx. */
export const TEXT_TONE: Record<string, string> = { pulse: "text-pulse", amber: "text-amber", coral: "text-coral", aqua: "text-aqua" };
export const BG_TONE: Record<string, string> = { pulse: "bg-pulse", amber: "bg-amber", coral: "bg-coral", aqua: "bg-aqua" };

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[10px] font-bold uppercase tracking-[0.14em] text-aqua", className)}>{children}</p>;
}

export function TeamBars({ title, caption, recommendation, rows }: { title: string; caption: string; recommendation: string; rows: readonly { name: string; pct: number; tone: string }[] }) {
  return (
    <Panel label={title} className="flex flex-col">
      <div className="flex items-baseline justify-between gap-2">
        <PanelTitle>{title}</PanelTitle>
        <p className="text-[11px] text-muted">{caption}</p>
      </div>
      <ul className="mt-4 space-y-4">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex items-center justify-between text-[12px] font-semibold">
              <span className="text-ink">{r.name}</span>
              <span className={TEXT_TONE[r.tone]}>{r.pct}%</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.name} capacity`}>
              <div className={cn("h-full rounded-full", BG_TONE[r.tone])} style={{ width: `${r.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-xl border border-pulse/30 bg-pulse/5 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-pulse">Pine Pal recommendation</p>
        <p className="mt-1 text-[12px] leading-5 text-ink">{recommendation}</p>
      </div>
    </Panel>
  );
}
