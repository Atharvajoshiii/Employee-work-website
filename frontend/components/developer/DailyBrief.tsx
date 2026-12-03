import { cn } from "@/lib/cn";
import { BRIEF } from "./schedule";

function Ring({ value }: { value: number }) {
  const size = 96;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div role="img" aria-label={`${value} percent complete`} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(2,27,47,0.7)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#74e0cf"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center leading-tight">
        <span className="font-display text-2xl font-semibold text-ink">{value}%</span>
        <span className="text-[11px] text-muted">complete</span>
      </div>
    </div>
  );
}

export function DailyBrief() {
  return (
    <section aria-label="AI daily brief" className="rounded-3xl border border-aqua/20 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-aqua">AI Daily Brief</p>
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">{BRIEF.title}</h2>
          <p className="mt-2 max-w-[52ch] text-xs leading-5 text-muted">{BRIEF.summary}</p>
        </div>
        <Ring value={BRIEF.complete} />
      </div>

      <p className="mt-4 text-[11px] font-semibold text-ink">Today’s Snapshot</p>
      <ul className="mt-2 grid grid-cols-2 gap-2.5 @2xl:grid-cols-5">
        {BRIEF.snapshot.map((s) => (
          <li
            key={s.id}
            className={cn("rounded-xl border p-3", s.critical ? "border-coral/50 bg-coral/10" : "border-aqua/30 bg-navy-900/60")}
          >
            <div className="flex items-baseline justify-between">
              <span className={cn("font-display text-2xl font-semibold", s.critical ? "text-coral" : "text-ink")}>{s.value}</span>
              <span className={cn("text-[10px] font-semibold", s.critical ? "text-coral" : "text-muted")}>{s.gain}</span>
            </div>
            <p className="mt-1 text-[11px] font-semibold text-ink">{s.label}</p>
            <p className="mt-2 text-[10px] leading-4 text-muted">{s.hint}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[10px] text-muted">{BRIEF.footnote}</p>
    </section>
  );
}
