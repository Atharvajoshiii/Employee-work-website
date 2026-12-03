"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { messageOf } from "@/lib/api/client";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/cn";
import { toneText } from "@/lib/tone";
import type { ApprovalAction, ApprovalStatus, PendingApproval, ServiceKey } from "@/lib/types/responses";
import { SERVICES } from "./ResponseFrame";

type Description = {
  service: ServiceKey;
  icon: IconName;
  label: string;
  done: string;
  fields: [string, string][];
  body?: string;
};

/** Turns a pending action into a human-readable proposal. Every write needs explicit confirmation. */
export function describeApproval(a: PendingApproval): Description {
  const g = (k: string) => {
    const v = a.arguments[k];
    return v === null || v === undefined ? "" : String(v);
  };
  const map: Record<ApprovalAction, () => Description> = {
    teams_send_message: () => ({
      service: "teams", icon: "send", label: "Send a Teams message", done: "Message sent",
      fields: [["Chat", g("chat_name") || g("chat_id")]], body: g("message"),
    }),
    outlook_send_mail: () => ({
      service: "outlook", icon: "send", label: "Send an Outlook email", done: "Email sent",
      fields: [["To", g("to")], ["Subject", g("subject")]], body: g("body"),
    }),
    outlook_create_event: () => ({
      service: "outlook", icon: "calendar", label: "Create a calendar event", done: "Event created",
      fields: [
        ["Title", g("subject")],
        ["When", `${g("start").slice(0, 16).replace("T", " ")} → ${g("end").slice(11, 16)} (${g("timezone")})`],
        ...(g("location") ? ([["Where", g("location")]] as [string, string][]) : []),
        ...(g("attendee") ? ([["Attendee", g("attendee")]] as [string, string][]) : []),
      ],
    }),
    jira_create_issue: () => ({
      service: "jira", icon: "plus", label: "Create a Jira issue", done: "Issue created",
      fields: [["Summary", g("summary")], ["Type", g("issue_type") || "Task"]], body: g("description"),
    }),
    jira_update_issue: () => ({
      service: "jira", icon: "jira", label: "Update a Jira issue", done: "Issue updated",
      fields: [
        ["Issue", g("issue_key")],
        ...(g("summary") ? ([["Summary", g("summary")]] as [string, string][]) : []),
        ...(g("priority") ? ([["Priority", g("priority")]] as [string, string][]) : []),
      ],
      body: g("description"),
    }),
    jira_assign_issue: () => ({
      service: "jira", icon: "users", label: "Change a Jira assignment", done: "Issue assigned",
      fields: [["Issue", g("issue_key")], ["Assign to", g("assignee_query")]],
    }),
    jira_add_comment: () => ({
      service: "jira", icon: "chat", label: "Add a Jira comment", done: "Comment added",
      fields: [["Issue", g("issue_key")]], body: g("comment"),
    }),
    jira_transition_issue: () => ({
      service: "jira", icon: "flag", label: "Change a Jira issue status", done: "Status changed",
      fields: [["Issue", g("issue_key")], ["New status", g("status")]],
    }),
    servicenow_decide_approvals: () => {
      const ids = Array.isArray(a.arguments.approval_ids) ? a.arguments.approval_ids : [];
      const verb = g("decision") === "rejected" ? "Reject" : "Approve";
      return {
        service: "servicenow", icon: "clipboard", label: `${verb} ${ids.length} ServiceNow approval${ids.length === 1 ? "" : "s"}`,
        done: g("decision") === "rejected" ? "Approvals rejected" : "Approvals granted",
        fields: [["Decision", g("decision") === "rejected" ? "Reject" : "Approve"], ["Approvals", `${ids.length} selected`]],
        body: g("comment"),
      };
    },
  };
  return (map[a.action] ?? (() => ({
    service: "jira" as ServiceKey, icon: "info" as IconName, label: a.label ?? "Apply a change", done: "Change applied", fields: [],
  })))();
}

/**
 * Human-in-the-loop card for any write action (`approval_required` event).
 * `onApprove` / `onCancel` perform the real call; a rejected promise shows the reason and lets the user retry.
 */
export function ApprovalCard({
  approval,
  status: controlled,
  onApprove,
  onCancel,
}: {
  approval: PendingApproval;
  status?: ApprovalStatus;
  onApprove?: (id: string) => Promise<void> | void;
  onCancel?: (id: string) => Promise<void> | void;
}) {
  const [local, setLocal] = useState<ApprovalStatus>("pending");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = controlled ?? local;
  const d = describeApproval(approval);
  const svc = SERVICES[d.service];

  const run = async (kind: "approve" | "cancel") => {
    setBusy(true);
    setError(null);
    try {
      await (kind === "approve" ? onApprove?.(approval.id) : onCancel?.(approval.id));
      setLocal(kind === "approve" ? "approved" : "cancelled");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card
      as="article"
      className={cn(
        status === "pending" && "border-amber/50",
        status === "approved" && "border-pulse/50",
        status === "cancelled" && "opacity-70",
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border border-teal-600/60 bg-navy-950/50", toneText[svc.tone])}>
          <Icon name={d.icon} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn("text-[11px] font-semibold", status === "approved" ? "text-pulse" : status === "cancelled" ? "text-muted" : "text-amber")}>
            {status === "approved" ? "Approved" : status === "cancelled" ? "Cancelled" : "Approval required"} · {svc.name}
          </p>
          <h3 className="font-display text-[16px] font-semibold">{status === "approved" ? d.done : d.label}</h3>
        </div>
        {status === "pending" && approval.expires_at && (
          <span className="shrink-0 rounded-full bg-amber/15 px-2.5 py-0.5 text-[11px] font-medium text-amber">
            Expires {formatClock(approval.expires_at)}
          </span>
        )}
      </div>

      <dl className="mt-4 space-y-2 rounded-2xl bg-navy-950/50 p-4 text-[13px]">
        {d.fields.map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="w-20 shrink-0 text-[11px] text-muted">{k}</dt>
            <dd className="min-w-0 break-words font-medium">{v}</dd>
          </div>
        ))}
        {d.body && <p className="whitespace-pre-line border-t border-white/5 pt-3 text-ink/90">{d.body}</p>}
      </dl>

      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-2xl border border-coral/40 bg-coral/10 px-3 py-2 text-xs text-coral">
          <Icon name="alert" size={14} className="mt-0.5" />
          {error}
        </p>
      )}

      {status === "pending" ? (
        <>
          <div className="mt-4 flex gap-3">
            <Button variant="confirm" icon="check" className="flex-1" disabled={busy} onClick={() => run("approve")}>
              {busy ? "Working…" : error ? "Try again" : "Confirm"}
            </Button>
            <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => run("cancel")}>
              Cancel
            </Button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
            <Icon name="mic" size={12} />
            Or say &ldquo;confirm&rdquo; to apply this exact change, or &ldquo;cancel&rdquo; to discard it.
          </p>
        </>
      ) : (
        <p className={cn("mt-4 flex items-center gap-2 text-xs font-semibold", status === "approved" ? "text-pulse" : "text-muted")}>
          <Icon name={status === "approved" ? "check-circle" : "x"} size={15} />
          {status === "approved" ? "Done. The approved change was completed." : "That change was cancelled."}
        </p>
      )}
    </Card>
  );
}
