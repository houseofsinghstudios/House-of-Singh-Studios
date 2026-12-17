import ContactPageBody, { CONTACT_METADATA } from "./contact-page";

export const metadata = CONTACT_METADATA;

// Built once (since 17 Dec 2026; it was rendered on every request to read ?service=). A ?service=
// value that preselects the form is served by /contact/[service] through the rewrite in
// next.config.ts; any other value lands here, on the plain form, as before.
export default function ContactPage() {
  return <ContactPageBody initialService="" />;
}
