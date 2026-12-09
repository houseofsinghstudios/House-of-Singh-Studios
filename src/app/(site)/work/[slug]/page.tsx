import type { Metadata } from "next";
import { getAllProjects, getProjectBySlug, getProjectDetailBySlug } from "@/lib/sanity/projects";
import CaseStudyClient from "@/components/work/CaseStudyClient";
import { redirectOrNotFound } from "@/lib/redirect-or-not-found";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { bareTitle, DEFAULT_SHARE_IMAGE, studioTitle, WEBSITE_OG } from "@/lib/seo";
import { servicesForDisciplines } from "@/lib/linking";
import { SERVICE_TERMS, orgRef } from "@/lib/schema";
import { disciplineLabel } from "@/lib/disciplines";
import { jsonLd } from "@/lib/json-ld";
import { isStudioWork } from "@/lib/initiatives/types";
import { associateCreativeWork } from "@/lib/associates";
import { getShownAssociates } from "@/lib/sanity/associates";
import type { Project } from "@/data/projects";

export const revalidate = 60;
export const dynamicParams = true;

// A page exists for studio work, and for a Studio Associate piece whose associate is shown on the
// website (the queries read only those; a piece without its associate stays the 404).
const hasPage = (p: Project) => isStudioWork(p.projectType) || Boolean(p.associate);

export async function generateStaticParams() {
  const projects = await getAllProjects();
  return projects.filter(hasPage).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !hasPage(project)) return { title: "Project not found" };
  const title = bareTitle(project.seoTitle, project.name);
  return {
    title,
    description: project.seoDescription,
    alternates: { canonical: `https://studios.houseofsingh.com/work/${slug}` },
    openGraph: {
      ...WEBSITE_OG,
      title: studioTitle(title),
      description: project.seoDescription,
      url: `https://studios.houseofsingh.com/work/${slug}`,
      // The project's cover, cropped to 1200x630, with the project title as alt text. An associate
      // piece: the name with "by <name>, Studio Associate" under it (./share-image).
      images: project.associate
        ? [{ url: `https://studios.houseofsingh.com/work/${slug}/share-image`, width: 1200, height: 630, alt: `${project.name} by ${project.associate.name}, Studio Associate` }]
        : project.shareImage
          ? [{ url: project.shareImage, width: 1200, height: 630, alt: project.name }]
          : [DEFAULT_SHARE_IMAGE],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  // Only when Sanity answered and has no such case study: a redirect set up in Studio, or the 404.
  // A failed read throws instead (src/lib/sanity/resilience.ts), so the last good page stays.
  if (!project) return redirectOrNotFound(`/work/${slug}`);
  // The queries read only studio work and shown associate pieces; this also covers the local fallback.
  if (!hasPage(project)) return redirectOrNotFound(`/work/${slug}`);

  const [detail, associates] = await Promise.all([getProjectDetailBySlug(slug), getShownAssociates()]);
  const genre = (project.disciplines || []).map(disciplineLabel);
  const url = `https://studios.houseofsingh.com/work/${slug}`;
  const image = project.shareImage || project.image || undefined;
  // The project as a creative work by the studio; Exploration projects say so in their genre. An
  // associate piece is the associate's work: a Person by name only, never the studio.
  const creativeWork = project.associate
    ? associateCreativeWork({ name: project.name, description: project.seoDescription || project.description, image, url, genre }, project.associate.name)
    : {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: project.name,
        description: project.seoDescription || project.description,
        ...(image ? { image } : {}),
        creator: orgRef,
        about: { "@type": "Thing", name: project.name },
        genre: [...(project.projectType === "exploration" ? ["Exploration"] : []), ...genre],
        url,
      };
  // "Services delivered": the service pages this project demonstrates, from its discipline tags.
  const services = servicesForDisciplines(project.disciplines).map((s) => ({ href: `/services/${s}`, label: SERVICE_TERMS[s] }));

  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://studios.houseofsingh.com' },
        { name: 'Work', url: 'https://studios.houseofsingh.com/work' },
        { name: project.name, url: `https://studios.houseofsingh.com/work/${slug}` },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(creativeWork) }} />
      <CaseStudyClient detail={detail} services={services} associates={associates} />
    </>
  );
}
