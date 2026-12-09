// "(Industries)" on /services, after the service blocks and before (Questions): shown only while
// INDUSTRY_SECTION_MIN or more industry pages are live. The head on the 12 column grid, the shared
// industry rows, then "All industries" to the hub. Server rendered.
import IntentLink from "@/components/IntentLink";
import IndustryRows from "./IndustryRows";
import { showIndustrySection } from "@/data/industry-index";
import type { IndustryRow } from "@/lib/industry-rows";

export const INDUSTRIES_HEADING = "Industries we know from the inside.";
export const INDUSTRIES_LINE =
  "We write an industry page only where we have done real client work in it: the work, how customers choose in that market, and the questions owners ask us most.";

export default function IndustriesSection({ rows }: { rows: IndustryRow[] }) {
  if (!showIndustrySection(rows.length)) return null;
  return (
    <section className="ind-section" aria-labelledby="industries-heading">
      <div className="ind-section-head css-reveal">
        <div className="ind-section-title">
          <p className="editorial-label" style={{ margin: "0 0 16px" }}>(Industries)</p>
          <h2 id="industries-heading">{INDUSTRIES_HEADING}</h2>
        </div>
        <p className="ind-section-line">{INDUSTRIES_LINE}</p>
      </div>
      <div className="css-reveal">
        <IndustryRows groups={[{ id: null, label: null, rows }]} />
      </div>
      <p className="ind-all">
        <IntentLink href="/industries" className="ind-all-link">All industries</IntentLink>
      </p>
    </section>
  );
}
