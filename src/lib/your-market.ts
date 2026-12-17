// The homepage (02) Your market (owner approved on the canvas, 16 Dec 2026): the live industry pages,
// grouped as the /industries hub groups them, each with four excerpts of its own page
// (src/data/market-excerpts.ts) and its own client and Commons work. Pure, so it is tested without React.
import { INDUSTRIES, industryGroups, industryProjects, type Industries } from "@/data/industries";
import { INDUSTRY_GROUP_MIN } from "@/data/industry-index";
import { MARKET_EXCERPTS, type MarketExcerpt } from "@/data/market-excerpts";
import { DEFAULT_MARKET } from "@/lib/home-market";
import type { BusinessType } from "@/lib/work-index";

export const MARKET_COPY = {
  number: "02",
  label: "Your market",
  heading: "Your market has its own rules. We design inside them.",
  // Above 1080px each sentence takes its own line (owner review, 17 Dec 2026), so "them." is never
  // left alone; phones wrap naturally. One h2 either way.
  headingLines: ["Your market has its own rules.", "We design inside them."],
  line: "Pick yours to see why brands in it look alike, the rules that apply, and our work there.",
  why: "Why so many look the same",
  rule: "The rule that shapes it",
  design: "What we design",
  work: "Our work in this market",
  noWork: "No client project in this market yet. The page shows how we approach it.",
  link: (linkPhrase: string) => `How we work with ${linkPhrase}`,
};

// At most three projects under "Our work in this market".
export const MARKET_WORK_MAX = 3;

export interface Market<P> extends MarketExcerpt {
  slug: string;
  name: string;
  // The hub group's name ("Food and drink"), or null when the hub lists every market in one group.
  group: string | null;
  linkPhrase: string;
  // The market's own case studies, in its order: client and Commons work only (industryProjects).
  work: P[];
}

export interface MarketGroup {
  id: string;
  label: string | null;
  // "03": the number of markets in the group, as the hub writes it.
  count: string;
  slugs: string[];
}

// Every live industry with an excerpt, in the hub's groups and order. projects: the studio's work
// (getIndexProjects), for "Our work in this market".
export function yourMarkets<P extends { slug: string; projectType?: string | null }>(
  projects: P[],
  types: readonly BusinessType[],
  data: Industries = INDUSTRIES,
  excerpts: Readonly<Record<string, MarketExcerpt>> = MARKET_EXCERPTS,
): { groups: MarketGroup[]; markets: Market<P>[] } {
  const groups: MarketGroup[] = [];
  const markets: Market<P>[] = [];
  for (const g of industryGroups(INDUSTRY_GROUP_MIN, data, types)) {
    const items = g.items.filter((i) => excerpts[i.slug]);
    if (items.length === 0) continue;
    groups.push({ id: g.id ?? "all", label: g.label, count: String(items.length).padStart(2, "0"), slugs: items.map((i) => i.slug) });
    for (const { slug, page } of items) {
      markets.push({ slug, name: page.name, group: g.label, linkPhrase: page.linkPhrase, ...excerpts[slug], work: industryProjects(page, projects).slice(0, MARKET_WORK_MAX) });
    }
  }
  return { groups, markets };
}

// The market the section opens on: coffee and tea, or the first market when that page is not live.
export function defaultMarket(slugs: readonly string[]): string | undefined {
  return slugs.includes(DEFAULT_MARKET) ? DEFAULT_MARKET : slugs[0];
}
