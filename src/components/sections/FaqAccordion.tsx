"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/effects";
import { Container, SectionHeading } from "@/components/ui";
import { faqs } from "@/data/faqs";
import { siteImages } from "@/data/media";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/types";

type FaqAccordionProps = {
  items?: FaqItem[];
  showHeading?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  narrow?: boolean;
};

export function FaqAccordion({
  items = faqs,
  showHeading = true,
  eyebrow = "Common questions",
  title = "Frequently asked questions",
  description = "Quick answers about booking, timing, fares and vehicle options.",
  narrow = true,
}: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section className="section-blue overflow-hidden border-b border-brand-primary/15 py-14 sm:py-16 lg:py-20">
      <Container size={narrow ? "narrow" : "default"} className="relative">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
            />
          </Reveal>
        )}

        {showHeading && (
          <Reveal className="mt-8 overflow-hidden rounded-2xl border border-brand-primary/15">
            <div className="relative h-36 sm:h-44">
              <Image
                src={siteImages.airport.src}
                alt={siteImages.airport.alt}
                fill
                quality={70}
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 720px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/70 to-transparent" />
              <p className="font-display absolute bottom-3 left-3 text-sm font-semibold text-white sm:bottom-4 sm:left-4 sm:text-base">
                Booking a taxi should feel simple
              </p>
            </div>
          </Reveal>
        )}

        <Reveal
          stagger
          className={cn("space-y-3", showHeading ? "mt-8" : "")}
        >
          {items.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-brand-primary/25 bg-white/80 shadow-sm shadow-brand-primary/10 transition-colors"
              >
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                >
                  <span className="text-[15px] font-semibold text-brand-ink">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-brand-primary transition-transform duration-300",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-brand-primary/10 px-4 py-4 text-sm leading-relaxed text-brand-muted sm:px-5">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </Container>
    </section>
  );
}
