import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
  children?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  className,
  children,
}: SectionHeadingProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-2 flex items-center gap-2 text-[13px] font-semibold tracking-wide uppercase",
            align === "center" && "justify-center",
            isDark ? "text-sky-300" : "text-brand-primary",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isDark
                ? "bg-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.9)]"
                : "bg-brand-primary shadow-[0_0_10px_rgba(11,94,215,0.7)]",
            )}
            aria-hidden
          />
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "font-display text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[36px]",
          isDark ? "text-white" : "text-brand-ink",
        )}
      >
        {title}
      </h2>
      <div
        className={cn(
          "mt-3 h-1 w-14 rounded-full",
          align === "center" && "mx-auto",
          isDark
            ? "bg-gradient-to-r from-sky-300 to-brand-primary"
            : "bg-gradient-to-r from-brand-primary to-sky-400",
        )}
        aria-hidden
      />
      {description && (
        <p
          className={cn(
            "mt-3 text-[15px] leading-relaxed sm:text-base",
            isDark ? "text-blue-100/80" : "text-brand-muted",
          )}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
