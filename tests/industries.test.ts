// Industry pages (/industries/<slug>, Search Growth Plan PR 4): pages only from their entries, the path
// and its BreadcrumbList, the hub, the sitemap and llms.txt, the planner placement, the links in from
// /services and the sub pages, and the house style and price rules. A fixture (tests/fixtures) stands
// in for a page that does not ship. Run with: npm run test
import { SITE_LINKS } from "@/components/layout/site-links";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HUB, INDUSTRIES, allIndustries, industry, industryWorkLink, liveIndustries, type Industries } from "@/data/industries";
import { INDUSTRY_INDEX, industryPlacements } from "@/data/industry-index";
import { SERVICE_SUBPAGES } from "@/data/service-subpages";
import { relatedService } from "@/lib/related-services";
import { breadcrumbItems, industryPathParts } from "@/lib/service-path";
import { buildLlmsTxt } from "@/lib/llms";
import { STATIC_LASTMOD } from "@/lib/sitemap-dates";
import { parsePlacement } from "@/lib/project-planner/start-links";
import { SERVICE_IDS } from "@/lib/project-planner/types";
import { BUSINESS_TYPE_DEFAULTS } from "@/lib/work-index";
import { isExternal, parseInlineLinks, plainText } from "@/lib/inline-links";
import { FIXTURE, FIXTURE_INDEX } from "./fixtures/industries";

const read = (f: string) => readFileSync(f, "utf8");
const ROUTE = "src/app/(site)/industries/[slug]/page.tsx";
const HUB_ROUTE = "src/app/(site)/industries/page.tsx";
// The pillar pages' banned words (tests/service-pages.test.ts).
const BANNED = ["bespoke", "holistic", "transformative", "synergy", "curated", "elevated", "journey", "passionate", "cutting edge", "timeless", "visionary", "full service", "end to end", "established business", "most of our", "often work with"];

function checkEntries(data: Industries, index: readonly string[]) {
  assert.deepEqual(Object.keys(data), [...index], "the index lists exactly the entries");
  for (const { slug, page, path } of allIndustries(data)) {
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, path);
    assert.ok(page.title.length <= 60, `${path}: title within 60 characters`);
    assert.ok(page.title.endsWith(" | House of Singh Studios"), `${path}: title ends with the studio's name`);
    assert.equal(page.placement, `industry_${slug}`, path);
    assert.ok((SERVICE_IDS as readonly string[]).includes(page.plannerService), path);
    // Any lowercase letter after the capital, so an accented word ("Restaurants and cafés") passes.
    assert.match(page.name, /^\p{Lu}[\p{Ll}0-9]*( [\p{Ll}0-9]+)*$/u, `${path}: the name in sentence case`);
    assert.equal(page.opening.split(/(?<=\.)\s+/).length, 2, `${path}: a two sentence opening`);
    // Every related service is a live service page; the work link is a real /work choice.
    for (const s of page.services) assert.ok(relatedService(s), `${path}: ${s} is a live service page`);
    // A valid business type, or (a market without client work, 11 Dec 2026) a hub group instead, never
    // both; and a link phrase. The work link is derived from the type, and there is none without one.
    assert.ok(Boolean(page.businessType) !== Boolean(page.hubGroup), `${path}: a business type or a hub group, not both`);
    if (page.businessType) assert.ok(BUSINESS_TYPE_DEFAULTS.some((t) => t.id === page.businessType), `${path}: businessType ${page.businessType}`);
    else assert.match(page.hubGroup ?? "", /^\p{Lu}[\p{Ll} ]+$/u, `${path}: the hub group in sentence case`);
    assert.ok(page.linkPhrase && page.linkPhrase === page.linkPhrase.toLowerCase() && !/[.]$/.test(page.linkPhrase), `${path}: linkPhrase`);
    const work = industryWorkLink(page);
    assert.equal(work?.href, page.businessType ? `/work?for=${page.businessType}` : undefined, path);
    // House style: no dashes, no banned words, Canadian spelling, no price of the studio's own, and
    // dollar figures only in an answer to a cost question (market ranges from our Insights guides).
    const sectionText = page.sections.flatMap((s) => [s.heading, s.body ?? "", ...(s.list ?? []), s.after ?? ""]).map(plainText);
    const prose = [page.name, page.title, page.description, page.h1, page.opening, work?.label ?? "", page.linkPhrase, ...sectionText];
    for (const text of [...prose, ...page.faqs.flatMap((f) => [f.question, plainText(f.answer)])]) {
      assert.doesNotMatch(text, /[‐‑‒–—―]| - /, `${path}: no dashes: ${text}`);
      assert.doesNotMatch(text, /projects start from|our prices|we charge|starting at \$/i, `${path}: no studio prices`);
      assert.doesNotMatch(text, /\bcolor|organis|\bcenter\b|programme|\bfavor|\bbehavior/i, `${path}: Canadian spelling: ${text}`);
      for (const word of BANNED) assert.ok(!text.toLowerCase().includes(word), `${path}: ${word}`);
    }
    for (const text of prose) assert.doesNotMatch(text, /\$\s?\d/, `${path}: dollar figures only in cost answers: ${text}`);
    for (const f of page.faqs) {
      assert.ok(f.question.endsWith("?"), f.question);
      if (!/cost|how much/i.test(f.question)) assert.doesNotMatch(plainText(f.answer), /\$\s?\d/, `${path}: ${f.question}`);
    }
    for (const s of page.sections) assert.ok(s.body || s.list, `${path}: ${s.heading}`);
  }
}

test("the shipped pages and the fixture follow the rules", () => {
  assert.deepEqual([...INDUSTRY_INDEX], ["coffee-tea", "restaurants-cafes", "ice-cream-gelato", "jewellery", "clothing-apparel", "beauty-cosmetics", "dental-clinics", "law-firms", "construction-trades"]);
  const coffee = INDUSTRIES["coffee-tea"];
  assert.equal(coffee.title, "Coffee and Tea Branding | House of Singh Studios");
  assert.deepEqual([coffee.plannerService, coffee.placement], ["packaging", "industry_coffee-tea"]);
  assert.deepEqual(coffee.caseStudies, ["kave", "tairn-and-co"]);
  assert.deepEqual(coffee.services, ["/services/brand-identity/packaging-design", "/services/visual-media/product-photography", "/services/digital-design", "/services/brand-identity"]);
  assert.deepEqual(coffee.insights, ["packaging-design-cost-canada", "packaging-design-trends-2027", "2027-packaging-deadlines-canada"]);
  assert.deepEqual(industryWorkLink(coffee), { label: "All food and drink work", href: "/work?for=food-and-drink" });
  assert.deepEqual([coffee.businessType, coffee.linkPhrase], ["food-and-drink", "coffee and tea brands"]);
  checkEntries(INDUSTRIES, INDUSTRY_INDEX);
  checkEntries(FIXTURE, FIXTURE_INDEX);
  // Batch 2 to 4: what each page links to and how it is filed (unchanged by copy v2).
  const batch = (slug: string) => INDUSTRIES[slug];
  assert.deepEqual(
    ["restaurants-cafes", "jewellery", "beauty-cosmetics", "ice-cream-gelato", "clothing-apparel"].map((s) => [batch(s).name, batch(s).plannerService, batch(s).placement, batch(s).businessType, batch(s).linkPhrase]),
    [
      ["Restaurants and cafés", "identity", "industry_restaurants-cafes", "food-and-drink", "restaurants, cafés and bakeries"],
      ["Jewellery", "identity", "industry_jewellery", "fashion-and-jewellery", "jewellery brands"],
      ["Beauty and cosmetics", "packaging", "industry_beauty-cosmetics", "beauty-and-fragrance", "beauty, skincare and fragrance brands"],
      ["Ice cream and gelato", "identity", "industry_ice-cream-gelato", "food-and-drink", "ice cream and gelato brands"],
      ["Clothing and apparel", "identity", "industry_clothing-apparel", "fashion-and-jewellery", "clothing and streetwear brands"],
    ]
  );
  assert.deepEqual(batch("restaurants-cafes").caseStudies, ["bruno-bakehouse", "the-floreans"]);
  assert.deepEqual(batch("jewellery").caseStudies, ["trilokchand-jewellers"]);
  assert.deepEqual(batch("beauty-cosmetics").caseStudies, ["three"]);
  assert.deepEqual(batch("ice-cream-gelato").caseStudies, ["lenta-gelato"]);
  assert.deepEqual(batch("clothing-apparel").caseStudies, ["kermok"]);
  assert.deepEqual(batch("restaurants-cafes").services, ["/services/brand-identity/menu-design", "/services/brand-identity/logo-design", "/services/brand-identity", "/services/creative-strategy"]);
  assert.deepEqual(batch("jewellery").services, ["/services/brand-identity/logo-design", "/services/brand-identity/packaging-design", "/services/brand-identity", "/services/visual-media/product-photography"]);
  assert.deepEqual(batch("beauty-cosmetics").services, ["/services/brand-identity/packaging-design", "/services/brand-identity", "/services/brand-identity/brand-guidelines", "/services/visual-media/product-photography"]);
  assert.deepEqual(batch("ice-cream-gelato").services, ["/services/brand-identity/packaging-design", "/services/brand-identity/logo-design", "/services/brand-identity/brand-guidelines", "/services/brand-identity"]);
  assert.deepEqual(batch("ice-cream-gelato").insights, ["packaging-design-cost-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-trends-2027"]);
  assert.deepEqual(batch("clothing-apparel").services, ["/services/brand-identity/logo-design", "/services/brand-identity/packaging-design", "/services/digital-design", "/services/brand-identity"]);
  assert.deepEqual(batch("clothing-apparel").insights, ["how-to-name-a-business-in-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada"]);
  const LASTMOD = "2026-12-11"; // copy v2 moved every industry page to 11 Dec 2026
  for (const { path } of allIndustries()) assert.equal(STATIC_LASTMOD[path], LASTMOD, `${path}: lastmod`);
  assert.equal(STATIC_LASTMOD["/industries"], "2026-12-11");
  assert.equal(HUB.description, "Branding, packaging and websites for coffee and tea, restaurants, gelato, apparel, jewellery, beauty, dental clinics, law firms and trades in Toronto.");
  assert.equal(HUB.intro, "Each page shows how customers choose in that market, the rules that shape its branding, the questions owners ask us most, and our work in that market where we have it.");
});

// Copy v2 (owner approved, 11 Dec 2026, word for word): titles, H1s, descriptions, section headings
// and question counts of the six live pages.
test("copy v2: titles, H1s, descriptions, section headings and questions", () => {
  const V2: Record<string, { title: string; h1: string; description: string; headings: string[] }> = {
    "coffee-tea": {
      title: "Coffee and Tea Branding | House of Singh Studios",
      h1: "Coffee and tea branding for roasters and tea companies",
      description: "Coffee branding and tea branding for roasters and tea companies: logo, bags, cartons and online store, designed as one system. Toronto design studio.",
      headings: ["Why so many coffee bags look the same", "A coffee logo that works on a bag, a cup and a screen", "Coffee packaging and tea packaging built as a range", "Labels carry more than the brand", "From the bag to the online store", "What we design for coffee and tea brands", "Launching a roastery, or outgrowing your first bag"],
    },
    "restaurants-cafes": {
      title: "Restaurant and Café Branding | House of Singh Studios",
      h1: "Restaurant, café and bakery branding, from the logo to the menu",
      description: "Restaurant, café and bakery branding: logo, menus, storefront, signage and takeaway packaging, designed as one system. Toronto design studio.",
      headings: ["Why so many new cafés look the same", "A restaurant logo that works from the sign to the cup", "A bakery logo built on one idea", "A menu people can read in seconds", "What we design for restaurants, cafés and bakeries", "Opening, or refreshing a busy place"],
    },
    "ice-cream-gelato": {
      title: "Ice Cream and Gelato Branding | House of Singh Studios",
      h1: "Ice cream branding and packaging for shops and gelato brands",
      description: "Ice cream branding for shops and gelato brands: logo, pint and cup packaging, flavour boards and signage, designed as one system. Toronto design studio.",
      headings: ["Why so many ice cream shops look the same", "An ice cream logo that works from the lid to the sign", "Ice cream packaging that sells in the freezer", "Ice cream or frozen dessert: the words on the pint", "What we design for ice cream and gelato brands", "Opening a shop, or taking your pints to grocery"],
    },
    jewellery: {
      title: "Jewellery Branding and Packaging | House of Singh Studios",
      h1: "Jewellery branding, logos and packaging for jewellers",
      description: "Jewellery branding for jewellers and fine jewellery brands: logo, symbol, boxes, pouches and gift wrap, designed as one system. Toronto design studio.",
      headings: ["Why so many jewellers look the same", "A jewellery logo that holds at a few millimetres", "Your trademark goes on the metal", "Jewellery packaging: the box is part of the piece", "What we design for jewellery brands", "Opening a store, or modernizing a family name"],
    },
    "clothing-apparel": {
      title: "Clothing and Streetwear Branding | House of Singh Studios",
      h1: "Clothing branding for streetwear and apparel labels",
      description: "Clothing branding for streetwear and apparel labels: logo, labels, hang tags, packaging and online store, built as one system. Toronto design studio.",
      headings: ["Why so many new clothing brands look the same", "A clothing brand logo that works on the garment", "Clothing labels and hang tags, right the first time", "Packaging and the online store", "What we design for clothing and streetwear brands", "Launching your first drop, or growing past it"],
    },
    "beauty-cosmetics": {
      title: "Cosmetic and Skincare Branding | House of Singh Studios",
      h1: "Cosmetic and skincare branding for beauty and fragrance brands",
      description: "Cosmetic and skincare branding for beauty and fragrance brands: identity, cartons, bottles, labels and campaign imagery as one system. Toronto studio.",
      headings: ["Why so many skincare brands look the same", "Cosmetic packaging that grows with the range", "Premium without ornament", "Labels carry the rules, and they changed this year", "What we design for beauty, skincare and fragrance brands", "Launching a line, or taking it to retail"],
    },
  };
  assert.deepEqual(Object.keys(V2).sort(), INDUSTRY_INDEX.slice(0, 6).sort(), "the six pages of copy v2");
  for (const [slug, want] of Object.entries(V2)) {
    const page = INDUSTRIES[slug];
    assert.deepEqual([page.title, page.h1, page.description], [want.title, want.h1, want.description], slug);
    assert.deepEqual(page.sections.map((s) => s.heading), want.headings, slug);
    assert.equal(page.faqs.length, 5, slug);
    assert.ok(page.title.length <= 60, `${slug}: title length`);
  }
});

// Outside links (copy v2): written as [text](https://...) in a section or an answer, they render through
// InlineLinks, which opens them in a new tab with rel noopener noreferrer; the FAQPage text stays plain.
test("copy v2: outside links open in a new tab, and the FAQPage text keeps the words only", () => {
  const outside = (slug: string) => {
    const page = INDUSTRIES[slug];
    const texts = [...page.sections.flatMap((s) => [s.body ?? "", s.after ?? ""]), ...page.faqs.map((f) => f.answer)];
    return [...new Set(texts.flatMap((t) => parseInlineLinks(t)).filter((p) => p.href && isExternal(p.href)).map((p) => p.href))];
  };
  assert.deepEqual(
    INDUSTRY_INDEX.map((slug) => [slug, outside(slug)]),
    [
      ["coffee-tea", []],
      ["restaurants-cafes", ["https://www.ontario.ca/page/calories-menus-information-businesses"]],
      ["ice-cream-gelato", ["https://inspection.canada.ca/en/food-labels/labelling/industry/dairy"]],
      ["jewellery", ["https://competition-bureau.canada.ca/labelling/guide-precious-metals-marking-act-and-regulations"]],
      ["clothing-apparel", ["https://competition-bureau.canada.ca/en/labelling/textile-labelling/labelling-textile-requirements-nutshell"]],
      ["beauty-cosmetics", ["https://www.canada.ca/en/health-canada/services/cosmetics/cosmetic-advertising-labelling-ingredients.html"]],
      ["dental-clinics", ["https://rcdso.org/standards-guidelines-resources/standards-guidelines-advisories/advertising-guidelines"]],
      // The Law Society's chapter 4 (owner checked rules 4.2-0, 4.2-1 and 4.3-1 against the copy, 17 Dec 2026).
      ["law-firms", ["https://lso.ca/about-lso/legislation-rules/rules-of-professional-conduct/chapter-4"]],
      ["construction-trades", ["https://www.toronto.ca/services-payments/permits-licences-bylaws/building-renovators/"]],
    ]
  );
  // Sections and answers both go through InlineLinks, whose outside links open in a new tab.
  assert.match(read("src/components/services/ServicePageSections.tsx"), /<InlineLinks text=\{s\.body\} \/>/);
  assert.match(read("src/components/services/ServiceQuestions.tsx"), /description: <InlineLinks text=\{f\.answer\} \/>/);
  assert.match(read("src/components/InlineLinks.tsx"), /if \(isExternal\(part\.href\)\) \{\s*return \(\s*<a key=\{i\} href=\{part\.href\} target="_blank" rel="noopener noreferrer"/);
  // FAQPage carries the visible words, never the markup or the address.
  assert.match(read("src/components/services/ServiceQuestions.tsx"), /a: plainText\(f\.answer\)/);
  for (const { page } of allIndustries()) {
    for (const f of page.faqs) assert.doesNotMatch(plainText(f.answer), /\]\(|https?:\/\//, f.question);
  }
});

// Batch 5 (owner approved copy, 11 Dec 2026, word for word): the first markets without client work.
test("batch 5: dental clinics, law firms, construction and trades", () => {
  const pin = (slug: string) => {
    const p = INDUSTRIES[slug];
    return [p.name, p.title, p.h1, p.hubGroup, p.linkPhrase, p.plannerService, p.placement, p.caseStudies, p.linkedFrom, p.sections.length, p.faqs.length];
  };
  assert.deepEqual(["dental-clinics", "law-firms", "construction-trades"].map(pin), [
    ["Dental clinics", "Dental Branding and Logo Design | House of Singh Studios", "Dental branding, logos and websites for dental clinics", undefined, "dental clinics", "identity", "industry_dental-clinics", ["oradelle-dentistry"], ["dental-clinic-branding-ontario-2027"], 6, 5],
    ["Law firms", "Law Firm Branding and Logo Design | House of Singh Studios", "Law firm branding, logos and websites", "Professional services", "law firms", "identity", "industry_law-firms", [], ["law-firm-branding-ontario-2027"], 6, 5],
    ["Construction and trades", "Construction and Trades Branding | House of Singh Studios", "Branding and logos for construction companies and trades", "Construction and trades", "construction companies and trades", "identity", "industry_construction-trades", [], ["construction-trades-branding-ontario"], 6, 5],
  ]);
  assert.deepEqual(INDUSTRIES["dental-clinics"].services, ["/services/brand-identity", "/services/brand-identity/logo-design", "/services/digital-design", "/services/visual-media"]);
  assert.deepEqual(INDUSTRIES["law-firms"].services, ["/services/brand-identity", "/services/brand-identity/logo-design", "/services/digital-design", "/services/creative-strategy"]);
  assert.deepEqual(INDUSTRIES["construction-trades"].services, ["/services/brand-identity/logo-design", "/services/brand-identity", "/services/digital-design", "/services/brand-identity/brand-guidelines"]);
  // Each market's own Insights guide first (published 17 Dec 2026), then two of the earlier three.
  // Related thinking shows every published slug in the list, three to a row, so each list stays at three.
  assert.deepEqual(INDUSTRIES["dental-clinics"].insights, ["dental-clinic-branding-ontario-2027", "how-much-does-a-logo-cost-in-canada", "how-much-does-a-website-cost-in-canada"]);
  assert.deepEqual(INDUSTRIES["law-firms"].insights, ["law-firm-branding-ontario-2027", "how-much-does-a-logo-cost-in-canada", "how-much-does-a-website-cost-in-canada"]);
  assert.deepEqual(INDUSTRIES["construction-trades"].insights, ["construction-trades-branding-ontario", "how-much-does-a-logo-cost-in-canada", "how-much-does-a-website-cost-in-canada"]);
  // The law page's chapter 4 words link to the Law Society's chapter 4 (17 Dec 2026); the words are unchanged.
  const law = INDUSTRIES["law-firms"].faqs[2].answer;
  assert.ok(law.endsWith("Check the rules in [chapter 4 of the Rules of Professional Conduct](https://lso.ca/about-lso/legislation-rules/rules-of-professional-conduct/chapter-4) before you approve any wording."), law);
  assert.ok(plainText(law).endsWith("Check the rules in chapter 4 of the Rules of Professional Conduct before you approve any wording."));
});

test("an industry page exists only from its entry; anything else is the 404", () => {
  assert.equal(industry("bakeries", FIXTURE)?.h1, "Branding for bakeries");
  assert.equal(industry("bakeries"), undefined, "the fixture never ships");
  assert.equal(industry("constructor"), undefined, "no inherited keys");
  assert.deepEqual(allIndustries().map((i) => i.path), ["/industries/coffee-tea", "/industries/restaurants-cafes", "/industries/ice-cream-gelato", "/industries/jewellery", "/industries/clothing-apparel", "/industries/beauty-cosmetics", "/industries/dental-clinics", "/industries/law-firms", "/industries/construction-trades"]);
  const route = read(ROUTE);
  assert.match(route, /export const revalidate = 60;/);
  assert.match(route, /return allIndustries\(\)\.map\(\(\{ slug \}\) => \(\{ slug \}\)\);/);
  assert.match(route, /if \(!page\) return redirectOrNotFound\(`\/industries\/\$\{slug\}`, \{ notFoundIfUnreachable: true \}\);/);
  // The hub exists only while an industry does.
  assert.match(read(HUB_ROUTE), /if \(allIndustries\(\)\.length === 0\) notFound\(\);/);
});

test("the path at the top and the BreadcrumbList match, after Home", () => {
  const parts = industryPathParts("coffee-tea", "Coffee and tea");
  assert.equal(parts.map((p) => p.name).join(" / "), "Industries / Coffee and tea");
  assert.deepEqual(parts.map((p) => p.current), [false, true]);
  assert.deepEqual(breadcrumbItems(parts), [
    { name: "Home", url: "https://studios.houseofsingh.com" },
    { name: "Industries", url: "https://studios.houseofsingh.com/industries" },
    { name: "Coffee and tea", url: "https://studios.houseofsingh.com/industries/coffee-tea" },
  ]);
  assert.match(read(ROUTE), /<BreadcrumbSchema items=\{breadcrumbItems\(industryPathParts\(slug, page\.name\)\)\} \/>/);
  assert.match(read("src/components/industries/IndustryPage.tsx"), /<ServicePath parts=\{industryPathParts\(slug, page\.name\)\} \/>/);
  assert.match(read(HUB_ROUTE), /<BreadcrumbSchema items=\{\[\{ name: "Home", url: SITE \}, \{ name: "Industries", url: URL \}\]\} \/>/);
});

test("the page: related services resolve, labels unnumbered, Next to Work, Plan your project with its placement", () => {
  assert.deepEqual(relatedService("/services/brand-identity/packaging-design")?.name, "Packaging design");
  assert.deepEqual(relatedService("/services/digital-design")?.name, "Digital design");
  assert.equal(relatedService("/services/brand-identity/rebranding"), null, "never a page that does not exist");
  assert.equal(relatedService("/work"), null);
  const page = read("src/components/industries/IndustryPage.tsx");
  assert.match(page, /<ServiceMoreLinks label="\(Related services\)" links=\{services\} \/>/);
  assert.match(page, /\(Related work\)/);
  assert.match(page, /<ServiceQuestions faqs=\{page\.faqs\} \/>/);
  assert.match(page, /startHref\(page\.placement as EntryPlacement, page\.plannerService\)/);
  assert.match(page, /<NextPageLink current=\{`\/industries\/\$\{slug\}`\} \/>/);
  assert.match(read("src/components/layout/NextPageLink.tsx"), /if \(pathname === "\/industries" \|\| pathname\.startsWith\("\/industries\/"\)\) return \{ name: "Work", href: "\/work" \};/);
  assert.equal(parsePlacement("industry_coffee-tea"), "industry_coffee-tea");
  for (const slug of ["dental-clinics", "law-firms", "construction-trades"]) assert.equal(parsePlacement(`industry_${slug}`), `industry_${slug}`);
  assert.equal(parsePlacement("industry_bakeries"), "direct", "accepted only while the page exists");
  assert.deepEqual(industryPlacements(FIXTURE_INDEX), ["industry_bakeries", "industry_coffee-roasters", "industry_jewellers"]);
});

test("the hub: its description names every live industry; one row per live industry", () => {
  // The description names each live industry, by its name or the short word chosen for it here (owner
  // approved copy, Dec 2026). A new industry fails until it is named or given a word.
  const HUB_WORDS: Record<string, string> = {
    "restaurants-cafes": "restaurants",
    "ice-cream-gelato": "gelato",
    "clothing-apparel": "apparel",
    "beauty-cosmetics": "beauty",
    "construction-trades": "trades",
  };
  for (const { slug, page } of allIndustries()) {
    const word = (HUB_WORDS[slug] ?? page.name).toLowerCase();
    assert.ok(HUB.description.toLowerCase().includes(word), page.name);
  }
  assert.equal(HUB.title, "Industries | House of Singh Studios");
  assert.equal(HUB.h1, "Branding by industry");
  assert.match(read(HUB_ROUTE), /<IndustryRows groups=\{groups\} size="hub" \/>/);
});

test("sitemap and llms.txt list only the industries that exist", () => {
  const sitemap = read("src/lib/sitemap.ts");
  assert.match(sitemap, /if \(industries\.length\) add\("\/industries", staticLastmod\("\/industries"\)\);/);
  assert.match(sitemap, /industries\.forEach\(\(\{ path \}\) => add\(path, staticLastmod\(path\)\)\);/);
  const lines = buildLlmsTxt([]).split("\n");
  const group = lines.indexOf("## Industries");
  assert.ok(group > lines.indexOf("## Services") && group < lines.indexOf("## Tools"));
  assert.equal(lines[group + 2], "- [Coffee and tea branding for roasters and tea companies](https://studios.houseofsingh.com/industries/coffee-tea): Coffee branding and tea branding for roasters and tea companies: logo, bags, cartons and online store, designed as one system. Toronto design studio.");
  assert.doesNotMatch(buildLlmsTxt([], SERVICE_SUBPAGES, {}), /## Industries/, "no group without a page");
});

test("links in: By industry on the sub pages that fit each industry, no longer on /services", () => {
  assert.deepEqual(liveIndustries().map((i) => i.name), ["Coffee and tea", "Restaurants and cafés", "Ice cream and gelato", "Jewellery", "Clothing and apparel", "Beauty and cosmetics", "Dental clinics", "Law firms", "Construction and trades"]);
  assert.deepEqual(liveIndustries(["bakeries"]), [], "only industries that exist");
  // Owner approved, 9 Dec 2026: every industry named here is live, so no link points at a missing page.
  assert.deepEqual(SERVICE_SUBPAGES["brand-identity"]["logo-design"].industries, ["restaurants-cafes", "jewellery", "beauty-cosmetics", "ice-cream-gelato", "clothing-apparel"]);
  assert.deepEqual(SERVICE_SUBPAGES["brand-identity"]["packaging-design"].industries, ["coffee-tea", "jewellery", "beauty-cosmetics", "ice-cream-gelato", "clothing-apparel"]);
  assert.deepEqual(SERVICE_SUBPAGES["brand-identity"]["menu-design"].industries, ["restaurants-cafes"]);
  assert.deepEqual(SERVICE_SUBPAGES["brand-identity"]["brand-guidelines"].industries, ["restaurants-cafes", "beauty-cosmetics"]);
  for (const pillar of Object.values(SERVICE_SUBPAGES)) for (const sub of Object.values(pillar)) for (const slug of sub.industries ?? []) assert.ok(INDUSTRIES[slug], `${slug} is live`);
  assert.deepEqual(SERVICE_SUBPAGES["visual-media"]["product-photography"].industries, ["coffee-tea"]);
  const services = read("src/app/(site)/services/page.tsx");
  // /services no longer carries the line (Dec 2026): its (Industries) section replaces it from three pages.
  assert.doesNotMatch(services, /IndustryLine/);
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /<IndustryLine slugs=\{page\.industries \?\? \[\]\} \/>/);
  const line = read("src/components/industries/IndustryLine.tsx");
  assert.match(line, /if \(links\.length === 0\) return null;/);
  assert.match(line, /<span className="ind-line-label">By industry:<\/span>/);
  // Never in the header (owner decision, Dec 2026): not among the header's pages, and the header names
  // no industries list. The footer and the drawer's second group show it from three live pages.
  assert.ok(!SITE_LINKS.some((link) => /industries/i.test(link.href)));
  assert.doesNotMatch(read("src/components/layout/Header.tsx"), /industries/i);
});
