import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/Chip";
import { ProgressRing } from "@/components/ui/Progress";
import { Waveform } from "@/components/ui/Waveform";
import type { Tone } from "@/lib/tone";

export type SourceSystem = { name: string; tone: Tone };

export const DEFAULT_SOURCES: SourceSystem[] = [
  { name: "Workday", tone: "pulse" },
  { name: "Outlook + Teams", tone: "aqua" },
  { name: "Jira", tone: "amber" },
  { name: "ServiceNow", tone: "coral" },
  { name: "SharePoint", tone: "lilac" },
];

/** "Explain every suggestion" — shows which systems were used to assemble the view. */
export function WhySeeThis({ firstName, sources = DEFAULT_SOURCES }: { firstName: string; sources?: SourceSystem[] }) {
  return (
    <Card size="panel" className="space-y-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-aqua">
        <Icon name="info" size={14} />
        Why you see this
      </p>
      <p className="text-xs leading-5 text-muted">
        The Orchestrator assembled this view for <strong className="text-ink">{firstName}</strong> from role, calendar,
        and live signals. No apps were opened.
      </p>
      <ul className="space-y-2">
        {sources.map((s) => (
          <li key={s.name} className="flex items-center justify-between text-xs text-ink">
            <span className="flex items-center gap-2">
              <StatusDot tone={s.tone} />
              {s.name}
            </span>
            <span className="text-[10px] text-muted">synced</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function HandledToday({
  count,
  saved,
  ringValue,
  tone = "pulse",
}: {
  count: number;
  saved: string;
  ringValue?: number;
  tone?: Tone;
}) {
  return (
    <Card size="panel">
      <p className="text-xs font-semibold text-pulse">Handled automatically today</p>
      <div className="mt-3 flex items-center gap-4">
        <ProgressRing value={ringValue ?? Math.min(100, count * 8)} size={72} stroke={8} tone={tone} label={`${count} routine tasks completed`}>
          <span className="font-display text-xl font-semibold">{count}</span>
        </ProgressRing>
        <p className="text-xs leading-5 text-muted">
          routine tasks completed, saving about <strong className="text-ink">{saved}</strong>
        </p>
      </div>
    </Card>
  );
}

export function VoiceCapture({ quote, onVoice }: { quote: string; onVoice?: () => void }) {
  return (
    <Card size="panel" className="border-aqua/40">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Ask by voice"
          onClick={onVoice}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-pulse/90 text-navy-950 transition hover:bg-pulse"
        >
          <Icon name="mic" size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold text-aqua">Ask by voice</p>
          <p className="font-display text-[13px] font-semibold leading-5 text-ink">&ldquo;{quote}&rdquo;</p>
        </div>
        <Waveform bars={7} className="h-6" />
      </div>
    </Card>
  );
}

export function SidePanels({
  firstName,
  handledCount,
  saved,
  quote,
  ringValue,
  sources,
  onVoice,
}: {
  firstName: string;
  handledCount: number;
  saved: string;
  quote: string;
  ringValue?: number;
  sources?: SourceSystem[];
  onVoice?: () => void;
}) {
  return (
    <aside className="space-y-4">
      <WhySeeThis firstName={firstName} sources={sources} />
      <HandledToday count={handledCount} saved={saved} ringValue={ringValue} />
      <VoiceCapture quote={quote} onVoice={onVoice} />
    </aside>
  );
}
