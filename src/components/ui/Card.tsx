import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  padding?: "sm" | "md" | "lg";
  hover?: boolean;
};

const paddingClasses = {
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-6",
  lg: "p-5 sm:p-6 lg:p-7",
} as const;

export function Card({
  children,
  className,
  padding = "md",
  hover = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-brand-primary/15 bg-white shadow-md shadow-brand-navy/5",
        hover && "card-bold transition-all",
        paddingClasses[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-5", className)}>
      <h2 className="text-xl font-bold tracking-tight text-brand-ink sm:text-[22px]">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-brand-muted">{description}</p>
      )}
    </div>
  );
}
