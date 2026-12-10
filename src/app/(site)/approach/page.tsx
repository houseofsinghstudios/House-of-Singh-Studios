import type { Metadata } from "next";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import ApproachPage from "@/components/approach/ApproachPage";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { PAGE_DESCRIPTIONS } from "@/lib/page-descriptions";
import { getServiceTestimonial } from "@/lib/sanity/testimonials";
import { getProjectDetailBySlug } from "@/lib/sanity/projects";
import { APPROACH_DEMO_LIVE } from "@/lib/constants/features";
import { APPROACH_TITLE, DEMO, TESTIMONIAL_ID } from "@/lib/approach";

const URL = "https://studios.houseofsingh.com/approach";

export const metadata: Metadata = {
  title: APPROACH_TITLE,
  description: PAGE_DESCRIPTIONS.approach,
  alternates: { canonical: URL },
  openGraph: {
    ...WEBSITE_OG,
    title: `${APPROACH_TITLE} | House of Singh Studios`,
    description: PAGE_DESCRIPTIONS.approach,
    url: URL,
    images: [DEFAULT_SHARE_IMAGE],
  },
};

export default async function Approach() {
  // Kave is read only while the demo is live: with it off, nothing on the page needs it.
  const [testimonial, kave] = await Promise.all([
    getServiceTestimonial(TESTIMONIAL_ID),
    APPROACH_DEMO_LIVE ? getProjectDetailBySlug(DEMO.kaveSlug) : Promise.resolve(null),
  ]);
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://studios.houseofsingh.com" },
        { name: APPROACH_TITLE, url: URL },
      ]} />
      <ApproachPage
        testimonial={testimonial}
        kave={kave?.heroImage.src ? kave.heroImage : null}
      />
    </>
  );
}
