"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import {
  BADGE_DOT_CLASSES,
  getStatusLabel,
  getStatusTone,
  STATUS_OPTION_TONE_CLASSES,
  STATUS_SELECT_TONE_CLASSES,
} from "@/lib/admin-status";
import { cn } from "@/lib/utils";

type AdminStatusSelectProps = {
  name: string;
  value: string;
  options: readonly string[];
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
  /** When true, submitting the parent form after a change (list-page dropdowns). */
  submitOnChange?: boolean;
};

export function AdminStatusSelect({
  name,
  value,
  options,
  disabled,
  size = "sm",
  className,
  submitOnChange,
}: AdminStatusSelectProps) {
  const [current, setCurrent] = useState(value);

  useEffect(() => {
    setCurrent(value);
  }, [value]);

  const tone = getStatusTone(current);

  return (
    <div className={cn("relative inline-flex min-w-0 max-w-full", className)}>
      <span
        className={cn(
          "pointer-events-none absolute top-1/2 left-2.5 z-[1] h-1.5 w-1.5 -translate-y-1/2 rounded-full",
          size === "md" && "left-3 h-2 w-2",
          BADGE_DOT_CLASSES[tone],
        )}
        aria-hidden
      />
      <select
        name={name}
        value={current}
        disabled={disabled}
        aria-label={name}
        onChange={(event) => {
          setCurrent(event.target.value);
          if (submitOnChange) event.currentTarget.form?.requestSubmit();
        }}
        className={cn(
          "w-full cursor-pointer appearance-none rounded-full border font-semibold whitespace-nowrap transition-colors",
          "focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/35 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-60",
          size === "sm"
            ? "h-8 pr-8 pl-6 text-xs sm:min-w-[9.75rem]"
            : "h-10 pr-9 pl-7 text-sm sm:min-w-[12rem]",
          STATUS_SELECT_TONE_CLASSES[tone],
        )}
      >
        {options.map((status) => (
          <option
            key={status}
            value={status}
            className={STATUS_OPTION_TONE_CLASSES[getStatusTone(status)]}
          >
            {getStatusLabel(status)}
          </option>
        ))}
      </select>
      <ChevronDown
        className={cn(
          "pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 opacity-70",
          size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
        )}
        aria-hidden
      />
    </div>
  );
}
