/** Demo copy for the Tech Lead / CTO day. Gate, incident and owner data will come from Jira, ServiceNow and telemetry later. */

export type Phase = "morning" | "afternoon" | "evening";

/** Session-only state shared by the three phases. Real approvals and assignments come from Jira / ServiceNow later. */
export type Res = { approved: boolean; assigned: boolean; reviewed: boolean; escalated: boolean; digest: boolean; focus: boolean };
export const NO_RES: Res = { approved: false, assigned: false, reviewed: false, escalated: false, digest: false, focus: false };

export const PHASES: Record<
  Phase,
  {
    quote: string;
    next: { phase: Phase; label: string };
    suggestions: string[];
    intro: { text: string; actions?: string[] };
  }
> = {
  morning: {
    quote: "What could block today’s release?",
    next: { phase: "afternoon", label: "Fast Forward to 1:30 PM" },
    suggestions: ["Give me a release overview", "What could block today’s release?", "Review blockers and approvals", "Where can the team help?"],
    intro: {
      text: "PineApp is a NO-GO for now: security approval and Vendor API validation are still open, and Alex is at 112% capacity. Impact AI is waiting on the data agreement. Apex is already deployed.",
      actions: ["Record security approval", "Reassign validation to Sarah"],
    },
  },
  afternoon: {
    quote: "Should we proceed with deployment?",
    next: { phase: "evening", label: "Fast Forward to 4:30 PM" },
    suggestions: ["Should we proceed with deployment?", "Summarize open incidents", "What could block today’s release?"],
    intro: {
      text: "It is 1:30 PM and the PineApp window opens at 4:00. Hold unless security approval and Vendor API validation both clear. One P2 incident is active, and Sarah has capacity to take validation work from Alex.",
      actions: ["Record security approval", "Reassign validation to Sarah"],
    },
  },
  evening: {
    quote: "Which release risks carry into tomorrow?",
    next: { phase: "morning", label: "Return to Morning" },
    suggestions: ["Which release risks carry into tomorrow?", "Summarize today for leadership", "What should the 9:00 AM review cover?"],
    intro: {
      text: "Apex is the only release that shipped. PineApp and Impact AI are delayed, with three open blockers that need named owners at the 9:00 AM review.",
      actions: ["Prepare leadership draft", "Prepare local handoff"],
    },
  },
};
