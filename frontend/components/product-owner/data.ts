/** Demo data for the Product Owner day. Jira, ServiceNow and Outlook will replace it later. */

export type Phase = "morning" | "afternoon" | "evening";

export const PHASES: Record<
  Phase,
  { greeting: string; time: string; quote: string; next?: { phase: Phase; label: string }; suggestions: string[] }
> = {
  morning: {
    greeting: "Good morning",
    time: "9:00 AM",
    quote: "What should I prioritize for the release?",
    next: { phase: "afternoon", label: "Fast-forward to 1:30 PM" },
    suggestions: ["What is blocking our release?", "Prepare my release review.", "Review Jira acceptance criteria."],
  },
  afternoon: {
    greeting: "Good afternoon",
    time: "1:30 PM",
    quote: "What needs my attention today?",
    next: { phase: "evening", label: "Fast-forward to 4:30 PM" },
    suggestions: ["What needs my attention today?", "Draft the launch follow-up email.", "Which actions are due today?"],
  },
  evening: {
    greeting: "Good evening",
    time: "4:30 PM",
    quote: "What needs my attention today?",
    next: { phase: "morning", label: "Restart at 9:00 AM" },
    suggestions: ["Who is overloaded this sprint?", "What should I prepare for tomorrow?", "Show my pending approvals."],
  },
};

/* ── Morning ───────────────────────────────────────────────────────── */

export const READINESS = {
  eyebrow: "PineApp launch",
  title: "Release readiness",
  value: 91,
  meeting: {
    time: "12:00 PM",
    title: "PineApp Release Readiness Review",
    detail: "Align product, engineering, and leadership on launch readiness and remaining gaps.",
  },
  footnote: "Illustrative readiness gains · 9% remaining to reach 100%",
};

export const MORNING_TILES = [
  { id: "decisions", value: "", label: "Pending decisions", hint: "Resolve before 12 PM", gain: "+3%", critical: true },
  { id: "meetings", value: "12 PM", label: "Meetings", hint: "Release readiness review", gain: "+1%", critical: false },
  { id: "review", value: "Review", label: "Jira & backlog", hint: "Validate acceptance criteria", gain: "+2%", critical: false },
  { id: "approvals", value: "2", label: "Stakeholder approvals", hint: "Leadership and Marketing", gain: "+2%", critical: false },
  { id: "scope", value: "Scope", label: "Focus work", hint: "Prioritize launch essentials", gain: "+1%", critical: false },
];

export const READINESS_METRICS = [
  { id: "testing", title: "Testing Results", icon: "shield", value: 94, caption: "312 of 332 scenarios pass", tone: "pulse" },
  { id: "business", title: "Business Readiness", icon: "briefcase", value: 90, caption: "ops, support, training", tone: "aqua" },
  { id: "comms", title: "Communication Readiness", icon: "megaphone", value: 86, caption: "frontline message pending", tone: "amber" },
] as const;

export const SENTIMENT_MORNING = [
  { name: "Business Leadership", status: "Need approval" },
  { name: "Marketing", status: "Need approval" },
  { name: "Technology & Development", status: "Confident" },
  { name: "User Experience", status: "Confident" },
] as const;

export const SENTIMENT_AFTERNOON = SENTIMENT_MORNING.map((s) => ({ name: s.name, status: "Confident" as const }));

export const SPRINT_CAPACITY = { value: 78, people: [
  { name: "Alex", pct: 100 },
  { name: "Emma", pct: 100 },
  { name: "Noah", pct: 68 },
  { name: "Ava", pct: 92 },
] };

export const DECISIONS = [
  { id: "a11y", title: "Accessibility exception" },
  { id: "golive", title: "Go-live strategy" },
  { id: "offline", title: "Offline mode scope" },
  { id: "comms", title: "Comms launch date" },
];

/* ── Afternoon ─────────────────────────────────────────────────────── */

export type ActionItem = {
  id: string;
  n: string;
  title: string;
  detail: string;
  owner: string;
  due: "Today" | "Tomorrow";
  priority: "High" | "Medium" | "Low";
};

export const ACTION_ITEMS: ActionItem[] = [
  { id: "a11y-docs", n: "01", title: "Upload Accessibility Documentation", detail: "Publish accessibility guidance and supporting evidence so reviewers can verify launch readiness.", owner: "Alex", due: "Today", priority: "High" },
  { id: "onboarding", n: "02", title: "Review Onboarding Content", detail: "Check onboarding copy and guidance for clarity, accuracy, and a consistent employee experience.", owner: "Emma", due: "Today", priority: "High" },
  { id: "checklist", n: "03", title: "Validate Launch Checklist", detail: "Verify launch prerequisites and confirm technical readiness with the IT team.", owner: "IT Team", due: "Tomorrow", priority: "Medium" },
];

export const ACTION_FILTERS = ["All", "High priority", "Due today"] as const;

export const RELEASE_PLAN = [
  { label: "Final check-in", date: "Dec 13" },
  { label: "Patient communication", date: "Dec 16" },
  { label: "Launch announcement", date: "Dec 21" },
  { label: "Adoption update & feedback", date: "Jan 2" },
];

export const FOLLOW_UP = [
  { who: "Stakeholders", what: "Send readiness update" },
  { who: "Marketing team", what: "Publish launch announcement" },
  { who: "IT Support team", what: "Activate launch support playbook" },
];

/* ── Evening ───────────────────────────────────────────────────────── */

export const CAPACITY = {
  value: 84,
  people: [
    { name: "Alex", pct: 112, color: "#18b6f0" },
    { name: "Emma", pct: 100, color: "#7cc4f7" },
    { name: "Noah", pct: 68, color: "#7ee29b" },
    { name: "Ava", pct: 92, color: "#4fd1c5" },
  ],
};

export const WORKLOAD = {
  scaleMax: 125,
  limit: 100,
  rows: [
    { name: "Alex", pct: 112, label: "Overloaded", tone: "coral" },
    { name: "Noah", pct: 64, label: "Available", tone: "pulse" },
  ] as const,
  advice: "Reassign the training video refresh ticket to Noah to balance the workload.",
};

export const TOMORROW = {
  title: "Stakeholder communication distribution",
  detail: "Launch messaging and follow-up actions will be staged for your morning review.",
  when: "Tomorrow, Dec 7, 01:00 PM",
  attendees: ["AW", "EM", "SL"],
  more: 4,
};

export const PTO_REQUESTS = [
  { initial: "A", name: "Alex", range: "Jun 21, 2026 – Jun 30, 2026", amount: "40 hours" },
  { initial: "E", name: "Emma", range: "Jul 3, 2026", amount: "8 hours" },
  { initial: "A", name: "Ava", range: "Jul 7, 2026 – Jul 10, 2026", amount: "24 hours" },
];

export const SERVICENOW_REQUESTS = [
  { initial: "P", name: "Priya", what: "Figma seat", amount: "$15" },
  { initial: "E", name: "Emma", what: "Claude Code subscription", amount: "$20" },
  { initial: "J", name: "Joy", what: "VPN access", amount: "-" },
  { initial: "M", name: "Marcus", what: "Hardware - Monitor", amount: "$289" },
];

export const RECOGNITION = {
  title: "Alex a Golden Pineapple",
  body: "Successfully delivered two new features for PineApp and enhanced user experience to improve usability for all users. 5 accessibility fixes lifted readiness by 4 points. A nomination is received.",
};
