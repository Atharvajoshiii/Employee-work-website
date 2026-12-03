"use client";

import { useState } from "react";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { ApprovalCard } from "@/components/responses/ApprovalCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Popover } from "@/components/ui/Popover";
import { messageOf } from "@/lib/api/client";
import { useRemote } from "@/lib/hooks/useApi";
import type { PendingApproval } from "@/lib/types/responses";

function PendingList() {
  const assistant = useAssistant();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { data, error, loading } = useRemote<PendingApproval[]>("/api/v1/actions/pending", assistant.dataVersion);

  const approveAll = async () => {
    if (!data?.length) return;
    setBusy(true);
    try {
      const res = await assistant.approveBatch(data.map((a) => a.id));
      toast.show(res.failed ? `${res.approved} approved, ${res.failed} couldn’t be applied.` : `${res.approved} approved.`);
    } catch (err) {
      toast.show(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-[15px] font-semibold">Needs your approval</h3>
        {data && data.length > 1 && (
          <Button variant="primary" className="min-h-8 px-3 text-xs" disabled={busy} onClick={approveAll}>
            {busy ? "Working…" : `Approve all ${data.length}`}
          </Button>
        )}
      </div>
      {error && !data && <p role="alert" className="text-xs text-coral">{error}</p>}
      {!data && loading && <p className="text-xs text-muted">Loading…</p>}
      {data?.length === 0 && (
        <p className="py-6 text-center text-[13px] text-muted">You’re all caught up. Nothing is waiting for approval.</p>
      )}
      {data?.map((a) => (
        <ApprovalCard key={a.id} approval={a} onApprove={assistant.approveAction} onCancel={assistant.cancelAction} />
      ))}
    </div>
  );
}

/** Bell with a live count of proposals waiting for this profile's confirmation. */
export function NotificationBell() {
  const { notifications } = useProfile();
  const count = notifications.length;

  return (
    <Popover
      buttonLabel={count ? `Notifications, ${count} waiting` : "Notifications"}
      buttonClassName="relative grid size-10 place-items-center rounded-full border border-teal-600/60 bg-navy-800/60 text-ink transition hover:border-aqua/50"
      panelClassName="w-[min(92vw,420px)]"
      button={
        <>
          <Icon name="bell" size={17} />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-coral px-1 text-[9px] font-bold text-navy-950">
              {count}
            </span>
          )}
        </>
      }
    >
      {() => <PendingList />}
    </Popover>
  );
}
