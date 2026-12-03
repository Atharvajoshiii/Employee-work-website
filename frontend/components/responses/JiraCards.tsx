import { Avatar, type AvatarTone } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";
import { formatStamp, initialsOf } from "@/lib/format";
import { asTone, toneBg, toneText, type Tone } from "@/lib/tone";
import type { JiraBoard, JiraBoardIssue, JiraIssue } from "@/lib/types/responses";
import { EmptyResult, ResponseFrame } from "./ResponseFrame";

export function statusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (s.includes("done") || s.includes("complete") || s.includes("created") || s.includes("release")) return "pulse";
  if (s.includes("progress") || s.includes("review") || s.includes("testing")) return "aqua";
  if (s.includes("block")) return "coral";
  if (s.includes("to do") || s.includes("backlog") || s === "open") return "muted";
  return "amber";
}

export function priorityTone(priority: string): Tone {
  const p = priority.toLowerCase();
  if (p.includes("highest") || p.includes("high") || p.includes("critical")) return "coral";
  if (p.includes("medium")) return "amber";
  if (p.includes("low")) return "aqua";
  return "muted";
}

const tagTone = (tag: string): Tone => {
  const t = tag.toLowerCase();
  if (t.includes("block") || t.includes("risk") || t.includes("critical")) return "coral";
  if (t.includes("proposed") || t.includes("no owner")) return "amber";
  if (t.includes("external")) return "lilac";
  if (t.includes("carried") || t.includes("accelerate")) return "azure";
  return "muted";
};

const AVATAR_TONES: AvatarTone[] = ["aqua", "lilac", "amber", "pulse"];
const avatarTone = (name: string): AvatarTone => AVATAR_TONES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_TONES.length];

function Person({ name }: { name?: string | null }) {
  const unassigned = !name || name.toLowerCase() === "unassigned";
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted">
      {unassigned ? (
        <span aria-hidden className="grid size-5 place-items-center rounded-full border border-dashed border-muted/60 text-muted">
          <Icon name="users" size={11} />
        </span>
      ) : (
        <Avatar initials={initialsOf(name)} tone={avatarTone(name)} size={20} />
      )}
      <span className="truncate">{unassigned ? "Unassigned" : name}</span>
    </span>
  );
}

/** One issue row: status-coloured rail, key + type, summary, and a meta line. */
function IssueRow({
  keyLabel,
  summary,
  status,
  priority,
  assignee,
  updated,
  points,
  tags,
  note,
  proposed,
}: {
  keyLabel: string;
  summary: string;
  status: string;
  priority?: string | null;
  assignee?: string | null;
  updated?: string;
  points?: number | null;
  tags?: string[];
  note?: string | null;
  proposed?: boolean;
}) {
  const tone = statusTone(status);
  return (
    <li
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-navy-950/40 py-3 pl-5 pr-4",
        proposed ? "border-dashed border-amber/50" : "border-teal-600/40",
      )}
    >
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", toneBg[tone])} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-aqua">
            <Icon name="jira" size={12} />
            {keyLabel}
            {proposed && <span className="rounded-full bg-amber/15 px-1.5 py-px text-[10px] font-semibold text-amber">Proposed</span>}
          </p>
          <p className="mt-0.5 text-[13px] font-medium leading-5">{summary}</p>
        </div>
        <Tag tone={tone} className="shrink-0">
          {status}
        </Tag>
      </div>

      {note && <p className="mt-1.5 text-[12px] leading-5 text-muted">{note}</p>}

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Person name={assignee} />
        {priority && (
          <span className={cn("flex items-center gap-1 text-[11px] font-medium", toneText[priorityTone(priority)])}>
            <Icon name="flag" size={11} />
            {priority}
          </span>
        )}
        {points != null && <span className="rounded-md bg-white/10 px-1.5 py-px text-[11px] font-semibold text-ink">{points} pts</span>}
        {updated && <span className="text-[11px] text-muted">Updated {formatStamp(updated)}</span>}
        {tags?.map((t) => (
          <Tag key={t} tone={tagTone(t)} className="px-2 py-px text-[10px]">
            {t}
          </Tag>
        ))}
      </div>
    </li>
  );
}

/** `jira_result` → type "board": structured sprint-board findings (metrics, status mix, issue rows). */
export function JiraBoardCard({ board }: { board: JiraBoard }) {
  const issues = board.issues ?? [];
  const metrics = board.metrics ?? [];

  // Status mix bar, in order of first appearance.
  const mix: { status: string; count: number }[] = [];
  for (const i of issues) {
    const hit = mix.find((m) => m.status === i.status);
    if (hit) hit.count += 1;
    else mix.push({ status: i.status, count: 1 });
  }

  return (
    <ResponseFrame service="jira" title={board.title} subtitle={board.subtitle ?? undefined} count={issues.length || undefined}>
      {board.summary && <p className="text-[13px] leading-6 text-ink/90">{board.summary}</p>}

      {metrics.length > 0 && (
        <dl className={cn("grid gap-2", board.summary && "mt-4", metrics.length > 2 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")}>
          {metrics.map((m) => {
            const tone = asTone(m.tone, "aqua");
            return (
              <div key={m.label} className="rounded-2xl border border-teal-600/40 bg-navy-950/40 px-3 py-2.5">
                <dd className={cn("font-display text-[20px] font-semibold leading-6", toneText[tone])}>{m.value}</dd>
                <dt className="text-[11px] text-muted">{m.label}</dt>
              </div>
            );
          })}
        </dl>
      )}

      {mix.length > 1 && (
        <div className="mt-4">
          <div role="img" aria-label="Issues by status" className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
            {mix.map((m) => (
              <span key={m.status} className={cn("h-full", toneBg[statusTone(m.status)])} style={{ flex: m.count }} title={`${m.status}: ${m.count}`} />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
            {mix.map((m) => (
              <li key={m.status} className="flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2 rounded-full", toneBg[statusTone(m.status)])} />
                {m.status} · {m.count}
              </li>
            ))}
          </ul>
        </div>
      )}

      {issues.length > 0 && (
        <ul className={cn("space-y-2", (board.summary || metrics.length > 0) && "mt-4")}>
          {issues.map((i: JiraBoardIssue) => (
            <IssueRow
              key={i.key}
              keyLabel={i.key}
              summary={i.summary}
              status={i.status}
              priority={i.priority}
              assignee={i.assignee}
              points={i.story_points}
              tags={i.tags}
              note={i.note}
              proposed={i.proposed}
            />
          ))}
        </ul>
      )}

      {board.footnote && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-white/5 px-3 py-2 text-[11px] leading-5 text-muted">
          <Icon name="info" size={13} className="mt-0.5 shrink-0" />
          {board.footnote}
        </p>
      )}
    </ResponseFrame>
  );
}

/** `jira_result` → type "issues" */
export function JiraIssueList({ issues, heading = "Issues" }: { issues: JiraIssue[]; heading?: string }) {
  return (
    <ResponseFrame service="jira" title={heading} count={issues.length} footer={{ label: "Open in Jira" }}>
      {issues.length === 0 ? (
        <EmptyResult message="No issues matched." />
      ) : (
        <ul className="space-y-2">
          {issues.map((i) => (
            <IssueRow
              key={i.key}
              keyLabel={`${i.key} · ${i.issue_type}`}
              summary={i.summary}
              status={i.status}
              priority={i.priority}
              assignee={i.assignee}
              updated={i.updated}
            />
          ))}
        </ul>
      )}
    </ResponseFrame>
  );
}

/** `jira_result` → type "issue" (full detail with last comments). */
export function JiraIssueDetail({ issue }: { issue: JiraIssue }) {
  const tone = statusTone(issue.status);
  return (
    <ResponseFrame
      service="jira"
      title={issue.summary}
      subtitle={`${issue.key} · ${issue.issue_type}`}
      footer={{ label: `Open ${issue.key} in Jira`, href: issue.url }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone={tone}>{issue.status}</Tag>
        {issue.priority && <Tag tone={priorityTone(issue.priority)}>{issue.priority}</Tag>}
        {issue.labels?.map((l) => (
          <Tag key={l}>{l}</Tag>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-[13px]">
        {[
          ["Assignee", issue.assignee],
          ["Reporter", issue.reporter],
          ["Due", issue.due_date || "—"],
          ["Updated", issue.updated ? formatStamp(issue.updated) : "—"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-teal-600/40 bg-navy-950/40 px-3 py-2">
            <dt className="text-[11px] text-muted">{k}</dt>
            <dd className="truncate font-medium">{v || "—"}</dd>
          </div>
        ))}
      </dl>

      {issue.description && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Description</p>
          <p className="mt-1 text-[13px] leading-6 text-ink/90">{issue.description}</p>
        </div>
      )}

      {issue.comments && issue.comments.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Latest comments</p>
          <ul className="mt-2 space-y-2">
            {issue.comments.map((c) => (
              <li key={c.created + c.author} className="flex gap-2.5 rounded-2xl border border-teal-600/40 bg-navy-950/40 px-3 py-2.5">
                <Avatar initials={initialsOf(c.author)} tone={avatarTone(c.author)} size={26} />
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-2 text-[11px]">
                    <span className="truncate font-semibold text-aqua">{c.author}</span>
                    <span className="shrink-0 text-muted">{formatStamp(c.created)}</span>
                  </p>
                  <p className="mt-1 text-[13px] leading-5">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ResponseFrame>
  );
}

/** `jira_result` → type "project" */
export function JiraProjectCard({ project }: { project: { key: string; name: string; description: string } }) {
  return (
    <ResponseFrame service="jira" title={project.name} subtitle={project.key}>
      <p className="text-[13px] leading-6">{project.description || "No description."}</p>
    </ResponseFrame>
  );
}
