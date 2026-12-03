import type { ReactNode } from "react";

/** Main column + right rail. Collapses to one column in a narrow frame. */
export function DashboardLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="@container min-w-0 space-y-5">{main}</div>
      {aside}
    </div>
  );
}

export function WidgetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-4 pt-2">
      <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
      <div className="grid gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">{children}</div>
    </section>
  );
}
