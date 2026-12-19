"use client";
// A client component: the two links in a Your market panel that send analytics on click. The panel
// itself is rendered on the server (YourMarketPanel); these carry only the click, and their contents
// (the thumbnail and name, or the link text) come from the server as children.

import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";

// A project in "Our work in this market": the link cursor (its image is 96px wide), home_market_work_click.
export function MarketWorkLink({ market, project, children }: { market: string; project: string; children: React.ReactNode }) {
  return (
    <IntentLink href={`/work/${project}`} className="ym-work-link" data-cursor="link" onClick={() => track("home_market_work_click", { market, project })}>
      {children}
    </IntentLink>
  );
}

// "How we work with <linkPhrase>" to the industry page, industry_link_click from the homepage.
export function MarketIndustryLink({ industry, children }: { industry: string; children: React.ReactNode }) {
  return (
    <IntentLink href={`/industries/${industry}`} className="as-link" data-cursor="link" onClick={() => track("industry_link_click", { industry, from: "home" })}>
      {children}
    </IntentLink>
  );
}
