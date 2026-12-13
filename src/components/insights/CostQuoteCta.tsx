// "Get a quote" on the Insights cost articles (src/data/cost-articles.ts), rendered on the server. Two
// variants: "mid", a compact strip the article places before its second h2, and "end", in the place
// and footprint of the Brand Pulse call to action (its classes, from brand-pulse.css). Both link into
// the Project Planner with the article's services chosen and their own placement (startHref).
import Button from "@/components/ui/Button";
import { COST_QUOTE } from "@/data/cost-articles";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { startHref } from "@/lib/project-planner/start-links";
import type { ServiceId } from "@/lib/project-planner/types";
import "@/components/brand-pulse/brand-pulse.css";

type Props = { variant: "mid" | "end"; services: readonly ServiceId[] };

export default function CostQuoteCta({ variant, services }: Props) {
  if (variant === "mid") {
    const copy = COST_QUOTE.mid;
    return (
      <aside className="art-quote" aria-label="Your project">
        <p className="editorial-label art-quote-label">{copy.label}</p>
        <div className="art-quote-row">
          <p className="art-quote-line">{copy.line}</p>
          <Button href={startHref("insight_cost_mid", services)} variant="primary" data-cursor="link">
            {copy.button}
          </Button>
        </div>
      </aside>
    );
  }
  const copy = COST_QUOTE.end;
  return (
    <aside className="bp-article-cta" aria-labelledby="cost-quote-heading">
      <p className="editorial-label bp-label">{copy.label}</p>
      <h2 id="cost-quote-heading" className="bp-block-heading">{copy.heading}</h2>
      <p className="bp-text">{copy.text}</p>
      <div className="bp-btn">
        <Button href={startHref("insight_cost_end", services)} variant="primary" data-cursor="link">
          {copy.button}
        </Button>
      </div>
      <p className="bp-text art-quote-talk">
        {copy.talkLead}{" "}
        <a href={DISCOVERY_CALL_URL} className="bp-link art-quote-talk-link" target="_blank" rel="noopener noreferrer">
          {copy.talkLink}
        </a>
        .
      </p>
    </aside>
  );
}
