// TEMPORARY, for reviewing the website mockup block on a Vercel preview (feat/website-block). Removed
// before the branch is merged. It answers 404 on production, is never indexed and is in no sitemap.
// It renders a real case study from Sanity with a demo website block added after its first block; the
// demo mockups are the studio's own homepage (public/preview), so no client site is shown.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CaseStudyBlock } from "@/data/projectDetails";
import { getProjectDetailBySlug } from "@/lib/sanity/projects";
import CaseStudyClient from "@/components/work/CaseStudyClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Website block preview", robots: { index: false, follow: false } };

const DEMO: CaseStudyBlock = {
  key: "preview-website",
  type: "website",
  desktop: { src: "/preview/website-desktop.jpg", alt: "The House of Singh Studios homepage design on desktop, full length", width: 2880, height: 15000 },
  phone: { src: "/preview/website-phone.jpg", alt: "The House of Singh Studios homepage design on a phone", width: 1170, height: 19800 },
  site: "studios.houseofsingh.com",
  caption: "Preview only: the studio's own homepage as a stand in mockup.",
};

export default async function WebsiteBlockPreview() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const detail = await getProjectDetailBySlug("christmas-carnival");
  if (!detail) notFound();
  const [first, ...rest] = detail.blocks ?? [];
  const blocks = first ? [first, DEMO, ...rest] : [DEMO];
  return <CaseStudyClient detail={{ ...detail, blocks }} />;
}
