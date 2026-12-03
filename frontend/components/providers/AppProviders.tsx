"use client";

import type { ReactNode } from "react";
import { AssistantProvider } from "./AssistantProvider";
import { ProfileProvider, useProfile } from "./ProfileProvider";
import { ToastProvider } from "./ToastProvider";

/** Remount the assistant when the profile changes so each profile gets its own conversation. */
function PerProfileAssistant({ children }: { children: ReactNode }) {
  const { persona } = useProfile();
  return <AssistantProvider key={persona}>{children}</AssistantProvider>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ProfileProvider>
        <PerProfileAssistant>{children}</PerProfileAssistant>
      </ProfileProvider>
    </ToastProvider>
  );
}
