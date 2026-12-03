import { Icon } from "@/components/ui/Icon";
import { ProgressRing } from "@/components/ui/Progress";
import { asTone, toneText } from "@/lib/tone";
import type { ViewHero } from "@/lib/types/api";

/** Progress rings shown on the right of a hero (one for readiness, three for the program portfolio). */
export function HeroRings({ rings }: { rings: NonNullable<ViewHero["rings"]> }) {
  const multiple = rings.length > 1;
  return (
    <ul className="flex gap-5">
      {rings.map((r) => {
        const tone = asTone(r.tone, "pulse");
        return (
          <li key={r.name} className="flex flex-col items-center gap-1">
            <ProgressRing value={r.value} size={multiple ? 84 : 104} stroke={multiple ? 8 : 11} tone={tone} label={`${r.name} ${r.caption}`}>
              {r.value >= 100 ? (
                <Icon name="check" size={26} className={toneText[tone]} strokeWidth={2.5} />
              ) : (
                <span className={multiple ? "font-display text-lg font-semibold" : "font-display text-2xl font-semibold"}>{r.value}%</span>
              )}
            </ProgressRing>
            <span className="text-xs font-semibold text-ink">{r.name}</span>
            {multiple && <span className={`text-[11px] ${toneText[tone]}`}>{r.caption}</span>}
          </li>
        );
      })}
    </ul>
  );
}
