import ContactPageBody, { CONTACT_METADATA } from "../contact-page";
import { contactServiceFromQuery } from "@/lib/partners/forms";
import { CONTACT_QUERY_SERVICES } from "@/lib/contact-services";

export const metadata = CONTACT_METADATA;

// The four prebuilt /contact pages behind /contact?service= (the rewrite in next.config.ts):
// ?service=parallel or ?service=commons preselects a nomination, ?service=introduction or
// ?service=partnership a partner enquiry. Built once each; any other value is the 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return CONTACT_QUERY_SERVICES.map((service) => ({ service }));
}

export default async function ContactServicePage({ params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  return <ContactPageBody initialService={contactServiceFromQuery(service)} />;
}
