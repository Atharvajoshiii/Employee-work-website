import type { IconName } from "@/components/ui/Icon";
import type { Priority } from "./schedule";

/* ── Check-in: mood → goal ─────────────────────────────────────────── */

export const MOODS = ["Confident", "Doing OK", "Slightly Anxious", "Overwhelmed"] as const;
export type Mood = (typeof MOODS)[number];

export const MOOD_REPLY: Record<Mood, string> = {
  Confident: "Great. I’ll protect deep-work time and keep the noise out.",
  "Doing OK": "Good. I’ll keep the day steady and only flag what matters.",
  "Slightly Anxious": "That’s understandable. I’ll break the day into small steps and keep the review prep front and center.",
  Overwhelmed: "Thanks for telling me. I’ll cut the day down to what matters and move the rest.",
};
export const GENERIC_MOOD_REPLY = "Thanks for sharing. I’ll shape the day around that.";
export const GOAL_QUESTION = "What would make today successful?";

export const MOOD_BRIEF: Record<Mood, { title: string; tag: string; icon: IconName }> = {
  Confident: { title: "A protected day for deep work", tag: "Focused", icon: "target" },
  "Doing OK": { title: "A steady day, well paced", tag: "Steady", icon: "check-circle" },
  "Slightly Anxious": { title: "A calmer path to the review", tag: "Calm", icon: "heart" },
  Overwhelmed: { title: "Your day, cut down to what matters", tag: "Busy", icon: "gauge" },
};

export const GOALS = ["Finish work successfully", "Nail the release review", "Clear my backlog"] as const;

export const GOAL_REC: Record<(typeof GOALS)[number], string> = {
  "Finish work successfully": "I recommend protecting your focus today.",
  "Nail the release review": "I recommend preparing for the 12:00 PM review first.",
  "Clear my backlog": "I recommend clearing the smallest items first.",
};
export const CUSTOM_GOAL_REC = "I recommend building today around your goal.";

/* ── Brief ─────────────────────────────────────────────────────────── */

export const BRIEF_TILES = [
  { id: "release", value: "1", label: "Release review", hint: "High priority · starts 12 PM", tone: "coral" },
  { id: "completion", value: "3", label: "Completion tasks", hint: "Medium priority · about 50 min", tone: "amber" },
  { id: "admin", value: "2", label: "Admin actions", hint: "Timesheet and PTO · 6 min", tone: "plain" },
  { id: "focus", value: "45m", label: "Focus time", hint: "Protected for deep work", tone: "plain" },
] as const;

export type Task = {
  id: string;
  title: string;
  detail: string;
  priority: Priority;
  est: string;
  /** Time-of-day slot, used by the time-blocked plan. */
  at?: string;
  recommended?: boolean;
  /** Opens the workspace view when chosen. */
  opensWorkspace?: boolean;
  /** Finished: shows a "Complete" pill in place of the priority. */
  done?: boolean;
};

export const T = {
  a11y: { id: "a11y", title: "Accessibility checklist", detail: "4 of 11 left", priority: "High", est: "25 min" },
  training: { id: "training", title: "Training validation", detail: "23 comments", priority: "Medium", est: "15 min" },
  prep: { id: "prep", title: "Release review prep", detail: "12 PM", priority: "Medium", est: "10 min", opensWorkspace: true },
  timesheet: { id: "timesheet", title: "Timesheet", detail: "Due 5 PM", priority: "Low", est: "4 min" },
  pto: { id: "pto", title: "PTO request", detail: "Jun 20–23", priority: "Low", est: "2 min" },
  accomplishment: { id: "accomplishment", title: "Accomplishment submission", detail: "Drafted", priority: "Low", est: "3 min" },
} satisfies Record<string, Task>;

export const IMPORTANT_TODAY: Task[] = [T.a11y, T.training, T.prep];
export const IMPORTANT_NAIL_REVIEW: Task[] = [T.prep, T.a11y, T.training];
export const WORKSPACE_TASKS: Task[] = [T.a11y, T.training, T.prep, T.timesheet, T.pto, T.accomplishment];

/* ── Voice / dock questions ────────────────────────────────────────── */

/** The fastest route through the day: seven stops, done by 10:24 AM. */
export const TIMELINE: Task[] = [
  { ...T.a11y, at: "9:15 AM", detail: "25 min · 4 of 11 left", recommended: true },
  { ...T.training, at: "9:40 AM", detail: "15 min · 23 comments" },
  { ...T.prep, at: "9:55 AM", detail: "10 min · 12 PM" },
  { id: "docs-edits", title: "Documentation edits", detail: "10 min · 3 edits", priority: "Medium", est: "10 min", at: "10:05 AM" },
  { ...T.timesheet, at: "10:15 AM", detail: "4 min · Due 5 PM" },
  { ...T.pto, at: "10:19 AM", detail: "2 min · Jun 20–23" },
  { ...T.accomplishment, at: "10:21 AM", detail: "3 min · Drafted" },
];

export type VoiceViewId = "fastest" | "wait" | "focus" | "approvals";

export const DOCK_CHIPS: { id: VoiceViewId; label: string }[] = [
  { id: "fastest", label: "What’s the fastest path through my day?" },
  { id: "wait", label: "What can wait until tomorrow?" },
  { id: "focus", label: "What should I focus on before the launch review?" },
  { id: "approvals", label: "Show only items needing my approval." },
];

export type VoiceViewData = {
  title: string;
  tags: string[];
  badge: string;
  headline: string;
  action: string;
  warning: boolean;
  sections: { title: string; counter?: string; tasks: Task[]; timeline?: boolean }[];
  /** Show the release-readiness cards and the fast-forward button under the sections. */
  readiness?: boolean;
};

export const VOICE_VIEWS: Record<VoiceViewId, VoiceViewData> = {
  fastest: {
    title: "Fastest Path",
    tags: ["Voice", "7 stops"],
    badge: "Recommended",
    headline: "7 stops, done by 10:24 AM.",
    action: "Lock in this route",
    warning: true,
    readiness: true,
    sections: [
      {
        title: "Time-blocked plan",
        timeline: true,
        tasks: TIMELINE,
      },
    ],
  },
  wait: {
    title: "What Can Wait",
    tags: ["Voice", "4 deferred"],
    badge: "Recommended",
    headline: "4 items can wait until tomorrow.",
    action: "Move all to tomorrow",
    warning: true,
    readiness: true,
    sections: [
      {
        title: "Must do today",
        counter: "0 of 3 done",
        tasks: [{ ...T.a11y, at: "9:15 AM", detail: "9:15 AM · 4 of 11 left", recommended: true }, T.prep, T.timesheet],
      },
      { title: "Can wait until tomorrow", counter: "4 deferred", tasks: [T.training, T.pto, T.accomplishment, { id: "docs", title: "Sprint notes cleanup", detail: "No deadline", priority: "Low", est: "8 min" }] },
    ],
  },
  focus: {
    title: "Before the Review",
    tags: ["Voice", "11:00 AM"],
    badge: "Focus Now",
    headline: "Before Accessibility Review, focus on 4 things.",
    action: "Start prep",
    warning: true,
    readiness: true,
    sections: [
      {
        title: "Your steps",
        counter: "0 of 4 done",
        tasks: [
          { ...T.a11y, recommended: true, detail: "4 of 11 left" },
          { id: "open-items", title: "Summarize open accessibility items", detail: "2 open · PINE-482", priority: "High", est: "8 min" },
          T.prep,
          T.training,
        ],
      },
    ],
  },
  approvals: {
    title: "Approvals Only",
    tags: ["Voice", "2 approvals"],
    badge: "Recommended",
    headline: "2 items need your approval.",
    action: "Approve all",
    warning: false,
    readiness: true,
    sections: [{ title: "Must do today", counter: "0 of 2 done", tasks: [{ ...T.timesheet, recommended: true }, T.pto] }],
  },
};

/* ── Workspace (release prep) ──────────────────────────────────────── */

export const PREP = {
  startsIn: { hours: 4, minutes: 5, meeting: "PineApp Release Review" },
  attending: ["Sophia", "Daniel", "UX", "Comms"],
  questions: [
    { q: "Plan for 2 open accessibility items?", by: "Sophia" },
    { q: "Ready for 18,000 users on day one?", by: "Daniel" },
  ],
  feedback: {
    testers: 142,
    success: 87,
    target: 90,
    stuck: [
      { label: "Login on shared devices", ref: "PINE-482" },
      { label: "Accessibility labels", ref: "2 open" },
    ],
  },
};

/* ── Afternoon check-in ────────────────────────────────────────────── */

export type ScenarioView = {
  title: string;
  tags: string[];
  badge: string;
  headline: string;
  action: string;
  /** "What changed" chips under the recommendation. */
  changed: { label: string; icon?: IconName; tone?: "pulse" }[];
  banner?: { title: string; detail: string };
  section: { title: string; counter: string; tasks: Task[] };
  /** Extra card under the tasks (the defect behind a hotfix). */
  issue?: { ref: string; title: string; status: string; rows: [string, string][] };
  /** Which readiness cards close the view, and how wide. */
  cards: { show: ("countdown" | "questions" | "feedback")[]; layout: "compact" | "wide" | "full" | "pair" };
};

const done = (t: Task): Task => ({ ...t, done: true });

/** What the afternoon looks like after each answer to "How is your day going?" */
export const AFTERNOON_SCENARIOS: Record<"track" | "behind" | "focus" | "shift", ScenarioView> = {
  track: {
    title: "Afternoon on Track",
    tags: ["On track", "2 done"],
    badge: "Recommended",
    headline: "You’re on track. Next: Sprint Refinement at 4:00 PM.",
    action: "Continue",
    changed: [{ label: "2 tasks complete", icon: "check-circle", tone: "pulse" }],
    section: { title: "Needs you", counter: "2 of 3 done", tasks: [{ ...T.prep, recommended: true }, done(T.a11y), T.timesheet, T.pto, T.accomplishment] },
    cards: { show: ["countdown", "questions", "feedback"], layout: "compact" },
  },
  behind: {
    title: "Catch-Up Mode",
    tags: ["Running behind", "60 min booked"],
    badge: "Focus Now",
    headline: "I cleared 4 low-priority items and booked a focus block at 1:30.",
    action: "Start focus block",
    changed: [
      { label: "4 low-priority items", icon: "list" },
      { label: "Focus block 1:30 PM", icon: "calendar", tone: "pulse" },
      { label: "Sprint Refinement to tomorrow", icon: "chevron-right" },
    ],
    section: { title: "Must do today", counter: "1 of 3 done", tasks: [{ ...T.training, recommended: true }, T.prep, done(T.a11y), T.pto, T.accomplishment] },
    cards: { show: ["countdown"], layout: "wide" },
  },
  focus: {
    title: "Focus Block",
    tags: ["Need focus", "Notifications paused"],
    badge: "Focus Now",
    headline: "Focus block booked until 2:30. Start with training validation.",
    action: "Start focus block",
    changed: [
      { label: "Focus block 1:30 PM", icon: "calendar", tone: "pulse" },
      { label: "Notifications until 2:30", icon: "bell" },
    ],
    section: { title: "Must do today", counter: "1 of 2 done", tasks: [{ ...T.training, recommended: true }, done(T.a11y), T.pto, T.accomplishment] },
    cards: { show: ["countdown", "questions", "feedback"], layout: "full" },
  },
  shift: {
    title: "Hotfix Mode",
    tags: ["Priorities changed", "57 min"],
    badge: "Focus Now",
    headline: "Fix the login defect before 3 PM. Release sign-off depends on it.",
    action: "Open PINE-482",
    changed: [
      { label: "Hotfix Mode", icon: "trend", tone: "pulse" },
      { label: "Accessibility follow-ups to secondary", icon: "chevron-right" },
      { label: "1 morning task done", icon: "check-circle" },
    ],
    banner: { title: "1 critical item needs attention first", detail: "Login defect PINE-482 (Blocks sign-off)" },
    section: {
      title: "Needs you",
      counter: "0 of 3 done",
      tasks: [
        { id: "pine-482", title: "Login defect PINE-482", detail: "Blocks sign-off", priority: "High", est: "40 min", recommended: true },
        { ...T.a11y, priority: "Medium", detail: "Moved to secondary" },
        { ...T.prep, priority: "Low" },
      ],
    },
    issue: {
      ref: "PINE-482",
      title: "Login fails on shared devices",
      status: "Needs Review",
      rows: [
        ["Affects", "Night-shift kiosks"],
        ["Found by", "QA · 12:40"],
      ],
    },
    cards: { show: ["countdown", "questions"], layout: "pair" },
  },
};

export const AFTERNOON_OPTIONS: { id: string; title: string; hint: string; icon: IconName; reply: string }[] = [
  { id: "track", title: "On Track", hint: "Everything is moving as planned", icon: "check-circle", reply: "Great. I’ll keep the afternoon as planned and protect your Sprint Refinement prep." },
  { id: "behind", title: "Running Behind", hint: "I need to catch up on today", icon: "timer", reply: "No problem. I’ll defer low-priority items and keep only what has to land today." },
  { id: "focus", title: "Need Focus", hint: "I need uninterrupted time", icon: "focus", reply: "Understood. I’ll protect a deep-work window and hold non-urgent requests until after 4:00 PM." },
  { id: "shift", title: "Priorities Changed", hint: "Something shifted this afternoon", icon: "refresh", reply: "Thanks. I’ll reshuffle the afternoon around the change. Tell me what shifted and I’ll adjust." },
];
