// /work/<slug>/share-image: a Studio Associate piece's share image, in the site's share image family:
// the project name, with "by <name>, Studio Associate" under it, 1200 by 630. The page's metadata points
// here only for a piece whose associate is shown on the website. Any other slug, or a failed read,
// redirects to the site wide default share image.
import { NextResponse } from "next/server";
import { getProjectBySlug } from "@/lib/sanity/projects";
import { shareImage } from "@/lib/og/share-image";
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo";
import { ASSOCIATE_TITLE } from "@/lib/associates";

type Context = { params: Promise<{ slug: string }> };

export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  const fallback = () => NextResponse.redirect(new URL(DEFAULT_SHARE_IMAGE.url, request.url));
  try {
    const project = await getProjectBySlug(slug);
    if (!project?.associate || project.projectType !== "associate") return fallback();
    return await shareImage({ label: "(STUDIO ASSOCIATES)", heading: project.name, line: `by ${project.associate.name}, ${ASSOCIATE_TITLE}` });
  } catch {
    return fallback();
  }
}
