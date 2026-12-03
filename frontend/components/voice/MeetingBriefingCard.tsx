import { Card, IconBadge } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";

export type MeetingBriefing = {
  title: string;
  time: string;
  intro: string;
  attendees: string[];
  objectives: string[];
  todo: string[];
  prepTime: string;
};

/** Native card for the `meeting_briefing` response event. */
export function MeetingBriefingCard({ briefing }: { briefing: MeetingBriefing }) {
  return (
    <Card className="border-aqua/40">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconBadge icon="calendar" tone="aqua" />
          <h3 className="font-display text-[17px] font-semibold">{briefing.title}</h3>
        </div>
        <Tag tone="aqua" className="gap-1">
          <Icon name="timer" size={11} />
          {briefing.time}
        </Tag>
      </div>

      <p className="mt-4 text-[13px] text-ink">{briefing.intro}</p>

      <div className="mt-4">
        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <Icon name="users" size={13} /> Attendees
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {briefing.attendees.map((a) => (
            <Tag key={a}>{a}</Tag>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="flex items-center gap-1.5 text-[11px] text-muted">
          <Icon name="target" size={13} /> Objectives
        </p>
        <ul className="mt-2 space-y-1.5">
          {briefing.objectives.map((o) => (
            <li key={o} className="flex items-center gap-2.5 text-[13px]">
              <span aria-hidden className="size-1.5 rounded-full bg-aqua" />
              {o}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 rounded-2xl border border-amber/40 bg-amber/5 p-4">
        <p className="text-[11px] font-semibold text-amber">You still need to</p>
        <ul className="mt-2 space-y-2">
          {briefing.todo.map((t) => (
            <li key={t} className="flex items-center gap-2.5 text-[13px]">
              <span aria-hidden className="size-3.5 rounded-[4px] border border-amber/60" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-navy-950/50 px-4 py-3 text-xs text-muted">
        Estimated preparation time
        <span className="font-display text-lg font-semibold text-pulse">{briefing.prepTime}</span>
      </div>
    </Card>
  );
}

export const PINEAPP_REVIEW: MeetingBriefing = {
  title: "PineApp Review",
  time: "12:00 PM",
  intro: "Meeting starts at 12 PM.",
  attendees: ["Sophia Lee", "Daniel Morgan", "UX Team", "Communications Team"],
  objectives: ["Validate employee experience", "Review employee testing feedback", "Confirm launch readiness"],
  todo: ["Complete accessibility checklist", "Review training content feedback"],
  prepTime: "18 minutes",
};
