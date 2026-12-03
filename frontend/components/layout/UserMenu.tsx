"use client";

import Link from "next/link";
import { useState } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Popover } from "@/components/ui/Popover";
import { useRemote } from "@/lib/hooks/useApi";
import { useConnect, type ConnectableService } from "@/lib/hooks/useConnect";
import { cn } from "@/lib/cn";
import { PERSONAS } from "@/lib/personas";
import type { IntegrationStatus } from "@/lib/types/api";

const APPS: { key: ConnectableService; name: string }[] = [
  { key: "outlook", name: "Outlook" },
  { key: "teams", name: "Teams" },
  { key: "jira", name: "Jira" },
];

function Connections() {
  const [nonce, setNonce] = useState(0);
  const { data, error, loading } = useRemote<IntegrationStatus>("/api/v1/integrations/status", nonce);
  const { connect, disconnect } = useConnect();

  return (
    <section aria-label="Connections">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Connections</p>
      {error && !data && <p role="alert" className="mt-2 text-xs text-coral">{error}</p>}
      {!data && loading && <p className="mt-2 text-xs text-muted">Checking connections…</p>}
      {data && (
        <ul className="mt-2 divide-y divide-white/5">
          {APPS.map((app) => {
            const on = data[app.key];
            return (
              <li key={app.key} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex items-center gap-2 text-[13px]">
                  <span aria-hidden className={cn("size-2 rounded-full", on ? "bg-pulse" : "bg-muted/50")} />
                  {app.name}
                </span>
                {on ? (
                  <Button
                    variant="secondary"
                    className="min-h-8 px-3 text-xs"
                    onClick={async () => {
                      await disconnect(app.key);
                      setNonce((n) => n + 1);
                    }}
                  >
                    Disconnect
                  </Button>
                ) : (
                  <Button variant="primary" className="min-h-8 px-3 text-xs" onClick={() => void connect(app.key)}>
                    Connect
                  </Button>
                )}
              </li>
            );
          })}
          <li className="flex items-center justify-between gap-3 py-2.5">
            <span className="flex items-center gap-2 text-[13px]">
              <span aria-hidden className={cn("size-2 rounded-full", data.servicenow ? "bg-pulse" : "bg-muted/50")} />
              ServiceNow
            </span>
            <Tag tone={data.servicenow ? "pulse" : "muted"}>{data.servicenow ? "Connected by admin" : "Not configured"}</Tag>
          </li>
        </ul>
      )}
    </section>
  );
}

/** Profile chip: switch profile (replaces sign-in) and manage app connections. */
export function UserMenu() {
  const { persona, profile } = useProfile();

  return (
    <Popover
      buttonLabel="Profile and connections"
      buttonClassName="flex items-center gap-2.5 rounded-xl border border-aqua/40 bg-navy-800/70 py-1.5 pl-1.5 pr-3 transition hover:border-aqua"
      button={
        <>
          <Avatar initials={profile.initials} tone={profile.avatarTone} size={30} />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-xs font-semibold text-ink">{profile.name}</span>
            <span className="block text-[10px] text-muted">{profile.role}</span>
          </span>
          <Icon name="chevron-down" size={14} className="text-muted" />
        </>
      }
    >
      {(close) => (
        <div className="space-y-4">
          <section aria-label="Switch profile">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Switch profile</p>
            <ul className="mt-2 space-y-1">
              {Object.values(PERSONAS).map((p) => (
                <li key={p.key}>
                  <Link
                    href={`/${p.key}`}
                    onClick={close}
                    aria-current={p.key === persona ? "true" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-2.5 py-2 transition",
                      p.key === persona ? "bg-aqua/10 ring-1 ring-aqua/40" : "hover:bg-white/5",
                    )}
                  >
                    <Avatar initials={p.initials} tone={p.avatarTone} size={32} />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-[13px] font-semibold">{p.name}</span>
                      <span className="block text-[11px] text-muted">{p.role}</span>
                    </span>
                    {p.key === persona && <Icon name="check" size={15} className="text-aqua" />}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <Connections />
        </div>
      )}
    </Popover>
  );
}
