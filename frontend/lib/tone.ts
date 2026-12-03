// Static class maps so Tailwind can see every class name at build time.
export type Tone = "aqua" | "pulse" | "amber" | "coral" | "lilac" | "azure" | "muted";

const TONES: readonly string[] = ["aqua", "pulse", "amber", "coral", "lilac", "azure", "muted"];

/** Backend payloads carry tones as plain strings; fall back safely on anything unexpected. */
export function asTone(value: string | undefined | null, fallback: Tone = "aqua"): Tone {
  return value && TONES.includes(value) ? (value as Tone) : fallback;
}

export const toneText: Record<Tone, string> = {
  aqua: "text-aqua",
  pulse: "text-pulse",
  amber: "text-amber",
  coral: "text-coral",
  lilac: "text-lilac",
  azure: "text-azure",
  muted: "text-muted",
};

export const toneBg: Record<Tone, string> = {
  aqua: "bg-aqua",
  pulse: "bg-pulse",
  amber: "bg-amber",
  coral: "bg-coral",
  lilac: "bg-lilac",
  azure: "bg-azure",
  muted: "bg-muted",
};

export const toneSoft: Record<Tone, string> = {
  aqua: "bg-aqua/15 text-aqua",
  pulse: "bg-pulse/15 text-pulse",
  amber: "bg-amber/15 text-amber",
  coral: "bg-coral/15 text-coral",
  lilac: "bg-lilac/15 text-lilac",
  azure: "bg-azure/15 text-azure",
  muted: "bg-white/10 text-muted",
};

export const toneBorder: Record<Tone, string> = {
  aqua: "border-aqua/50",
  pulse: "border-pulse/50",
  amber: "border-amber/50",
  coral: "border-coral/50",
  lilac: "border-lilac/50",
  azure: "border-azure/50",
  muted: "border-white/20",
};

export const toneStroke: Record<Tone, string> = {
  aqua: "#5ed6f0",
  pulse: "#7ee29b",
  amber: "#f8c85f",
  coral: "#ff8a80",
  lilac: "#c9c2ff",
  azure: "#6ea8ff",
  muted: "#9fc0cf",
};
