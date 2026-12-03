"use client";

import { useEffect, useState } from "react";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { DailyBrief } from "./DailyBrief";
import type { VoiceViewId } from "./flow";
import { ConversationThread } from "./parts";
import { PinePalDock } from "./PinePalDock";
import { PinePalInline, type CheckinMood } from "./PinePalInline";
import { ScheduleCard } from "./ScheduleCard";
import { useGreeting } from "./useGreeting";
import { cn } from "@/lib/cn";
import { useSourceCheck } from "@/components/ui/SourceCheck";
import { GENUI_MOODS, GenUiView, type GenUiMood } from "./GenUiView";
import type { ScenarioId } from "./schedule";
import { AfternoonScenarioView, AfternoonView, BriefView, VoiceView, WorkspaceView } from "./Views";

type Stage =
  | { name: "checkin" }
  | { name: "brief" }
  | { name: "workspace" }
  | { name: "voice"; id: VoiceViewId; quote: string }
  | { name: "afternoon"; scenario: ScenarioId | null }
  | { name: "compare"; from: ScenarioId };

/**
 * Developer home. The left column is the schedule; the right column walks through the day:
 * check-in (mood → goal) → brief → workspace, with PinePal docked at the bottom for questions.
 * Chat and voice use the same assistant session as before; the flow around them is UI only.
 */
export function DeveloperDashboard() {
  const { profile } = useProfile();
  const { voice, messages, ask } = useAssistant();
  const hello = useGreeting();

  const [stage, setStage] = useState<Stage>({ name: "checkin" });
  const [mood, setMood] = useState<CheckinMood | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [genMood, setGenMood] = useState<GenUiMood>("busy");

  const restart = () => {
    setMood(null);
    setGoal(null);
    setStage({ name: "checkin" });
  };
  // Every new screen opens from the top, not wherever the button that led there was.
  const scenarioKey = stage.name === "afternoon" ? stage.scenario : stage.name === "compare" ? stage.from : null;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage.name, scenarioKey]);

  const sync = useSourceCheck();
  // On the check-in cards the loading line goes inside the card, right under the options.
  const inBox = stage.name === "checkin" || (stage.name === "afternoon" && stage.scenario === null);
  const toBrief = () => setStage({ name: "brief" });
  const toWorkspace = () =>
    sync.run("Building your workspace", () => setStage({ name: "workspace" }), "Checking Outlook, Teams, Jira and ServiceNow to time-block your day.");
  const toAfternoon = () => setStage({ name: "afternoon", scenario: null });

  const voiceLive = voice.phase !== "idle";
  // The dock is the home for follow-up questions once the check-in is done; during the check-in it only
  // appears while a voice call is live, so the waveform has somewhere to animate.
  const dock = stage.name === "checkin" ? voiceLive : stage.name === "afternoon" ? stage.scenario !== null || voiceLive || messages.length > 0 : true;

  return (
    <div className={cn("grid gap-6 py-6", stage.name !== "compare" && "@4xl:grid-cols-[320px_minmax(0,1fr)]")}>
      {stage.name !== "compare" && <ScheduleCard afternoon={stage.name === "afternoon"} scenario={stage.name === "afternoon" ? stage.scenario : null} />}

      <div className="min-w-0 space-y-5">
        {stage.name === "checkin" && (
          <>
            <h1 className="font-display text-[28px] font-semibold text-ink">
              {hello}, {profile.firstName}
            </h1>
            <DailyBrief />
            <PinePalInline
              mood={mood}
              loading={sync.node}
              onMood={setMood}
              onGoal={(g) => {
                setGoal(g);
                sync.run("Checking your sources", toBrief, "Reading your calendar, messages, Jira items and requests to build your brief.");
              }}
            />
          </>
        )}

        {stage.name === "brief" && mood && goal && (
          <BriefView mood={mood} goal={goal} onWorkspace={toWorkspace} onBack={restart} />
        )}
        {stage.name === "workspace" && <WorkspaceView onBack={toBrief} onFastForward={toAfternoon} />}
        {stage.name === "voice" && <VoiceView id={stage.id} quote={stage.quote} onBack={toBrief} onWorkspace={toWorkspace} onFastForward={toAfternoon} />}
        {stage.name === "afternoon" &&
          (stage.scenario ? (
            <AfternoonScenarioView
              id={stage.scenario}
              onBack={() => setStage({ name: "afternoon", scenario: null })}
              onCompare={() => setStage({ name: "compare", from: stage.scenario! })}
            />
          ) : (
            <AfternoonView
              onRestart={restart}
              loading={sync.node}
              onPick={(scenario) => sync.run("Reshaping your afternoon", () => setStage({ name: "afternoon", scenario }), "Checking Outlook, Teams, Jira and ServiceNow for what changed.")}
            />
          ))}
        {stage.name === "compare" && (
          <GenUiView mood={genMood} onMood={setGenMood} onBack={() => setStage({ name: "afternoon", scenario: stage.from })} onStart={restart} />
        )}

        {/* elsewhere the chat's "Thinking" line sits under the view that was just used */}
        {!inBox && sync.node}

        {stage.name !== "checkin" && <ConversationThread />}

        {dock && (
          <PinePalDock
            showChips={stage.name !== "checkin"}
            chips={stage.name === "compare" ? GENUI_MOODS.map((m) => ({ id: m.id, label: m.chip })) : undefined}
            placeholder={stage.name === "compare" ? "Tell Pine Pal how the person feels" : undefined}
            onChip={(id, label) =>
              stage.name === "compare"
                ? setGenMood(id as GenUiMood)
                : stage.name === "afternoon"
                  ? void ask(label)
                  : sync.run("Working out your answer", () => setStage({ name: "voice", id: id as VoiceViewId, quote: label }), "Checking Outlook, Teams, Jira and ServiceNow.")
            }
          />
        )}
      </div>
    </div>
  );
}
