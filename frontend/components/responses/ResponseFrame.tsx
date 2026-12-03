import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";
import { Tone, toneText } from "@/lib/tone";
import type { ServiceKey } from "@/lib/types/responses";

export const SERVICES: Record<ServiceKey, { name: string; icon: IconName; tone: Tone }> = {
  outlook: { name: "Outlook", icon: "mail", tone: "azure" },
  teams: { name: "Teams", icon: "chat", tone: "lilac" },
  jira: { name: "Jira", icon: "jira", tone: "aqua" },
  servicenow: { name: "ServiceNow", icon: "clipboard", tone: "pulse" },
};

/** Shared chrome for every integration response card: service badge, title, count and optional footer link. */
export function ResponseFrame({
  service,
  title,
  subtitle,
  count,
  footer,
  children,
  className,
}: {
  service: ServiceKey;
  title: string;
  subtitle?: string;
  count?: number;
  footer?: { label: string; href?: string };
  children: ReactNode;
  className?: string;
}) {
  const s = SERVICES[service];
  return (
    <Card as="article" className={cn("p-0", className)}>
      <header className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border border-teal-600/60 bg-navy-950/50",
            toneText[s.tone],
          )}
        >
          <Icon name={s.icon} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn("text-[11px] font-semibold", toneText[s.tone])}>{s.name}</p>
          <h3 className="truncate font-display text-[16px] font-semibold leading-6">{title}</h3>
          {subtitle && <p className="truncate text-[11px] text-muted">{subtitle}</p>}
        </div>
        {count !== undefined && <Tag>{count}</Tag>}
      </header>
      <div className="px-5 py-4">{children}</div>
      {footer && (
        <footer className="border-t border-white/5 px-5 py-3">
          <a
            href={footer.href ?? "#"}
            className={cn("inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold hover:underline", toneText[s.tone])}
          >
            {footer.label}
            <Icon name="external" size={13} />
          </a>
        </footer>
      )}
    </Card>
  );
}

export function EmptyResult({ message }: { message: string }) {
  return <p className="py-4 text-center text-[13px] text-muted">{message}</p>;
}
