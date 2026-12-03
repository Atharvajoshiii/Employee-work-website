import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";
import { SCENARIO_SCHEDULE, SCHEDULE, SCHEDULE_AFTERNOON, type Priority, type ScenarioId } from "./schedule";

const badge: Record<Priority, string> = {
  High: "border-coral/60 bg-coral/15 text-coral",
  Medium: "border-amber/60 bg-amber/15 text-amber",
  Low: "border-white/10 bg-navy-950/60 text-muted",
};

const dot: Record<Priority, string> = {
  High: "bg-coral",
  Medium: "bg-amber",
  Low: "bg-muted",
};

export function ScheduleCard({ afternoon = false, scenario = null }: { afternoon?: boolean; scenario?: ScenarioId | null }) {
  const groups = afternoon ? (scenario ? SCENARIO_SCHEDULE[scenario] : SCHEDULE_AFTERNOON.groups) : SCHEDULE;
  return (
    <section
      aria-label="Today's schedule"
      className="self-start rounded-3xl border border-aqua/20 bg-linear-to-b from-navy-800/80 to-navy-900/80 p-5 @4xl:sticky @4xl:top-24"
    >
      <h2 className="font-display text-[17px] font-semibold text-ink">Today’s Schedule</h2>
      <p className="mt-1 text-xs text-muted">Meetings and deadlines, in time order.</p>
      {afternoon && (
        <p className="mt-3 flex items-start gap-2 text-[11px] leading-4 text-pulse">
          <Icon name="check-circle" size={13} className="mt-0.5" />
          {SCHEDULE_AFTERNOON.done}
        </p>
      )}

      <div className="mt-5 space-y-5">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 text-xs text-muted">
              <span className={cn("mr-2 font-semibold", group.label === "Now" ? "text-pulse" : "text-aqua")}>{group.label}</span>
              {group.caption}
            </p>
            <ul className="space-y-2.5">
              {group.items.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3.5 py-3",
                    group.label === "Now" ? "border-aqua/40 bg-navy-950/70" : "border-transparent bg-navy-950/60",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("size-2 shrink-0 rounded-full", group.label === "Now" ? "bg-pulse" : dot[item.priority])}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink">{item.title}</p>
                    <p className="text-[11px] text-muted">{item.time}</p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      item.badge ? (item.badge.tone === "pulse" ? "border-pulse/40 bg-pulse/15 text-pulse" : "border-amber/60 bg-amber/15 text-amber") : badge[item.priority],
                    )}
                  >
                    {item.badge?.label ?? item.priority}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
