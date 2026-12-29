import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import ProjectPlanner from "@/components/project-planner/ProjectPlanner";
import { PAGE } from "@/lib/project-planner/content";
import { parseService } from "@/lib/project-planner/start-links";
import { getPlannerCaseStudies } from "@/lib/sanity/projects";
import { studioTitle, WEBSITE_OG } from "@/lib/seo";

const URL = "https://studios.houseofsingh.com/start";

export const metadata: Metadata = {
  title: PAGE.title,
  description: PAGE.description,
  alternates: { canonical: URL },
  openGraph: { ...WEBSITE_OG, title: studioTitle(PAGE.title), description: PAGE.description, url: URL },
};

type Props = { searchParams: Promise<{ service?: string | string[] }> };

// Related work is read on the server and handed to the planner (it shows no prices). Every entry opens on
// question 01; ?service= preselects up to three known services (comma separated) and opens on question
// 02. Anything else is ignored, the ?begin=1 of older links included.
export default async function StartPage({ searchParams }: Props) {
  const { service } = await searchParams;
  const initialServices = parseService(service);
  const related = await getPlannerCaseStudies();

  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://studios.houseofsingh.com" },
        { name: PAGE.title, url: URL },
      ]} />
      <section style={{ padding: "var(--hero-pt) var(--page-px) clamp(80px, 10vw, 140px)" }}>
        <ProjectPlanner related={related} initialServices={initialServices} />
      </section>
    </>
  );
}
