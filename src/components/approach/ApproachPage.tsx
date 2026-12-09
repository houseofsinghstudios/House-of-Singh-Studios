// The Approach page (/approach), which replaced the AI Lab page in Dec 2026. A server component: only
// the statistics count up (ProofStats), the demo's Stack them button (StackDemo) and Brand Pulse run
// in the browser. Copy: src/lib/approach.ts. Two dark sections only: The shift and the closing call to
// action.

import NextPageLink from "@/components/layout/NextPageLink";
import BrandPulse from "@/components/brand-pulse/BrandPulse";
import ServiceTestimonial from "@/components/services/ServiceTestimonial";
import ProofStats from "./ProofStats";
import ApproachDemo, { type KaveImage } from "./ApproachDemo";
import { ApproachHero, ApproachPattern, ApproachShift } from "./ApproachIntro";
import ApproachRows from "./ApproachRows";
import ApproachTech from "./ApproachTech";
import ApproachCta from "./ApproachCta";
import { INTRO } from "@/lib/brand-pulse/content";
import { APPROACH_DEMO_LIVE, STUDIO_GUIDE_LIVE } from "@/lib/constants/features";
import { BUYERS, TRY } from "@/lib/approach";
import type { ServiceTestimonialDoc } from "@/lib/sanity/testimonials";
import "@/components/services/service-detail.css";
import "./approach.css";

interface Props {
  testimonial: ServiceTestimonialDoc | null;
  kave: KaveImage | null;
}

export default function ApproachPage({ testimonial, kave }: Props) {
  return (
    <>
      <ApproachHero />
      <ApproachShift />
      <ApproachPattern />
      {APPROACH_DEMO_LIVE && <ApproachDemo kave={kave} />}
      <ApproachRows />
      <ApproachTech />

      <section className="ap-section" aria-labelledby="ap-buyers-heading">
        {/* The label is the section's heading: the brief gives this section no heading of its own. */}
        <h2 id="ap-buyers-heading" className="editorial-label ap-label css-reveal">{BUYERS.label}</h2>
        <div className="css-reveal">
          <ProofStats stats={BUYERS.stats} />
        </div>
      </section>

      {/* Keval's words, by id; nothing when Sanity has none. */}
      <ServiceTestimonial testimonial={testimonial} />

      <section id="brand-pulse" className="ap-section ap-try">
        <p className="editorial-label ap-label css-reveal">{TRY.label}</p>
        <p className="ap-try-line css-reveal">{TRY.line}</p>
        <BrandPulse startLabel={INTRO.buttonElsewhere} />
      </section>

      {/* The Studio Guide teaser, hidden until the guide launches (STUDIO_GUIDE_LIVE). */}
      {STUDIO_GUIDE_LIVE && (
        <section className="ap-section css-reveal">
          <p className="editorial-label ap-label">(Studio Guide)</p>
          <p className="ap-guide-title">Have a question about working with us?</p>
          <p className="ap-guide-text">
            Our AI powered Studio Guide can answer questions about services and process. Coming soon.
          </p>
        </section>
      )}

      <NextPageLink current="/approach" />
      <ApproachCta />
    </>
  );
}
