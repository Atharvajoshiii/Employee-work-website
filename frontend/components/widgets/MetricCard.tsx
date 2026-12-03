import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { Tag } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";
import type { IconName } from "@/components/ui/Icon";
import { Tone, toneText } from "@/lib/tone";

/** Big-number KPI widget (sentiment, capacity, confidence, portfolio health …). */
export function MetricCard({
  icon,
  title,
  eyebrow,
  eyebrowTone,
  value,
  valueTone = "aqua",
  unit,
  caption,
  progress,
  body,
  action,
  onAction,
  className,
}: {
  icon: IconName;
  title: string;
  eyebrow?: string;
  eyebrowTone?: Tone;
  value?: string;
  valueTone?: Tone;
  unit?: string;
  caption?: string;
  progress?: number;
  body?: string;
  action?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3", className)}>
      <CardHeader icon={icon} tone="aqua" eyebrow={eyebrow} eyebrowTone={eyebrowTone ?? valueTone} title={title} />
      {value && (
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className={cn("font-display text-[34px] font-semibold leading-10", toneText[valueTone])}>{value}</span>
          {unit && <span className="text-xs text-muted">{unit}</span>}
        </p>
      )}
      {caption && <p className="-mt-2 text-xs text-muted">{caption}</p>}
      {progress !== undefined && <ProgressBar value={progress} tone={valueTone} />}
      {body && <p className="text-[13px] leading-5 text-muted">{body}</p>}
      {action && (
        <Button variant="card" chevron className="mt-auto" onClick={onAction}>
          {action}
        </Button>
      )}
    </Card>
  );
}

export type ListItem = { label: string; tone?: Tone; tag?: string; tagTone?: Tone };

/** Card with a bulleted list; used for decisions, risks, executive attention areas. */
export function BulletListCard({
  icon,
  title,
  eyebrow,
  eyebrowTone,
  headline,
  count,
  countCaption,
  items,
  progress,
  cta,
  onCta,
  className,
}: {
  icon: IconName;
  title: string;
  eyebrow?: string;
  eyebrowTone?: Tone;
  headline?: string;
  count?: string;
  countCaption?: string;
  items: ListItem[];
  progress?: number;
  cta?: string;
  onCta?: () => void;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3", className)}>
      <CardHeader icon={icon} tone="aqua" eyebrow={eyebrow} eyebrowTone={eyebrowTone} title={title} />
      {count && (
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[34px] font-semibold leading-10 text-amber">{count}</span>
          {countCaption && <span className="text-xs text-muted">{countCaption}</span>}
        </p>
      )}
      {headline && <p className="font-display text-[15px] font-semibold text-ink">{headline}</p>}
      {progress !== undefined && <ProgressBar value={progress} tone="aqua" />}
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-[13px] text-ink">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className={cn("size-1.5 rounded-full bg-current", toneText[item.tone ?? "aqua"])} />
              {item.label}
            </span>
            {item.tag && <Tag tone={item.tagTone ?? "muted"}>{item.tag}</Tag>}
          </li>
        ))}
      </ul>
      {cta && (
        <Button variant="card" chevron className="mt-auto" onClick={onCta}>
          {cta}
        </Button>
      )}
    </Card>
  );
}

export function RecommendationCard({
  title,
  body,
  cta,
  onCta,
  eyebrow = "Smart Recommendations",
  className,
}: {
  title: string;
  body: string;
  cta: string;
  onCta?: () => void;
  eyebrow?: string;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3", className)}>
      <CardHeader icon="bulb" tone="amber" eyebrow={eyebrow} eyebrowTone="amber" title={title} />
      <p className="text-[13px] leading-5 text-muted">{body}</p>
      <Button variant="card" chevron className="mt-auto" onClick={onCta}>
        {cta}
      </Button>
    </Card>
  );
}
