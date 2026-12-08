// Service sub pages (/services/<pillar>/<sub>, Search Growth Plan): one entry per page, keyed by the
// pillar's slug and then the sub page's slug. A sub page exists only when its entry exists: no entry
// means a 404, and it is in no sitemap, llms.txt or link list. The copy is owner approved and used
// word for word (PR 2, Dec 2026: logo design and packaging design). Add a page's slug to src/data/service-subpage-index.ts and its date to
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
  // As ServicePageSection (src/data/service-pages.ts): a body, a list, or both, and a line after the list.
  sections: { heading: string; body?: string; list?: string[]; after?: string }[];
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

export const SERVICE_SUBPAGES: ServiceSubpages = {
  "brand-identity": {
    "logo-design": {
      name: "Logo design",
      title: "Logo Design Toronto | House of Singh Studios",
      description:
        "Logo design in Toronto from a brand identity studio: a primary mark, versions for every size, colour rules and files you own. 110+ brand projects.",
      h1: "Logo design in Toronto: a mark built to work everywhere",
      opening:
        "House of Singh Studios designs logos for Toronto and GTA businesses: a primary mark with the versions, colours and spacing rules that make it work on a sign, a box, a phone screen and a business card. Every logo comes from a studio with over 110 brand projects across 15 industries, and you own every final file.",
      sections: [
        {
          heading: "A logo, a brand kit or a full identity",
          body: "A logo on its own suits a business testing an idea or opening its first location. Once customers meet you in several places, on packaging, a website and signage, the logo needs type, colour and layout rules around it, which is a brand kit or a full identity. On the first call we tell you which one your business needs, including when the answer is only a logo. Read [logo vs brand kit vs brand identity](/insights/logo-vs-brand-kit-vs-brand-identity).",
        },
        {
          heading: "What you receive",
          list: [
            "A primary logo, designed for your business and its market",
            "Simplified versions for small sizes, such as social profiles, website icons and stamps",
            "Colour, black and reversed versions",
            "Colour values for print and screen",
            "Clear space and minimum size rules",
            "Final files for print and screen, with the font names and their licence details",
            "A short usage guide for your team and suppliers",
          ],
          after: "You own every final file.",
        },
        {
          heading: "From the first call to the final files",
          list: [
            "A 30 minute discovery call about the business, its customers and every place the logo will appear",
            "A written brief, agreed with you before any drawing starts",
            "First concepts within two weeks of the brief being agreed",
            "Two revision rounds, included",
            "Final files and the usage guide, with one senior contact throughout",
          ],
        },
        {
          heading: "Marks we have designed",
          body: "For Trilokchand Jewellers, a symbol and wordmark rooted in the meaning of the name. For Bruno Bakehouse in Oakville, an illustrated identity and wordmark for a neighbourhood bakery. For The Floreans, a logo drawn from the architecture and lettering of Florence. For THREE, a logo and wordmark for a fragrance house built on the three layers of scent.",
        },
      ],
      caseStudies: ["trilokchand-jewellers", "bruno-bakehouse", "the-floreans", "three"],
      insights: [
        "how-much-does-a-logo-cost-in-canada",
        "logo-vs-brand-kit-vs-brand-identity",
        "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
      ],
      faqs: [
        {
          question: "How much does a logo cost in Canada?",
          answer:
            "Most small businesses in Canada pay about $300 to $2,500 for an original professional logo, and agencies start around $2,500. The difference is what comes with the mark: versions for every size, colour rules, final files and written ownership. See [how much a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada).",
        },
        {
          question: "How long does logo design take?",
          answer:
            "First concepts arrive within two weeks of the brief being agreed. Two revision rounds are included, and the total time depends mostly on how quickly feedback and decisions come back.",
        },
        {
          question: "Do we own the logo?",
          answer:
            "Yes. You own every final file we deliver, and the usage guide lists the fonts and their licences so nothing is left unclear.",
        },
        {
          question: "Can you redesign our existing logo?",
          answer:
            "Yes. If customers already recognise your logo, a refinement can keep what they know and fix what fails at small sizes or in one colour. If the business itself has changed, a new mark may be the better call; our guide to [rebrand or refresh](/insights/rebrand-or-refresh-how-established-businesses-should-decide) walks through the decision.",
        },
      ],
      plannerService: "identity",
      placement: "sub_logo-design",
    },
    "packaging-design": {
      name: "Packaging design",
      title: "Packaging Design Toronto | House of Singh Studios",
      description:
        "Packaging design for Toronto product brands: one system for every SKU, seen through to print. Work for Kave, Tairn and Co. and THREE.",
      h1: "Packaging design for Toronto product brands",
      opening:
        "House of Singh Studios designs packaging systems for Toronto and Canadian product brands, from the first SKU to the full range: boxes, bags, pouches, tins, bottles and labels built on one set of rules. Recent work includes coffee bags for Kave, cartons, pouches and tins for Tairn and Co., and the packaging and bottle for THREE.",
      sections: [
        {
          heading: "One set of rules for every product",
          body: "The first product sets the system: where the name sits, the order of the product information and what changes from one SKU to the next. Every product after it follows the same rules, so the range reads as one brand on the shelf and each new SKU takes a fraction of the time. For Kave we designed one bag layout for four coffees and gave each origin its own colour. See [the Kave case study](/work/kave).",
        },
        {
          heading: "Labelling rules are part of the brief",
          body: "Most prepackaged products sold in Canada carry their mandatory information in English and French, and claims such as Product of Canada or recyclable have rules behind them. We plan for everything the packaging must carry before the design starts, so nothing is squeezed in at the end. Confirm the legal requirements for your product with the regulator or your advisor. Read [Made in Canada or Product of Canada?](/insights/made-in-canada-vs-product-of-canada-branding), [what green claims Canadian brands can still make](/insights/green-claims-packaging-canada-2026) and [the 2027 packaging deadlines](/insights/2027-packaging-deadlines-canada).",
        },
        {
          heading: "What you receive",
          list: [
            "The packaging system: layout, hierarchy and the rules every SKU follows",
            "A colour system across the range",
            "Artwork for each product",
            "Coordination with your printer through to the finished product",
            "Final files and a short guide for adding future products",
          ],
          after: "You own every final file.",
        },
        {
          heading: "Packaging we have designed",
          body: "Coffee bags for Kave, with one layout and a colour for each origin. Cartons, pouches and tins for Tairn and Co., a Toronto tea company, built on a flavour colour system. The packaging and bottle for THREE, a fragrance house. Jewellery boxes, pouches, shopping bags and gift wrap for Trilokchand Jewellers.",
        },
      ],
      caseStudies: ["kave", "tairn-and-co", "three", "trilokchand-jewellers"],
      insights: ["packaging-design-cost-canada", "2027-packaging-deadlines-canada", "made-in-canada-vs-product-of-canada-branding"],
      faqs: [
        {
          question: "How much does packaging design cost in Canada?",
          answer:
            "Packaging design in Canada typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. The first SKU costs the most because it sets the system, and each one after it costs a fraction. See [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
        },
        {
          question: "Should the brand identity come before the packaging?",
          answer:
            "Usually, yes. With the identity in place, packaging is faster and every product looks like the same company. Tairn and Co. came to us for packaging, and we started with the identity so every box, image and page came from one system.",
        },
        {
          question: "Can you work with our printer?",
          answer: "Yes. We coordinate with your printer through to the finished product, so what arrives matches what you approved.",
        },
      ],
      plannerService: "packaging",
      placement: "sub_packaging-design",
    },
  },
};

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
