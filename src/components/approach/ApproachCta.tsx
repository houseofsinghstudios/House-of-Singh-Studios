// The Approach page's closing call to action, the second of its two dark sections: Book a discovery
// call, and Plan your project into the planner with the "approach" placement (parsePlacement records
// it as attribution.entryPlacement).

import Button from "@/components/ui/Button";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { CTA } from "@/lib/approach";

export default function ApproachCta() {
  return (
    <section className="cta-section-mobile ap-cta css-reveal">
      <div className="cta-centered">
        <p className="cta-label">{CTA.label}</p>
        <h2 className="cta-heading ap-cta-heading">{CTA.heading}</h2>
        <div className="cta-buttons">
          <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
            Book a discovery call
          </Button>
          <Button href={CTA.planHref} variant="secondary-inverted" data-cursor="link">
            Plan your project
          </Button>
        </div>
      </div>
    </section>
  );
}
