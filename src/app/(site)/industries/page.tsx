import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import NextPageLink from "@/components/layout/NextPageLink";
import IndustryRows from "@/components/industries/IndustryRows";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import { SITE } from "@/lib/service-path";
import { HUB, allIndustries } from "@/data/industries";
import { industryRowGroups } from "@/lib/industry-rows";
import { getAllProjectsGroupedByService } from "@/lib/sanity/projects";
import { getBusinessTypes } from "@/lib/sanity/business-types";
import "@/components/services/service-detail.css";

// The industries hub: the H1, the intro and the shared industry rows (IndustryRows, the /services row
// layout with the name at 32px), grouped under business type headings when one type holds
// INDUSTRY_GROUP_MIN or more live pages, otherwise one flat list. Refreshed every minute like the
// service pages (the thumbnails and counts come from Sanity).
export const revalidate = 60;

const URL = `${SITE}/industries`;

export const metadata: Metadata = {
  title: { absolute: HUB.title },
  description: HUB.description,
  alternates: { canonical: URL },
  openGraph: { ...WEBSITE_OG, title: HUB.title, description: HUB.description, url: URL, images: [DEFAULT_SHARE_IMAGE] },
};

export default async function IndustriesPage() {
  // Without a live industry there is no hub (and none in the sitemap or llms.txt).
  if (allIndustries().length === 0) notFound();
  const [grouped, types] = await Promise.all([getAllProjectsGroupedByService(), getBusinessTypes()]);
  const groups = industryRowGroups(Object.values(grouped).flat(), undefined, undefined, types);
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Home", url: SITE }, { name: "Industries", url: URL }]} />
      <section style={{ padding: "var(--hero-pt) var(--page-px) clamp(48px, 6vw, 80px)" }}>
        <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>(Industries)</p>
        <h1 className="svcd-headline css-reveal" style={{ transitionDelay: "60ms" }}>{HUB.h1}</h1>
        <p className="svcd-hero-body css-reveal" style={{ transitionDelay: "120ms" }}>{HUB.intro}</p>
      </section>
      <section aria-label="Industries" className="css-reveal" style={{ padding: "0 var(--page-px) clamp(64px, 8vw, 120px)" }}>
        <IndustryRows groups={groups} size="hub" />
      </section>
      <NextPageLink current="/industries" />
    </>
  );
}
