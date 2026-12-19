"use client";
// A client component (its links send analytics): one market's panel in the homepage's (02) Your
// market. On desktop: the group name and the market's name (an h3), then four blocks (why brands look
// alike, the rule that shapes it, what we design, our work there) and "How we work with <linkPhrase>"
// to the industry page. In the phone accordion the row above is the heading, and the panel keeps only
// why, our work and the link (18 Dec 2026), with or without JavaScript. A market without client or Commons work says so in place of the projects.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { MARKET_COPY, type Market } from "@/lib/your-market";

export interface MarketWork {
  slug: string;
  title: string;
  image: { src: string; alt: string; position: string } | null;
}

export type MarketView = Market<MarketWork>;

export default function YourMarketPanel({ market, phone }: { market: MarketView; phone?: boolean }) {
  return (
    <>
      {!phone && (
        <div className="ym-panel-head">
          <h3 className="ym-panel-name">{market.name}</h3>
          {market.group && <p className="editorial-label ym-panel-group">{market.group}</p>}
        </div>
      )}
      <div className="ym-block">
        <p className="editorial-label">{MARKET_COPY.why}</p>
        <p className="ym-text">{market.why}</p>
      </div>
      {/* Desktop only: on phones the panel is shorter (owner decision, 18 Dec 2026), why, our work and
          the link; the rule and what we design stay on desktop and on the industry page. */}
      {!phone && (
        <>
          <div className="ym-block">
            <p className="editorial-label">{MARKET_COPY.rule}</p>
            <p className="ym-rule-heading">{market.ruleHeading}</p>
            <p className="ym-rule-line">{market.ruleLine}</p>
          </div>
          <div className="ym-block">
            <p className="editorial-label">{MARKET_COPY.design}</p>
            <p className="ym-text">{market.design}</p>
          </div>
        </>
      )}
      <div className="ym-block ym-work">
        <p className="editorial-label">{MARKET_COPY.work}</p>
        {market.work.length === 0 ? (
          <p className="ym-no-work">{MARKET_COPY.noWork}</p>
        ) : (
          <ul className="ym-work-list">
            {market.work.map((p) => (
              <li key={p.slug}>
                <IntentLink href={`/work/${p.slug}`} className="ym-work-link" data-cursor="link" onClick={() => track("home_market_work_click", { market: market.slug, project: p.slug })}>
                  <span className="ym-thumb">
                    {p.image && <Image src={p.image.src} alt={p.image.alt} fill sizes="96px" loading="lazy" style={{ objectFit: "cover", objectPosition: p.image.position }} />}
                  </span>
                  <span className="ym-work-name">{p.title}</span>
                </IntentLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="ym-foot">
        <IntentLink href={`/industries/${market.slug}`} className="as-link" data-cursor="link" onClick={() => track("industry_link_click", { industry: market.slug, from: "home" })}>
          <span className="as-link-text">{MARKET_COPY.link(market.linkPhrase)}</span>
        </IntentLink>
      </p>
    </>
  );
}
