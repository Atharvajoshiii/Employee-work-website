"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AskFab } from "@/components/assistant/AskFab";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { AppProviders } from "@/components/providers/AppProviders";
import { Header } from "./Header";
import { PrimaryTabs } from "./PrimaryTabs";
import { ViewportFrame, ViewportProvider } from "./ViewportProvider";

/** Redesigned personas bring their own assistant UI; the rest still use the legacy tabs and slide-over assistant. */
const REDESIGNED = ["/developer", "/product-owner", "/tech-lead"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const redesigned = REDESIGNED.some((p) => pathname.startsWith(p));

  return (
    <AppProviders>
      <ViewportProvider>
        <Header />
        {!redesigned && <PrimaryTabs />}
        <ViewportFrame>
          <main>{children}</main>
        </ViewportFrame>
        {!redesigned && (
          <>
            <AskFab />
            <AssistantPanel />
          </>
        )}
      </ViewportProvider>
    </AppProviders>
  );
}
