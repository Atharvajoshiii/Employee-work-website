import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { toneText } from "@/lib/tone";
import type { ServiceKey } from "@/lib/types/responses";
import { SERVICES } from "./ResponseFrame";

const COPY: Record<ServiceKey, string> = {
  outlook: "Read your mail and calendar, and prepare emails and events for your approval.",
  teams: "Search your chats, read recent messages, and prepare messages for your approval.",
  jira: "Search and read issues, then prepare new issues, comments and status changes for approval.",
  servicenow: "Review service requests and approvals, and prepare approve or reject decisions for your confirmation.",
};

/** `connection_required` / `microsoft_connection_required` events. */
export function ConnectionRequiredCard({ service, detail, onConnect }: { service: ServiceKey; detail?: string; onConnect?: () => void }) {
  const s = SERVICES[service];
  return (
    <Card as="article" className="border-dashed">
      <div className="flex items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border border-teal-600/60 bg-navy-950/50", toneText[s.tone])}>
          <Icon name={s.icon} size={18} />
        </span>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber">
            <Icon name="lock" size={12} />
            Connection required
          </p>
          <h3 className="font-display text-[16px] font-semibold">Connect {s.name}</h3>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-5 text-muted">{COPY[service]}</p>
      {detail && <p className="mt-1 text-[11px] text-muted">{detail}</p>}
      <Button variant="primary" icon="link" className="mt-4 w-full" onClick={onConnect}>
        Connect {s.name}
      </Button>
    </Card>
  );
}
