"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A button that toggles a floating panel. The panel is only mounted while open,
 * so anything that loads data inside it loads lazily. Closes on outside click and Escape.
 */
export function Popover({
  buttonLabel,
  buttonClassName,
  button,
  panelClassName,
  children,
}: {
  buttonLabel: string;
  buttonClassName?: string;
  button: ReactNode;
  panelClassName?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={buttonClassName}
      >
        {button}
      </button>
      {open && (
        <div
          id={panelId}
          className={cn(
            "absolute right-0 top-full z-40 mt-2 max-h-[80vh] w-[min(92vw,360px)] overflow-y-auto rounded-3xl border border-teal-600/70 bg-navy-900 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
