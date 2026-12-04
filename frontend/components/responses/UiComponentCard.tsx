"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Chip";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * `ui_component` — structured JSON the voice agent sends through the `show_ui` tool while it speaks.
 * The backend has already validated and clipped it; this still reads every field defensively, so a malformed payload
 * renders less, never crashes. Three layouts: schedule (time + title), list (owner / due / status), summary (metrics).
 */

type UiTone = "good" | "warn" | "bad" | "info";
type UiItem = { title: string; subtitle?: string; time?: string; status?: string; tone?: UiTone; owner?: string; due?: string; tag?: string };
type UiMetric = { label: string; value: string; tone?: UiTone };
type UiData = { type?: string; title?: string; subtitle?: string; note?: string; items?: unknown; metrics?: unknown };

const TONE_TEXT: Record<UiTone, string> = { good: "text-pulse", warn: "text-amber", bad: "text-coral", info: "text-aqua" };
const TONE_PILL: Record<UiTone, string> = { good: "bg-pulse/15 text-pulse", warn: "bg-amber/15 text-amber", bad: "bg-coral/15 text-coral", info: "bg-aqua/15 text-aqua" };
const TONE_BAR: Record<UiTone, string> = { good: "bg-pulse", warn: "bg-amber", bad: "bg-coral", info: "bg-aqua" };

const HEAD_ICON: Record<string, IconName> = { schedule: "calendar", list: "list", summary: "bars" };
const HEAD_LABEL: Record<string, string> = { schedule: "Schedule", list: "Pine Pal", summary: "Summary" };

const tone = (v: unknown): UiTone => (v === "good" || v === "warn" || v === "bad" ? v : "info");
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);

function items(raw: unknown): UiItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => ({
      title: str(r.title) ?? "",
      subtitle: str(r.subtitle),
      time: str(r.time),
      status: str(r.status),
      tone: r.tone === undefined ? undefined : tone(r.tone),
      owner: str(r.owner),
      due: str(r.due),
      tag: str(r.tag),
    }))
    .filter((i) => i.title);
}

function metrics(raw: unknown): UiMetric[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => ({ label: str(r.label) ?? "", value: str(r.value) ?? "", tone: r.tone === undefined ? undefined : tone(r.tone) }))
    .filter((m) => m.label && m.value);
}

export function UiComponentCard({ data }: { data: UiData }) {
  const kind = data.type === "schedule" || data.type === "summary" ? data.type : "list";
  const rows = items(data.items);
  const stats = metrics(data.metrics);

  // Fade the card in as it lands, so a live answer feels like it is being put together.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <Card as="article" className={cn("p-0 transition duration-300", shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>
      <header className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-teal-600/60 bg-navy-950/50 text-aqua">
          <Icon name={HEAD_ICON[kind]} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-aqua">{HEAD_LABEL[kind]}</p>
          <h3 className="truncate font-display text-[16px] font-semibold leading-6">{str(data.title) ?? "Details"}</h3>
          {str(data.subtitle) && <p className="truncate text-[11px] text-muted">{data.subtitle}</p>}
        </div>
        {rows.length > 0 && <Tag>{rows.length}</Tag>}
      </header>

      <div className="space-y-4 px-5 py-4">
        {stats.length > 0 && (
          <ul className={cn("grid gap-2.5", stats.length === 1 ? "grid-cols-1" : stats.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
            {stats.map((m) => (
              <li key={m.label} className="min-w-0 rounded-xl border border-white/10 bg-navy-950/40 p-3">
                <p className={cn("break-words font-display text-[20px] font-semibold leading-6", TONE_TEXT[m.tone ?? "info"])}>{m.value}</p>
                <p className="mt-0.5 text-[11px] text-muted">{m.label}</p>
              </li>
            ))}
          </ul>
        )}

        {rows.length > 0 && kind === "schedule" && (
          <ul className="divide-y divide-white/5">
            {rows.map((r, i) => (
              <li key={`${r.time}-${r.title}-${i}`} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="w-[72px] shrink-0 font-display text-[13px] font-semibold text-aqua">{r.time ?? "—"}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-ink">{r.title}</p>
                  {r.subtitle && <p className="text-[11px] text-muted">{r.subtitle}</p>}
                </div>
                {r.status && <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold", TONE_PILL[r.tone ?? "info"])}>{r.status}</span>}
              </li>
            ))}
          </ul>
        )}

        {rows.length > 0 && kind !== "schedule" && (
          <ul className="space-y-2.5">
            {rows.map((r, i) => (
              <li key={`${r.title}-${i}`} className="relative overflow-hidden rounded-xl border border-white/10 bg-navy-950/40 py-3 pl-4 pr-3">
                <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", TONE_BAR[r.tone ?? "info"])} />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink">{r.title}</p>
                    {r.subtitle && <p className="mt-0.5 text-[12px] leading-5 text-muted">{r.subtitle}</p>}
                  </div>
                  {r.status && <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold", TONE_PILL[r.tone ?? "info"])}>{r.status}</span>}
                </div>
                {(r.owner || r.due || r.tag) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.owner && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
                        <Icon name="users" size={11} />
                        {r.owner}
                      </span>
                    )}
                    {r.due && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
                        <Icon name="calendar" size={11} />
                        {r.due}
                      </span>
                    )}
                    {r.tag && <span className="rounded-full bg-aqua/15 px-2.5 py-1 text-[11px] font-semibold text-aqua">{r.tag}</span>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {str(data.note) && <p className="text-[11px] leading-4 text-muted">{data.note}</p>}
      </div>
    </Card>
  );
}
