import type { ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Chip";
import type { IconName } from "@/components/ui/Icon";

type Section = { label?: string; items?: string[]; text?: string; pairs?: [string, string][] };

function InsightCard({ icon, eyebrow, title, sections, footnote }: { icon: IconName; eyebrow: string; title: string; sections: Section[]; footnote?: string }) {
  return (
    <Card as="article">
      <CardHeader icon={icon} tone="aqua" eyebrow={eyebrow} title={title} />
      <div className="mt-4 space-y-4">
        {sections.map((s, i) => (
          <div key={s.label ?? i}>
            {s.label && <p className="text-[11px] font-semibold text-muted">{s.label}</p>}
            {s.text && <p className="mt-1 text-[13px] leading-5">{s.text}</p>}
            {s.items && (
              <ol className="mt-1.5 space-y-1.5">
                {s.items.map((it, n) => (
                  <li key={it} className="flex gap-2.5 text-[13px] leading-5">
                    <span className="text-aqua">{n + 1}.</span>
                    {it}
                  </li>
                ))}
              </ol>
            )}
            {s.pairs && (
              <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                {s.pairs.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>
      {footnote && <p className="mt-4 text-[11px] text-muted">{footnote}</p>}
    </Card>
  );
}

type Obj = Record<string, unknown>;
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str) : []);
const rows = (v: unknown): Obj[] => (Array.isArray(v) ? (v as Obj[]) : []);

/** Cards for the agent's illustrative scenario events (priorities, briefings, sprint plan, reflection, PTO, handover). */
export function DemoCard({ event, data }: { event: string; data: Obj }): ReactNode {
  switch (event) {
    case "priorities":
      return <InsightCard icon="flag" eyebrow="Priorities" title="What matters first" sections={[{ items: list(data.items) }]} />;
    case "tomorrow_priorities":
      return <InsightCard icon="calendar" eyebrow="Tomorrow" title="Priorities for tomorrow" sections={[{ items: list(data.priorities) }]} />;
    case "meeting_briefing": {
      const b = (data.briefing ?? {}) as Obj;
      return (
        <InsightCard
          icon="calendar" eyebrow="Meeting briefing" title={str(b.title) || "Meeting briefing"}
          sections={[
            { label: "Objective", text: str(b.objective) },
            { label: "Suggested questions", items: list(b.suggested_questions) },
            ...(list(b.documents).length ? [{ label: "Documents", items: list(b.documents) }] : []),
            ...(b.dependency_warning ? [{ label: "Attention", text: str(b.dependency_warning) }] : []),
          ]}
        />
      );
    }
    case "architecture_summary": {
      const preview = (data.document_preview ?? {}) as Obj;
      return (
        <InsightCard
          icon="book" eyebrow="Architecture" title={str(preview.title) || "Architecture summary"}
          sections={[{ text: str(data.summary) }, ...rows(preview.sections).map((s) => ({ label: str(s.heading), text: str(s.body) }))]}
          footnote="Preview of sample content, not a live document."
        />
      );
    }
    case "sprint_plan": {
      const ins = (data.insights ?? {}) as Obj;
      return (
        <InsightCard
          icon="list" eyebrow="Sprint plan" title="Sprint plan insights"
          sections={[
            { pairs: Object.entries(ins).map(([k, v]) => [k.replace(/_/g, " "), str(v)] as [string, string]) },
            { label: "Follow-up actions", items: rows(data.follow_up_actions).map((a) => `${str(a.action)} — ${str(a.owner)}, ${str(a.due_date)}`) },
          ]}
          footnote="Illustrative draft. Jira was not changed."
        />
      );
    }
    case "sprint_allocations":
      return (
        <InsightCard
          icon="users" eyebrow="Sprint plan" title="Proposed allocations"
          sections={[
            { items: rows(data.allocations).map((a) => `${str(a.work)}: ${str(a.current_owner)} → ${str(a.suggested_owner)}`) },
            { text: str(data.explanation) },
          ]}
          footnote="Proposals only. No assignments were changed."
        />
      );
    case "daily_reflection":
      return (
        <InsightCard
          icon="trophy" eyebrow="Daily reflection" title="Your day"
          sections={[
            { pairs: [["Meetings", str(data.meetings_attended)], ["Tasks completed", str(data.tasks_completed)], ["Hours", str(data.hours_worked)], ["Follow-ups", str(data.follow_ups_identified)]] },
            { text: str(data.progress) },
            { label: "Open items", items: list(data.open_items) },
          ]}
          footnote="Illustrative figures, not live activity."
        />
      );
    case "appointment_pto":
      return (
        <InsightCard
          icon="plane" eyebrow="Time off" title="PTO preview"
          sections={[{ pairs: [["Provider", str(data.provider_name)], ["Requested date", str(data.requested_date)], ["Balance", `${str(data.pto_balance_hours)} h`], ["After request", `${str(data.balance_after_approval_hours)} h`]] }]}
          footnote="Preview only. Nothing was submitted or booked."
        />
      );
    case "handover":
      return (
        <InsightCard
          icon="users" eyebrow="Handover" title="Suggested owners"
          sections={[{ items: rows(data.tasks).map((t) => `${str(t.task)}: ${str(t.suggestion)}`) }]}
          footnote={str(data.status)}
        />
      );
    default:
      return (
        <Card>
          <Tag>{event}</Tag>
        </Card>
      );
  }
}
