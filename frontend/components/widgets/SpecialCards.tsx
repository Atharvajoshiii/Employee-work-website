"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/Progress";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import { messageOf } from "@/lib/api/client";
import { Tone, toneText } from "@/lib/tone";

/** Live transcript highlight used by the Meeting Companion. */
export function LiveQuoteCard({ speaker, quote, className }: { speaker: string; quote: string; className?: string }) {
  return (
    <Card size="panel" className={cn("border-teal-600", className)}>
      <div className="flex items-center gap-3">
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-coral" />
        <p className="min-w-0 flex-1 text-[13px] leading-5 text-ink">
          <strong className="font-semibold">{speaker}:</strong> <em className="not-italic text-aqua">&ldquo;{quote}&rdquo;</em>
        </p>
        <Waveform bars={9} className="h-6" />
      </div>
    </Card>
  );
}

/** Outlook follow-up draft with a generate action. */
export function FollowUpEmailCard({
  body,
  title = "Follow-up email",
  cta = "Generate Outlook Follow-Up",
  onGenerate,
  className,
}: {
  body: string;
  title?: string;
  cta?: string;
  onGenerate?: () => void;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3", className)}>
      <CardHeader icon="mail" tone="azure" eyebrow="Outlook" eyebrowTone="azure" title={title} />
      <p className="text-[13px] leading-5 text-muted">{body}</p>
      <Button variant="primary" icon="sparkle" className="mt-auto w-full" onClick={onGenerate}>
        {cta}
      </Button>
    </Card>
  );
}

export type DecisionOption = {
  id: string;
  title: string;
  titleTone: Tone;
  detail: string;
  recommended?: boolean;
};

/**
 * Executive decision workspace: AI recommendation with confidence, a radio set of options and a confirm button.
 * `onConfirm` performs the real call and resolves with the follow-up steps to show.
 */
export function DecisionPanel({
  recommendation,
  confidence,
  options,
  defaultId,
  confirmedId,
  rationale,
  onConfirm,
  className,
}: {
  recommendation: string;
  confidence: number;
  options: DecisionOption[];
  defaultId: string;
  /** Option already recorded for this profile, if any. */
  confirmedId?: string;
  rationale: { label: string; tone: Tone }[];
  onConfirm: (optionId: string) => Promise<string[]>;
  className?: string;
}) {
  const [selected, setSelected] = useState(confirmedId ?? defaultId);
  const [recorded, setRecorded] = useState<string | null>(confirmedId ?? null);
  const [steps, setSteps] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = options.find((o) => o.id === selected) ?? options[0];
  const done = recorded === selected;

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      setSteps(await onConfirm(current.id));
      setRecorded(current.id);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Card className="border-aqua/50">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-aqua">
          <Icon name="sparkle" size={13} />
          AI Recommendation
        </p>
        <p className="mt-3 font-display text-[17px] font-semibold leading-6">{recommendation}</p>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={confidence} tone="aqua" label={`${confidence}% confidence`} className="flex-1" />
          <span className="shrink-0 text-[11px] text-muted">{confidence}% confidence</span>
        </div>
      </Card>

      <div role="radiogroup" aria-label="Decision" className="grid gap-3 @lg:grid-cols-3">
        {options.map((o) => {
          const on = o.id === selected;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setSelected(o.id);
                setError(null);
              }}
              className={cn(
                "relative flex min-h-[130px] flex-col rounded-[22px] border-[1.5px] p-4 text-left transition",
                on ? "border-aqua bg-aqua/10" : "border-teal-600/70 bg-navy-800/60 hover:border-aqua/50",
              )}
            >
              {o.recommended && (
                <span className="absolute right-3 top-3 rounded-full bg-aqua/20 px-2 py-0.5 text-[10px] font-semibold text-aqua">
                  Recommended
                </span>
              )}
              <span
                aria-hidden
                className={cn(
                  "mb-3 grid size-5 place-items-center rounded-full border",
                  on ? "border-aqua bg-aqua text-navy-950" : "border-muted/60",
                )}
              >
                {on && <Icon name="check" size={12} strokeWidth={3} />}
              </span>
              <span className={cn("font-display text-[15px] font-semibold", toneText[o.titleTone])}>{o.title}</span>
              <span className="mt-1 text-xs leading-5 text-muted">{o.detail}</span>
            </button>
          );
        })}
      </div>

      <Button variant="confirm" className="w-full" disabled={pending || done} onClick={confirm}>
        {done ? `Decision recorded: ${current.title}` : pending ? "Recording…" : `Confirm: ${current.title}`}
      </Button>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-[13px] text-coral">
          <Icon name="alert" size={15} className="mt-0.5" />
          {error}
        </p>
      )}

      {done && steps.length > 0 && (
        <Card className="border-pulse/40">
          <CardHeader icon="check-circle" tone="pulse" eyebrow="Next steps" eyebrowTone="pulse" title="What happens next" />
          <ul className="mt-3 space-y-2">
            {steps.map((s) => (
              <li key={s} className="flex items-center gap-2.5 text-[13px]">
                <span aria-hidden className="size-1.5 rounded-full bg-pulse" />
                {s}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <CardHeader icon="info" tone="aqua" title="Decision Rationale" />
        <ul className="mt-4 space-y-3">
          {rationale.map((r) => (
            <li key={r.label} className="flex items-center gap-2.5 text-[13px]">
              <span aria-hidden className={cn("size-1.5 rounded-full bg-current", toneText[r.tone])} />
              {r.label}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
