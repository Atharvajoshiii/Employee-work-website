import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import type { IconName } from "@/components/ui/Icon";
import type { Tone } from "@/lib/tone";

export type WidgetCardProps = {
  icon: IconName;
  tone?: Tone;
  eyebrow?: string;
  eyebrowTone?: Tone;
  /** Coloured left edge for priority items. */
  accent?: Tone;
  title: string;
  body?: string;
  progress?: number;
  progressTone?: Tone;
  cta?: string;
  onCta?: () => void;
};

/** Task-style widget: icon, eyebrow, title, short body, optional progress and CTA. */
export function WidgetCard({
  icon,
  tone = "aqua",
  eyebrow,
  eyebrowTone,
  accent,
  title,
  body,
  progress,
  progressTone,
  cta,
  onCta,
}: WidgetCardProps) {
  return (
    <Card accent={accent} className="flex min-h-[220px] flex-col">
      <CardHeader icon={icon} tone={tone} eyebrow={eyebrow} eyebrowTone={eyebrowTone ?? accent ?? tone} title={title} />
      {body && <p className="mt-4 text-[13px] leading-5 text-muted">{body}</p>}
      {progress !== undefined && <ProgressBar value={progress} tone={progressTone ?? accent ?? tone} className="mt-4" />}
      {cta && (
        <Button variant="card" chevron className="mt-auto" onClick={onCta}>
          {cta}
        </Button>
      )}
    </Card>
  );
}
