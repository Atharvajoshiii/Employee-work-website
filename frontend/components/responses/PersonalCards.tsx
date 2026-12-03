"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { messageOf } from "@/lib/api/client";
import { formatStamp } from "@/lib/format";
import { EmptyResult } from "./ResponseFrame";

export type Note = { id: string; title: string; body: string; created_at: string; updated_at: string };
export type Reminder = { id: string; title: string; due_at: string; details: string | null; completed_at: string | null };

/** `personal_result` → "note" / "notes" */
export function NotesCard({ notes, query }: { notes: Note[]; query?: string }) {
  return (
    <Card as="article">
      <CardHeader icon="file" tone="amber" eyebrow="Notes" eyebrowTone="amber" title={query ? `Notes matching “${query}”` : notes.length === 1 ? notes[0].title : "Your notes"} />
      {notes.length === 0 ? (
        <EmptyResult message="No notes found." />
      ) : (
        <ul className="mt-4 divide-y divide-white/5">
          {notes.map((n) => (
            <li key={n.id} className="py-3 first:pt-0 last:pb-0">
              {notes.length > 1 && <p className="text-[13px] font-semibold">{n.title}</p>}
              <p className="mt-0.5 whitespace-pre-line text-[13px] leading-5 text-muted">{n.body}</p>
              <p className="mt-1 text-[11px] text-muted/70">Updated {formatStamp(n.updated_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** `personal_result` → "reminder" / "reminders". `onComplete` performs the real call. */
export function RemindersCard({ reminders, onComplete }: { reminders: Reminder[]; onComplete?: (id: string) => Promise<void> }) {
  const [done, setDone] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const complete = async (id: string) => {
    setError(null);
    try {
      await onComplete?.(id);
      setDone((d) => [...d, id]);
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <Card as="article">
      <CardHeader icon="timer" tone="pulse" eyebrow="Reminders" eyebrowTone="pulse" title={reminders.length === 1 ? reminders[0].title : "Your reminders"} />
      {reminders.length === 0 ? (
        <EmptyResult message="No active reminders." />
      ) : (
        <ul className="mt-4 divide-y divide-white/5">
          {reminders.map((r) => {
            const finished = Boolean(r.completed_at) || done.includes(r.id);
            return (
              <li key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-label={finished ? `${r.title} completed` : `Complete ${r.title}`}
                  disabled={finished}
                  onClick={() => complete(r.id)}
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-pulse/60 text-pulse transition hover:bg-pulse/15 disabled:bg-pulse/20"
                >
                  {finished && <Icon name="check" size={14} strokeWidth={2.5} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={finished ? "text-[13px] text-muted line-through" : "text-[13px] font-medium"}>{r.title}</p>
                  {r.details && <p className="truncate text-[11px] text-muted">{r.details}</p>}
                </div>
                <Tag tone="muted" className="shrink-0">
                  {formatStamp(r.due_at)}
                </Tag>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-3 text-xs text-coral">
          {error}
        </p>
      )}
    </Card>
  );
}
