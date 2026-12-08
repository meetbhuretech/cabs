"use client";

import { cn } from "@/lib/utils";

export type TabItem<T extends string = string> = {
  value: T;
  label: string;
};

type TabsProps<T extends string> = {
  items: readonly TabItem<T>[] | TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
};

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = "Tabs",
  className,
}: TabsProps<T>) {
  return (
    <div
      className={cn("tabs-scroll flex gap-2 overflow-x-auto pb-1", className)}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all sm:px-4 sm:text-sm",
              isActive
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-slate-100 text-brand-text hover:bg-slate-200/80",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
