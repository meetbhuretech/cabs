import { Suspense } from "react";
import {
  ContactPreview,
  type ContactPreviewInfo,
} from "@/components/home/ContactPreview";
import { Container, LoadingState } from "@/components/ui";
import { getContentSettings } from "@/lib/content";
import { formatPhoneDisplay } from "@/lib/whatsapp";

export function ContactSection() {
  return (
    <Suspense
      fallback={
        <section className="section-blue-soft border-b border-brand-primary/15 py-14">
          <Container>
            <LoadingState label="Loading contact…" />
          </Container>
        </section>
      }
    >
      <ContactSectionContent />
    </Suspense>
  );
}

async function ContactSectionContent() {
  const settings = await getContentSettings();
  const contact: ContactPreviewInfo = {
    phone: settings.businessPhone,
    phoneDisplay: formatPhoneDisplay(settings.businessPhone),
    email: settings.businessEmail,
    address: settings.businessAddress,
    hours: settings.hours,
  };
  return <ContactPreview contact={contact} />;
}
