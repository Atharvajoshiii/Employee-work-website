import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tone, toneBg, toneText } from "@/lib/tone";
import { Icon, IconName } from "./Icon";

type CardProps = {
  children: ReactNode;
  className?: string;
  /** Coloured left-edge marker used for priority cards. */
  accent?: Tone;
  /** "hero" uses the larger 30px radius. */
  size?: "card" | "hero" | "panel";
  as?: "div" | "section" | "article";
};

export function Card({ children, className, accent, size = "card", as: Tag = "div" }: CardProps) {
  return (
    <Tag
      className={cn(
        "relative overflow-hidden border-[1.5px] border-teal-600/70 bg-linear-to-br from-navy-800 to-navy-900 shadow-[0_10px_30px_rgba(0,0,0,0.25)]",
        size === "hero" ? "rounded-hero p-6" : size === "panel" ? "rounded-[22px] p-4" : "rounded-card p-5",
        className,
      )}
    >
      {accent && <span aria-hidden className={cn("absolute inset-y-4 left-0 w-1 rounded-r-full", toneBg[accent])} />}
      {children}
    </Tag>
  );
}

/** Rounded-square icon tile tinted by tone. */
export function IconBadge({ icon, tone = "aqua", className }: { icon: IconName; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl border border-teal-600/60 bg-navy-950/50",
        toneText[tone],
        className,
      )}
    >
      <Icon name={icon} size={18} />
    </span>
  );
}

export function CardHeader({
  icon,
  tone = "aqua",
  eyebrow,
  eyebrowTone,
  title,
  className,
}: {
  icon?: IconName;
  tone?: Tone;
  eyebrow?: string;
  eyebrowTone?: Tone;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      {icon && <IconBadge icon={icon} tone={tone} />}
      <div className="min-w-0">
        {eyebrow && (
          <p className={cn("text-[11px] font-semibold leading-4", toneText[eyebrowTone ?? tone])}>{eyebrow}</p>
        )}
        <h3 className="font-display text-[17px] font-semibold leading-6 text-ink">{title}</h3>
      </div>
    </div>
  );
}

/** Small uppercase label that sits above a showcase component. */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[11px] font-semibold uppercase tracking-[0.12em] text-muted", className)}>{children}</p>
  );
}

export function Eyebrow({ children, tone = "aqua", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <p className={cn("text-xs font-semibold", toneText[tone], className)}>{children}</p>;
}
