// An industry page (/industries/<slug>), rendered on the server from its entry in src/data/industries.ts,
// with the service sub pages' own parts and styles: the path ("Industries / Coffee and tea"), the H1 and
// the opening answer, the sections in the "Why it matters" layout, Related work with the link to the
// work for that market, Related services (the deliverable rows of the "More in" lists), Related
// thinking, the questions (with their FAQPage data), the Next link and the dark call to action.
// Labels are unnumbered.
import IntentLink from "@/components/IntentLink";
import ProjectCardRow from "@/components/work/ProjectCardRow";
import NextPageLink from "@/components/layout/NextPageLink";
import ServicePath from "@/components/services/ServicePath";
import ServicePageSections from "@/components/services/ServicePageSections";
import ServiceMoreLinks, { type MoreLink } from "@/components/services/ServiceMoreLinks";
import RelatedThinking from "@/components/services/RelatedThinking";
import ServiceQuestions from "@/components/services/ServiceQuestions";
import ServiceCta from "@/components/services/ServiceCta";
import MarketSignal from "./MarketSignal";
import type { ServiceProject } from "@/lib/sanity/projects";
import type { ArticleCard } from "@/lib/sanity/articles";
import { startHref, type EntryPlacement } from "@/lib/project-planner/start-links";
import { industryPathParts } from "@/lib/service-path";
import type { Industry } from "@/data/industries";
import "@/components/services/service-detail.css";

interface Props {
  slug: string;
  page: Industry;
  // The entry's case studies, services and articles that exist, in the entry's order.
  projects: ServiceProject[];
  services: MoreLink[];
  articles: ArticleCard[];
  // "All food and drink work" to /work?for=food-and-drink (industryWorkLink, with the business types
  // read on the server); null for a market without a business type.
  workLink: { label: string; href: string } | null;
}

// The closing heading: the brief gives none, so the site's existing one from /services, not new copy.
const CTA_HEADING = "Ready to start a conversation?";

export default function IndustryPage({ slug, page, projects, services, articles, workLink }: Props) {
  const planHref = startHref(page.placement as EntryPlacement, page.plannerService);
  return (
    <>
      {/* Remembered for the homepage's (02) Your market, which opens on it later in the visit. */}
      <MarketSignal slug={slug} />
      <section className="svcd-hero" style={{ padding: "var(--hero-pt) var(--page-px) clamp(48px, 6vh, 80px)" }}>
        <ServicePath parts={industryPathParts(slug, page.name)} />
        <h1 className="svcd-headline css-reveal" style={{ marginTop: 24, transitionDelay: "60ms" }}>
          {page.h1}
        </h1>
        <p className="svcd-hero-body css-reveal" style={{ transitionDelay: "120ms" }}>
          {page.opening}
        </p>
      </section>

      <ServicePageSections sections={page.sections} />

      {projects.length > 0 && (
        <section className="surface-cloudy" style={{ background: "var(--bg-shift)", padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
          <p className="editorial-label css-reveal" style={{ margin: "0 0 40px" }}>
            (Related work)
          </p>
          <ProjectCardRow projects={projects} />
          {workLink && (
            <p className="ind-work css-reveal">
              <IntentLink href={workLink.href} className="svcd-more-link">{workLink.label}</IntentLink>
            </p>
          )}
        </section>
      )}

      <ServiceMoreLinks label="(Related services)" links={services} />
      <RelatedThinking articles={articles} />
      <ServiceQuestions faqs={page.faqs} />
      <NextPageLink current={`/industries/${slug}`} />
      <ServiceCta heading={CTA_HEADING} planHref={planHref} />
    </>
  );
}
