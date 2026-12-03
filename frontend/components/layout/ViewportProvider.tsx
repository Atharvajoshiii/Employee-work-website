"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ViewportMode = "desktop" | "mobile";

const ViewportContext = createContext<{ mode: ViewportMode; setMode: (m: ViewportMode) => void }>({
  mode: "desktop",
  setMode: () => {},
});

export function ViewportProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ViewportMode>("desktop");
  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <ViewportContext.Provider value={value}>{children}</ViewportContext.Provider>;
}

export const useViewport = () => useContext(ViewportContext);

/**
 * Constrains page content to a phone width when "Mobile" is selected.
 * Children lay themselves out with container queries (@lg:, @3xl: …),
 * so they respond to this frame rather than the browser window.
 */
export function ViewportFrame({ children }: { children: ReactNode }) {
  const { mode } = useViewport();
  return (
    <div
      className={cn(
        "@container mx-auto w-full px-4 pb-16 transition-[max-width] duration-300 sm:px-6",
        mode === "mobile" ? "max-w-[430px]" : "max-w-[1320px]",
      )}
    >
      {children}
    </div>
  );
}
