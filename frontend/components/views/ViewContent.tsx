"use client";

import { useMemo, useState } from "react";
import { AskBar } from "@/components/home/AskBar";
import { DashboardLayout, WidgetSection } from "@/components/home/DashboardLayout";
import { HeroCard } from "@/components/home/HeroCard";
import { HeroRings } from "@/components/home/HeroRings";
import { SidePanels, type SourceSystem } from "@/components/home/SidePanels";
import { useAssistant } from "@/components/providers/AssistantProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { useRemote } from "@/lib/hooks/useApi";
import { PERSONAS, type PersonaKey } from "@/lib/personas";
import { asTone } from "@/lib/tone";
import type { ViewPayload, WidgetData } from "@/lib/types/api";
import { WidgetRenderer } from "./WidgetRenderer";

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading view" className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <Card size="hero" className="h-44 animate-pulse">{null}</Card>
        <Card className="h-32 animate-pulse">{null}</Card>
        <div className="grid gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-52 animate-pulse">{null}</Card>
          ))}
        </div>
      </div>
      <Card className="hidden h-80 animate-pulse @4xl:block">{null}</Card>
    </div>
  );
}

/** One persona sub-view, loaded from GET /api/v1/views/{persona}/{view}. */
export function ViewContent({ persona, slug }: { persona: PersonaKey; slug: string }) {
  const profile = PERSONAS[persona];
  const assistant = useAssistant();
  const toast = useToast();
  const [nonce, setNonce] = useState(0);
  const timezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);

  const { data, error } = useRemote<ViewPayload>(
    `/api/v1/views/${persona}/${slug}?tz=${encodeURIComponent(timezone)}`,
    assistant.dataVersion + nonce,
  );
  const ready = data && data.persona === persona && data.view === slug ? data : null;

  if (!ready && error) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <Icon name="alert" size={22} className="mx-auto text-coral" />
        <p className="mt-3 font-display text-lg font-semibold">This view couldn’t load</p>
        <p role="alert" className="mt-1 text-sm text-muted">{error}</p>
        <Button variant="primary" className="mt-4" onClick={() => setNonce((n) => n + 1)}>
          Try again
        </Button>
      </Card>
    );
  }
  if (!ready) return <Skeleton />;

  const onCta = (widget: WidgetData, label: string) => {
    if (widget.type === "list" && widget.approval_ids?.length) {
      // Live ServiceNow approvals: prepare the decision, confirm it in the assistant.
      void assistant.proposeServiceNow("approved", widget.approval_ids);
    } else if (widget.type === "email_draft") {
      void assistant.ask("Draft a short recap email of today’s decisions, owners and dates for all attendees.");
    } else {
      toast.show(`“${label}” is a preview action. This item is sample data, so nothing was changed in any system.`);
    }
  };

  return (
    <DashboardLayout
      main={
        <>
          <HeroCard
            eyebrow={ready.hero.eyebrow}
            title={ready.hero.title}
            body={ready.hero.body}
            pills={ready.hero.pills}
            aside={ready.hero.rings ? <HeroRings rings={ready.hero.rings} /> : undefined}
          />
          <AskBar
            placeholder={ready.ask.placeholder}
            connectedTo={ready.ask.connected_to}
            suggestions={ready.ask.suggestions}
            onAsk={(q) => void assistant.ask(q)}
            onVoice={() => void assistant.startVoice()}
            busy={assistant.busy}
          />
          <WidgetSection title={ready.widgets.title}>
            {ready.widgets.items.map((w) => (
              <WidgetRenderer key={w.id} widget={w} onCta={onCta} />
            ))}
          </WidgetSection>
        </>
      }
      aside={
        <SidePanels
          firstName={profile.firstName}
          handledCount={ready.handled.count}
          saved={ready.handled.saved}
          ringValue={ready.handled.ring}
          quote={ready.voice_quote}
          sources={ready.sources.map((s): SourceSystem => ({ name: s.name, tone: asTone(s.tone) }))}
          onVoice={() => void assistant.startVoice()}
        />
      }
    />
  );
}
