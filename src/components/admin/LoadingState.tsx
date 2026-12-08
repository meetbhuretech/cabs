import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type LoadingStateProps = {
  label?: string;
  className?: string;
  /** Fill the viewport (used while the admin shell resolves the session). */
  fullScreen?: boolean;
};

export function LoadingState({
  label = "Loading…",
  className,
  fullScreen,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12 text-[#64748B]",
        fullScreen && "min-h-screen py-0",
        className,
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#0B5ED7]" aria-hidden />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

/** Pulsing placeholder block for skeleton layouts. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-slate-200/80", className)}
    />
  );
}
