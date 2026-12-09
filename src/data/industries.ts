// Industry pages (/industries/<slug>, Search Growth Plan PR 4): one entry per page, keyed by slug, in
// the pattern of the service sub pages (src/data/service-subpages.ts). An industry exists only when its
// entry exists: no entry means a 404, and it is in no sitemap, llms.txt or link list. We write one only
// where we have done real client work in that market. Owner approved copy, used word for word. Add a
// page's slug to src/data/industry-index.ts and its date to src/lib/sitemap-dates.ts in the same commit
// (tests/industries.test.ts fails otherwise), and keep HUB.description naming every live industry.
// House style: sentence case, no dashes, no studio prices, real work only.
import type { ServiceId } from "@/lib/project-planner/types";
import { BUSINESS_TYPES, type BusinessTypeId } from "@/lib/work-index";
import { isStudioWork } from "@/lib/initiatives/types";

export type Industry = {
  // The short name in the path and link lists ("Coffee and tea").
  name: string;
  // The complete page title, studio name included, at most 60 characters.
  title: string;
  description: string;
  h1: string;
  // Two sentences, shown first under the H1.
  opening: string;
  // As ServicePageSection (src/data/service-pages.ts): a body, a list or both, and a line after the list.
  sections: { heading: string; body?: string; list?: string[]; after?: string }[];
  // Case study slugs, in order; only the ones Sanity has are shown.
  caseStudies: string[];
  // Service pages, pillars or sub pages, in order (/services/<pillar> or /services/<pillar>/<sub>).
  services: string[];
  // Insights article slugs, in order; only the published ones are shown.
  insights: string[];
  // The /work business type this market belongs to (BUSINESS_TYPES, src/lib/work-index.ts): it gives
  // the link at the foot of Related work, the invitation row links on /work and the homepage, and the
  // hub's groups.
  businessType: BusinessTypeId;
  // The words after "How we work with" in the invitation row ("coffee and tea brands").
  linkPhrase: string;
  // Insights article slugs whose Related work module lists this industry (owner approved, per page).
  linkedFrom: string[];
  faqs: { question: string; answer: string }[];
  // The planner's service for "Plan your project".
  plannerService: Exclude<ServiceId, "unsure">;
  // industry_<slug>, which the planner records as attribution.entryPlacement.
  placement: string;
};

export type Industries = Record<string, Industry>;

// The /industries hub. Its description names only the live industries.
export const HUB = {
  title: "Industries | House of Singh Studios",
  description:
    "Branding, packaging and websites for the industries we know from real client work, starting with coffee and tea brands.",
  h1: "Industries we know from the inside",
  intro:
    "We write an industry page only where we have done real client work in it. Each one shows that work, what we have learned about how customers choose in that market, and the questions owners ask us most.",
};

export const INDUSTRIES: Industries = {
  "coffee-tea": {
    name: "Coffee and tea",
    title: "Coffee and Tea Branding | House of Singh Studios",
    description:
      "Branding, packaging and websites for coffee roasters and tea companies, built as one system. Work for Kave and Tairn and Co. Toronto design studio.",
    h1: "Branding and packaging for coffee and tea brands",
    opening:
      "House of Singh Studios builds brands for coffee roasters and tea companies in Toronto and across Canada: the identity, the packaging range, the product photography and the online store, designed as one system. Recent work includes the packaging system and website for Kave, a specialty coffee company, and the complete brand for Tairn and Co., a Toronto tea company, from the wordmark to the ecommerce site.",
    sections: [
      {
        heading: "Customers choose by origin and flavour",
        body: "In coffee and tea, the customer decides in a few seconds, and they decide on origin, roast or flavour before they think about the brand. Good packaging makes that choice easy: the same layout on every product, with one thing that changes and tells them which is which. For Kave, each origin owns a colour. For Tairn and Co., each flavour does, so a customer finds Darjeeling or Sencha from across the shop without reading a word.",
      },
      {
        heading: "A range that grows without a redesign",
        body: "Most coffee and tea brands add products every season: a new origin, a limited roast, a new blend. When the packaging is built as a system, a new product needs a new colour and new details, not a new design. The name, the type and the order of the information stay fixed, so the whole range keeps looking like one brand as it grows.",
      },
      {
        heading: "From the bag to the online store",
        body: "Customers meet a coffee or tea brand on the shelf, on the product page and in their kitchen. We design those moments together. The Kave website was designed alongside the packaging, with the four bags at the centre of the homepage. For Tairn and Co., the flavour colours run from the cartons through the photography to the product pages, which carry the same brewing details as the box.",
      },
      {
        heading: "What we design for coffee and tea brands",
        list: [
          "Brand identity and wordmark",
          "Packaging systems for bags, cartons, pouches and tins",
          "Origin and flavour colour systems that let the range grow",
          "Product photography planned around the product and the ritual",
          "Ecommerce website design for desktop and mobile",
          "Retail display and poster design",
        ],
        after: "Every piece follows the same rules, so the bag, the photograph and the product page read as one brand.",
      },
      {
        heading: "Labels carry more than the brand",
        body: "Coffee and tea packaging carries required details such as ingredients, net weight and, for many products, information in English and French, and origin claims like Product of Canada have rules behind them. We build that information into the layout from the start, so a new product never means squeezing text onto a finished design. Read [Made in Canada or Product of Canada?](/insights/made-in-canada-vs-product-of-canada-branding) and [the 2027 packaging deadlines](/insights/2027-packaging-deadlines-canada).",
      },
    ],
    caseStudies: ["kave", "tairn-and-co"],
    services: [
      "/services/brand-identity/packaging-design",
      "/services/visual-media/product-photography",
      "/services/digital-design",
      "/services/brand-identity",
    ],
    insights: ["packaging-design-cost-canada", "packaging-design-trends-2027", "2027-packaging-deadlines-canada"],
    businessType: "food-and-drink",
    linkPhrase: "coffee and tea brands",
    linkedFrom: [
      "packaging-design-cost-canada",
      "packaging-design-trends-2027",
      "2027-packaging-deadlines-canada",
      "made-in-canada-vs-product-of-canada-branding",
      "green-claims-packaging-canada-2026",
      "bill-96-packaging-signage-design-guide",
    ],
    faqs: [
      {
        question: "What makes coffee branding work on the shelf?",
        answer:
          "A layout the customer learns once. Keep the name, the type and the order of information fixed across the range, and let one element, usually colour, tell origins or roasts apart. A customer who has read one bag then knows where to look on the next, which is how the Kave range works.",
      },
      {
        question: "Can you design packaging for a range that will keep growing?",
        answer:
          "Yes, and that is the point of designing a system rather than single products. For Tairn and Co., a new flavour needs one new colour and its own details, not a new carton.",
      },
      {
        question: "How much does coffee or tea packaging design cost?",
        answer:
          "Packaging design in Canada typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. The first product costs the most because it sets the system; each one after it costs a fraction. See [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Should we design the website at the same time as the packaging?",
        answer:
          "If you sell online, yes. Designing both from the same rules means the product page looks like the bag the customer receives. Kave and Tairn and Co. both had their packaging and website designed together.",
      },
      {
        question: "Do you work with roasters and tea companies outside Toronto?",
        answer:
          "Yes. We work with coffee and tea brands across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "packaging",
    placement: "industry_coffee-tea",
  },
};

const own = <T>(record: Record<string, T>, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

export const industryPath = (slug: string) => `/industries/${slug}`;

// The entry for this address, or nothing (then the page is a 404).
export function industry(slug: string, data: Industries = INDUSTRIES): Industry | undefined {
  return own(data, slug);
}

// Every live industry, in the order written: the hub, the route's static params, the sitemap, llms.txt
// and the "By industry" lines.
export function allIndustries(data: Industries = INDUSTRIES): { slug: string; page: Industry; path: string }[] {
  return Object.entries(data).map(([slug, page]) => ({ slug, page, path: industryPath(slug) }));
}

// The live industries among these slugs, for a "By industry" line.
export function liveIndustries(slugs: readonly string[] = Object.keys(INDUSTRIES), data: Industries = INDUSTRIES) {
  return slugs.map((s) => ({ slug: s, page: industry(s, data) })).filter((x): x is { slug: string; page: Industry } => Boolean(x.page)).map(({ slug, page }) => ({ name: page.name, path: industryPath(slug) }));
}

// "All food and drink work" to /work?for=food-and-drink: from the business type, never stored.
export function industryWorkLink(page: Industry): { label: string; href: string } {
  const type = BUSINESS_TYPES.find((t) => t.id === page.businessType);
  return { label: `All ${(type?.label ?? "").toLowerCase()} work`, href: `/work?for=${page.businessType}` };
}

// What the /work and homepage islands receive: no copy, only the slug, the link words and the type.
export type IndustryLink = { slug: string; linkPhrase: string; businessType: BusinessTypeId };
export function industryLinks(data: Industries = INDUSTRIES): IndustryLink[] {
  return allIndustries(data).map(({ slug, page }) => ({ slug, linkPhrase: page.linkPhrase, businessType: page.businessType }));
}

// The industries whose page lists this case study (the case study's Industry row), and the ones that
// list this article (the article's Related industries row).
export function industriesForCaseStudy(caseStudy: string, data: Industries = INDUSTRIES) {
  return allIndustries(data).filter(({ page }) => page.caseStudies.includes(caseStudy)).map(({ slug, page, path }) => ({ slug, name: page.name, path }));
}
export function industriesForArticle(article: string, data: Industries = INDUSTRIES) {
  return allIndustries(data).filter(({ page }) => page.linkedFrom.includes(article)).map(({ slug, page, path }) => ({ slug, name: page.name, path }));
}

// An industry's own case studies that exist, in its order, client and Commons work only: its Related
// work, and the thumbnails and count in the industry rows. Never another page's projects, and never a
// Studio Associate piece (isStudioWork).
export function industryProjects<T extends { slug: string; projectType?: string | null }>(page: Industry, projects: T[]): T[] {
  return page.caseStudies
    .map((s) => projects.find((p) => p.slug === s))
    .filter((p): p is T => Boolean(p) && isStudioWork(p!.projectType) && (p!.projectType === "client" || p!.projectType === "commons"));
}

// The hub's groups: by business type, in BUSINESS_TYPES order, when any type holds INDUSTRY_GROUP_MIN
// or more live pages; otherwise one flat group without a heading.
export function industryGroups(groupMin: number, data: Industries = INDUSTRIES) {
  const all = allIndustries(data);
  const byType = BUSINESS_TYPES.map((t) => ({ id: t.id, label: t.label as string, items: all.filter((i) => i.page.businessType === t.id) })).filter((g) => g.items.length > 0);
  return byType.some((g) => g.items.length >= groupMin) ? byType : [{ id: null, label: null, items: all }];
}
