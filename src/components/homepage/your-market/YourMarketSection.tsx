// (02) Your market (owner approved on the canvas, 16 Dec 2026): the visitor picks their market and
// sees why brands in it look alike, the rule that shapes its branding, what we design for it and our
// work there, each in the industry page's own words (src/data/market-excerpts.ts). Server rendered:
// the page source carries the heading, every market as a link to its industry page and the default
// market's panel in full, so the section reads without JavaScript. Every panel is rendered here, on the
// server, and handed to the client island (YourMarket) as a finished element, one for each layout; the
// island only turns the links into buttons and switches which panel shows.
import EditorialLabel from "@/components/ui/EditorialLabel";
import YourMarket, { type MarketSlot } from "./YourMarket";
import YourMarketPanel, { type MarketView } from "./YourMarketPanel";
import { heroImageUrl } from "@/lib/sanity/image";
import { heroObjectPosition } from "@/lib/homepage-hero";
import { MARKET_COPY, defaultMarket, yourMarkets } from "@/lib/your-market";
import type { BusinessType, IndexProject } from "@/lib/work-index";
import "./your-market.css";

const HEADING_ID = "your-market-heading";

export default function YourMarketSection({ projects, types }: { projects: IndexProject[]; types: BusinessType[] }) {
  const { groups, markets } = yourMarkets(projects, types);
  const first = defaultMarket(markets.map((m) => m.slug));
  if (!first) return null;
  // Each project's first index image as a finished address.
  const views: MarketView[] = markets.map(({ work, ...market }) => ({
    ...market,
    work: work.map((p) => {
      const image = p.images[0];
      return { slug: p.slug, title: p.title, image: image ? { src: heroImageUrl(image), alt: image.alt, position: heroObjectPosition(image) } : null };
    }),
  }));
  // What the island gets: each market's slug and name, and its two panels, already rendered.
  const slots: MarketSlot[] = views.map((m) => ({ slug: m.slug, name: m.name, desk: <YourMarketPanel market={m} />, phone: <YourMarketPanel market={m} phone /> }));
  return (
    <section className="ym-section css-reveal" aria-labelledby={HEADING_ID}>
      <div className="ym-header">
        <EditorialLabel number={MARKET_COPY.number} text={MARKET_COPY.label} />
        {/* One heading: the two sentences are spans in it, each a line of its own above 1080px. */}
        <h2 id={HEADING_ID} className="ym-heading">
          <span className="ym-heading-line">{MARKET_COPY.headingLines[0]}</span> <span className="ym-heading-line">{MARKET_COPY.headingLines[1]}</span>
        </h2>
        <p className="ym-line">{MARKET_COPY.line}</p>
      </div>
      <YourMarket markets={slots} groups={groups} first={first} />
    </section>
  );
}
