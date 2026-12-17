// Testimonials from Sanity. Since 16 Dec 2026 the homepage no longer shows them (the (03) Proof section
// was removed); a service page and /approach show one each, by id.
import { client } from "./client";
import { readSanity } from "./resilience";

// One testimonial for a service page, by id (src/data/service-pages.ts): the quote, name and role.
// Through the resilience helper: while building, a failed read shows none; while the site runs, the
// last good page stays.
export type ServiceTestimonialDoc = { quote: string; author: string; role?: string };

const serviceTestimonialQuery = `*[_type == "testimonial" && _id == $id && !(_id in path("drafts.**")) && !(_id in path("versions.**"))][0]{ quote, author, role }`;

export async function getServiceTestimonial(id: string | undefined): Promise<ServiceTestimonialDoc | null> {
  if (!id) return null;
  return readSanity(
    `service testimonial "${id}"`,
    async () => {
      const doc = await client.fetch<Partial<ServiceTestimonialDoc> | null>(serviceTestimonialQuery, { id });
      return doc && typeof doc.quote === "string" && doc.quote.trim() && typeof doc.author === "string" && doc.author.trim()
        ? { quote: doc.quote.trim(), author: doc.author.trim(), ...(doc.role ? { role: doc.role.trim() } : {}) }
        : null;
    },
    () => null
  );
}
