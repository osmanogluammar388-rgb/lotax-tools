import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  tone?: "brand" | "stock" | "sale" | "warning" | "info" | "neutral";
  dot?: boolean;
}

const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
  brand: "bg-brand text-white",
  stock: "bg-success/10 text-success",
  sale: "bg-sale text-white",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
  neutral: "bg-surface text-body",
};

export function Badge({ className, children, dot = false, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold leading-none",
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full rounded-full bg-current animate-pulse-ring" />
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
