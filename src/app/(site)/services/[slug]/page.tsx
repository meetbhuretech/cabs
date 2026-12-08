import { notFound } from "next/navigation";
import { ArrowRight, Phone } from "lucide-react";
import {
  BulletPanel,
  PageCta,
  PageHero,
  VehiclesGrid,
} from "@/components/sections";
import { Button, Container, SectionHeading } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { serviceDetailSlugs } from "@/data/services";
import {
  getContentServiceBySlug,
  getContentServices,
} from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import type { ServiceSlug } from "@/types";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return serviceDetailSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await getContentServiceBySlug(slug);

  if (!service) {
    return createPageMetadata({
      title: "Service",
      description: siteConfig.description,
    });
  }

  return createPageMetadata({
    title: service.title,
    description: service.description,
    path: service.href,
  });
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;

  if (!serviceDetailSlugs.includes(slug as ServiceSlug)) {
    notFound();
  }

  const service = await getContentServiceBySlug(slug);
  if (!service) notFound();

  const otherServices = (await getContentServices()).filter(
    (item) =>
      item.id !== service.id &&
      serviceDetailSlugs.includes(item.id as ServiceSlug),
  );

  return (
    <main>
      <PageHero
        eyebrow={service.shortTitle}
        title={service.heroTitle}
        description={service.heroDescription}
        actions={
          <>
            <Button
              href={siteConfig.bookingAnchor}
              variant="primary"
              size="lg"
              fullWidth
              className="sm:w-auto"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden />}
            >
              Book This Service
            </Button>
            <Button
              href={`tel:${siteConfig.phone}`}
              variant="white"
              size="lg"
              fullWidth
              className="sm:w-auto"
              leftIcon={<Phone className="h-4 w-4" aria-hidden />}
            >
              Call Now
            </Button>
          </>
        }
      />

      <BulletPanel
        eyebrow="Highlights"
        title={`Why travellers choose our ${service.shortTitle.toLowerCase()}`}
        description={service.description}
        items={service.highlights}
        tone="white"
      />

      <section className="border-b border-slate-200/80 bg-brand-bg py-14 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
              <h2 className="text-xl font-bold text-brand-navy">Ideal for</h2>
              <ul className="mt-4 space-y-2">
                {service.idealFor.map((item) => (
                  <li key={item} className="text-sm text-brand-muted">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
              <h2 className="text-xl font-bold text-brand-navy">
                What you can expect
              </h2>
              <ul className="mt-4 space-y-2">
                {service.inclusions.map((item) => (
                  <li key={item} className="text-sm text-brand-muted">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <VehiclesGrid />

      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <Container>
          <SectionHeading
            title="Explore related services"
            description="Need a different trip type? Browse other JRajCab services."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {otherServices.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="block rounded-xl border border-slate-200/80 bg-brand-bg/70 px-4 py-4 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-primary/30 hover:text-brand-primary"
                >
                  {item.shortTitle}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <PageCta title={`Book ${service.shortTitle} with JRajCab`} />
    </main>
  );
}
