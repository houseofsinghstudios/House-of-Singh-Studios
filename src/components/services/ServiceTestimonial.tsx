// One client's words on a service page, in the "Why it matters" layout: the quote, then name and role.
// No Review or AggregateRating schema. Which testimonial: src/data/service-pages.ts (owner approved).
import type { ServiceTestimonialDoc } from "@/lib/sanity/testimonials";

export default function ServiceTestimonial({ testimonial }: { testimonial: ServiceTestimonialDoc | null }) {
  if (!testimonial) return null;
  return (
    <section className="svcd-extra" style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
      <div className="svcd-impact-grid">
        <div className="svcd-impact-left css-reveal">
          <p className="editorial-label" style={{ margin: "0 0 32px" }}>
            (In their words)
          </p>
        </div>
        <figure className="svcd-impact-right svcd-quote css-reveal" style={{ transitionDelay: "120ms" }}>
          <blockquote className="svcd-quote-text">{testimonial.quote}</blockquote>
          <figcaption className="svcd-quote-caption">
            {testimonial.author}
            {testimonial.role ? `, ${testimonial.role}` : ""}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
