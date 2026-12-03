import { Avatar, type AvatarTone } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";
import { formatStamp, initialsOf } from "@/lib/format";
import type { TeamsChat, TeamsMessage } from "@/lib/types/responses";
import { EmptyResult, ResponseFrame } from "./ResponseFrame";

const TONES: AvatarTone[] = ["lilac", "aqua", "amber", "pulse"];
const tone = (name: string): AvatarTone => TONES[name.length % TONES.length];

const CHAT_LABEL: Record<string, string> = { oneOnOne: "1:1", group: "Group", meeting: "Meeting" };

/** `microsoft_result` → type "teams_chats" */
export function TeamsChatList({ chats }: { chats: TeamsChat[] }) {
  return (
    <ResponseFrame service="teams" title="Recent chats" count={chats.length} footer={{ label: "Open Teams" }}>
      {chats.length === 0 ? (
        <EmptyResult message="No recent chats found." />
      ) : (
        <ul className="-my-1 divide-y divide-white/5">
          {chats.map((c) => (
            <li key={c.id} className="flex gap-3 py-3">
              <Avatar initials={initialsOf(c.topic)} tone={tone(c.topic)} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold">{c.topic}</p>
                  <span className="shrink-0 text-[11px] text-muted">{formatStamp(c.updated)}</span>
                </div>
                <p className="line-clamp-1 text-xs text-muted">{c.preview}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Tag tone="lilac">{CHAT_LABEL[c.chat_type] ?? c.chat_type}</Tag>
                  <span className="flex items-center gap-1 truncate text-[11px] text-muted">
                    <Icon name="users" size={12} />
                    {c.members.join(", ")}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ResponseFrame>
  );
}

/** `microsoft_result` → type "teams_messages" (also used for search hits via chat_topic). */
export function TeamsMessages({ messages, title = "Messages" }: { messages: TeamsMessage[]; title?: string }) {
  return (
    <ResponseFrame service="teams" title={title} count={messages.length} footer={{ label: "Open Teams" }}>
      {messages.length === 0 ? (
        <EmptyResult message="No messages found." />
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className="flex gap-3">
              <Avatar initials={initialsOf(m.sender)} tone={tone(m.sender)} size={32} />
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-teal-600/50 bg-navy-950/40 px-4 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-lilac">{m.sender}</p>
                  <span className="text-[11px] text-muted">{formatStamp(m.created)}</span>
                </div>
                {m.chat_topic && <p className="text-[11px] text-muted">in {m.chat_topic}</p>}
                <p className="mt-1 text-[13px] leading-5">{m.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ResponseFrame>
  );
}
