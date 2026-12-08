import { Check } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/utils";

type BulletPanelProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  items: string[];
  tone?: "white" | "muted";
  className?: string;
};

export function BulletPanel({
  eyebrow,
  title,
  description,
  items,
  tone = "muted",
  className,
}: BulletPanelProps) {
  return (
    <section
      className={cn(
        "border-b border-slate-200/80 py-14 sm:py-16",
        tone === "white" ? "bg-white" : "bg-brand-bg",
        className,
      )}
    >
      <Container size="narrow">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul className="mt-8 space-y-3">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-[15px] text-brand-text"
            >
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
