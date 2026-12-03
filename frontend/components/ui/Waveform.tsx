import { cn } from "@/lib/cn";

const HEIGHTS = [8, 16, 10, 22, 14, 26, 12, 20, 9, 24, 15, 11, 21, 13, 18, 8, 17, 23, 10, 14];

export function Waveform({
  bars = 20,
  active = true,
  className,
  tone = "pulse",
}: {
  bars?: number;
  active?: boolean;
  className?: string;
  tone?: "pulse" | "aqua";
}) {
  return (
    <div aria-hidden className={cn("flex h-8 items-center gap-[3px]", className)}>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] origin-center rounded-full",
            tone === "pulse" ? "bg-pulse" : "bg-aqua",
            active && "animate-wave",
          )}
          style={{
            height: HEIGHTS[i % HEIGHTS.length],
            animationDelay: `${(i % 7) * 90}ms`,
            opacity: active ? 1 : 0.35,
          }}
        />
      ))}
    </div>
  );
}
