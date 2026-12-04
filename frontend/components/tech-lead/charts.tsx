/** Small SVG charts for the Tech Lead views. All numbers are sample telemetry; real series come from monitoring later. */

export function Sparkline({ values, color, label }: { values: readonly number[]; color: string; label: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 200},${36 - ((v - min) / span) * 30}`).join(" ");
  return (
    <svg role="img" aria-label={label} viewBox="0 0 200 40" preserveAspectRatio="none" className="h-10 w-full">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const GRID = "rgba(159,192,207,0.18)";
const AXIS = "#9fc0cf";

/** Sprint burndown: actual (solid) against forecast (dashed). */
export function Burndown() {
  const W = 560;
  const H = 190;
  const L = 34;
  const B = 28;
  const plotW = W - L - 8;
  const plotH = H - B - 8;
  const x = (day: number) => L + ((day - 1) / 9) * plotW;
  const y = (v: number) => 8 + plotH - (v / 100) * plotH;
  const actual: [number, number][] = [[1, 100], [2, 93], [3, 86], [4, 78], [5, 68], [6, 56], [7, 45]];
  const forecast: [number, number][] = [[1, 100], [3, 80], [5, 60], [7, 44], [8, 28], [10, 0]];
  const line = (p: [number, number][]) => p.map(([d, v]) => `${x(d)},${y(v)}`).join(" ");
  return (
    <svg role="img" aria-label="Sprint burndown, stories remaining by day: actual tracks the forecast to day 10" viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke={GRID} />
          <text x={L - 8} y={y(v) + 3} textAnchor="end" fontSize="9" fill={AXIS}>
            {v}
          </text>
        </g>
      ))}
      {[1, 3, 5, 7, 10].map((d) => (
        <text key={d} x={x(d)} y={H - 8} textAnchor="middle" fontSize="9" fill={AXIS}>
          Day {d}
        </text>
      ))}
      <polyline points={line(forecast)} fill="none" stroke="#5ed6f0" strokeWidth="1.8" strokeDasharray="5 4" />
      <polyline points={line(actual)} fill="none" stroke="#7ee29b" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Seven-day delivery trends rebased to an index of 100. */
export function TrendLines() {
  const W = 560;
  const H = 200;
  const L = 34;
  const B = 28;
  const plotW = W - L - 8;
  const plotH = H - B - 8;
  const days = ["Nov 27", "Nov 28", "Nov 29", "Nov 30", "Dec 1", "Dec 2", "Dec 3"];
  const x = (i: number) => L + (i / 6) * plotW;
  const y = (v: number) => 8 + plotH - ((v - 50) / 100) * plotH;
  const series: { name: string; color: string; v: number[] }[] = [
    { name: "Deployments", color: "#5ed6f0", v: [100, 100, 150, 100, 150, 100, 150] },
    { name: "MTTR", color: "#9fc0cf", v: [100, 97, 102, 100, 92, 83, 80] },
    { name: "Defect rate", color: "#f8c85f", v: [100, 102, 94, 98, 92, 96, 90] },
    { name: "Lead time", color: "#5ed6f0", v: [100, 92, 88, 85, 78, 80, 75] },
  ];
  return (
    <svg role="img" aria-label="Seven-day trends for deployments, MTTR, defect rate and lead time, indexed to 100 on Nov 27" viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
      {[50, 75, 100, 125, 150].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke={GRID} />
          <text x={L - 8} y={y(v) + 3} textAnchor="end" fontSize="9" fill={AXIS}>
            {v}
          </text>
        </g>
      ))}
      {days.map((d, i) => (
        <text key={d} x={x(i)} y={H - 8} textAnchor="middle" fontSize="9" fill={AXIS}>
          {d}
        </text>
      ))}
      {series.map((s) => (
        <polyline key={s.name} points={s.v.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={s.color} strokeWidth="1.8" strokeLinejoin="round" opacity={s.name === "Lead time" ? 0.75 : 1} />
      ))}
    </svg>
  );
}
