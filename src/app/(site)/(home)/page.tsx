import type { Metadata } from "next";
import HeroSection from "@/components/homepage/HeroSection";
import SelectedWorkSection from "@/components/homepage/SelectedWorkSection";
import WhatWeDoSection from "@/components/homepage/what-we-do/WhatWeDoSection";
import ProofSection from "@/components/homepage/proof/ProofSection";
import StartSection from "@/components/homepage/start/StartSection";
import { getHeroProjects, getIndexProjects, getWhatWeDoWork } from "@/lib/sanity/projects";
import { WEBSITE_OG } from "@/lib/seo";
import { getProofChapters } from "@/lib/sanity/testimonials";
import { getBusinessTypes } from "@/lib/sanity/business-types";

export const revalidate = 60;

// Search and share text leads with brand identity and design. The share image is the file based
// opengraph-image.tsx beside this page, in the (home) group so no other page inherits it.
// Next copies the openGraph title and description into the twitter card.
export const metadata: Metadata = {
  // absolute: this page sits below the root layout's title template, which would otherwise append the studio name twice.
  title: { absolute: 'House of Singh Studios | Branding and Design Studio, Toronto' },
  description: 'A Toronto design studio for businesses comparing branding agencies: brand identity, packaging, websites and photography, led by an RGD designer.',
  alternates: { canonical: 'https://studios.houseofsingh.com' },
  openGraph: {
    ...WEBSITE_OG,
    title: 'House of Singh Studios | Branding and Design Studio, Toronto',
    description: 'Brand identity that changes how a business is seen, chosen and valued.',
    url: 'https://studios.houseofsingh.com',
  },
};

export default async function Home() {
  // The business types are read once, for the projects' labels and Selected work's list.
  const [heroProjects, [businessTypes, indexProjects], whatWeDoWork, proofChapters] = await Promise.all([
    getHeroProjects(),
    getBusinessTypes().then(async (types) => [types, await getIndexProjects(types)] as const),
    getWhatWeDoWork(),
    getProofChapters(),
  ]);

  return (
    <>
      <HeroSection projects={heroProjects} />
      <SelectedWorkSection projects={indexProjects} types={businessTypes} />
      <WhatWeDoSection work={whatWeDoWork} />
      <ProofSection chapters={proofChapters} />
      <StartSection />
    </>
  );
}
