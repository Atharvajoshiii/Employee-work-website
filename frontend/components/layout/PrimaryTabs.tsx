"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { PRIMARY_TABS } from "@/lib/personas";
import { Icon } from "@/components/ui/Icon";
import { useViewport } from "./ViewportProvider";

export function PrimaryTabs() {
  const pathname = usePathname();
  const { mode, setMode } = useViewport();

  return (
    <div className="mx-auto flex w-full max-w-[1320px] items-center gap-4 px-4 py-3 sm:px-6">
      <nav aria-label="Experience views" className="min-w-0 flex-1 overflow-x-auto">
        <ul className="flex w-max items-center gap-1">
          {PRIMARY_TABS.map((tab, i) => {
            const active = pathname.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
                    active ? "bg-white text-navy-950" : "text-muted hover:text-ink",
                  )}
                >
                  <span className={cn("text-[11px]", active ? "text-navy-950/60" : "text-muted/70")}>{i + 1}</span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div role="group" aria-label="Preview size" className="hidden shrink-0 rounded-full border border-teal-600/60 bg-navy-800/60 p-1 sm:flex">
        {(["desktop", "mobile"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold capitalize transition",
              mode === m ? "bg-aqua text-navy-950" : "text-muted hover:text-ink",
            )}
          >
            <Icon name={m === "desktop" ? "desktop" : "phone"} size={13} />
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
