import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatTone } from "@/types/admin";

const toneClasses: Record<StatTone, string> = {
  primary: "bg-[#0B5ED7]/10 text-[#0B5ED7]",
  success: "bg-[#16A34A]/10 text-[#16A34A]",
  warning: "bg-[#F59E0B]/15 text-[#B45309]",
  danger: "bg-[#DC2626]/10 text-[#DC2626]",
  neutral: "bg-slate-100 text-[#64748B]",
};

type StatCardProps = {
  label: string;
  /** Pass `null` when the value could not be loaded; renders an em dash. */
  value: string | number | null;
  icon: LucideIcon;
  tone?: StatTone;
  hint?: string;
  href?: string;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  hint,
  href,
}: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-[#64748B]">{label}</p>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            toneClasses[tone],
          )}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden />
        </span>
      </div>
      <p className="mt-3 truncate text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums sm:text-[28px]">
        {value ?? "—"}
      </p>
      {hint && <p className="mt-1 truncate text-xs text-[#64748B]">{hint}</p>}
    </>
  );

  const classes =
    "block min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5";

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          classes,
          "transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none",
        )}
      >
        {body}
      </Link>
    );
  }

  return <div className={classes}>{body}</div>;
}
