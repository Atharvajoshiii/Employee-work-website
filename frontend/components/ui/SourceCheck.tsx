"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Thinking } from "@/components/assistant/AssistantPanel";

/** Dummy status lines shown with the chat's own "Thinking" indicator. Real source calls replace these later. */
const LINES = ["Checking Outlook calendar", "Reading Teams messages", "Looking through Jira items", "Checking ServiceNow requests"];
const STEP_MS = 500;
const HOLD_MS = 250;

function Lines({ title, onDone }: { title: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  // Keep the loading line in view even when the button that started it sits near the bottom of the page.
  useEffect(() => {
    box.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const timers = LINES.slice(1).map((_, k) => window.setTimeout(() => setI(k + 1), STEP_MS * (k + 1)));
    timers.push(window.setTimeout(() => done.current(), STEP_MS * LINES.length + HOLD_MS));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <div ref={box} role="status" aria-live="polite" aria-label={title} className="scroll-mb-40 py-3">
      <Thinking label={LINES[i]} />
    </div>
  );
}

/** Runs `then` after a short "checking sources" moment. Render `node` in place of the page content while `busy`. */
export function useSourceCheck() {
  const [job, setJob] = useState<{ title: string; then: () => void } | null>(null);
  // The subtitle argument is kept so call sites read naturally; the chat indicator only shows the status line.
  const run = (title: string, then: () => void, subtitle?: string) => {
    void subtitle;
    setJob({ title, then });
  };
  const node: ReactNode = job ? (
    <Lines
      title={job.title}
      onDone={() => {
        const next = job.then;
        setJob(null);
        next();
      }}
    />
  ) : null;
  return { run, node, busy: job !== null };
}
