"use client";

import { useAssistant, type CardEvent } from "@/components/providers/AssistantProvider";
import { ApprovalCard } from "@/components/responses/ApprovalCard";
import { ConnectionRequiredCard } from "@/components/responses/ConnectionRequiredCard";
import { JiraBoardCard, JiraIssueDetail, JiraIssueList, JiraProjectCard } from "@/components/responses/JiraCards";
import { OutlookFolders, OutlookMailDetail, OutlookMailList, OutlookSchedule } from "@/components/responses/OutlookCards";
import { NotesCard, RemindersCard, type Note, type Reminder } from "@/components/responses/PersonalCards";
import { ServiceNowApprovalsList, ServiceNowRequestDetail, ServiceNowRequestsList } from "@/components/responses/ServiceNowCards";
import { TeamsChatList, TeamsMessages } from "@/components/responses/TeamsCards";
import { UiComponentCard } from "@/components/responses/UiComponentCard";
import { useApi } from "@/lib/hooks/useApi";
import { useConnect } from "@/lib/hooks/useConnect";
import type { ServiceNowApproval, ServiceNowRequest } from "@/lib/types/api";
import type { JiraBoard, JiraIssue, OutlookEvent, OutlookMessage, PendingApproval, TeamsChat, TeamsMessage } from "@/lib/types/responses";
import { DemoCard } from "./DemoCards";

type Data = Record<string, unknown>;
const as = <T,>(v: unknown) => v as T;

/** Maps one backend result event to its native card. */
export function ResultCard({ card }: { card: CardEvent }) {
  const assistant = useAssistant();
  const api = useApi();
  const { connect } = useConnect();
  const d = card.data as Data;

  switch (card.event) {
    case "approval_required":
      return (
        <ApprovalCard
          approval={as<PendingApproval>(d)}
          status={assistant.approvalStatus[as<PendingApproval>(d).id]}
          onApprove={assistant.approveAction}
          onCancel={assistant.cancelAction}
        />
      );

    case "connection_required":
      return <ConnectionRequiredCard service="jira" detail={d.site_url ? String(d.site_url) : undefined} onConnect={() => connect("jira")} />;

    case "microsoft_connection_required": {
      const service = d.service === "teams" ? "teams" : "outlook";
      return <ConnectionRequiredCard service={service} onConnect={() => connect(service)} />;
    }

    case "jira_result":
      if (d.type === "issues") return <JiraIssueList issues={as<JiraIssue[]>(d.items)} />;
      if (d.type === "issue") return <JiraIssueDetail issue={as<JiraIssue>(d.item)} />;
      if (d.type === "board") return <JiraBoardCard board={as<JiraBoard>(d.item)} />;
      if (d.type === "project") return <JiraProjectCard project={as<{ key: string; name: string; description: string }>(d.item)} />;
      return null;

    case "microsoft_result":
      switch (d.type) {
        case "teams_chats": return <TeamsChatList chats={as<TeamsChat[]>(d.items)} />;
        case "teams_messages": return <TeamsMessages messages={as<TeamsMessage[]>(d.items)} />;
        case "outlook_messages": return <OutlookMailList items={as<OutlookMessage[]>(d.items)} />;
        case "outlook_message": return <OutlookMailDetail message={as<OutlookMessage>(d.item)} />;
        case "outlook_events": return <OutlookSchedule events={as<OutlookEvent[]>(d.items)} />;
        case "outlook_folders": return <OutlookFolders folders={as<{ id: string; displayName: string; totalItemCount: number; unreadItemCount: number }[]>(d.items)} />;
        default: return null;
      }

    case "servicenow_result":
      if (d.type === "servicenow_approvals") {
        return <ServiceNowApprovalsList items={as<ServiceNowApproval[]>(d.items)} onDecide={assistant.proposeServiceNow} />;
      }
      if (d.type === "servicenow_requests") return <ServiceNowRequestsList items={as<ServiceNowRequest[]>(d.items)} />;
      if (d.type === "servicenow_request") return <ServiceNowRequestDetail item={as<ServiceNowRequest>(d.item)} />;
      return null;

    case "personal_result":
      if (d.type === "note") return <NotesCard notes={[as<Note>(d.item)]} />;
      if (d.type === "notes") return <NotesCard notes={as<Note[]>(d.items)} query={d.query ? String(d.query) : undefined} />;
      if (d.type === "reminder" || d.type === "reminders") {
        const reminders = d.type === "reminder" ? [as<Reminder>(d.item)] : as<Reminder[]>(d.items);
        return <RemindersCard reminders={reminders} onComplete={(id) => api.post(`/api/v1/reminders/${id}/complete`).then(() => undefined)} />;
      }
      return null;

    case "ui_component":
      return <UiComponentCard data={d} />;

    default:
      return <DemoCard event={card.event} data={d} />;
  }
}
