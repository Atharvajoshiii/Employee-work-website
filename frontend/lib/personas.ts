import type { AvatarTone } from "@/components/ui/Avatar";

export type PersonaKey = "developer" | "product-owner" | "tech-lead";

export type Persona = {
  key: PersonaKey;
  name: string;
  firstName: string;
  role: string;
  initials: string;
  avatarTone: AvatarTone;
  label: string;
  tagline: string;
  views: { slug: string; title: string }[];
  /** "Handled automatically today" side panel. */
  handled: { count: number; saved: string; ring: number };
};

export const PERSONAS: Record<PersonaKey, Persona> = {
  developer: {
    key: "developer",
    name: "Alex Rodriguez",
    firstName: "Alex",
    role: "Developer",
    initials: "AR",
    avatarTone: "aqua",
    label: "Developer experience",
    tagline: "Arrive prepared for release validation while handling daily employee activities efficiently.",
    views: [{ slug: "morning-brief", title: "Morning Brief" }, { slug: "meeting-preparation", title: "Meeting Preparation" }, { slug: "meeting-summary", title: "Meeting Summary" }, { slug: "employee-action-center", title: "Employee Action Center" }],
    handled: { count: 6, saved: "40 min", ring: 60 },
  },
  "product-owner": {
    key: "product-owner",
    name: "Sophia Lee",
    firstName: "Sophia",
    role: "Product Owner",
    initials: "SL",
    avatarTone: "lilac",
    label: "Product Owner experience",
    tagline: "Coordinate teams, stakeholders, approvals, and readiness decisions.",
    views: [{ slug: "leadership-dashboard", title: "Leadership Dashboard" }, { slug: "review-readiness-center", title: "Review Readiness Center" }, { slug: "meeting-companion", title: "Meeting Companion" }, { slug: "management-action-center", title: "Management Action Center" }],
    handled: { count: 17, saved: "1.6 hrs", ring: 70 },
  },
  "tech-lead": {
    key: "tech-lead",
    name: "Daniel Morgan",
    firstName: "Daniel",
    role: "Tech Lead / CTO",
    initials: "DM",
    avatarTone: "amber",
    label: "Tech Lead / CTO experience",
    tagline: "Govern through exception and focus only on strategic decisions.",
    views: [{ slug: "enterprise-command-center", title: "Enterprise Command Center" }, { slug: "executive-review-workspace", title: "Executive Review Workspace" }, { slug: "decision-center", title: "Decision Center" }, { slug: "leadership-action-center", title: "Leadership Action Center" }],
    handled: { count: 38, saved: "3.1 hrs", ring: 85 },
  },
};

export const PRIMARY_TABS = [
  { href: "/developer", label: "Developer" },
  { href: "/product-owner", label: "Product Owner" },
  { href: "/tech-lead", label: "Tech Lead / CTO" },
  { href: "/voice-flows", label: "Voice Flows" },
] as const;

/** The profile a route belongs to, or null for routes that follow the last selected profile. */
export function personaKeyFromPath(pathname: string): PersonaKey | null {
  if (pathname.startsWith("/developer")) return "developer";
  if (pathname.startsWith("/product-owner")) return "product-owner";
  if (pathname.startsWith("/tech-lead")) return "tech-lead";
  return null;
}
