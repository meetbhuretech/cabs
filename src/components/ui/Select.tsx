import { forwardRef, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  icon?: ReactNode;
  options: readonly SelectOption[] | SelectOption[];
  error?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { id, label, icon, options, error, className, children, ...props },
    ref,
  ) {
    const selectId = id ?? props.name;

    return (
      <div className="min-w-0">
        {label && (
          <label
            htmlFor={selectId}
            className="mb-1.5 block text-[13px] font-semibold text-brand-navy"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-brand-primary">
              {icon}
            </span>
          )}
          <select
            ref={ref}
            id={selectId}
            className={cn(
              "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white text-[15px] text-brand-text transition-all hover:border-slate-300 focus:border-brand-primary focus:shadow-[0_0_0_3px_rgba(11,94,215,0.12)]",
              "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 24 24%27 stroke=%27%2364748B%27%3E%3Cpath stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E')] bg-[length:1.1rem] bg-[right_0.75rem_center] bg-no-repeat",
              icon ? "pr-10 pl-10" : "pr-10 pl-3.5",
              error && "border-red-400",
              className,
            )}
            {...props}
          >
            {children ??
              options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);
