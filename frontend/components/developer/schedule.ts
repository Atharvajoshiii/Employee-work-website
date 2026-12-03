/** Demo data for the Developer dashboard. The schedule is replaced by Outlook calendar data later. */
export type Priority = "High" | "Medium" | "Low";

export type ScheduleItem = {
  id: string;
  title: string;
  time: string;
  priority: Priority;
  /** Replaces the priority pill, e.g. "Booked by Pine Pal". */
  badge?: { label: string; tone: "pulse" | "amber" };
};

export type ScheduleGroup = {
  label: "Now" | "Next" | "Later";
  caption: string;
  items: ScheduleItem[];
};

export const SCHEDULE: ScheduleGroup[] = [
  {
    label: "Now",
    caption: "Morning kickoff",
    items: [{ id: "standup", title: "Team Standup", time: "9:00 AM · 15 min", priority: "Medium" }],
  },
  {
    label: "Next",
    caption: "Upcoming reviews",
    items: [
      { id: "a11y", title: "Accessibility Review", time: "11:00 AM · 30 min", priority: "High" },
      { id: "release", title: "PineApp Release Review", time: "12:00 PM · 60 min", priority: "High" },
    ],
  },
  {
    label: "Later",
    caption: "Afternoon and end of day",
    items: [
      { id: "refine", title: "Sprint Refinement", time: "4:00 PM · 45 min", priority: "Medium" },
      { id: "timesheet", title: "Timesheet due", time: "5:00 PM", priority: "Low" },
    ],
  },
];

/** After "Fast-forward to 1:00 PM": the morning is done and only the rest of the day remains. */
export const SCHEDULE_AFTERNOON: { done: string; groups: ScheduleGroup[] } = {
  done: "3 done · Team Standup, Accessibility Review, PineApp Release Review",
  groups: [
    {
      label: "Now",
      caption: "Right now",
      items: [{ id: "refine", title: "Sprint Refinement", time: "4:00 PM · 45 min", priority: "Medium" }],
    },
    {
      label: "Next",
      caption: "Coming up",
      items: [{ id: "timesheet", title: "Timesheet due", time: "5:00 PM", priority: "Low" }],
    },
  ],
};

export type ScenarioId = "track" | "behind" | "focus" | "shift";

const refine: ScheduleItem = { id: "refine", title: "Sprint Refinement", time: "4:00 PM · 45 min", priority: "Medium" };
const timesheet: ScheduleItem = { id: "timesheet", title: "Timesheet due", time: "5:00 PM", priority: "Low" };
const focusBlock: ScheduleItem = { id: "focus-block", title: "Focus block", time: "1:30 PM · 60 min", priority: "Medium", badge: { label: "Booked by Pine Pal", tone: "pulse" } };

/** The schedule after the afternoon check-in reshapes the day. On track and hotfix keep the base afternoon. */
export const SCENARIO_SCHEDULE: Record<ScenarioId, ScheduleGroup[]> = {
  track: SCHEDULE_AFTERNOON.groups,
  shift: SCHEDULE_AFTERNOON.groups,
  behind: [
    { label: "Now", caption: "Right now", items: [focusBlock] },
    { label: "Next", caption: "Coming up", items: [timesheet] },
    { label: "Later", caption: "Later and tomorrow", items: [{ ...refine, badge: { label: "Tomorrow", tone: "amber" } }] },
  ],
  focus: [
    { label: "Now", caption: "Right now", items: [focusBlock] },
    { label: "Next", caption: "Coming up", items: [refine, timesheet] },
  ],
};

export const BRIEF = {
  title: "Release Validation Review",
  summary: "Resolve the team blocker, then review pending Jira items before today’s release review.",
  complete: 85,
  footnote: "Illustrative readiness gains · +15% total toward completion",
  snapshot: [
    { id: "blocker", value: 1, gain: "+4%", label: "Team blocker", hint: "Resolve before review", critical: true },
    { id: "meetings", value: 6, gain: "+7%", label: "Meetings", hint: "Prioritize release prep", critical: false },
    { id: "jira", value: 3, gain: "+2%", label: "Jira items pending", hint: "Review pending work", critical: false },
    { id: "emails", value: 2, gain: "+1%", label: "Emails to answer", hint: "Reply to key requests", critical: false },
    { id: "focus", value: 2, gain: "+1%", label: "Focus windows", hint: "Protect deep-work time", critical: false },
  ],
};

export const FEELINGS = ["Confident", "Doing OK", "Slightly Anxious", "Overwhelmed"] as const;
