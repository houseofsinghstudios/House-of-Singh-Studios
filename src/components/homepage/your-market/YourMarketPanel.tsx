// One market's panel in the homepage's (02) Your market, rendered on the server: the client island
// (YourMarket) receives it as a finished element, so its picks and its redraw after hydration never
// rebuild it; the two links that send analytics are small client components (market-links.tsx). On
// desktop: the market's name (an h3) and its group, then four blocks (why brands look alike, the rule
// that shapes it, what we design, our work there) and "How we work with <linkPhrase>" to the industry
// page. In the phone accordion the row above is the heading, and the panel keeps only why, our work and
// the link (18 Dec 2026), with or without JavaScript. A market without client or Commons work says so
// in place of the projects.

import Image from "next/image";
import { MarketIndustryLink, MarketWorkLink } from "./market-links";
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
                <MarketWorkLink market={market.slug} project={p.slug}>
                  <span className="ym-thumb">
                    {p.image && <Image src={p.image.src} alt={p.image.alt} fill sizes="96px" loading="lazy" style={{ objectFit: "cover", objectPosition: p.image.position }} />}
                  </span>
                  <span className="ym-work-name">{p.title}</span>
                </MarketWorkLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="ym-foot">
        <MarketIndustryLink industry={market.slug}>
          <span className="as-link-text">{MARKET_COPY.link(market.linkPhrase)}</span>
        </MarketIndustryLink>
      </p>
    </>
  );
}
