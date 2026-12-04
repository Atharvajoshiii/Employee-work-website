"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";

export function BrandMark() {
  return (
    <Link href="/developer" className="flex items-center gap-3" aria-label="Baptist Health T&D Pulse home">
      <Image src="/brand/baptist-logo.png" alt="Baptist Health" width={176} height={44} priority className="h-9 w-auto" />
      <span aria-hidden className="hidden h-6 w-px bg-white/20 sm:block" />
      <span className="hidden text-[12px] font-medium text-muted sm:block">T&amp;D Pulse</span>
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
