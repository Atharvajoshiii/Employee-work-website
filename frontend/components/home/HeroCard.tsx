import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Chip";

export type HeroCardProps = {
  eyebrow: string;
  title: string;
  body: ReactNode;
  pills?: string[];
  aside?: ReactNode;
};

export function HeroCard({ eyebrow, title, body, pills, aside }: HeroCardProps) {
  return (
    <Card size="hero" className="border-teal-600 from-teal-600/30 via-navy-800 to-navy-900">
      <div className="flex flex-col gap-5 @xl:flex-row @xl:items-center @xl:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-aqua">
            <Icon name="sparkle" size={13} />
            {eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-10 text-ink @xl:text-[40px] @xl:leading-[48px]">
            {title}
          </h2>
          <p className="mt-2 max-w-[56ch] text-sm leading-6 text-muted">{body}</p>
          {pills && (
            <div className="mt-4 flex flex-wrap gap-2">
              {pills.map((p) => (
                <Tag key={p}>{p}</Tag>
              ))}
            </div>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </Card>
  );
}
