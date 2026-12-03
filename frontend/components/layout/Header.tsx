"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";

function PineMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3c3 2 4.5 5 4.5 8.5S15 18 12 20c-3-2-4.5-5-4.5-8.5S9 5 12 3z" />
      <path d="M12 8v12 M12 11l-2-1.5 M12 11l2-1.5 M12 14.5l-2.5-1.5 M12 14.5l2.5-1.5" />
    </svg>
  );
}

export function BrandMark() {
  return (
    <Link href="/developer" className="flex items-center gap-3" aria-label="Baptist Health T&D Pulse home">
      <span className="grid size-11 place-items-center rounded-xl border border-aqua/30 bg-navy-900/80 text-aqua">
        <PineMark />
      </span>
      <span className="leading-tight">
        <span className="block font-brand text-[18px] font-semibold text-ink">Baptist Health</span>
        <span className="block text-[11px] font-medium text-muted">T&amp;D Pulse</span>
      </span>
    </Link>
  );
}

const navButton =
  "inline-flex min-h-10 items-center gap-2 rounded-xl border border-aqua/40 bg-navy-800/70 px-4 text-[13px] font-semibold text-ink transition hover:border-aqua hover:text-aqua";

/** Top bar: brand, workplace navigation, profile switcher and notifications. */
export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-teal-600/30 bg-navy-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-3 sm:px-6">
        <BrandMark />

        <nav aria-label="Primary" className="ml-4 hidden items-center gap-2.5 md:flex">
          <button type="button" className={navButton}>
            My workplace
            <Icon name="chevron-down" size={13} className="text-muted" />
          </button>
          <button type="button" className={navButton}>
            Updates &amp; News
          </button>
          <button type="button" className={navButton}>
            Resources &amp; Tools
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <UserMenu />
          <NotificationBell />
        </div>
      </div>
    </header>
  );
}
