import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";
import { formatStamp, formatWallClock, initialsOf } from "@/lib/format";
import type { OutlookEvent, OutlookMessage } from "@/lib/types/responses";
import { EmptyResult, ResponseFrame } from "./ResponseFrame";

/** `microsoft_result` → type "outlook_messages" */
export function OutlookMailList({ items, query }: { items: OutlookMessage[]; query?: string }) {
  const unread = items.filter((m) => !m.is_read).length;
  return (
    <ResponseFrame
      service="outlook"
      title={query ? `Mail matching “${query}”` : "Recent mail"}
      subtitle={unread ? `${unread} unread` : "All read"}
      count={items.length}
      footer={{ label: "Open Outlook" }}
    >
      {items.length === 0 ? (
        <EmptyResult message="No messages matched that search." />
      ) : (
        <ul className="-my-1 divide-y divide-white/5">
          {items.map((m) => (
            <li key={m.id} className="flex gap-3 py-3">
              <Avatar initials={initialsOf(m.from)} tone="aqua" size={34} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className={cn("truncate text-[13px]", m.is_read ? "text-ink" : "font-semibold text-ink")}>{m.from}</p>
                  <span className="shrink-0 text-[11px] text-muted">{formatStamp(m.received)}</span>
                </div>
                <p className={cn("truncate text-[13px]", m.is_read ? "text-muted" : "text-ink")}>{m.subject}</p>
                <p className="line-clamp-1 text-xs text-muted">{m.preview}</p>
              </div>
              {!m.is_read && <span aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-aqua" />}
            </li>
          ))}
        </ul>
      )}
    </ResponseFrame>
  );
}

/** `microsoft_result` → type "outlook_message" */
export function OutlookMailDetail({ message }: { message: OutlookMessage }) {
  return (
    <ResponseFrame service="outlook" title={message.subject} subtitle={formatStamp(message.received)} footer={{ label: "Open in Outlook", href: message.url }}>
      <div className="flex items-center gap-3">
        <Avatar initials={initialsOf(message.from)} tone="aqua" size={36} />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold">{message.from}</p>
          <p className="truncate text-[11px] text-muted">{message.from_address}</p>
        </div>
      </div>
      <p className="mt-4 whitespace-pre-line text-[13px] leading-6 text-ink/90">{message.body ?? message.preview}</p>
    </ResponseFrame>
  );
}

/** `microsoft_result` → type "outlook_events" — schedule timeline for a day. */
export function OutlookSchedule({ events, dayLabel }: { events: OutlookEvent[]; dayLabel?: string }) {
  return (
    <ResponseFrame
      service="outlook"
      title="Your schedule"
      subtitle={dayLabel}
      count={events.length}
      footer={{ label: "Open calendar" }}
    >
      {events.length === 0 ? (
        <EmptyResult message="No events on your calendar for this period." />
      ) : (
        <ol className="space-y-1">
          {events.map((e, i) => (
            <li key={e.id} className="flex gap-4">
              <div className="w-[68px] shrink-0 pt-3 text-right">
                <p className="text-[12px] font-semibold text-ink">{formatWallClock(e.start)}</p>
                <p className="text-[11px] text-muted">{formatWallClock(e.end)}</p>
              </div>
              <div className="relative flex flex-1 pb-3 pl-5">
                <span aria-hidden className="absolute left-0 top-4 size-2.5 rounded-full bg-aqua" />
                {i < events.length - 1 && <span aria-hidden className="absolute bottom-0 left-[4.5px] top-7 w-px bg-teal-600/60" />}
                <div className="w-full rounded-2xl border border-teal-600/50 bg-navy-950/40 px-4 py-3">
                  <p className="text-[13px] font-semibold">{e.subject}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                    {e.location && (
                      <span className="flex items-center gap-1">
                        <Icon name="location" size={12} />
                        {e.location}
                      </span>
                    )}
                    {e.organizer && (
                      <span className="flex items-center gap-1">
                        <Icon name="users" size={12} />
                        {e.organizer}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </ResponseFrame>
  );
}

/** `microsoft_result` → type "outlook_folders" */
export function OutlookFolders({ folders }: { folders: { id: string; displayName: string; totalItemCount: number; unreadItemCount: number }[] }) {
  return (
    <ResponseFrame service="outlook" title="Mail folders" count={folders.length}>
      <ul className="-my-1 divide-y divide-white/5">
        {folders.map((f) => (
          <li key={f.id} className="flex items-center justify-between py-2.5 text-[13px]">
            <span className="flex items-center gap-2.5">
              <Icon name={f.displayName === "Inbox" ? "inbox" : "folder"} size={15} className="text-azure" />
              {f.displayName}
            </span>
            <span className="flex items-center gap-2 text-[11px] text-muted">
              {f.unreadItemCount > 0 && <Tag tone="aqua">{f.unreadItemCount} unread</Tag>}
              {f.totalItemCount}
            </span>
          </li>
        ))}
      </ul>
    </ResponseFrame>
  );
}
