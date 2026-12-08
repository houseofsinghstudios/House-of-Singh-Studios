import type { Metadata } from "next";
import { redirectOrNotFound } from "@/lib/redirect-or-not-found";
import { getServiceBySlug } from "@/data/services";
import { allSubpages, serviceSubpage, subpagePath } from "@/data/service-subpages";
import ServiceSubpage from "@/components/services/ServiceSubpage";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import { getAllProjectsGroupedByService, type ServiceProject } from "@/lib/sanity/projects";
import { getArticleCards } from "@/lib/sanity/articles";
import { articleLine } from "@/lib/linking";
import { SITE, breadcrumbItems, servicePath } from "@/lib/service-path";

// As the pillars: new case studies and articles appear within a minute, without a deploy.
export const revalidate = 60;

type Params = { params: Promise<{ slug: string; sub: string }> };

// Only the sub pages written in src/data/service-subpages.ts. Any other address is the 404 below.
export function generateStaticParams() {
  return allSubpages().map(({ pillar, slug }) => ({ slug: pillar, sub: slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, sub } = await params;
  const page = serviceSubpage(slug, sub);
  if (!page) return { title: "Service not found" };
  const url = `${SITE}${subpagePath(slug, sub)}`;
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

export default async function ServiceSubpagePage({ params }: Params) {
  const { slug, sub } = await params;
  const service = getServiceBySlug(slug);
  const page = serviceSubpage(slug, sub);
  // No entry, no page: a redirect set up in Studio, or the 404. The entries live in the code, so the
  // 404 stands even when Sanity cannot be reached for the redirect lookup.
  if (!service || !page) return redirectOrNotFound(`/services/${slug}/${sub}`, { notFoundIfUnreachable: true });
  const [grouped, articleCards] = await Promise.all([getAllProjectsGroupedByService(), getArticleCards()]);
  const projects = inOrder<ServiceProject>(page.caseStudies, Object.values(grouped).flat());
  const articles = inOrder(page.insights, articleCards).map((a) => ({ ...a, line: articleLine(a.slug, a.line) }));
  return (
    <>
      {/* Home, then exactly the path shown at the top of the page (src/lib/service-path.ts). */}
      <BreadcrumbSchema items={breadcrumbItems(servicePath(slug, { slug: sub, name: page.name }))} />
      <ServiceSubpage
        pillar={slug}
        sub={sub}
        page={page}
        pillarLine={service.seoDescription}
        ctaHeading={service.ctaHeading}
        projects={projects}
        articles={articles}
      />
    </>
  );
}
