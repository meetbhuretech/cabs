"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "down" | "left" | "right" | "scale" | "fade";

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "section";
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  once?: boolean;
  /** Stagger child reveal when wrapping a list — applies to direct children via CSS */
  stagger?: boolean;
} & Omit<HTMLAttributes<HTMLElement>, "as" | "children" | "className">;

export function Reveal({
  children,
  className,
  as = "div",
  variant = "up",
  delay = 0,
  duration = 700,
  once = true,
  stagger = false,
  style,
  ...rest
}: RevealProps) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!node) return;

    // Prefer CSS reduced-motion overrides; skip observer work.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, once]);

  const mergedStyle = {
    ...style,
    "--reveal-delay": `${delay}ms`,
    "--reveal-duration": `${duration}ms`,
  } as CSSProperties;

  const classes = cn(
    "reveal",
    `reveal-${variant}`,
    visible && "is-visible",
    stagger && "reveal-stagger",
    className,
  );

  if (as === "ul") {
    return (
      <ul
        ref={setNode}
        style={mergedStyle}
        className={classes}
        {...(rest as HTMLAttributes<HTMLUListElement>)}
      >
        {children}
      </ul>
    );
  }

  if (as === "ol") {
    return (
      <ol
        ref={setNode}
        style={mergedStyle}
        className={classes}
        {...(rest as HTMLAttributes<HTMLOListElement>)}
      >
        {children}
      </ol>
    );
  }

  if (as === "section") {
    return (
      <section
        ref={setNode}
        style={mergedStyle}
        className={classes}
        {...(rest as HTMLAttributes<HTMLElement>)}
      >
        {children}
      </section>
    );
  }

  return (
    <div
      ref={setNode}
      style={mergedStyle}
      className={classes}
      {...(rest as HTMLAttributes<HTMLDivElement>)}
    >
      {children}
    </div>
  );
}
