import { cn } from "@/lib/cn";

const PATHS = {
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M19 11a7 7 0 0 1-14 0 M12 18v3",
  "arrow-up": "M12 19V5 M5 12l7-7 7 7",
  "chevron-right": "M9 6l6 6-6 6",
  "chevron-down": "M6 9l6 6 6-6",
  history: "M12 7v5l3 2 M3 12a9 9 0 1 0 3-6.7 M3 4v5h5",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10 21a2 2 0 0 0 4 0",
  check: "M5 12l5 5 9-10",
  "check-circle": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M8 12l3 3 5-6",
  accessibility: "M12 3.5a1.2 1.2 0 1 0 0 .01 M5 8h14 M12 8v5 M9 21l3-8 3 8",
  file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h6",
  training: "M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5",
  plane: "M3 11l18-8-8 18-2-8z",
  timer: "M12 8v5l3 2 M9 2h6 M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0z M8 6H4v2a3 3 0 0 0 4 3 M16 6h4v2a3 3 0 0 1-4 3 M12 13v4 M8 21h8 M10 17h4",
  smile: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M8 14s1.5 2 4 2 4-2 4-2 M9 9.5h.01 M15 9.5h.01",
  users: "M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M21 20v-1a4 4 0 0 0-3-3.9 M16 4.1a3.5 3.5 0 0 1 0 6.8",
  scale: "M12 3v18 M5 7h14 M5 7l-3 7a3 3 0 0 0 6 0z M19 7l-3 7a3 3 0 0 0 6 0z M8 21h8",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 12h.01",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4",
  bulb: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3",
  briefcase: "M3 8h18v12H3z M8 8V5h8v3 M3 13h18",
  trend: "M3 17l6-6 4 4 8-8 M15 7h6v6",
  alert: "M12 3l10 18H2z M12 10v5 M12 18h.01",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 11v5 M12 8h.01",
  mail: "M3 6h18v12H3z M3 7l9 7 9-7",
  chat: "M4 5h16v11H9l-5 4z",
  jira: "M12 3l9 9-9 9-9-9z M12 8l4 4-4 4-4-4z",
  send: "M22 2L11 13 M22 2l-7 20-4-9-9-4z",
  stop: "M6 6h12v12H6z",
  hand: "M8 12V5a1.5 1.5 0 0 1 3 0v6 M11 11V4a1.5 1.5 0 0 1 3 0v7 M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4-1.5-6-4l-2-3a1.5 1.5 0 0 1 2.5-1.5L8 15",
  desktop: "M3 4h18v12H3z M8 20h8 M12 16v4",
  phone: "M7 2h10v20H7z M11 18h2",
  x: "M6 6l12 12 M18 6L6 18",
  location: "M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11 M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  paperclip: "M21 11l-9 9a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4 4l-9 9a1 1 0 0 1-2-2l8-8",
  external: "M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6",
  flag: "M5 21V4 M5 4h12l-2 4 2 4H5",
  clipboard: "M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 14l2 2 4-4",
  list: "M4 6l2 2 3-3 M4 14l2 2 3-3 M12 7h9 M12 15h9",
  focus: "M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5 M12 12h.01",
  lock: "M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3",
  plus: "M12 5v14 M5 12h14",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7",
  folder: "M3 6h6l2 2h10v12H3z",
  inbox: "M3 13l3-8h12l3 8v6H3z M3 13h5l1 3h6l1-3h5",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7 M12 17h.01",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 5v16 M9 7h6",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
  megaphone: "M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1z M18 9a4 4 0 0 1 0 6",
  bars: "M5 20V10 M12 20V4 M19 20v-7",
  gauge: "M12 14l4-4 M3 17a9 9 0 1 1 18 0",
  heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  message: "M4 4h16v12H8l-4 4z M8 9h8 M8 12h5",
  filter: "M3 5h18l-7 8v6l-4 2v-8z",
} as const;

export type IconName = keyof typeof PATHS;

/** Backend payloads name icons as strings; fall back safely on anything unknown. */
export function asIcon(name: string | undefined | null, fallback: IconName = "sparkle"): IconName {
  return name && name in PATHS ? (name as IconName) : fallback;
}

export function Icon({
  name,
  className,
  size = 18,
  strokeWidth = 1.75,
}: {
  name: IconName;
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
