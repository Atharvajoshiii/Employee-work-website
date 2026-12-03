"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DecisionPanel } from "@/components/widgets/SpecialCards";
import { useApi, useRemote } from "@/lib/hooks/useApi";
import { asTone } from "@/lib/tone";
import type { DecisionData, DecisionResult } from "@/lib/types/api";
import { useState } from "react";

/** Loads a decision from the backend and records the chosen option when confirmed. */
export function DecisionWidget({ decisionId, className }: { decisionId: string; className?: string }) {
  const api = useApi();
  const [nonce, setNonce] = useState(0);
  const { data, error, loading } = useRemote<DecisionData>(`/api/v1/decisions/${decisionId}`, nonce);

  if (error && !data) {
    return (
      <Card className={className}>
        <p role="alert" className="text-[13px] text-coral">{error}</p>
        <Button variant="secondary" className="mt-3" onClick={() => setNonce((n) => n + 1)}>
          Try again
        </Button>
      </Card>
    );
  }
  if (!data || (loading && !data)) {
    return <Card className={`${className ?? ""} min-h-64 animate-pulse`}>{null}</Card>;
  }

  return (
    <DecisionPanel
      className={className}
      recommendation={data.recommendation}
      confidence={data.confidence}
      defaultId={data.default_option}
      confirmedId={data.confirmed?.option_id}
      options={data.options.map((o) => ({ id: o.id, title: o.title, titleTone: asTone(o.title_tone), detail: o.detail, recommended: o.recommended }))}
      rationale={data.rationale.map((r) => ({ label: r.label, tone: asTone(r.tone) }))}
      onConfirm={async (optionId) => {
        const result = await api.post<DecisionResult>(`/api/v1/decisions/${decisionId}/confirm`, { option_id: optionId });
        return result.next_steps;
      }}
    />
  );
}
