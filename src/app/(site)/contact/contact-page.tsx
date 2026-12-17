// The /contact page and its metadata, shared by /contact and its four prebuilt ?service= pages
// (/contact/[service], served through the rewrite in next.config.ts). Every variant is canonical
// /contact, as /contact?service= always was.
import type { Metadata } from "next";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import ContactClient from "@/components/contact/ContactClient";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { PAGE_DESCRIPTIONS } from "@/lib/page-descriptions";

export const CONTACT_METADATA: Metadata = {
  title: 'Contact',
  description: PAGE_DESCRIPTIONS.contact,
  alternates: { canonical: 'https://studios.houseofsingh.com/contact' },
  openGraph: {
    ...WEBSITE_OG,
    title: 'Contact | House of Singh Studios',
    description: PAGE_DESCRIPTIONS.contact,
    url: 'https://studios.houseofsingh.com/contact',
    images: [DEFAULT_SHARE_IMAGE],
  },
};

export default function ContactPageBody({ initialService }: { initialService: string }) {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://studios.houseofsingh.com' },
        { name: 'Contact', url: 'https://studios.houseofsingh.com/contact' },
      ]} />
      <ContactClient initialService={initialService} />
    </>
  );
}
