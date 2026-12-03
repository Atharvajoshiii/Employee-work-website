// Shapes mirror the backend's structured response events (see backend/IMPLEMENTATION_PLAN.md §3.5–3.6).
// UI components consume these directly so wiring is a straight pass-through.

export type JiraIssue = {
  key: string;
  summary: string;
  status: string;
  issue_type: string;
  priority: string;
  assignee: string;
  updated: string;
  url: string;
  // present on detail reads only
  description?: string;
  reporter?: string;
  created?: string;
  due_date?: string;
  labels?: string[];
  comments?: { author: string; body: string; created: string }[];
};

/** `jira_result` → type "board": structured findings from the BHC-PPM sprint-board knowledge base. */
export type JiraBoardIssue = {
  key: string;
  summary: string;
  status: string;
  priority?: string | null;
  assignee?: string | null;
  story_points?: number | null;
  tags?: string[];
  note?: string | null;
  proposed?: boolean;
};

export type JiraBoard = {
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  metrics?: { label: string; value: string; tone?: string }[];
  issues?: JiraBoardIssue[];
  footnote?: string | null;
};

export type OutlookMessage = {
  id: string;
  subject: string;
  from: string;
  from_address: string;
  received: string;
  preview: string;
  is_read: boolean;
  url?: string;
  body?: string;
};

export type OutlookEvent = {
  id: string;
  subject: string;
  /** Graph returns local wall-clock time without an offset, e.g. 2026-10-26T10:00:00.0000000 */
  start: string;
  end: string;
  timezone: string;
  location?: string | null;
  organizer?: string | null;
  url?: string;
};

export type TeamsChat = {
  id: string;
  topic: string;
  chat_type: "oneOnOne" | "group" | "meeting" | string;
  updated: string;
  preview: string;
  members: string[];
};

export type TeamsMessage = {
  id: string;
  content: string;
  sender: string;
  created: string;
  chat_id?: string;
  chat_topic?: string;
};

export type ApprovalAction =
  | "jira_create_issue"
  | "jira_update_issue"
  | "jira_assign_issue"
  | "jira_add_comment"
  | "jira_transition_issue"
  | "teams_send_message"
  | "outlook_send_mail"
  | "outlook_create_event"
  | "servicenow_decide_approvals";

export type PendingApproval = {
  id: string;
  action: ApprovalAction;
  arguments: Record<string, unknown>;
  project_key: string;
  expires_at: string;
  /** Present on GET /actions/pending. */
  label?: string;
};

export type ApprovalStatus = "pending" | "approved" | "cancelled";

export type ServiceKey = "outlook" | "teams" | "jira" | "servicenow";
