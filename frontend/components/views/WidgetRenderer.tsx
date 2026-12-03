"use client";

import { SPAN_2, SPAN_FULL } from "@/components/home/ViewScaffold";
import { asIcon } from "@/components/ui/Icon";
import { BulletListCard, MetricCard, RecommendationCard } from "@/components/widgets/MetricCard";
import { FollowUpEmailCard, LiveQuoteCard } from "@/components/widgets/SpecialCards";
import { WidgetCard } from "@/components/widgets/WidgetCard";
import { asTone } from "@/lib/tone";
import type { WidgetData } from "@/lib/types/api";
import { DecisionWidget } from "./DecisionWidget";

const SPANS = { "1": "", "2": SPAN_2, full: SPAN_FULL } as const;

function Body({ widget, onCta }: { widget: WidgetData; onCta: (widget: WidgetData, label: string) => void }) {
  switch (widget.type) {
    case "task":
      return (
        <WidgetCard
          icon={asIcon(widget.icon)}
          tone={asTone(widget.tone)}
          accent={widget.accent ? asTone(widget.accent) : undefined}
          eyebrow={widget.eyebrow}
          title={widget.title}
          body={widget.body}
          progress={widget.progress}
          progressTone={widget.progress_tone ? asTone(widget.progress_tone) : undefined}
          cta={widget.cta}
          onCta={() => widget.cta && onCta(widget, widget.cta)}
        />
      );
    case "metric":
      return (
        <MetricCard
          icon={asIcon(widget.icon)}
          title={widget.title}
          eyebrow={widget.eyebrow}
          value={widget.value}
          valueTone={asTone(widget.value_tone)}
          unit={widget.unit}
          progress={widget.progress}
          body={widget.body}
          action={widget.cta}
          onAction={() => widget.cta && onCta(widget, widget.cta)}
        />
      );
    case "list":
      return (
        <BulletListCard
          icon={asIcon(widget.icon)}
          title={widget.title}
          eyebrow={widget.eyebrow}
          eyebrowTone={widget.eyebrow_tone ? asTone(widget.eyebrow_tone) : undefined}
          count={widget.count}
          countCaption={widget.count_caption}
          progress={widget.progress}
          items={widget.items.map((i) => ({
            label: i.label,
            tone: asTone(i.tone),
            tag: i.tag,
            tagTone: i.tag_tone ? asTone(i.tag_tone) : undefined,
          }))}
          cta={widget.cta}
          onCta={() => widget.cta && onCta(widget, widget.cta)}
        />
      );
    case "recommendation":
      return <RecommendationCard eyebrow={widget.eyebrow} title={widget.title} body={widget.body} cta={widget.cta} onCta={() => onCta(widget, widget.cta)} />;
    case "live_quote":
      return <LiveQuoteCard speaker={widget.speaker} quote={widget.quote} />;
    case "email_draft":
      return <FollowUpEmailCard title={widget.title} body={widget.body} cta={widget.cta} onGenerate={() => onCta(widget, widget.cta)} />;
    case "decision":
      return <DecisionWidget decisionId={widget.decision_id} />;
    default:
      return null;
  }
}

/** One backend widget → its component, with grid span, a "Live" marker and any data-source note. */
export function WidgetRenderer({ widget, onCta }: { widget: WidgetData; onCta: (widget: WidgetData, label: string) => void }) {
  return (
    <div className={`relative [&>*:first-child]:h-full ${SPANS[widget.span] ?? ""}`}>
      <Body widget={widget} onCta={onCta} />
      {widget.data_source === "live" && (
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-pulse/15 px-2 py-0.5 text-[10px] font-semibold text-pulse">
          Live
        </span>
      )}
      {widget.note && <p className="mt-1.5 px-2 text-[11px] text-amber">{widget.note} Showing sample data.</p>}
    </div>
  );
}
