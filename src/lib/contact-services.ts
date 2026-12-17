// The ?service= values that preselect the /contact form (contactServiceFromQuery): two nominations and
// the two partner enquiries. Each has its own prebuilt page, /contact/<value>, which the rewrite in
// next.config.ts serves for /contact?service=<value>. Guard: tests/contact-static.test.ts.
import { NOMINATION_SERVICES } from "@/lib/initiatives/nominations";
import { PARTNER_SERVICES } from "@/lib/partners/forms";

export const CONTACT_QUERY_SERVICES: readonly string[] = [...Object.keys(NOMINATION_SERVICES), ...Object.keys(PARTNER_SERVICES)];
