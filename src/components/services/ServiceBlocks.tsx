// The /services hero and the four service blocks, rendered on the server. Only each block's rotating
// project card (ServiceProjectCard) runs in the browser.
import IntentLink from "@/components/IntentLink";
import DisciplineTags from "@/components/work/DisciplineTags";
import ServiceProjectCard from "@/components/services/ServiceProjectCard";
import { serviceLinkTopic } from "@/lib/linking";
import type { ServiceProject } from "@/lib/sanity/projects";
import { PILLAR_NAMES } from "@/lib/service-path";
import { subpagesOf } from "@/data/service-subpages";
import { HUB_LINE } from "@/data/services-hub";

const BLOCKS = [
  {
    number: "01",
    label: PILLAR_NAMES["brand-identity"],
    name: "Brand Identity and Visual Design",
    description:
      "Your business has grown. Your brand has not kept up. Prospects compare you to competitors with sharper visuals and walk away. We build complete visual systems that make your business look as established as it actually is.",
    slug: "brand-identity",
    serviceCategory: "brand-identity",
    deliverables: [
      "Brand Strategy and Positioning",
      "Brand Naming",
      "Logo System",
      "Typography System",
      "Colour Architecture",
      "Brand Guidelines",
      "Collateral Suite",
      "Packaging Design",
      "Art Direction",
    ],
    fallbackTags: "Brand Identity",
    fallbackName: "Coming soon",
  },
  {
    number: "02",
    label: PILLAR_NAMES["visual-media"],
    name: "Visual Media and Content Production",
    description:
      "Your content looks different on every platform. Nothing connects. We direct and produce brand photography, video, and content systems that hold together across every channel.",
    slug: "visual-media",
    serviceCategory: "visual-media",
    deliverables: [
      "Brand Photography",
      "Video Production",
      "Short Form Content",
      "Social Content Systems",
      "Creative Direction",
      "Script and Narrative",
    ],
    fallbackTags: "Visual Media",
    fallbackName: "Coming soon",
  },
  {
    number: "03",
    label: PILLAR_NAMES["digital-design"],
    name: "Digital Design and Experience",
    description:
      "Your website exists. But it does not work for your business. People browse for 30 seconds and leave. We design digital experiences where every page has a job.",
    slug: "digital-design",
    serviceCategory: "digital-design",
    deliverables: [
      "UX Research",
      "Information Architecture",
      "Wireframing",
      "UI Design",
      "Interaction Design",
      "Responsive Design",
      "Development Direction",
      "Post Launch Support",
    ],
    fallbackTags: "Digital Design",
    fallbackName: "Coming soon",
  },
  {
    number: "04",
    label: PILLAR_NAMES["creative-strategy"],
    name: "Creative Strategy and Systems",
    description:
      "Your team makes brand decisions without a playbook. Marketing, agencies, freelancers: they all interpret your brand differently. We build the framework that lets your team operate without you.",
    slug: "creative-strategy",
    serviceCategory: "creative-strategy",
    deliverables: [
      "Brand Audit",
      "Positioning",
      "Audience Discovery",
      "Brand Voice",
      "Creative Frameworks",
      "Content Strategy",
      "Brand Governance",
    ],
    fallbackTags: "Creative Strategy",
    fallbackName: "Coming soon",
  },
];

interface Props {
  projectsByCategory?: Record<string, ServiceProject[]>;
}

export default function ServiceBlocks({ projectsByCategory }: Props) {
  return (
    <>
      {/* ═══ HERO ═══ */}
      <section
        style={{
          padding: "var(--hero-pt) var(--page-px) clamp(64px, 8vw, 100px)",
        }}
      >
        <p
          className="editorial-label svc-hero-stagger"
          style={{ margin: "0 0 16px" }}
        >
          (Services)
        </p>
        {/* The heading and its lines paint at once: they enter by moving only (data-hero-heading,
            data-hero-sub); the label keeps its fade. */}
        <h1
          data-hero-heading
          style={{
            fontFamily: "var(--sans)",
            fontWeight: 500,
            fontSize: "clamp(28px, 4vw, 48px)",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            color: "var(--text-primary)",
            margin: "0 0 20px",
            maxWidth: 620,
          }}
        >
          We solve brand problems for businesses that have outgrown their brand.
        </h1>
        <p
          data-hero-sub
          style={{
            fontFamily: "var(--sans)",
            fontSize: 15,
            color: "var(--text-secondary)",
            lineHeight: 1.65,
            margin: 0,
            maxWidth: 440,
          }}
        >
          Four capabilities. Find the one that sounds like yours.
        </p>
        <p
          data-hero-sub
          style={{
            fontFamily: "var(--sans)",
            fontSize: 15,
            color: "var(--text-secondary)",
            lineHeight: 1.65,
            margin: "12px 0 0",
            maxWidth: 560,
          }}
        >
          {HUB_LINE}
        </p>
      </section>

      {/* ═══ SERVICE BLOCKS ═══ */}
      <section style={{ padding: "0 var(--page-px) clamp(64px, 8vw, 120px)" }}>
        {BLOCKS.map((block) => (
          <div key={block.slug} className="svc-block css-reveal">
            {/* Left column */}
            <div className="svc-block-left">
              <p className="svc-block-label">
                ({block.number}) {block.label}
              </p>
              <h2 className="svc-block-name">{block.name}</h2>
              <p className="svc-block-desc">{block.description}</p>
              <p className="svc-del-label">Deliverables</p>
              <ul className="svc-del-list">
                {block.deliverables.map((d) => (
                  <li key={d} className="svc-del-item">
                    {d}
                  </li>
                ))}
              </ul>
              {/* The service's sub pages, when it has any (src/data/service-subpages.ts). */}
              {subpagesOf(block.slug).length > 0 && (
                <>
                  <p className="svc-del-label">More in {block.label.toLowerCase()}</p>
                  <ul className="svc-sub-list">
                    {subpagesOf(block.slug).map((sub) => (
                      <li key={sub.slug}>
                        <IntentLink href={sub.path} className="svc-sub-link">{sub.page.name}</IntentLink>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {/* "Learn more" on screen; the hidden rest makes the link text itself descriptive. */}
              <IntentLink
                href={`/services/${block.slug}`}
                className="svc-block-btn"
                style={{ marginTop: 32 }}
                data-cursor="link"
              >
                Learn more<span className="sr-only">{serviceLinkTopic(block.slug)}</span>
              </IntentLink>
            </div>

            {/* Right column */}
            <div className="svc-block-right">
              {(() => {
                const sanityProjects = projectsByCategory?.[block.serviceCategory] || [];
                if (sanityProjects.length > 0) {
                  return <ServiceProjectCard projects={sanityProjects} />;
                }
                return (
                  <>
                    <div className="svc-block-img-placeholder">
                      <span>Project image coming soon</span>
                    </div>
                    <div className="svc-block-proj-meta">
                      <DisciplineTags tags={[{ value: block.fallbackTags, label: block.fallbackTags }]} className="svc-block-proj-tags" />
                      <p className="svc-block-proj-name">{block.fallbackName}</p>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        ))}
      </section>

    </>
  );
}
