import { Check } from "lucide-react";
import { PageCta, PageHero } from "@/components/sections";
import { WhyChooseUs } from "@/components/home";
import { Container, SectionHeading } from "@/components/ui";
import { aboutContent } from "@/data/about";
import { siteImages } from "@/data/media";
import { trustItems } from "@/data/trust";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: aboutContent.pageTitle,
  description: aboutContent.pageDescription,
  path: "/about",
});

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About us"
        title={aboutContent.title}
        description={aboutContent.pageDescription}
        imageSrc={siteImages.highway.src}
        imageAlt={siteImages.highway.alt}
      />

      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <SectionHeading
                align="left"
                eyebrow={aboutContent.eyebrow}
                title="Our story"
              />
              <div className="mt-5 space-y-4">
                {aboutContent.story.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-[15px] leading-relaxed text-brand-muted sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <ul className="mt-6 space-y-3">
                {aboutContent.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] text-brand-text"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-success/10 text-brand-success">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {aboutContent.values.map((value) => (
                <div
                  key={value.title}
                  className="rounded-2xl border border-slate-200/80 bg-brand-bg/80 p-5"
                >
                  <h3 className="text-[15px] font-bold text-brand-navy">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    {value.description}
                  </p>
                </div>
              ))}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h3 className="text-[15px] font-bold text-brand-navy">
                  Trust priorities
                </h3>
                <ul className="mt-3 space-y-2">
                  {trustItems.map((item) => (
                    <li key={item.id} className="text-sm text-brand-muted">
                      <span className="font-semibold text-brand-text">
                        {item.label}.
                      </span>{" "}
                      {item.description}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <WhyChooseUs />
      <PageCta title="Travel with a team that values reliability" />
    </main>
  );
}
