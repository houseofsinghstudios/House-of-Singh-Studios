import IntentLink from "@/components/IntentLink";
import Image from "next/image";
import type { ProjectDetail } from "@/data/projectDetails";
import Button from "@/components/ui/Button";
import OverviewMeta from "./OverviewMeta";
import { caseMetaItems } from "./caseMetaItems";
import MarketSignal from "@/components/industries/MarketSignal";
import { industriesForCaseStudy } from "@/data/industries";
import { caseStudyMarket } from "@/lib/home-market";
import AssociateCredit from "@/components/associates/AssociateCredit";
import AssociateBand from "@/components/associates/AssociateBand";
import { NEXT_FROM_ASSOCIATES, type ShownAssociate } from "@/lib/associates";
import DeliverableGrid from "./DeliverableGrid";
import ImageGallery from "./ImageGallery";
import NextProject from "./NextProject";
import BlockRenderer from "./blocks/BlockRenderer";
import NextPageLink from "@/components/layout/NextPageLink";
import CaseTypeLabel from "./CaseTypeLabel";
import { projectTypeLabel } from "@/lib/initiatives/types";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { PLACEMENTS } from "@/lib/project-planner/content";
import { serviceForCaseStudy, startHref } from "@/lib/project-planner/start-links";
import "./case-study.css";

// A service page this project demonstrates, with descriptive link text.
export interface ServiceLink {
  href: string;
  label: string;
}

// An associate piece's own links into the planner: every brief started from a piece records
// attribution.entryPlacement "associate_piece" (owner decision, Dec 2026).
const ASSOCIATE_START = "/start?from=associate_piece";

export default function CaseStudyTemplate({
  project,
  services = [],
  associates = [],
}: {
  project: ProjectDetail;
  services?: ServiceLink[];
  // The Studio Associates shown on the website: the band's "Also in the network" line and the credit links.
  associates?: ShownAssociate[];
}) {
  // A Studio Associate piece (src/lib/associates.ts): the credit line, the Designed by row, the band and
  // its own planner placement. Studio work is unchanged.
  const piece = project.projectType === "associate" ? project.associate : undefined;
  // Client, then Industry (studio work) or Designed by (a piece), Service, Year, Timeline, Credits.
  const metaItems = caseMetaItems(project, associates);
  // The one market this case study belongs to, for the homepage's (02) Your market; none when several
  // industries (or none) list it, and never for a Studio Associate piece.
  const market = piece ? null : caseStudyMarket(industriesForCaseStudy(project.slug));

  const metaLine = [
    project.category,
    project.year,
    project.industry,
  ]
    .filter(Boolean)
    .join(" · ");

  // Projects with page blocks get the composed body. Projects without keep the legacy sections.
  const blocks = project.blocks && project.blocks.length > 0 ? project.blocks : null;

  const deliverablesSection = (
    <section
      style={{
        padding: "clamp(64px, 8vw, 120px) var(--page-px)",
      }}
    >
      <p className="editorial-label css-reveal" style={{ margin: "0 0 12px" }}>
        {blocks ? "(02)" : "(04)"} What we delivered
      </p>
      <h2
        className="cs-section-heading css-reveal"
        style={{ marginBottom: 32 }}
      >
        Deliverables
      </h2>
      <DeliverableGrid deliverables={project.deliverables} />
    </section>
  );

  return (
    <>
      {market && <MarketSignal slug={market} />}
      {/* ═══ SECTION 1: HERO ═══ */}
      {/* One grid: the head (back link, type, name) and the summary side by side above 1080px, the
          image full width under both; at 1080px and below the image comes straight after the name and
          the summary follows it, so the image is in the first screen (case-study.css). */}
      <section className="cs-hero">
        <div className="cs-hero-head">
          <IntentLink href="/work" className="cs-back back-link css-reveal">
            <span className="back-arrow">←</span> All projects
          </IntentLink>
          <p
            className="cs-hero-meta css-reveal"
            style={{ transitionDelay: "80ms" }}
          >
            <CaseTypeLabel type={project.projectType} />
            {projectTypeLabel(project.projectType) && metaLine ? " · " : ""}
            {metaLine}
          </p>
          {/* The name and the summary paint at once (data-hero-heading, data-hero-sub: they enter by
              moving only, never from opacity 0), so the large text counts as the page's first paint. */}
          <h1
            className="cs-hero-heading"
            data-hero-heading
            style={{ viewTransitionName: `project-${project.slug}` }}
          >
            {project.name}
          </h1>
        </div>
        {piece ? (
          <div className="cs-hero-summary" data-hero-sub>
            <p style={{ margin: 0 }}>{project.summary}</p>
            <AssociateCredit name={piece.name} />
          </div>
        ) : (
          <p className="cs-hero-summary" data-hero-sub>
            {project.summary}
          </p>
        )}
        <div
          className="cs-hero-image reveal-clip cs-hero-image-reveal"
          style={{ viewTransitionName: `project-image-${project.slug}` }}
        >
          <Image
            src={project.heroImage.src}
            alt={project.heroImage.alt}
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
            // The largest thing on the first screen (the LCP): fetched first, never lazily.
            fetchPriority="high"
            loading="eager"
          />
        </div>
      </section>

      {/* ═══ SECTION 3: OVERVIEW ═══ */}
      <section
        style={{
          padding: "clamp(64px, 8vw, 120px) var(--page-px)",
        }}
      >
        <div className="cs-overview-grid">
          <div className="cs-overview-left">
            <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>
              (01) Overview
            </p>
            <OverviewMeta items={metaItems} />
            {services.length > 0 && (
              <div className="cs-meta-item cs-services-delivered">
                <span className="cs-meta-label">Services delivered</span>
                <span className="dtags">
                  {services.map((s) => (
                    <IntentLink key={s.href} href={s.href} className="dtag cs-service-link" data-cursor="link">
                      {s.label}
                    </IntentLink>
                  ))}
                </span>
              </div>
            )}
          </div>
          <div className="cs-overview-right">
            <h2
              className="cs-section-heading css-reveal"
            >
              {project.overview.heading}
            </h2>
            {project.overview.paragraphs.map((p, i) => (
              <p
                key={i}
                className="cs-body-text css-reveal"
                style={{ transitionDelay: `${(i + 1) * 80}ms` }}
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {blocks ? (
        <>
          {/* ═══ COMPOSED BODY: page blocks in Sanity order ═══ */}
          <BlockRenderer blocks={blocks} />
          {deliverablesSection}
        </>
      ) : (
        <>
      {/* ═══ SECTION 4: CHALLENGE + APPROACH ═══ */}
      <section
        className="surface-cloudy"
        style={{
          background: "var(--bg-shift)",
          padding: "clamp(64px, 8vw, 120px) var(--page-px)",
        }}
      >
        <div className="cs-challenge-grid">
          <div className="cs-challenge-col">
            <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>
              (02) The challenge
            </p>
            <h2 className="cs-section-heading css-reveal">
              {project.challenge.heading}
            </h2>
            {project.challenge.paragraphs.map((p, i) => (
              <p key={i} className="cs-body-text css-reveal">
                {p}
              </p>
            ))}
          </div>
          <div className="cs-challenge-divider" />
          <div className="cs-approach-col">
            <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>
              (03) Our approach
            </p>
            <h2 className="cs-section-heading css-reveal">
              {project.approach.heading}
            </h2>
            {project.approach.paragraphs.map((p, i) => (
              <p key={i} className="cs-body-text css-reveal">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 5: IMAGE GALLERY — SET 1 ═══ */}
      <ImageGallery images={project.images.set1} />

      {/* ═══ SECTION 6: DELIVERABLES ═══ */}
      {deliverablesSection}

      {/* ═══ SECTION 7: IMAGE GALLERY — SET 2 ═══ */}
      {project.images.set2 && project.images.set2.length > 0 && (
        <ImageGallery images={project.images.set2} />
      )}

      {/* ═══ SECTION 8: RESULT ═══ */}
      <section
        className="surface-cloudy"
        style={{
          background: "var(--bg-shift)",
          padding: "clamp(64px, 8vw, 120px) var(--page-px)",
        }}
      >
        <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>
          (05) The result
        </p>
        <div className="cs-result-grid">
          <div className="cs-result-left">
            <h2 className="cs-section-heading css-reveal">
              {project.result.heading}
            </h2>
            {project.result.paragraphs.map((p, i) => (
              <p key={i} className="cs-body-text css-reveal">
                {p}
              </p>
            ))}
          </div>
          {project.result.stats && project.result.stats.length > 0 && (
            <div className="cs-result-right">
              {project.result.stats.map((stat, i) => (
                <div
                  key={i}
                  className="cs-stat css-reveal"
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <span className="cs-stat-value">{stat.value}</span>
                  <span className="cs-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
        </>
      )}

      {/* ═══ THE STUDIO ASSOCIATES BAND (an associate piece only) ═══ */}
      {piece && <AssociateBand associate={piece.slug} associates={associates} />}

      {/* ═══ PLAN SOMETHING SIMILAR ═══ */}
      <section style={{ padding: "clamp(40px, 5vw, 64px) var(--page-px) 0" }}>
        <p className="cs-plan-similar">
          <IntentLink href={piece ? ASSOCIATE_START : startHref("case_study", serviceForCaseStudy(project.workDelivered))} className="cs-plan-similar-link" data-cursor="link">
            <span className="as-link-text">{PLACEMENTS.caseStudy}</span>
          </IntentLink>
        </p>
      </section>

      {/* ═══ SECTION 9: NEXT PROJECT + DARK CTA ═══ */}
      {project.nextProject.slug && (
        <section style={{ padding: "0 var(--page-px)" }}>
          <NextProject
            slug={project.nextProject.slug}
            name={project.nextProject.name}
            label={project.nextProject.fromAssociates ? NEXT_FROM_ASSOCIATES : undefined}
          />
        </section>
      )}

      <NextPageLink current={`/work/${project.slug}`} />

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
          <h2 className="cta-heading" style={{ fontSize: "clamp(28px, 3.5vw, 40px)" }}>Plan your project.</h2>
          <div className="cta-buttons">
            <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
              Book a discovery call
            </Button>
            <Button href={piece ? ASSOCIATE_START : "/start"} variant="secondary-inverted" data-cursor="link">
              Plan your project
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
