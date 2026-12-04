"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bubble } from "@/components/assistant/AssistantPanel";
import { VoicePending } from "@/components/assistant/GenUiReply";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { Task } from "./flow";
import type { Priority } from "./schedule";

const accent: Record<Priority, string> = { High: "bg-coral", Medium: "bg-amber", Low: "bg-aqua/60" };
const pill: Record<Priority, string> = {
  High: "border-coral/60 bg-coral/15 text-coral",
  Medium: "border-amber/60 bg-amber/15 text-amber",
  Low: "border-white/10 bg-navy-950/60 text-muted",
};

export function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-aqua">
      <Icon name="chevron-right" size={13} className="rotate-180" />
      {children}
    </button>
  );
}

export function UserBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className="rounded-2xl bg-navy-800/80 px-4 py-2 text-[13px] font-semibold text-ink ring-1 ring-aqua/30">{children}</p>
    </div>
  );
}

/** A task as a full-width row. Opens the workspace when the task says so; otherwise it is a preview item. */
export function TaskRow({ task, onOpen }: { task: Task; onOpen?: (task: Task) => void }) {
  const toast = useToast();
  const open = () => {
    if (task.opensWorkspace && onOpen) onOpen(task);
    else toast.show(`“${task.title}” is a preview item. This is sample data, so nothing was changed in any system.`);
  };
  return (
    <button
      type="button"
      onClick={open}
      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-aqua/30 bg-navy-900/70 py-3.5 pl-5 pr-4 text-left transition hover:border-aqua/70"
    >
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", task.done ? "bg-pulse/60" : accent[task.priority])} />
      {task.at && <span className="hidden w-16 shrink-0 text-[11px] font-semibold text-muted @2xl:block">{task.at}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-ink">{task.title}</span>
        <span className="block text-[12px] text-muted">{task.detail}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="flex items-center gap-1.5">
          {task.recommended && (
            <span className="rounded-full bg-pulse/20 px-2 py-0.5 text-[10px] font-semibold text-pulse">Recommended</span>
          )}
          {task.done ? (
            <span className="rounded-full bg-pulse/15 px-2.5 py-0.5 text-[11px] font-semibold text-pulse">Complete</span>
          ) : (
            <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", pill[task.priority])}>{task.priority}</span>
          )}
        </span>
        <span className="text-[11px] text-muted">{task.est} estimated</span>
      </span>
      <Icon name="chevron-right" size={16} className="shrink-0 text-pulse transition group-hover:translate-x-0.5" />
    </button>
  );
}

export function SectionHeading({ title, caption, counter }: { title: string; caption?: string; counter?: string }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
        {caption && <p className="text-[11px] text-muted">{caption}</p>}
      </div>
      {counter && <span className="text-[11px] text-muted">{counter}</span>}
    </div>
  );
}

export function CriticalBanner({ title = "1 critical item needs attention first", detail = "Accessibility checklist (4 of 11 left)" }: { title?: string; detail?: string }) {
  return (
    <div className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3">
      <p className="text-[12px] font-semibold text-amber">{title}</p>
      <p className="mt-1 text-[11px] text-ink">{detail}</p>
    </div>
  );
}

/** "What changed" chips: what Pine Pal did to reshape the afternoon. */
export function ChangedChips({ items }: { items: { label: string; icon?: IconName; tone?: "pulse" }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] text-muted">What changed</span>
      {items.map((c) => (
        <span
          key={c.label}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
            c.tone === "pulse" ? "border-pulse/40 bg-pulse/15 text-pulse" : "border-white/10 bg-navy-800/80 text-ink",
          )}
        >
          {c.icon && <Icon name={c.icon} size={11} />}
          {c.label}
        </span>
      ))}
    </div>
  );
}

/** The green "Pine Pal recommends" card used by the brief and by every voice view. */
export function RecCard({
  heading,
  badge,
  headline,
  tags,
  action,
  onAction,
  title,
  children,
}: {
  heading: string;
  badge: string;
  headline: string;
  tags?: { label: string; icon: IconName }[];
  action: string;
  onAction: () => void;
  /** Optional page title inside the card (the brief). */
  title?: string;
  children?: ReactNode;
}) {
  const [why, setWhy] = useState(false);
  return (
    <div className="rounded-3xl border border-pulse/60 bg-linear-to-br from-navy-800/90 to-navy-900/90 p-5 shadow-[0_0_30px_rgba(126,226,155,0.14)]">
      {title && <h2 className="mb-4 font-display text-[22px] font-semibold text-ink">{title}</h2>}
      <div className="rounded-2xl border border-aqua/25 bg-teal-600/20 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden className="grid size-3.5 place-items-center rounded-full border border-pulse">
            <span className="size-1.5 rounded-full bg-pulse" />
          </span>
          <span className="text-[11px] font-semibold text-ink">{heading}</span>
          <span className="rounded-full bg-pulse/25 px-2 py-0.5 text-[10px] font-semibold text-pulse">{badge}</span>
          <button
            type="button"
            aria-label="Why am I seeing this?"
            aria-expanded={why}
            onClick={() => setWhy((w) => !w)}
            className="grid size-8 place-items-center rounded-lg border border-aqua/40 text-ink transition hover:border-aqua"
          >
            <Icon name="info" size={15} />
          </button>
        </div>
        {why && (
          <p className="mt-2 text-[11px] leading-5 text-muted">
            Based on your calendar, deadlines and the release milestones. This view uses sample data for now.
          </p>
        )}
        <p className="mt-3 font-display text-[20px] font-semibold leading-7 text-ink">{headline}</p>
        {tags && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t.label} className="inline-flex items-center gap-1.5 rounded-full border border-aqua/30 bg-navy-950/60 px-2.5 py-1 text-[10px] font-semibold text-muted">
                <Icon name={t.icon} size={11} />
                {t.label}
              </span>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-aqua/50 bg-navy-900/70 px-4 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
      >
        {action}
        <Icon name="chevron-right" size={14} />
      </button>
      {children}
    </div>
  );
}

/** Real chat messages (typed in the dock or spoken) shown in the page, not in a drawer. Same rendering as the old assistant panel. */
export function ConversationThread() {
  const { messages, busy, clear } = useAssistant();
  const ref = useRef<HTMLElement>(null);
  const count = messages.length;

  // Bring the conversation into view when a message is added, so a typed question never seems to do nothing.
  useEffect(() => {
    if (count > 0) ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [count]);

  if (count === 0) return null;
  return (
    <section ref={ref} aria-label="PinePal conversation" aria-live="polite" className="scroll-mb-40 space-y-5 rounded-3xl border border-aqua/30 bg-navy-900/60 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold text-pulse">Pine Pal conversation</p>
        <button
          type="button"
          onClick={clear}
          disabled={busy}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-aqua disabled:opacity-50"
        >
          <Icon name="refresh" size={12} /> New conversation
        </button>
      </div>
      {messages.map((m) => (
        <Bubble key={m.id} message={m} />
      ))}
      <VoicePending />
    </section>
  );
}

const dotTone: Record<Priority, string> = { High: "bg-coral", Medium: "bg-amber", Low: "bg-muted" };

/** Vertical time-blocked plan: time on the left, a rail with a dot per stop, then the task and its badges. */
export function Timeline({ title, tasks, onOpen }: { title: string; tasks: Task[]; onOpen?: (task: Task) => void }) {
  const toast = useToast();
  return (
    <section aria-label={title} className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-5">
      <h3 className="font-display text-[15px] font-semibold text-ink">{title}</h3>
      <ol className="mt-4">
        {tasks.map((t, i) => {
          const last = i === tasks.length - 1;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() =>
                  t.opensWorkspace && onOpen
                    ? onOpen(t)
                    : toast.show(`“${t.title}” is a preview item. This is sample data, so nothing was changed in any system.`)
                }
                className="group flex w-full items-stretch gap-3 text-left"
              >
                <span className="w-16 shrink-0 pt-0.5 text-right text-[11px] font-semibold text-muted">{t.at}</span>
                <span aria-hidden className="relative flex w-3 shrink-0 justify-center">
                  {!last && <span className="absolute bottom-0 top-3 w-px bg-white/15" />}
                  <span className={cn("relative mt-1.5 size-2.5 rounded-full ring-4 ring-navy-900", t.recommended ? "bg-pulse" : dotTone[t.priority])} />
                </span>
                <span className={cn("flex min-w-0 flex-1 items-start justify-between gap-3", !last && "pb-4")}>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink group-hover:text-aqua">{t.title}</span>
                    <span className="block text-[11px] text-muted">{t.detail}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {t.recommended && (
                      <span className="rounded-full bg-pulse/20 px-2 py-0.5 text-[10px] font-semibold text-pulse">Recommended</span>
                    )}
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", pill[t.priority])}>{t.priority}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
