"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";
import type { ServiceNowApproval, ServiceNowRequest } from "@/lib/types/api";
import { EmptyResult, ResponseFrame } from "./ResponseFrame";

const stateTone = (state: string): Tone => {
  const s = state.toLowerCase();
  if (s.includes("approved") || s.includes("closed") || s.includes("complete")) return "pulse";
  if (s.includes("reject") || s.includes("cancel")) return "coral";
  if (s.includes("request") || s.includes("pending") || s.includes("wait")) return "amber";
  return "muted";
};

const day = (value: string) => (value ? value.slice(0, 10) : "");

// ServiceNow returns display values ("Requested"), so compare case-insensitively.
const isPending = (a: ServiceNowApproval) => a.state.toLowerCase() === "requested";

/** `servicenow_result` → type "servicenow_approvals". Pending approvals can be selected and decided. */
export function ServiceNowApprovalsList({
  items,
  onDecide,
}: {
  items: ServiceNowApproval[];
  onDecide?: (decision: "approved" | "rejected", ids: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const pending = items.filter(isPending);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <ResponseFrame service="servicenow" title="Approvals" subtitle={`${pending.length} waiting for a decision`} count={items.length}>
      {items.length === 0 ? (
        <EmptyResult message="No approvals found." />
      ) : (
        <>
          <ul className="-my-1 divide-y divide-white/5">
            {items.map((a) => {
              const canSelect = isPending(a);
              return (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  {canSelect ? (
                    <input
                      type="checkbox"
                      aria-label={`Select approval for ${a.for || a.approver}`}
                      checked={selected.includes(a.id)}
                      onChange={() => toggle(a.id)}
                      className="size-4 shrink-0 accent-[#7ee29b]"
                    />
                  ) : (
                    <span className="size-4 shrink-0" aria-hidden />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{a.for || "Approval"}</p>
                    <p className="flex items-center gap-1.5 truncate text-[11px] text-muted">
                      <Icon name="users" size={12} />
                      {a.approver}
                      {a.due && <span>· due {day(a.due)}</span>}
                    </p>
                  </div>
                  <Tag tone={stateTone(a.state)} className="shrink-0">
                    {a.state}
                  </Tag>
                </li>
              );
            })}
          </ul>
          {pending.length > 0 && onDecide && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/5 pt-4">
              <Button variant="confirm" icon="check" disabled={!selected.length} onClick={() => onDecide("approved", selected)}>
                Approve {selected.length || ""}
              </Button>
              <Button variant="danger" disabled={!selected.length} onClick={() => onDecide("rejected", selected)}>
                Reject {selected.length || ""}
              </Button>
              <Button variant="secondary" onClick={() => setSelected(selected.length === pending.length ? [] : pending.map((p) => p.id))}>
                {selected.length === pending.length ? "Clear" : "Select all"}
              </Button>
            </div>
          )}
        </>
      )}
    </ResponseFrame>
  );
}

/** `servicenow_result` → type "servicenow_requests" */
export function ServiceNowRequestsList({ items }: { items: ServiceNowRequest[] }) {
  return (
    <ResponseFrame service="servicenow" title="Service requests" count={items.length}>
      {items.length === 0 ? (
        <EmptyResult message="No requests found." />
      ) : (
        <ul className="-my-1 divide-y divide-white/5">
          {items.map((r) => (
            <li key={r.id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-pulse">{r.number}</p>
                  <p className="text-[13px] font-medium">{r.summary || "Service request"}</p>
                </div>
                <Tag tone={stateTone(r.state)} className="shrink-0">
                  {r.state}
                </Tag>
              </div>
              <p className={cn("mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted")}>
                {r.requested_for && <span>For {r.requested_for}</span>}
                {r.opened && <span>Opened {day(r.opened)}</span>}
                {r.price && <span>{r.price}</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </ResponseFrame>
  );
}

/** `servicenow_result` → type "servicenow_request" */
export function ServiceNowRequestDetail({ item }: { item: ServiceNowRequest }) {
  return (
    <ResponseFrame service="servicenow" title={item.summary || item.number} subtitle={item.number}>
      <div className="flex flex-wrap gap-2">
        <Tag tone={stateTone(item.state)}>{item.state}</Tag>
        {item.approval && <Tag>Approval: {item.approval}</Tag>}
        {item.stage && <Tag>Stage: {item.stage}</Tag>}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
        {[
          ["Requested for", item.requested_for],
          ["Opened", day(item.opened)],
          ["Price", item.price],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[11px] text-muted">{k}</dt>
            <dd>{v || "—"}</dd>
          </div>
        ))}
      </dl>
      {item.description && <p className="mt-4 text-[13px] leading-6 text-ink/90">{item.description}</p>}
      {item.items && item.items.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] text-muted">Items</p>
          <ul className="mt-2 divide-y divide-white/5">
            {item.items.map((i) => (
              <li key={i.number} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                <span className="min-w-0 truncate">
                  <span className="text-pulse">{i.number}</span> {i.summary}
                </span>
                <Tag tone={stateTone(i.state)}>{i.state}</Tag>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ResponseFrame>
  );
}
