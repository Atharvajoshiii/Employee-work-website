// Sample payloads for the response-card showcase only. Replace with live backend data when wiring.
import type { JiraIssue, OutlookEvent, OutlookMessage, PendingApproval, TeamsChat, TeamsMessage } from "@/lib/types/responses";

export const MAIL: OutlookMessage[] = [
  {
    id: "m1", subject: "PineApp release notes v2.4 — UX edits", from: "Priya Shah", from_address: "priya.shah@example.com",
    received: "2026-10-26T08:12:00Z", is_read: false, preview: "Three suggested edits to the navigation labels before the review…",
    body: "Hi Alex,\n\nI've added three suggested edits to the v2.4 release notes: clearer navigation labels, a shorter intro, and an updated screenshot on page 2.\n\nCould you review before the 12:00 PM review?\n\nThanks,\nPriya",
  },
  { id: "m2", subject: "Accessibility sign-off needed", from: "Emily Wilson", from_address: "emily.wilson@example.com", received: "2026-10-26T07:45:00Z", is_read: false, preview: "4 of 11 WCAG checks still need your sign-off." },
  { id: "m3", subject: "Training video refresh", from: "Sarah Mitchell", from_address: "sarah.mitchell@example.com", received: "2026-10-25T16:30:00Z", is_read: true, preview: "Thanks for the feedback — new cut is due Jun 20." },
];

export const EVENTS: OutlookEvent[] = [
  { id: "e1", subject: "Baptist Platform Alignment", start: "2026-10-26T10:00:00.0000000", end: "2026-10-26T11:00:00.0000000", timezone: "Eastern Standard Time", location: "Teams meeting", organizer: "Sophia Lee" },
  { id: "e2", subject: "Technical Dependency Review", start: "2026-10-26T11:30:00.0000000", end: "2026-10-26T12:00:00.0000000", timezone: "Eastern Standard Time", location: "Room 4B", organizer: "Alex Morgan" },
  { id: "e3", subject: "Sprint 24 Planning", start: "2026-10-26T14:00:00.0000000", end: "2026-10-26T15:00:00.0000000", timezone: "Eastern Standard Time", location: null, organizer: "Sophia Lee" },
];

export const TEAMS_CHATS: TeamsChat[] = [
  { id: "c1", topic: "PineApp Release", chat_type: "group", updated: "2026-10-26T08:20:00Z", preview: "Build 2.4.1 is green on staging.", members: ["Priya Shah", "Emily Wilson", "Daniel Lee"] },
  { id: "c2", topic: "Sophia Lee", chat_type: "oneOnOne", updated: "2026-10-26T07:58:00Z", preview: "Can we confirm the offline-mode decision before 12?", members: ["Sophia Lee"] },
];

export const TEAMS_MESSAGES: TeamsMessage[] = [
  { id: "t1", sender: "Emily Wilson", created: "2026-10-26T08:05:00Z", content: "QA needs a confirmed integration build before end-to-end testing." },
  { id: "t2", sender: "Daniel Lee", created: "2026-10-26T08:12:00Z", content: "Location search API response is confirmed. Pushing the build now." },
  { id: "t3", sender: "Priya Shah", created: "2026-10-26T08:20:00Z", content: "Nav labels updated. Ready for review." },
];

const SITE = "https://example.atlassian.net/browse";

export const ISSUES: JiraIssue[] = [
  { key: "KAN-2", summary: "Confirm location search API response", status: "In Progress", issue_type: "Task", priority: "High", assignee: "Daniel Lee", updated: "2026-10-26T07:40:00Z", url: `${SITE}/KAN-2` },
  { key: "KAN-5", summary: "Location permission edge cases", status: "To Do", issue_type: "Story", priority: "Medium", assignee: "Unassigned", updated: "2026-10-25T15:10:00Z", url: `${SITE}/KAN-5` },
  { key: "KAN-9", summary: "Fix keyboard focus order on provider search", status: "Done", issue_type: "Bug", priority: "Low", assignee: "Alex Rodriguez", updated: "2026-10-24T11:00:00Z", url: `${SITE}/KAN-9` },
];

export const ISSUE_DETAIL: JiraIssue = {
  ...ISSUES[0],
  description: "Validate the response shape and error handling of the location search API before UI integration begins.",
  reporter: "Sophia Lee",
  created: "2026-10-20T09:00:00Z",
  due_date: "2026-10-29",
  labels: ["api", "sprint-24"],
  comments: [
    { author: "Alex Morgan", body: "Contract is agreed; waiting on staging deploy.", created: "2026-10-25T14:00:00Z" },
    { author: "Daniel Lee", body: "Deploy scheduled for this morning.", created: "2026-10-26T07:40:00Z" },
  ],
};

const IN_10 = "2026-10-26T09:10:00Z";

export const APPROVALS: PendingApproval[] = [
  { id: "a1", action: "teams_send_message", project_key: "Microsoft", expires_at: IN_10, arguments: { chat_name: "PineApp Release", chat_id: "c1", message: "Sprint plan draft is ready for review. Two dependencies remain open — owners to confirm by Oct 30." } },
  { id: "a2", action: "outlook_send_mail", project_key: "Microsoft", expires_at: IN_10, arguments: { to: "sophia.lee@example.com", subject: "PineApp review — readiness summary", body: "Hi Sophia,\n\nReadiness is at 91%. Remaining: 2 accessibility items and the training video.\n\nAlex" } },
  { id: "a3", action: "outlook_create_event", project_key: "Microsoft", expires_at: IN_10, arguments: { subject: "Dependency owners sync", start: "2026-10-27T10:00:00", end: "2026-10-27T10:30:00", timezone: "Eastern Standard Time", location: "Teams meeting", attendee: "daniel.lee@example.com" } },
  { id: "a4", action: "jira_create_issue", project_key: "KAN", expires_at: IN_10, arguments: { summary: "Add offline-mode scope decision to sprint agenda", issue_type: "Task", description: "Capture decision outcome and update the Sprint 24 plan." } },
  { id: "a5", action: "jira_transition_issue", project_key: "KAN", expires_at: IN_10, arguments: { issue_key: "KAN-2", status: "Done" } },
];
