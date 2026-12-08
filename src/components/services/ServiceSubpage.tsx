// A service sub page (/services/<pillar>/<sub>), rendered on the server from its entry in
// src/data/service-subpages.ts, with the pillar page's own parts and styles: the path, the H1 and the
// opening answer, the sections in the "Why it matters" layout, the links back to the pillar and its
// other sub pages, Related work, Related thinking, the questions (with their FAQPage data), the Next
// link and the dark call to action. Labels are unnumbered.
import ProjectCardRow from "@/components/work/ProjectCardRow";
import NextPageLink from "@/components/layout/NextPageLink";
import type { ServiceProject } from "@/lib/sanity/projects";
import type { ArticleCard } from "@/lib/sanity/articles";
import { startHref, type EntryPlacement } from "@/lib/project-planner/start-links";
import { PILLAR_NAMES, moreInLabel, servicePath } from "@/lib/service-path";
import { subpagesOf, type ServiceSubpage as Entry } from "@/data/service-subpages";
import ServicePath from "./ServicePath";
import ServicePageSections from "./ServicePageSections";
import ServiceMoreLinks from "./ServiceMoreLinks";
import RelatedThinking from "./RelatedThinking";
import ServiceQuestions from "./ServiceQuestions";
import ServiceCta from "./ServiceCta";
import IndustryLine from "@/components/industries/IndustryLine";
import "./service-detail.css";

interface Props {
  pillar: string;
  sub: string;
  page: Entry;
  // The pillar's own description and closing heading.
  pillarLine: string;
  ctaHeading: string;
  // The entry's case studies and articles that exist, in the entry's order.
  projects: ServiceProject[];
  articles: ArticleCard[];
}

export default function ServiceSubpage({ pillar, sub, page, pillarLine, ctaHeading, projects, articles }: Props) {
  const pillarName = PILLAR_NAMES[pillar] ?? pillar;
  // Up to the pillar first, then the pillar's other sub pages.
  const more = [
    { name: pillarName, path: `/services/${pillar}`, line: pillarLine },
    ...subpagesOf(pillar).filter((s) => s.slug !== sub).map((s) => ({ name: s.page.name, path: s.path, line: s.page.description })),
  ];
  const planHref = startHref(page.placement as EntryPlacement, page.plannerService);

  return (
    <>
      <section className="svcd-hero" style={{ padding: "var(--hero-pt) var(--page-px) clamp(48px, 6vh, 80px)" }}>
        <ServicePath parts={servicePath(pillar, { slug: sub, name: page.name })} />
        <h1 className="svcd-headline css-reveal" style={{ marginTop: 24, transitionDelay: "60ms" }}>
          {page.h1}
        </h1>
        {/* The answer first: who, what, where and the proof. */}
        <p className="svcd-hero-body css-reveal" style={{ transitionDelay: "120ms" }}>
          {page.opening}
        </p>
      </section>

      <ServicePageSections sections={page.sections} />
      {/* "By industry: Coffee and tea", when the page names an industry that exists. */}
      <IndustryLine slugs={page.industries ?? []} />
      <ServiceMoreLinks label={moreInLabel(pillarName)} links={more} />

      {projects.length > 0 && (
        <section className="surface-cloudy" style={{ background: "var(--bg-shift)", padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
          <p className="editorial-label css-reveal" style={{ margin: "0 0 40px" }}>
            (Related work)
          </p>
          <ProjectCardRow projects={projects} />
        </section>
      )}

      <RelatedThinking articles={articles} />
      <ServiceQuestions faqs={page.faqs} />
      <NextPageLink current={`/services/${pillar}/${sub}`} />
      <ServiceCta heading={ctaHeading} planHref={planHref} />
    </>
  );
}
