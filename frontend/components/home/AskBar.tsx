"use client";

import { useId, useState } from "react";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SuggestionChip } from "@/components/ui/Chip";

/** Conversational prompt that replaces app navigation ("Ask, don't navigate"). */
export function AskBar({
  placeholder,
  connectedTo,
  suggestions,
  onAsk,
  onVoice,
  busy,
}: {
  placeholder: string;
  connectedTo: string;
  suggestions: string[];
  onAsk?: (question: string) => void;
  onVoice?: () => void;
  busy?: boolean;
}) {
  const [value, setValue] = useState("");
  const id = useId();

  const submit = (text: string) => {
    const q = text.trim();
    if (!q) return;
    onAsk?.(q);
    setValue("");
  };

  return (
    <div className="space-y-4">
      <Card className="border-aqua/40">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <label htmlFor={id} className="sr-only">
            Ask PinePal
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent font-display text-[17px] text-ink placeholder:text-muted/80 focus:outline-none"
          />
          <div className="mt-6 flex items-end justify-between gap-3">
            <p className="flex items-center gap-2 text-[11px] text-muted">
              <span className="grid size-8 place-items-center rounded-full bg-white/10">
                <Icon name="history" size={14} />
              </span>
              {connectedTo}
            </p>
            <div className="flex gap-2">
              <IconButton icon="mic" label="Speak" tone="pulse" onClick={onVoice} />
              <IconButton icon="arrow-up" label="Send" tone="light" type="submit" disabled={busy} />
            </div>
          </div>
        </form>
      </Card>

      <div className="flex flex-wrap gap-2.5">
        {suggestions.map((s) => (
          <SuggestionChip key={s} onClick={() => submit(s)} disabled={busy}>
            {s}
          </SuggestionChip>
        ))}
      </div>
    </div>
  );
}
