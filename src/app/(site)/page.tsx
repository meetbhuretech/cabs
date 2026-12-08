import {
  AboutSection,
  ContactSection,
  CtaSection,
  DestinationMarquee,
  FaqSection,
  Gallery,
  HeroBooking,
  HowItWorks,
  PopularRoutes,
  PopularVehicles,
  ServicesSection,
  TaxiShowcase,
  Testimonials,
  WhyChooseUs,
} from "@/components/home";
import { siteConfig } from "@/config/site";
import { getContentLocations } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Reliable Cab Service",
  description: siteConfig.description,
  path: "/",
});

export default async function Home() {
  const locations = await getContentLocations();

  return (
    <main className="home-blue min-w-0 overflow-x-hidden">
      <HeroBooking locations={locations} />
      <DestinationMarquee />
      <AboutSection />
      <TaxiShowcase />
      <HowItWorks />
      <ServicesSection />
      <PopularVehicles />
      <PopularRoutes />
      <WhyChooseUs />
      <Testimonials />
      <Gallery />
      <FaqSection />
      <CtaSection />
      <ContactSection />
    </main>
  );
}
