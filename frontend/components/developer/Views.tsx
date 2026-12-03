"use client";

import { useId, useState, type ReactNode } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Waveform } from "@/components/ui/Waveform";
import { cn } from "@/lib/cn";
import type { ScenarioId } from "./schedule";
import {
  AFTERNOON_OPTIONS,
  AFTERNOON_SCENARIOS,
  BRIEF_TILES,
  CUSTOM_GOAL_REC,
  GOAL_REC,
  IMPORTANT_NAIL_REVIEW,
  IMPORTANT_TODAY,
  MOOD_BRIEF,
  PREP,
  TIMELINE,
  VOICE_VIEWS,
  type VoiceViewId,
} from "./flow";
import type { CheckinMood } from "./PinePalInline";
import { useVoiceToggle } from "./PinePalInline";
import { BackButton, ChangedChips, CriticalBanner, RecCard, SectionHeading, TaskRow, Timeline, UserBubble } from "./parts";

const tileTone = {
  coral: "border-coral/50 bg-coral/10 [&_.v]:text-coral [&_.l]:text-coral",
  amber: "border-amber/50 bg-amber/10 [&_.v]:text-amber [&_.l]:text-amber",
  plain: "border-aqua/30 bg-navy-900/60",
} as const;

/** The goal brief: "I recommend…", snapshot tiles, and the day ranked by what moves it forward. */
export function BriefView({
  mood,
  goal,
  onWorkspace,
  onBack,
}: {
  mood: CheckinMood;
  goal: string;
  onWorkspace: () => void;
  onBack: () => void;
}) {
  const { profile } = useProfile();
  const brief = MOOD_BRIEF[mood.key ?? "Confident"];
  const rec = (GOAL_REC as Record<string, string>)[goal] ?? CUSTOM_GOAL_REC;
  const tasks = goal === "Nail the release review" ? IMPORTANT_NAIL_REVIEW : IMPORTANT_TODAY;

  return (
    <div className="space-y-6">
      <BackButton onClick={onBack}>Start over</BackButton>
      <RecCard
        title={brief.title}
        heading={`Pine Pal brief for ${profile.firstName}`}
        badge="Recommended"
        headline={rec}
        tags={[
          { label: brief.tag, icon: brief.icon },
          { label: goal, icon: "target" },
        ]}
        action="Build my workspace"
        onAction={onWorkspace}
      >
        <p className="mb-2 mt-5 text-[11px] font-semibold text-ink">Today’s Snapshot</p>
        <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-4">
          {BRIEF_TILES.map((t) => (
            <li key={t.id} className={cn("rounded-xl border p-3.5", tileTone[t.tone])}>
              <p className="v font-display text-[26px] font-semibold leading-8 text-ink">{t.value}</p>
              <p className="l mt-1 text-[12px] font-semibold text-ink">{t.label}</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">{t.hint}</p>
            </li>
          ))}
        </ul>
      </RecCard>

      <section aria-label="Most important today" className="space-y-3">
        <SectionHeading title="Most important today" caption="Ranked by how much each one moves today forward." />
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} onOpen={onWorkspace} />
        ))}
      </section>
    </div>
  );
}

function Clock({ minutes }: { minutes: number }) {
  const angle = (minutes / 60) * 360;
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label="Countdown clock">
      <circle cx="38" cy="38" r="34" fill="rgba(2,27,47,0.7)" stroke="rgba(94,214,240,0.25)" strokeWidth="2" />
      <circle cx="38" cy="38" r="34" fill="none" stroke="var(--color-pulse)" strokeWidth="4" strokeLinecap="round" strokeDasharray="213" strokeDashoffset="70" transform="rotate(-90 38 38)" />
      <line x1="38" y1="38" x2="38" y2="16" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${angle} 38 38)`} />
      <line x1="38" y1="38" x2="52" y2="38" stroke="var(--color-aqua)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="38" r="2.5" fill="var(--color-ink)" />
    </svg>
  );
}

/** Release-readiness cards: countdown, likely questions and tester feedback. */
export function PrepCards({
  show = ["countdown", "questions", "feedback"],
  wide = false,
  pair = false,
  afternoon = false,
}: {
  show?: ("countdown" | "questions" | "feedback")[];
  /** Countdown spans the row and spreads the attendees out. */
  wide?: boolean;
  pair?: boolean;
  /** After 1 PM the review is a little closer. */
  afternoon?: boolean;
}) {
  const { questions, feedback, attending } = PREP;
  const startsIn = afternoon ? { ...PREP.startsIn, hours: 4, minutes: 17 } : PREP.startsIn;
  const has = (k: "countdown" | "questions" | "feedback") => show.includes(k);
  return (
    <div className={cn("grid gap-4", pair ? "@2xl:grid-cols-2" : !wide && "@3xl:grid-cols-3")}>
      {has("countdown") && (
      <section aria-label="Release review countdown" className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-4">
        <h3 className="text-[14px] font-semibold text-ink">Starts in</h3>
        <p className="text-[11px] text-muted">{startsIn.meeting}</p>
        <div className="mt-4 flex items-center gap-4">
          <Clock minutes={startsIn.minutes} />
          <div>
            <p className="whitespace-nowrap font-display text-[24px] font-semibold leading-8 text-ink">
              {startsIn.hours}h {startsIn.minutes}m
            </p>
            <p className="text-[11px] text-muted">until it starts</p>
          </div>
        </div>
        <div className="mt-4 border-t border-white/10 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Attending</p>
          <ul className={cn("mt-2 flex gap-3", wide && "justify-between px-2")}>
            {attending.map((n) => (
              <li key={n} className="flex flex-col items-center gap-1 text-[10px] text-ink">
                <Avatar initials={n.slice(0, 2).toUpperCase()} tone="aqua" size={34} />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>
      )}

      {has("questions") && (
      <section aria-label="What might I be asked" className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-4">
        <h3 className="text-[14px] font-semibold text-ink">What might I be asked?</h3>
        <p className="text-[11px] text-muted">Likely questions in the review</p>
        <ul className="mt-4 space-y-4">
          {questions.map((q) => (
            <li key={q.q}>
              <p className="text-[13px] font-semibold leading-5 text-ink">{q.q}</p>
              <p className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                <Avatar initials={q.by.slice(0, 2).toUpperCase()} tone="lilac" size={22} />
                Asked by <span className="font-semibold text-ink">{q.by}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>
      )}

      {has("feedback") && (
      <section aria-label="Tester feedback" className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-4">
        <h3 className="text-[14px] font-semibold text-ink">Tester feedback</h3>
        <p className="text-[11px] text-muted">{feedback.testers} employees tested</p>
        <p className="mt-3 font-display text-[28px] font-semibold leading-8 text-ink">
          {feedback.success}% <span className="text-[11px] font-normal text-muted">task success</span>
        </p>
        <div className="relative mt-3 h-2 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={feedback.success} aria-valuemin={0} aria-valuemax={100} aria-label="Task success">
          <div className="h-full rounded-full bg-pulse" style={{ width: `${feedback.success}%` }} />
          <span aria-hidden className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${feedback.target}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px]">
          <span className="rounded-full bg-amber/20 px-2 py-0.5 font-semibold text-amber">{feedback.target - feedback.success}% below target</span>
          <span className="text-muted">Target {feedback.target}%</span>
        </div>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-wide text-muted">Where testers got stuck</p>
        <ul className="mt-2 space-y-2">
          {feedback.stuck.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-3 text-[12px] text-ink">
              {s.label}
              <span className="shrink-0 text-[11px] text-muted">{s.ref}</span>
            </li>
          ))}
        </ul>
      </section>
      )}
    </div>
  );
}

/** Compact readiness cards used when the afternoon is on track: smaller headers, status chip and inline detail. */
function CompactPrepCards() {
  const { questions, feedback } = PREP;
  const card = "rounded-2xl border border-aqua/30 bg-navy-900/70 p-4";
  return (
    <div className="grid gap-4 @3xl:grid-cols-3">
      <section aria-label="Release review countdown" className={card}>
        <div className="flex items-start gap-2">
          <Icon name="calendar" size={14} className="mt-0.5 text-muted" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-muted">{PREP.startsIn.meeting}</p>
            <h3 className="text-[14px] font-semibold text-ink">Starts in</h3>
          </div>
          <span className="rounded-full bg-aqua/15 px-2 py-0.5 text-[10px] font-semibold text-aqua">Upcoming</span>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Clock minutes={17} />
          <div>
            <p className="whitespace-nowrap font-display text-[24px] font-semibold leading-8 text-ink">4h 17m</p>
            <p className="text-[11px] text-muted">until it starts</p>
          </div>
        </div>
      </section>

      <section aria-label="Predicted questions" className={card}>
        <div className="flex items-start gap-2">
          <Icon name="help" size={14} className="mt-0.5 text-muted" />
          <div>
            <p className="text-[10px] text-muted">Predicted questions</p>
            <h3 className="text-[14px] font-semibold text-ink">What might I be asked?</h3>
          </div>
        </div>
        <ul className="mt-4 space-y-3">
          {questions.map((q) => (
            <li key={q.q} className="flex items-start justify-between gap-3 text-[11px]">
              <span className="text-ink">{q.q}</span>
              <span className="shrink-0 text-muted">{q.by}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Tester feedback" className={card}>
        <div className="flex items-start gap-2">
          <Icon name="smile" size={14} className="mt-0.5 text-muted" />
          <div>
            <p className="text-[10px] text-muted">Tester feedback</p>
            <h3 className="text-[14px] font-semibold text-ink">{feedback.testers} employees tested</h3>
          </div>
        </div>
        <p className="mt-3 font-display text-[26px] font-semibold leading-8 text-ink">
          {feedback.success}% <span className="text-[11px] font-normal text-muted">task success</span>
        </p>
        <div className="mt-2 h-1.5 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={feedback.success} aria-valuemin={0} aria-valuemax={100} aria-label="Task success">
          <div className="h-full rounded-full bg-pulse" style={{ width: `${feedback.success}%` }} />
        </div>
        <ul className="mt-3 space-y-1.5">
          {feedback.stuck.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-3 text-[11px] text-ink">
              {s.label}
              <span className="shrink-0 text-muted">{s.ref}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** One afternoon after a check-in answer: reshaped plan, what changed, what needs the developer, and release readiness. */
export function AfternoonScenarioView({ id, onBack, onCompare }: { id: ScenarioId; onBack: () => void; onCompare: () => void }) {
  const { profile } = useProfile();
  const toast = useToast();
  const s = AFTERNOON_SCENARIOS[id];
  const preview = (label: string) => toast.show(`“${label}” is a preview action. This is sample data, so nothing was changed in any system.`);

  return (
    <div className="space-y-5">
      <BackButton onClick={onBack}>Back to check-in</BackButton>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] text-muted">Afternoon · generated for {profile.firstName}</p>
          <h2 className="font-display text-[24px] font-semibold leading-8 text-ink">{s.title}</h2>
        </div>
        <div className="flex gap-2">
          {s.tags.map((t) => (
            <span key={t} className="rounded-full bg-navy-800/80 px-2.5 py-1 text-[10px] font-semibold text-muted">
              {t}
            </span>
          ))}
        </div>
      </div>

      <RecCard heading="Pine Pal recommends" badge={s.badge} headline={s.headline} action={s.action} onAction={() => preview(s.action)} />
      {s.banner && <CriticalBanner title={s.banner.title} detail={s.banner.detail} />}
      <ChangedChips items={s.changed} />

      <section aria-label={s.section.title} className="space-y-3">
        <SectionHeading title={s.section.title} counter={s.section.counter} />
        {s.section.tasks.map((t) => (
          <TaskRow key={t.id} task={t} />
        ))}
      </section>

      {s.issue && (
        <section aria-label={`${s.issue.ref} details`} className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-4 @2xl:max-w-[48%]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] text-muted">
                <Icon name="jira" size={13} /> {s.issue.ref}
              </p>
              <h3 className="mt-1 text-[14px] font-semibold leading-5 text-ink">{s.issue.title}</h3>
            </div>
            <span className="shrink-0 rounded-full bg-amber/20 px-2.5 py-1 text-[10px] font-semibold text-amber">{s.issue.status}</span>
          </div>
          <dl className="mt-4 space-y-2.5">
            {s.issue.rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 text-[11px]">
                <dt className="text-ink">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {s.cards.layout === "compact" ? (
        <CompactPrepCards />
      ) : (
        <PrepCards show={s.cards.show} wide={s.cards.layout === "wide"} pair={s.cards.layout === "pair"} afternoon />
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onCompare}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-aqua/50 bg-navy-900 px-5 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
        >
          See the before and after
          <Icon name="chevron-right" size={14} className="text-pulse" />
        </button>
      </div>
    </div>
  );
}

export function FastForward({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-aqua/50 bg-navy-900/70 px-5 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua"
      >
        Fast-forward to 1:00 PM
        <Icon name="chevron-right" size={14} className="text-pulse" />
      </button>
    </div>
  );
}

/** "Build my workspace": the day as a time-blocked plan plus release-review readiness. */
export function WorkspaceView({ onBack, onFastForward }: { onBack: () => void; onFastForward: () => void }) {
  return (
    <div className="space-y-6">
      <BackButton onClick={onBack}>Back to brief</BackButton>
      <h2 className="font-display text-[22px] font-semibold text-ink">Your workspace</h2>
      <Timeline title="Time-blocked plan" tasks={TIMELINE} />
      <PrepCards />
      <FastForward onClick={onFastForward} />
    </div>
  );
}

/** A dock question answered as its own view (what can wait, fastest path, …). */
export function VoiceView({
  id,
  quote,
  onBack,
  onWorkspace,
  onFastForward,
}: {
  id: VoiceViewId;
  quote: string;
  onBack: () => void;
  onWorkspace: () => void;
  onFastForward: () => void;
}) {
  const { profile } = useProfile();
  const toast = useToast();
  const data = VOICE_VIEWS[id];

  return (
    <div className="space-y-5">
      <UserBubble>“{quote}”</UserBubble>
      <BackButton onClick={onBack}>Back to brief</BackButton>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] text-muted">Morning · generated for {profile.firstName}</p>
          <h2 className="font-display text-[24px] font-semibold leading-8 text-ink">{data.title}</h2>
        </div>
        <div className="flex gap-2">
          {data.tags.map((t) => (
            <span key={t} className="rounded-full bg-navy-800/80 px-2.5 py-1 text-[10px] font-semibold text-muted">
              {t}
            </span>
          ))}
        </div>
      </div>

      <RecCard
        heading="Pine Pal recommends"
        badge={data.badge}
        headline={data.headline}
        action={data.action}
        onAction={() => toast.show(`“${data.action}” is a preview action. This is sample data, so nothing was changed in any system.`)}
      />
      {data.warning && <CriticalBanner />}

      {data.sections.map((s) =>
        s.timeline ? (
          <Timeline key={s.title} title={s.title} tasks={s.tasks} onOpen={onWorkspace} />
        ) : (
          <section key={s.title} aria-label={s.title} className="space-y-3">
            <SectionHeading title={s.title} counter={s.counter} />
            {s.tasks.map((t) => (
              <TaskRow key={t.id} task={t} onOpen={onWorkspace} />
            ))}
          </section>
        ),
      )}
      {data.readiness && (
        <>
          <PrepCards />
          <FastForward onClick={onFastForward} />
        </>
      )}
    </div>
  );
}

/** After "Fast-forward to 1:00 PM": afternoon check-in with a different schedule. */
export function AfternoonView({ onRestart, onPick, loading }: { onRestart: () => void; onPick: (id: ScenarioId) => void; loading?: ReactNode }) {
  const { profile } = useProfile();
  const voiceMic = useVoiceToggle();
  const [reply, setReply] = useState<{ said: string; text: string } | null>(null);
  const [draft, setDraft] = useState("");
  const inputId = useId();

  const respond = (said: string, text: string) => {
    setReply({ said, text });
    setDraft("");
  };

  return (
    <div className="space-y-5">
      <BackButton onClick={onRestart}>Start over</BackButton>
      <div>
        <p className="text-[12px] text-muted">Tuesday · 1:05 PM</p>
        <h1 className="font-display text-[30px] font-semibold leading-9 text-ink">Good afternoon, {profile.firstName}</h1>
      </div>

      <div className="grid gap-3 @2xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-pulse/40 bg-pulse/10 p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-pulse">
            <Icon name="check-circle" size={12} /> Morning progress
          </p>
          <p className="mt-1 font-display text-[20px] font-semibold text-ink">1 of 3 done</p>
          <div className="mt-3 h-1.5 rounded-full bg-navy-950/80" role="progressbar" aria-valuenow={33} aria-valuemin={0} aria-valuemax={100} aria-label="Morning progress">
            <div className="h-full w-1/3 rounded-full bg-pulse" />
          </div>
        </div>
        <div className="rounded-2xl border border-aqua/30 bg-navy-900/70 p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-aqua">
            <Icon name="calendar" size={12} /> Up next
          </p>
          <p className="mt-1 font-display text-[20px] font-semibold text-ink">Sprint Refinement</p>
          <p className="text-[12px] text-muted">4:00 PM · 45 min</p>
        </div>
      </div>

      <section aria-label="Afternoon check-in" className="rounded-3xl border border-aqua/40 bg-linear-to-br from-navy-800/80 to-navy-900/80 p-6">
        <div className="flex gap-5">
          <Waveform bars={9} tone="aqua" active={voiceMic.inCall && voiceMic.phase !== "connecting"} className="hidden h-10 shrink-0 self-start opacity-70 sm:flex" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-pulse">Ask Pine Pal</p>
            <p className="mt-2 font-display text-[20px] font-semibold leading-7 text-ink">How is your day going?</p>
            <p className="mt-1 text-[12px] text-muted">Pick what fits best and I will reshape your afternoon.</p>

            <ul className="mt-4 grid gap-3 @xl:grid-cols-2">
              {AFTERNOON_OPTIONS.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => onPick(o.id as ScenarioId)}
                    className="flex w-full items-center gap-3 rounded-xl border border-aqua/40 bg-navy-900/70 px-3.5 py-3 text-left transition hover:border-aqua"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-aqua/30 bg-navy-950/60 text-muted">
                      <Icon name={o.icon} size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-ink">{o.title}</span>
                      <span className="block text-[11px] text-muted">{o.hint}</span>
                    </span>
                    <Icon name="chevron-right" size={14} className="shrink-0 text-pulse" />
                  </button>
                </li>
              ))}
            </ul>

            {loading && <div className="mt-3">{loading}</div>}

            {reply && (
              <div className="mt-4 space-y-3" aria-live="polite">
                <UserBubble>{reply.said}</UserBubble>
                <p className="text-[13px] font-semibold leading-6 text-ink">{reply.text}</p>
              </div>
            )}

            <form
              className="mt-5 border-t border-white/10 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                const t = draft.trim();
                if (t) respond(t, "Thanks. I’ll reshape the afternoon around that and keep only what has to land today.");
              }}
            >
              <label htmlFor={inputId} className="text-[12px] font-semibold text-ink">
                Or tell me in your own words
              </label>
              <div className="mt-2 flex items-center gap-2.5">
                <input
                  id={inputId}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="How is your day going?"
                  autoComplete="off"
                  className="min-h-12 min-w-0 flex-1 rounded-xl border border-aqua/50 bg-navy-950/70 px-4 text-[13px] text-ink placeholder:text-muted/70 focus:border-aqua focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={voiceMic.inCall ? "End voice call" : "Start voice call"}
                  aria-pressed={voiceMic.inCall}
                  onClick={voiceMic.toggle}
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-xl border transition",
                    voiceMic.inCall ? "border-pulse bg-pulse/20 text-pulse" : "border-aqua/50 bg-navy-900/70 text-pulse hover:border-pulse",
                  )}
                >
                  <Icon name="mic" size={18} />
                </button>
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={!draft.trim()}
                  className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-navy-900/70 text-ink transition hover:bg-white/10 disabled:opacity-50"
                >
                  <Icon name="arrow-up" size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
