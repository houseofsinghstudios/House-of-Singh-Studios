// Service sub pages (/services/<pillar>/<sub>, Search Growth Plan): one entry per page, keyed by the
// pillar's slug and then the sub page's slug. A sub page exists only when its entry exists: no entry
// means a 404, and it is in no sitemap, llms.txt or link list. The copy comes in its own PR; until
// then this file is empty. Add a page's slug to src/data/service-subpage-index.ts and its date to
// src/lib/sitemap-dates.ts in the same commit (tests/service-subpages.test.ts fails otherwise).
// House style as on the pillars: sentence case, no dashes, no studio prices, real work only.
import type { ServiceId } from "@/lib/project-planner/types";

export type ServiceSubpage = {
  // The short name in the path at the top and in the link lists ("Rebranding").
  name: string;
  // The complete page title, studio name included, at most 60 characters.
  title: string;
  description: string;
  h1: string;
  // Two sentences, shown first under the H1: who, what, where, proof.
  opening: string;
  sections: { heading: string; body: string }[];
  // Case study slugs, in order; only the ones Sanity has are shown.
  caseStudies: string[];
  // Insights article slugs, in order; only the published ones are shown.
  insights: string[];
  faqs: { question: string; answer: string }[];
  // The planner's service for "Plan your project".
  plannerService: Exclude<ServiceId, "unsure">;
  // sub_<sub slug>, which the planner records as attribution.entryPlacement.
  placement: string;
};

export type ServiceSubpages = Record<string, Record<string, ServiceSubpage>>;

export const SERVICE_SUBPAGES: ServiceSubpages = {};

const own = <T>(record: Record<string, T> | undefined, key: string): T | undefined =>
  record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

export function subpagePath(pillar: string, sub: string): string {
  return `/services/${pillar}/${sub}`;
}

// The entry for this address, or nothing (then the page is a 404).
export function serviceSubpage(pillar: string, sub: string, data: ServiceSubpages = SERVICE_SUBPAGES): ServiceSubpage | undefined {
  return own(own(data, pillar), sub);
}

// A pillar's sub pages, in the order written.
export function subpagesOf(pillar: string, data: ServiceSubpages = SERVICE_SUBPAGES): { slug: string; page: ServiceSubpage; path: string }[] {
  return Object.entries(own(data, pillar) ?? {}).map(([slug, page]) => ({ slug, page, path: subpagePath(pillar, slug) }));
}

// Every sub page, for the route's static params, the sitemap and llms.txt.
export function allSubpages(data: ServiceSubpages = SERVICE_SUBPAGES): { pillar: string; slug: string; page: ServiceSubpage; path: string }[] {
  return Object.keys(data).flatMap((pillar) => subpagesOf(pillar, data).map((s) => ({ pillar, ...s })));
}
