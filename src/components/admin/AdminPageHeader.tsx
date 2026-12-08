import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

type AdminPageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** When set, shows a back link above the title (e.g. return to list). */
  backHref?: string;
  backLabel?: string;
};

export function AdminPageHeader({
  title,
  description,
  actions,
  backHref,
  backLabel = "Back to list",
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B5ED7] transition-colors hover:text-[#094bb0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {backLabel}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#64748B]">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
