// Shapes returned by the backend (see backend/IMPLEMENTATION_PLAN.md §9).

export type ViewHero = {
  eyebrow: string;
  title: string;
  body: string;
  pills?: string[];
  rings?: { name: string; value: number; tone: string; caption: string }[];
};

type WidgetBase = { id: string; span: "1" | "2" | "full"; data_source: "demo" | "live"; note?: string };

export type ListItemData = { id?: string; label: string; tone?: string; tag?: string; tag_tone?: string };

export type TaskWidgetData = WidgetBase & {
  type: "task";
  icon: string;
  title: string;
  body?: string;
  eyebrow?: string;
  tone?: string;
  accent?: string;
  progress?: number;
  progress_tone?: string;
  cta?: string;
};

export type MetricWidgetData = WidgetBase & {
  type: "metric";
  icon: string;
  title: string;
  value?: string;
  value_tone?: string;
  unit?: string;
  eyebrow?: string;
  progress?: number;
  body?: string;
  cta?: string;
};

export type ListWidgetData = WidgetBase & {
  type: "list";
  icon: string;
  title: string;
  items: ListItemData[];
  eyebrow?: string;
  eyebrow_tone?: string;
  count?: string;
  count_caption?: string;
  progress?: number;
  cta?: string;
  /** Present on the live ServiceNow widget: the approvals "Approve all" acts on. */
  approval_ids?: string[];
};

export type RecommendationWidgetData = WidgetBase & { type: "recommendation"; title: string; body: string; cta: string; eyebrow?: string };
export type LiveQuoteWidgetData = WidgetBase & { type: "live_quote"; speaker: string; quote: string };
export type EmailDraftWidgetData = WidgetBase & { type: "email_draft"; title: string; eyebrow?: string; body: string; cta: string };
export type DecisionWidgetData = WidgetBase & { type: "decision"; decision_id: string };

export type WidgetData =
  | TaskWidgetData
  | MetricWidgetData
  | ListWidgetData
  | RecommendationWidgetData
  | LiveQuoteWidgetData
  | EmailDraftWidgetData
  | DecisionWidgetData;

export type ViewPayload = {
  persona: string;
  view: string;
  title: string;
  period: "morning" | "afternoon" | "evening";
  hero: ViewHero;
  ask: { placeholder: string; suggestions: string[]; connected_to: string };
  widgets: { title: string; items: WidgetData[] };
  sources: { name: string; tone: string; status: string }[];
  handled: { count: number; saved: string; ring: number };
  voice_quote: string;
};

export type DecisionData = {
  id: string;
  title: string;
  due: string;
  recommendation: string;
  confidence: number;
  default_option: string;
  options: { id: string; title: string; title_tone: string; detail: string; recommended?: boolean }[];
  rationale: { label: string; tone: string }[];
  confirmed: { option_id: string; confirmed_at: string } | null;
};

export type DecisionResult = { decision_id: string; option_id: string; title: string; status: string; next_steps: string[] };

export type NotificationData = { id: string; kind: string; title: string; tone: string; created_at: string; expires_at: string };

export type IntegrationStatus = { jira: boolean; teams: boolean; outlook: boolean; servicenow: boolean };

export type ServiceNowApproval = { id: string; state: string; approver: string; for: string; due: string; comments: string; created: string };

export type ServiceNowRequest = {
  id: string;
  number: string;
  summary: string;
  state: string;
  approval: string;
  stage: string;
  requested_for: string;
  opened: string;
  price: string;
  description?: string;
  items?: { number: string; summary: string; state: string; approval: string; price: string }[];
};

export type DailyBriefingData = {
  status: "ready" | "generating";
  persona?: string;
  profile_name?: string;
  date?: string;
  date_label?: string;
  greeting?: string;
  summary?: string;
  priorities?: string[];
  risks?: string[];
  schedule?: { title: string; start?: string | null; end?: string | null; location?: string; organizer?: string }[];
  approvals?: { label: string; approver?: string; due?: string | null; created?: string | null }[];
  team_updates?: { topic: string; preview: string; updated?: string | null }[];
  reminders?: { title: string; due_at?: string | null; details?: string }[];
  sources?: { name: string; status: string; detail?: string; count?: number; updated?: string }[];
  retry_after_seconds?: number;
};
