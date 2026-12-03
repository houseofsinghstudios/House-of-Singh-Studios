// Testimonials for the homepage (03) Proof: the published ones that support a promise. For each
// promise the section shows the Sanity testimonial, else the one written in the code (proofChapters
// in src/lib/proof.ts), so a chapter is never empty. Through the resilience helper: while building, a
// failed read uses the coded four; while the site runs, the last good page stays.
import { client } from "./client";
import { readSanity } from "./resilience";
import { proofChapters, type ProofChapter, type TestimonialDoc } from "@/lib/proof";

const proofTestimonialsQuery = `*[_type == "testimonial" && defined(promise) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(_updatedAt desc) {
  quote,
  author,
  role,
  company,
  excerpt,
  keyPhrase,
  promise
}`;

export async function getProofChapters(): Promise<ProofChapter[]> {
  return readSanity(
    "proof testimonials",
    async () => proofChapters((await client.fetch<TestimonialDoc[]>(proofTestimonialsQuery)) || []),
    () => proofChapters(),
  );
}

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
