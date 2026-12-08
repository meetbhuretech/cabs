import type { ReactNode } from "react";
import { Container, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/utils";

export type FeatureGridItem = {
  id: string;
  title: string;
  description: string;
  icon?: ReactNode;
};

type FeatureGridProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  items: FeatureGridItem[];
  columns?: 2 | 3 | 4 | 5;
  className?: string;
  tone?: "white" | "muted";
};

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-5",
} as const;

export function FeatureGrid({
  eyebrow,
  title,
  description,
  items,
  columns = 3,
  className,
  tone = "white",
}: FeatureGridProps) {
  return (
    <section
      className={cn(
        "border-b border-slate-200/80 py-14 sm:py-16 lg:py-20",
        tone === "white" ? "bg-white" : "bg-brand-bg",
        className,
      )}
    >
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul className={cn("mt-10 grid gap-4 lg:gap-5", columnClasses[columns])}>
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "rounded-2xl border border-slate-200/80 p-5 shadow-sm",
                tone === "white" ? "bg-brand-bg/70" : "bg-white",
              )}
            >
              {item.icon && (
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
                  {item.icon}
                </div>
              )}
              <h3 className="text-[15px] font-bold text-brand-navy sm:text-base">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
