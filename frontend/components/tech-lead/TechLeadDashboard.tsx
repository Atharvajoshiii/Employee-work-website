"use client";

import { useState } from "react";
import { PoAssistant } from "@/components/product-owner/PoAssistant";
import { PhaseButton } from "@/components/product-owner/ui";
import { AfternoonView } from "./AfternoonView";
import { NO_RES, PHASES, type Phase, type Res } from "./data";
import { EveningView } from "./EveningView";
import { MorningView } from "./MorningView";

/**
 * Tech Lead / CTO day: morning briefing at 9:00 AM, release execution at 1:30 PM, evening review at 4:30 PM.
 * Actions change this session only; Pine Pal floats bottom-right and opens a side drawer.
 */
export function TechLeadDashboard() {
  const [phase, setPhase] = useState<Phase>("morning");
  const [res, setRes] = useState<Res>(NO_RES);
  const cfg = PHASES[phase];

  const go = (next: Phase) => {
    if (next === "morning") setRes(NO_RES);
    setPhase(next);
    window.scrollTo({ top: 0 });
  };
  const update = (fn: (r: Res) => Res) => setRes(fn);

  return (
    <div className="space-y-5 py-6">
      {phase === "morning" && <MorningView res={res} setRes={update} onReview={() => go("afternoon")} />}
      {phase === "afternoon" && <AfternoonView res={res} setRes={update} />}
      {phase === "evening" && <EveningView res={res} setRes={update} />}
      <PhaseButton label={cfg.next.label} onClick={() => go(cfg.next.phase)} />
      <div aria-hidden className="h-16" />
      <PoAssistant config={{ quote: cfg.quote, suggestions: cfg.suggestions, intro: cfg.intro }} />
    </div>
  );
}
