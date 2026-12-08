import { CurveDrive, Reveal } from "@/components/effects";
import { Container, SectionBackdrop, SectionHeading } from "@/components/ui";
import { howItWorksSteps } from "@/data/howItWorks";
import { siteImages } from "@/data/media";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 overflow-hidden border-b border-brand-primary/20 py-16 sm:py-20 lg:py-24"
    >
      <SectionBackdrop
        src={siteImages.heroClassic.src}
        alt={siteImages.heroClassic.alt}
        overlay="heavy"
        kenBurns
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.35),transparent_55%),linear-gradient(90deg,rgba(11,31,58,0.55),rgba(11,94,215,0.25))]"
        aria-hidden
      />
      <Container className="relative">
        <Reveal>
          <SectionHeading
            tone="dark"
            eyebrow="Simple booking"
            title="How it works"
            description="Five clear steps from route selection to a comfortable ride — designed to keep booking straightforward."
          />
        </Reveal>

        <div className="relative mt-12">
          <svg
            className="pointer-events-none absolute top-8 left-[8%] hidden h-2 w-[84%] lg:block"
            viewBox="0 0 1000 8"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              className="step-connector"
              d="M0 4 H1000"
              stroke="rgba(147,197,253,0.45)"
              strokeWidth="2"
            />
          </svg>

          <Reveal
            as="ol"
            stagger
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4"
          >
            {howItWorksSteps.map((step) => (
              <li
                key={step.id}
                className="card-bold group relative rounded-2xl border border-white/12 bg-white/10 p-5 backdrop-blur-md transition-colors duration-300 hover:border-sky-300/35 hover:bg-white/15"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-brand-primary text-sm font-bold text-white shadow-lg shadow-brand-primary/35 transition-transform duration-300 group-hover:scale-105">
                  {step.step}
                </span>
                <h3 className="font-display mt-4 text-[15px] font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-blue-100/80">
                  {step.description}
                </p>
              </li>
            ))}
          </Reveal>
        </div>

        <div className="mt-10 sm:mt-12">
          <CurveDrive tone="dark" />
        </div>
      </Container>
    </section>
  );
}
