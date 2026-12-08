import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  icon?: ReactNode;
  error?: string;
  hint?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { id, label, icon, error, hint, className, ...props },
    ref,
  ) {
    const inputId = id ?? props.name;

    return (
      <div className="min-w-0">
        {label && (
          <label
            htmlFor={inputId}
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
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "h-11 w-full rounded-xl border border-slate-200 bg-white text-[15px] text-brand-text transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-primary focus:shadow-[0_0_0_3px_rgba(11,94,215,0.12)]",
              icon ? "pr-3.5 pl-10" : "px-3.5",
              error && "border-red-400 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]",
              className,
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        {!error && hint && (
          <p className="mt-1.5 text-xs text-brand-muted">{hint}</p>
        )}
      </div>
    );
  },
);
