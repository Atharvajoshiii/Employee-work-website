import { cn } from "@/lib/cn";

export type AvatarTone = "aqua" | "lilac" | "amber" | "pulse";

const tones: Record<AvatarTone, string> = {
  aqua: "from-aqua to-azure text-navy-950",
  lilac: "from-lilac to-azure text-navy-950",
  amber: "from-amber to-coral text-navy-950",
  pulse: "from-pulse to-aqua text-navy-950",
};

export function Avatar({
  initials,
  tone = "aqua",
  size = 36,
  className,
}: {
  initials: string;
  tone?: AvatarTone;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-linear-to-br text-xs font-bold",
        tones[tone],
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.34) }}
    >
      {initials}
    </span>
  );
}
