import { cn } from "@/lib/utils";

type LoadingStateProps = {
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
} as const;

export function LoadingState({
  label = "Loading…",
  className,
  size = "md",
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-8 text-brand-muted",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          "animate-spin rounded-full border-brand-light border-t-brand-primary",
          sizeClasses[size],
        )}
        aria-hidden
      />
      {label && <p className="text-sm font-medium">{label}</p>}
      <span className="sr-only">{label}</span>
    </div>
  );
}
