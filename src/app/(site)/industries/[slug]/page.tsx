import type { Metadata } from "next";
import { redirectOrNotFound } from "@/lib/redirect-or-not-found";
import { allIndustries, industry, industryPath, industryProjects, industryWorkLink } from "@/data/industries";
import IndustryPage from "@/components/industries/IndustryPage";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import type { MoreLink } from "@/components/services/ServiceMoreLinks";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import { getAllProjectsGroupedByService, type ServiceProject } from "@/lib/sanity/projects";
import { getArticleCards } from "@/lib/sanity/articles";
import { getBusinessTypes } from "@/lib/sanity/business-types";
import { articleLine } from "@/lib/linking";
import { SITE, breadcrumbItems, industryPathParts } from "@/lib/service-path";
import { relatedService } from "@/lib/related-services";

// As the service pages: new case studies and articles appear within a minute, without a deploy.
export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

// Only the industries written in src/data/industries.ts. Any other address is the 404 below.
export function generateStaticParams() {
  return allIndustries().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = industry(slug);
  if (!page) return { title: "Industry not found" };
  const url = `${SITE}${industryPath(slug)}`;
  // The title is complete, studio name included, so the title template adds nothing.
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: url },
    openGraph: { ...WEBSITE_OG, title: page.title, description: page.description, url, images: [DEFAULT_SHARE_IMAGE] },
  };
}

// The entry's slugs that exist, in the entry's order.
function inOrder<T extends { slug: string }>(slugs: string[], items: T[]): T[] {
  return slugs.map((s) => items.find((i) => i.slug === s)).filter((i): i is T => Boolean(i));
}

export default async function IndustryRoute({ params }: Params) {
  const { slug } = await params;
  const page = industry(slug);
  // No entry, no page: a redirect set up in Studio, or the 404. The entries live in the code, so the
  // 404 stands even when Sanity cannot be reached for the redirect lookup.
  if (!page) return redirectOrNotFound(`/industries/${slug}`, { notFoundIfUnreachable: true });
  const [grouped, articleCards, types] = await Promise.all([getAllProjectsGroupedByService(), getArticleCards(), getBusinessTypes()]);
  // The industry's own case studies, in its order, client and Commons work only (industryProjects).
  const projects = industryProjects<ServiceProject>(page, Object.values(grouped).flat());
  const articles = inOrder(page.insights, articleCards).map((a) => ({ ...a, line: articleLine(a.slug, a.line) }));
  const services = page.services.map(relatedService).filter((s): s is MoreLink => Boolean(s));
  return (
    <>
      {/* Home, then exactly the path shown at the top of the page (src/lib/service-path.ts). */}
      <BreadcrumbSchema items={breadcrumbItems(industryPathParts(slug, page.name))} />
      <IndustryPage slug={slug} page={page} projects={projects} services={services} articles={articles} workLink={industryWorkLink(page, types)} />
    </>
  );
}
