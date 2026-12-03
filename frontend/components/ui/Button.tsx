import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, IconName } from "./Icon";

type Variant = "primary" | "confirm" | "secondary" | "card" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-linear-to-r from-aqua to-pulse text-navy-950 hover:brightness-110",
  confirm: "bg-white text-navy-950 hover:bg-white/90",
  secondary: "bg-white/10 text-ink border border-white/10 hover:bg-white/15",
  card: "w-full bg-navy-950/40 text-ink hover:bg-navy-950/60 border border-white/5",
  danger: "bg-coral/15 text-coral border border-coral/40 hover:bg-coral/25",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  icon?: IconName;
  /** Show a trailing chevron (used on in-card CTAs). */
  chevron?: boolean;
  children: ReactNode;
};

export function Button({ variant = "secondary", icon, chevron, className, children, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold transition",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "card" && "rounded-2xl",
        variants[variant],
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={16} />}
      {children}
      {chevron && <Icon name="chevron-right" size={14} />}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  tone = "default",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; tone?: "default" | "pulse" | "light" }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "grid size-11 place-items-center rounded-full transition",
        tone === "pulse" && "bg-pulse/90 text-navy-950 hover:bg-pulse",
        tone === "light" && "bg-white text-navy-950 hover:bg-white/90",
        tone === "default" && "bg-white/10 text-ink hover:bg-white/15",
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
