// A service page, rendered on the server. The browser runs only its interactive parts: the process
// and questions accordions (ServiceDetailAccordion) and the buttons.
import IntentLink from "@/components/IntentLink";
import { getServiceBySlug } from "@/data/services";
import Button from "@/components/ui/Button";
import ServiceDeliverableRow from "./ServiceDeliverableRow";
import ServiceDetailAccordion from "./ServiceDetailAccordion";
import ServiceLocalSection from "./ServiceLocalSection";
import RelatedThinking from "./RelatedThinking";
import ServiceQuestions from "./ServiceQuestions";
import ProjectCardRow from "@/components/work/ProjectCardRow";
import type { ArticleCard } from "@/lib/sanity/articles";
import NextPageLink from "@/components/layout/NextPageLink";
import type { ServiceProject } from "@/lib/sanity/projects";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { startHref, type EntryPlacement } from "@/lib/project-planner/start-links";
import type { ServiceId } from "@/lib/project-planner/types";
import { servicePageCopy } from "@/data/service-pages";
import type { ServiceTestimonialDoc } from "@/lib/sanity/testimonials";
import ServiceProofStrip from "./ServiceProofStrip";
import ServicePageSections from "./ServicePageSections";
import ServiceTestimonial from "./ServiceTestimonial";
import "./service-detail.css";

const CLIENT_QUALIFIER: Record<string, string> = {
  "brand-identity":
    "This service is for businesses that have outgrown the brand they started with. Your visual identity is inconsistent across channels. You know you need professional design but you have been burned by agencies before. You value expertise and clarity over flash.",
  "visual-media":
    "This service is for businesses that have a brand identity but no visual content strategy. Your photography is inconsistent, your video content is ad hoc, and your social presence does not match your brand positioning. You need a system, not a one off shoot.",
  "digital-design":
    "This service is for businesses whose website is their highest traffic touchpoint but does not convert like it should. The design feels dated, the content architecture is unclear, and visitors leave without understanding what you do. You need design direction, not just a developer.",
  "creative-strategy":
    "This service is for businesses where the brand problem is actually a strategy problem. Your team makes inconsistent creative decisions because there is no framework. You need positioning clarity, creative direction systems, and operational structure before you need more design.",
};

export default function ServiceDetail({
  slug,
  projects,
  articles = [],
  testimonial = null,
}: {
  slug: string;
  // Two or three articles for "Related thinking", chosen in src/lib/linking.ts.
  articles?: ArticleCard[];
  // Sanity case studies that list this service. The section is hidden when there are none.
  projects: ServiceProject[];
  // The approved client quote for this page (src/data/service-pages.ts), or none.
  testimonial?: ServiceTestimonialDoc | null;
}) {
  const service = getServiceBySlug(slug);
  // Phase 1 copy: the opening paragraph, proof strip, added sections and where the planner opens.
  const copy = servicePageCopy(slug);
  // "Plan your project": the planner with this page's services chosen and its own placement (both
  // checked against the planner in tests/service-pages.test.ts).
  const planHref = copy ? startHref(copy.plan.from as EntryPlacement, copy.plan.services as ServiceId[]) : startHref("services");

  if (!service) return null;

  const hasRelatedWork = projects.length > 0;
  const qualifierText = CLIENT_QUALIFIER[slug] || "";

  return (
    <>
      {/* ═══ HERO ═══ */}
      <section
        className="svcd-hero"
        style={{ padding: "var(--hero-pt) var(--page-px) clamp(48px, 6vh, 80px)" }}
      >
        <IntentLink href="/services" className="svcd-back back-link css-reveal">
          <span className="back-arrow">←</span> Services
        </IntentLink>
        <p className="editorial-label css-reveal" style={{ transitionDelay: "0ms", margin: "24px 0 12px" }}>
          (Services)
        </p>
        {/* The page topic is the h1, in the small label style; the large hero line is an h2. */}
        <h1 className="svcd-service-name css-reveal" style={{ transitionDelay: "60ms" }}>
          {service.seoH1}
        </h1>
        <h2
          className="svcd-headline css-reveal"
          style={{ transitionDelay: "120ms" }}
        >
          {service.headline}
        </h2>
        {/* The page's answer first: the opening paragraph is the only body text under the hero line. service.description
            stays in src/data/services.ts for the homepage What we do rows and the Sanity mirror; it said the same thing again here. */}
        {copy && (
          <p className="svcd-hero-body css-reveal" style={{ transitionDelay: "160ms" }}>
            {copy.opening}
          </p>
        )}
      </section>

      {copy && <ServiceProofStrip items={copy.proof} />}

      {/* ═══ (01) WHAT YOU GET — Deliverables ═══ */}
      <section
        className="svcd-deliverables surface-cloudy"
        style={{
          background: "var(--bg-shift)",
          padding: "clamp(48px, 8vw, 96px) var(--page-px)",
        }}
      >
        <div className="svcd-del-header css-reveal">
          <p className="editorial-label" style={{ margin: 0 }}>
            (01) What you get
          </p>
          <span className="svcd-del-badge">
            {String(service.deliverables.length).padStart(2, "0")} deliverables
          </span>
        </div>
        <div className="svcd-del-grid">
          <div className="svcd-del-list">
            {service.deliverables.map((d, i) => (
              <div key={d.name} className="css-reveal" style={{ transitionDelay: `${i * 60}ms` }}>
                <ServiceDeliverableRow
                  number={String(i + 1).padStart(2, "0")}
                  name={d.name}
                  description={d.description}
                />
              </div>
            ))}
          </div>
          <div className="svcd-del-spacer" />
        </div>
      </section>

      {/* ═══ (02) WHY IT MATTERS — Business Impact ═══ */}
      <section
        style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}
      >
        <div className="svcd-impact-grid">
          <div className="svcd-impact-left css-reveal">
            <p className="editorial-label" style={{ margin: "0 0 32px" }}>
              (02) Why it matters
            </p>
          </div>
          <div className="svcd-impact-right css-reveal" style={{ transitionDelay: "120ms" }}>
            <h2 className="svcd-impact-heading">{service.impact.heading}</h2>
            <p className="svcd-impact-body">{service.impact.body}</p>
          </div>
        </div>
      </section>

      {copy && <ServicePageSections sections={copy.sections} />}
      <ServiceTestimonial testimonial={testimonial} />

      {/* ═══ (03) WHO THIS IS FOR — Client Qualifier ═══ */}
      <section
        className="svcd-qualifier surface-cloudy"
        style={{
          background: "var(--bg-shift)",
          padding: "clamp(48px, 8vw, 96px) var(--page-px)",
        }}
      >
        <div className="svcd-qualifier-inner">
          <h2 className="svcd-qualifier-heading css-reveal">
            Is this for you?
          </h2>
          <p className="svcd-qualifier-body css-reveal" style={{ transitionDelay: "100ms" }}>
            {qualifierText}
          </p>
        </div>
      </section>

      {/* ═══ (04) ACROSS THE GTA ═══ */}
      <ServiceLocalSection local={service.localSection} number="04" />
      <RelatedThinking articles={articles} />

      {/* ═══ (05) HOW WE DO IT — Process Accordion ═══ */}
      <section
        style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}
      >
        <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>
          (05) How we do it
        </p>
        <h2 className="svcd-process-heading css-reveal" style={{ transitionDelay: "80ms" }}>
          Five stages. One system.
        </h2>
        <div className="css-reveal" style={{ transitionDelay: "160ms" }}>
          <ServiceDetailAccordion steps={service.process} />
        </div>
      </section>

      {/* ═══ (06) RELATED WORK ═══ */}
      {hasRelatedWork && (
        <section
          className="surface-cloudy"
          style={{
            background: "var(--bg-shift)",
            padding: "clamp(48px, 8vw, 96px) var(--page-px)",
          }}
        >
          <p className="editorial-label css-reveal" style={{ margin: "0 0 40px" }}>
            (06) Related work
          </p>
          <ProjectCardRow projects={projects} />
        </section>
      )}

      {/* ═══ (07) QUESTIONS, or (06) when there is no Related work. Nothing without questions. ═══ */}
      <ServiceQuestions faqs={service.faqs} number={hasRelatedWork ? "07" : "06"} />

      <NextPageLink current={`/services/${slug}`} />

      {/* ═══ CTA — Dark Section ═══ */}
      <section
        className="css-reveal"
        style={{
          background: "var(--text-primary)",
          color: "var(--bg)",
          padding: "clamp(80px, 10vw, 120px) var(--page-px)",
        }}
      >
        <div className="cta-centered">
          <p className="cta-label">(Next step)</p>
          <h2 className="cta-heading" style={{ fontSize: "clamp(28px, 3.5vw, 40px)", whiteSpace: "normal" }}>{service.ctaHeading}</h2>
          <p className="cta-sub">
            Book a discovery call. We will scope your project and recommend
            the right approach.
          </p>
          <div className="cta-buttons">
            <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
              Book a discovery call
            </Button>
            <Button href={planHref} variant="secondary-inverted" data-cursor="link">
              Plan your project
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
