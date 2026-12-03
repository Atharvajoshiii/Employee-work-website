import type { ReactNode } from "react";
import type { Persona } from "@/lib/personas";
import { AskBar } from "./AskBar";
import { DashboardLayout, WidgetSection } from "./DashboardLayout";
import { HeroCard, type HeroCardProps } from "./HeroCard";
import { SidePanels } from "./SidePanels";

/** Grid-span helpers for the 1 / 2 / 3 column widget grid (container-query based). */
export const SPAN_2 = "@2xl:col-span-2 @4xl:col-span-2";
export const SPAN_FULL = "@2xl:col-span-2 @4xl:col-span-3";

const DEFAULT_SUGGESTIONS = ["What needs my attention today?", "Prepare me for today's release review."];

/**
 * Every persona sub-view shares this skeleton:
 * hero → ask bar (+ suggestions) → "Assembled for you" widgets, with the explainability rail on the right.
 */
export function ViewScaffold({
  persona,
  hero,
  ask,
  suggestions,
  widgetCount,
  children,
}: {
  persona: Persona;
  hero: HeroCardProps;
  /** Prompt shown in the ask bar; also quoted in the "Ask by voice" panel. */
  ask: string;
  /** Overrides the default chip list. The ask prompt is always first. */
  suggestions?: string[];
  widgetCount: number;
  children: ReactNode;
}) {
  const chips = [ask, ...(suggestions ?? DEFAULT_SUGGESTIONS)].filter((s, i, all) => all.indexOf(s) === i);
  return (
    <DashboardLayout
      main={
        <>
          <HeroCard {...hero} />
          <AskBar
            placeholder={ask}
            connectedTo="Connected to Workday, Outlook, Jira, ServiceNow, Teams"
            suggestions={chips}
          />
          <WidgetSection title={`Assembled for you · ${widgetCount} widgets from 5 systems`}>{children}</WidgetSection>
        </>
      }
      aside={
        <SidePanels
          firstName={persona.firstName}
          handledCount={persona.handled.count}
          saved={persona.handled.saved}
          ringValue={persona.handled.ring}
          quote={ask}
        />
      }
    />
  );
}
