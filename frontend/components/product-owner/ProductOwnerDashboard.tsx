"use client";

import { useState } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { AfternoonView } from "./AfternoonView";
import { PHASES, type Phase } from "./data";
import { EveningView } from "./EveningView";
import { MorningView } from "./MorningView";
import { PoAssistant } from "./PoAssistant";
import { PhaseButton } from "./ui";

const PO_INTRO = { text: "What would you like to know? Ask in your own words, or pick one of the suggestions below." };

/**
 * Product Owner day: morning readiness, afternoon follow-ups, evening capacity and approvals.
 * The button at the bottom moves the day forward; PinePal floats bottom-right and opens a side drawer.
 */
export function ProductOwnerDashboard() {
  const { profile } = useProfile();
  const [phase, setPhase] = useState<Phase>("morning");
  const [closed, setClosed] = useState<string[]>([]);
  const cfg = PHASES[phase];

  const go = (next: Phase) => {
    if (next === "morning") setClosed([]);
    setPhase(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="space-y-5 py-6">
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[30px] font-semibold leading-9 text-ink">
          {cfg.greeting}, {profile.firstName}
        </h1>
        <p className="rounded-full border border-aqua/30 bg-navy-900/70 px-4 py-1.5 text-[12px] font-semibold text-ink">Tuesday · {cfg.time}</p>
      </div>

      {phase === "morning" && (
        <MorningView closed={closed} onToggle={(id) => setClosed((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))} />
      )}
      {phase === "afternoon" && <AfternoonView />}
      {phase === "evening" && <EveningView />}

      {cfg.next && <PhaseButton label={cfg.next.label} onClick={() => go(cfg.next!.phase)} />}

      {/* room so the floating pill never covers the last row */}
      <div aria-hidden className="h-16" />
      </>
      <PoAssistant config={{ quote: cfg.quote, suggestions: cfg.suggestions, intro: PO_INTRO }} />
    </div>
  );
}
