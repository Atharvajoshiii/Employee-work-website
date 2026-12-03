"use client";

import { useState } from "react";
import { PoAssistant } from "@/components/product-owner/PoAssistant";
import { PhaseButton } from "@/components/product-owner/ui";
import { CommandCenter, NO_RES, type Res } from "./CommandCenter";
import { PHASES, type Phase } from "./data";

/**
 * Tech Lead / CTO day: the release command center at 9:00 AM, 1:30 PM and 4:30 PM, sharing one set of gate state.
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

  return (
    <div className="space-y-5 py-6">
      <CommandCenter res={res} setRes={setRes} phase={phase} />
      <PhaseButton label={cfg.next.label} onClick={() => go(cfg.next.phase)} />
      <div aria-hidden className="h-16" />
      <PoAssistant config={{ quote: cfg.quote, suggestions: cfg.suggestions, intro: cfg.intro }} />
    </div>
  );
}
