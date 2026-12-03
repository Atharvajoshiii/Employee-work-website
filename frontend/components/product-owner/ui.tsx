"use client";

import type { ReactNode } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** Standard panel surface used across the Product Owner screens. */
export function Panel({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn("rounded-2xl border border-aqua/25 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-5", className)}>
      {children}
    </section>
  );
}

export function PanelTitle({ children }: { children: ReactNode }) {
  return <h3 className="font-display text-[15px] font-semibold text-ink">{children}</h3>;
}

export function OutlineButton({ children, onClick, className, icon }: { children: ReactNode; onClick?: () => void; className?: string; icon?: "chevron-right" | "calendar" | "sparkle" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-pulse/60 bg-pulse/10 px-5 text-[13px] font-semibold text-pulse transition hover:bg-pulse/20",
        className,
      )}
    >
      {icon && icon !== "chevron-right" && <Icon name={icon} size={15} />}
      {children}
      {icon === "chevron-right" && <Icon name="chevron-right" size={14} />}
    </button>
  );
}

/** Bottom-right button that moves the day forward (or restarts it). */
export function PhaseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-aqua/50 bg-navy-900 px-5 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
      >
        {label}
        <Icon name="chevron-right" size={14} className="text-pulse" />
      </button>
    </div>
  );
}

/** Pops a "preview action" message; real Jira / Outlook / ServiceNow calls come later. */
export function usePreviewAction() {
  const toast = useToast();
  return (label: string) => toast.show(`“${label}” is a preview action. This is sample data, so nothing was changed in any system.`);
}

export function Avatar({ letter, tone = "pulse" }: { letter: string; tone?: "pulse" | "aqua" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-navy-950",
        tone === "pulse" ? "bg-pulse" : "bg-aqua",
      )}
    >
      {letter}
    </span>
  );
}
