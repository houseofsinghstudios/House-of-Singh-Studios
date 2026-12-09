import type { Metadata } from "next";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import ServiceBlocks from "@/components/services/ServiceBlocks";
import NextPageLink from "@/components/layout/NextPageLink";
import Button from "@/components/ui/Button";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { getAllProjectsGroupedByService } from "@/lib/sanity/projects";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import PlannerInvite from "@/components/project-planner/PlannerInvite";
import ServiceQuestions from "@/components/services/ServiceQuestions";
import IndustriesSection from "@/components/industries/IndustriesSection";
import { industryRows } from "@/lib/industry-rows";
import { HUB_FAQS } from "@/data/services-hub";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: 'Branding & Design Services Toronto | House of Singh Studios' },
  description: 'Brand identity, websites, photography, video and brand strategy from a Toronto design studio, built to solve business problems, not decorate them.',
  alternates: { canonical: 'https://studios.houseofsingh.com/services' },
  openGraph: {
    ...WEBSITE_OG,
    title: 'Branding & Design Services Toronto | House of Singh Studios',
    description: 'Brand identity, websites, photography, video and brand strategy from a Toronto design studio, built to solve business problems, not decorate them.',
    url: 'https://studios.houseofsingh.com/services',
    images: [DEFAULT_SHARE_IMAGE],
  },
};

export default async function ServicesPage() {
  const projectsByCategory = await getAllProjectsGroupedByService();
  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://studios.houseofsingh.com' },
        { name: 'Services', url: 'https://studios.houseofsingh.com/services' },
      ]} />
      <ServiceBlocks projectsByCategory={projectsByCategory} />
      {/* "(Industries)", once INDUSTRY_SECTION_MIN industry pages are live (src/data/industries.ts). */}
      <IndustriesSection rows={industryRows(Object.values(projectsByCategory).flat())} />
      {/* "(Questions)", unnumbered, with its FAQPage data (src/data/services-hub.ts). */}
      <ServiceQuestions faqs={HUB_FAQS} />
      <PlannerInvite />
      <NextPageLink current="/services" />
      <section
        className="css-reveal"
        style={{
          background: "var(--text-primary)",
          color: "var(--bg)",
          padding: "clamp(100px, 12vw, 160px) var(--page-px)",
        }}
      >
        <div className="cta-centered">
          <h2 className="cta-heading">Ready to start a conversation?</h2>
          <div className="cta-buttons">
            <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
              Book a discovery call
            </Button>
            <Button href="/start" variant="secondary-inverted" data-cursor="link">
              Plan your project
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
