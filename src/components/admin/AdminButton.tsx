import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type AdminButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "ghost";

const variantClasses: Record<AdminButtonVariant, string> = {
  primary: "bg-[#0B5ED7] text-white hover:bg-[#0A53BE] shadow-sm",
  secondary: "bg-[#0B1F3A] text-white hover:bg-[#13304f] shadow-sm",
  outline:
    "border border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50",
  danger: "bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-sm",
  ghost: "text-[#0F172A] hover:bg-slate-100",
};

const sizeClasses = {
  sm: "h-9 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
} as const;

type Common = {
  variant?: AdminButtonVariant;
  size?: keyof typeof sizeClasses;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonProps = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Common> & {
    href?: undefined;
  };

type LinkProps = Common & { href: string };

export function AdminButton(props: ButtonProps | LinkProps) {
  const {
    variant = "primary",
    size = "md",
    fullWidth,
    loading,
    leftIcon,
    className,
    children,
    ...rest
  } = props;

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors",
    "focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:ring-offset-2 focus-visible:outline-none",
    "disabled:pointer-events-none disabled:opacity-60",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    className,
  );

  if ("href" in rest && typeof rest.href === "string") {
    return (
      <Link href={rest.href} className={classes}>
        {leftIcon}
        {children}
      </Link>
    );
  }

  const { disabled, type = "button", ...buttonProps } = rest as Omit<
    ButtonProps,
    keyof Common
  >;

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        leftIcon
      )}
      {children}
    </button>
  );
}
