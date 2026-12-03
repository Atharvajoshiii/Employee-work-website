"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Persona } from "@/lib/personas";
import { DeveloperDashboard } from "@/components/developer/DeveloperDashboard";
import { ProductOwnerDashboard } from "@/components/product-owner/ProductOwnerDashboard";
import { TechLeadDashboard } from "@/components/tech-lead/TechLeadDashboard";
import { Avatar } from "@/components/ui/Avatar";
import { ViewContent } from "@/components/views/ViewContent";

/** Persona identity row + numbered view tabs. Each tab loads its content from the backend. */
export function PersonaView({ persona }: { persona: Persona }) {
  if (persona.key === "developer") return <DeveloperDashboard />;
  if (persona.key === "product-owner") return <ProductOwnerDashboard />;
  if (persona.key === "tech-lead") return <TechLeadDashboard />;
  return <LegacyPersonaView persona={persona} />;
}

function LegacyPersonaView({ persona }: { persona: Persona }) {
  const [active, setActive] = useState(0);
  const view = persona.views[active];

  return (
    <div>
      <div className="flex flex-col gap-4 py-4 @3xl:flex-row @3xl:items-center @3xl:justify-between">
        <div className="flex items-center gap-4">
          <Avatar initials={persona.initials} tone={persona.avatarTone} size={52} />
          <div>
            <p className="text-[11px] font-semibold text-aqua">{persona.label}</p>
            <h1 className="font-display text-[26px] font-semibold leading-8 text-ink">{persona.name}</h1>
            <p className="max-w-[46ch] text-xs text-muted">{persona.tagline}</p>
          </div>
        </div>

        <div role="tablist" aria-label={`${persona.role} views`} className="-mx-1 overflow-x-auto px-1">
          <div className="flex w-max gap-1 rounded-full border border-teal-600/50 bg-navy-800/50 p-1">
            {persona.views.map((v, i) => (
              <button
                key={v.slug}
                role="tab"
                type="button"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[11px] font-semibold transition",
                  active === i ? "bg-navy-950 text-aqua ring-1 ring-aqua/40" : "text-muted hover:text-ink",
                )}
              >
                <span className="opacity-70">0{i + 1}</span>
                {v.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div role="tabpanel" aria-label={view.title}>
        <ViewContent persona={persona.key} slug={view.slug} />
      </div>
    </div>
  );
}
