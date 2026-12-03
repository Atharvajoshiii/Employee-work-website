import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/Progress";
import { Tag } from "@/components/ui/Chip";
import { RecommendationCard } from "@/components/widgets/MetricCard";
import { cn } from "@/lib/cn";
import { Tone, toneText } from "@/lib/tone";

export { RecommendationCard as RecommendationEngineCard };

type Row = { label: string; tone?: Tone; trailing?: string; icon?: IconName };

function Rows({ rows, divided = true }: { rows: Row[]; divided?: boolean }) {
  return (
    <ul className={cn("mt-4", divided && "divide-y divide-white/5")}>
      {rows.map((r) => (
        <li key={r.label} className="flex items-center justify-between gap-3 py-2.5 text-[13px] text-ink first:pt-0 last:pb-0">
          <span className="flex min-w-0 items-center gap-2.5">
            {r.icon ? (
              <Icon name={r.icon} size={15} className={toneText[r.tone ?? "aqua"]} />
            ) : (
              <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full bg-current", toneText[r.tone ?? "aqua"])} />
            )}
            <span className="truncate">{r.label}</span>
          </span>
          {r.trailing && (
            <Tag tone="muted" className="shrink-0">
              {r.trailing}
            </Tag>
          )}
        </li>
      ))}
    </ul>
  );
}

function Shell({ children, accent }: { children: React.ReactNode; accent?: Tone }) {
  return (
    <Card accent={accent} className="flex h-full flex-col">
      {children}
    </Card>
  );
}

export function AIBriefCard() {
  return (
    <Shell accent="coral">
      <CardHeader icon="accessibility" tone="coral" eyebrow="AI Brief · 7:42 AM" title="3 things before noon" />
      <p className="mt-4 text-[13px] leading-5 text-muted">
        Accessibility checklist, documentation edits, and training themes. About 18 minutes in total.
      </p>
      <Button variant="card" chevron className="mt-auto">
        Start focus mode
      </Button>
    </Shell>
  );
}

export function MeetingPrepCard() {
  return (
    <Shell>
      <CardHeader icon="sparkle" tone="aqua" eyebrow="Predicted by AI" title="Potential Executive Questions" />
      <Rows
        rows={[
          { label: "What is the adoption risk for night shift?", tone: "coral" },
          { label: "Are we ready to support 18k employees?", tone: "aqua" },
          { label: "What happens if we delay a week?", tone: "amber" },
        ]}
      />
      <Button variant="card" chevron className="mt-auto">
        Draft my answers
      </Button>
    </Shell>
  );
}

export function ApprovalCenter() {
  return (
    <Shell>
      <CardHeader icon="clipboard" tone="aqua" eyebrow="Approval Center" title="3 sign-offs needed" />
      <ul className="mt-4 space-y-2.5">
        {[
          { label: "Accessibility exception", tone: "amber" as Tone, owner: "You" },
          { label: "Comms plan", tone: "aqua" as Tone, owner: "You" },
          { label: "Go-live", tone: "pulse" as Tone, owner: "Daniel" },
        ].map((a) => (
          <li key={a.label} className="flex items-center justify-between text-[13px]">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className={cn("size-1.5 rounded-full bg-current", toneText[a.tone])} />
              {a.label}
            </span>
            <Tag tone="muted">{a.owner}</Tag>
          </li>
        ))}
      </ul>
      <Button variant="card" chevron className="mt-auto">
        Sign my 2 approvals
      </Button>
    </Shell>
  );
}

export function PTOAssistant() {
  return (
    <Shell>
      <CardHeader icon="plane" tone="pulse" eyebrow="PTO Assistant" title="PTO · Jun 20–23" />
      <p className="mt-4 text-[13px] leading-5 text-muted">
        2 days, 16 hours. 64 hours remain after this request. Coverage: Jordan K.
      </p>
      <Button variant="card" chevron className="mt-auto">
        Submit request
      </Button>
    </Shell>
  );
}

export function TimesheetAssistant() {
  return (
    <Shell>
      <CardHeader icon="timer" tone="aqua" eyebrow="Timesheet Assistant" title="Timesheet · 34 of 40 hrs" />
      <ProgressBar value={85} tone="aqua" className="mt-4" label="34 of 40 hours" />
      <Rows
        divided={false}
        rows={[
          { label: "Thu · PineApp QA", tone: "aqua", trailing: "3.5h" },
          { label: "Fri · Release review", tone: "amber", trailing: "3.0h" },
        ]}
      />
      <Button variant="card" chevron className="mt-auto">
        Review suggested entries
      </Button>
    </Shell>
  );
}

export function ActionTracker() {
  return (
    <Shell>
      <CardHeader icon="list" tone="aqua" title="Action Items" />
      <Rows
        rows={[
          { label: "Close 2 a11y defects", tone: "coral", trailing: "Fri" },
          { label: "Update nav labels", tone: "muted", trailing: "Thu" },
          { label: "Refresh training video", tone: "muted", trailing: "Jun 20" },
          { label: "Publish comms", tone: "muted", trailing: "Jun 13" },
        ]}
      />
    </Shell>
  );
}

export function RecommendationEngine() {
  return (
    <RecommendationCard
      title="Move offline mode to phase 2"
      body="Shipping without it raises readiness to 96% and protects the June 16 date."
      cta="Add to agenda"
    />
  );
}

export function MeetingSummary() {
  return (
    <Shell>
      <CardHeader icon="check-circle" tone="pulse" title="Decisions Made" />
      <Rows
        divided={false}
        rows={[
          { label: "Launch PineApp on June 16", tone: "pulse" },
          { label: "Offline mode moves to phase 2", tone: "pulse" },
          { label: "Use a two-sentence frontline message", tone: "pulse" },
        ]}
      />
    </Shell>
  );
}

export function EmployeeRecognition() {
  return (
    <Shell>
      <CardHeader icon="trophy" tone="amber" eyebrow="Team Recognition" title="Alex earned a Golden Pineapple" />
      <p className="mt-4 text-[13px] leading-5 text-muted">
        5 accessibility fixes lifted readiness by 4 points. A nomination is drafted.
      </p>
      <Button variant="card" chevron className="mt-auto">
        Send nomination
      </Button>
    </Shell>
  );
}

export function LaunchReadinessCard() {
  return (
    <Shell>
      <CardHeader icon="target" tone="aqua" title="Launch Readiness Analysis" />
      <p className="mt-4 flex items-baseline gap-2">
        <span className="font-display text-[34px] font-semibold leading-10 text-pulse">91%</span>
        <span className="text-xs text-muted">up 6 pts since Friday</span>
      </p>
      <ProgressBar value={91} tone="pulse" className="mt-3" label="Launch readiness 91 percent" />
    </Shell>
  );
}

export function NextBestActionsCard() {
  return (
    <Shell>
      <CardHeader icon="flag" tone="amber" eyebrow="Next Best Actions" title="3 things that matter" />
      <Rows
        rows={[
          { label: "Unblock ImpactAI data agreement", tone: "coral" },
          { label: "Review FY27 AI budget", tone: "amber" },
          { label: "Recognize the PineApp team", tone: "aqua" },
        ]}
      />
      <Button variant="card" chevron className="mt-auto">
        Block focus time
      </Button>
    </Shell>
  );
}
