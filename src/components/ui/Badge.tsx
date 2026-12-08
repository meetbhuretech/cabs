import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "light" | "success" | "overlay";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-brand-primary text-white",
  light: "bg-brand-light text-brand-secondary",
  success: "bg-brand-success/10 text-brand-success",
  overlay:
    "border border-white/20 bg-white/10 text-white/95 backdrop-blur-sm",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: BadgeVariant;
};

export function Badge({
  children,
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide sm:text-[13px]",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
