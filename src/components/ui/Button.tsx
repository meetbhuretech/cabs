"use client";

import Link from "next/link";
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import type { ButtonSize, ButtonVariant } from "@/types";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-brand-primary to-[#1D4ED8] text-white shadow-md shadow-brand-primary/30 hover:from-brand-secondary hover:to-brand-primary hover:shadow-lg hover:shadow-brand-primary/35",
  secondary:
    "bg-brand-light text-brand-secondary hover:bg-brand-primary/10",
  outline:
    "border border-brand-navy/20 bg-white text-brand-ink hover:border-brand-primary/40 hover:bg-brand-light",
  ghost: "bg-transparent text-brand-navy hover:bg-brand-light",
  white:
    "border border-white/35 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px] rounded-xl",
  md: "h-10 px-4 text-[15px] rounded-xl",
  lg: "h-12 px-6 text-base rounded-xl",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(props, ref) {
    const {
      variant = "primary",
      size = "md",
      fullWidth = false,
      leftIcon,
      rightIcon,
      className,
      children,
      ...rest
    } = props;

    const classes = cn(
      "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
      variantClasses[variant],
      sizeClasses[size],
      fullWidth && "w-full",
      className,
    );

    const content = (
      <>
        {leftIcon}
        {children}
        {rightIcon}
      </>
    );

    if ("href" in props && props.href) {
      const { href, target, rel, onClick } = props;

      // Next.js Link often skips scrolling when the path is unchanged and only
      // the hash differs (e.g. `/#book` while already on `/`). Handle that here.
      function handleHashClick(event: MouseEvent<HTMLAnchorElement>) {
        onClick?.();
        if (target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }

        const hashIndex = href.indexOf("#");
        if (hashIndex === -1) return;

        const path = href.slice(0, hashIndex) || "/";
        const hash = href.slice(hashIndex);
        const id = hash.slice(1);
        if (!id) return;

        const currentPath = window.location.pathname;
        const samePath =
          path === "" ||
          path === currentPath ||
          (path === "/" && currentPath === "/");

        if (!samePath) return;

        event.preventDefault();
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.pushState(null, "", `${currentPath}${hash}`);
        } else {
          window.location.hash = hash;
        }
      }

      return (
        <Link
          href={href}
          className={classes}
          target={target}
          rel={rel}
          onClick={handleHashClick}
        >
          {content}
        </Link>
      );
    }

    const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button ref={ref} className={classes} {...buttonProps}>
        {content}
      </button>
    );
  },
);
