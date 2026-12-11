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
import { BUSINESS_TYPES } from "@/lib/work-index";
import { plainText } from "@/lib/inline-links";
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
    // A valid business type and a link phrase; the work link is derived from the type.
    assert.ok(BUSINESS_TYPES.some((t) => t.id === page.businessType), `${path}: businessType ${page.businessType}`);
    assert.ok(page.linkPhrase && page.linkPhrase === page.linkPhrase.toLowerCase() && !/[.]$/.test(page.linkPhrase), `${path}: linkPhrase`);
    const work = industryWorkLink(page);
    assert.equal(work.href, `/work?for=${page.businessType}`, path);
    // House style: no dashes, no banned words, Canadian spelling, no price of the studio's own, and
    // dollar figures only in an answer to a cost question (market ranges from our Insights guides).
    const sectionText = page.sections.flatMap((s) => [s.heading, s.body ?? "", ...(s.list ?? []), s.after ?? ""]).map(plainText);
    const prose = [page.name, page.title, page.description, page.h1, page.opening, work.label, page.linkPhrase, ...sectionText];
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
  assert.deepEqual([...INDUSTRY_INDEX], ["coffee-tea", "restaurants-cafes", "ice-cream-gelato", "jewellery", "clothing-apparel", "beauty-cosmetics"]);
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
  // Batch 2 (owner approved copy, 9 Dec 2026, word for word).
  const batch = (slug: string) => INDUSTRIES[slug];
  assert.deepEqual(
    ["restaurants-cafes", "jewellery", "beauty-cosmetics"].map((s) => [batch(s).title, batch(s).h1, batch(s).plannerService, batch(s).placement, batch(s).businessType, batch(s).linkPhrase]),
    [
      ["Restaurant and Café Branding | House of Singh Studios", "Branding for restaurants, cafés and bakeries", "identity", "industry_restaurants-cafes", "food-and-drink", "restaurants, cafés and bakeries"],
      ["Jewellery Branding and Packaging | House of Singh Studios", "Branding and packaging for jewellery brands", "identity", "industry_jewellery", "fashion-and-jewellery", "jewellery brands"],
      ["Beauty and Cosmetic Branding | House of Singh Studios", "Branding and packaging for beauty, skincare and fragrance brands", "packaging", "industry_beauty-cosmetics", "beauty-and-fragrance", "beauty, skincare and fragrance brands"],
    ]
  );
  assert.deepEqual(batch("restaurants-cafes").caseStudies, ["bruno-bakehouse", "the-floreans"]);
  assert.deepEqual(batch("jewellery").caseStudies, ["trilokchand-jewellers"]);
  assert.deepEqual(batch("beauty-cosmetics").caseStudies, ["three"]);
  assert.deepEqual(batch("restaurants-cafes").services, ["/services/brand-identity/menu-design", "/services/brand-identity/logo-design", "/services/brand-identity", "/services/creative-strategy"]);
  assert.deepEqual(batch("jewellery").services, ["/services/brand-identity/logo-design", "/services/brand-identity/packaging-design", "/services/brand-identity", "/services/visual-media/product-photography"]);
  assert.deepEqual(batch("beauty-cosmetics").services, ["/services/brand-identity/packaging-design", "/services/brand-identity", "/services/brand-identity/brand-guidelines", "/services/visual-media/product-photography"]);
  // Batch 3 (owner approved copy, 10 Dec 2026, word for word).
  const gelato = batch("ice-cream-gelato");
  assert.deepEqual(
    [gelato.name, gelato.title, gelato.h1, gelato.plannerService, gelato.placement, gelato.businessType, gelato.linkPhrase],
    ["Ice cream and gelato", "Ice Cream and Gelato Branding | House of Singh Studios", "Branding and packaging for ice cream and gelato brands", "identity", "industry_ice-cream-gelato", "food-and-drink", "ice cream and gelato brands"],
  );
  assert.equal(gelato.description, "Branding, packaging and signage for ice cream and gelato shops, built as one system. Work for Lenta Gelato. Toronto design studio.");
  assert.deepEqual(gelato.caseStudies, ["lenta-gelato"]);
  assert.deepEqual(gelato.services, ["/services/brand-identity/packaging-design", "/services/brand-identity/logo-design", "/services/brand-identity/brand-guidelines", "/services/brand-identity"]);
  assert.deepEqual(gelato.insights, ["packaging-design-cost-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-trends-2027"]);
  assert.deepEqual(gelato.sections.map((s) => s.heading), [
    "Customers choose at the counter",
    "Packaging that works in the freezer and the hand",
    "A name and a mark people remember",
    "What we design for ice cream and gelato brands",
    "Ready before opening day",
  ]);
  assert.equal(gelato.faqs.length, 5);
  // Batch 4 (owner approved copy, 11 Dec 2026, word for word).
  const clothing = batch("clothing-apparel");
  assert.deepEqual(
    [clothing.name, clothing.title, clothing.h1, clothing.plannerService, clothing.placement, clothing.businessType, clothing.linkPhrase],
    ["Clothing and apparel", "Clothing and Streetwear Branding | House of Singh Studios", "Branding, labels and packaging for clothing brands", "identity", "industry_clothing-apparel", "fashion-and-jewellery", "clothing and streetwear brands"],
  );
  assert.equal(clothing.description, "Branding, labels, packaging and online stores for clothing and streetwear brands, built as one system. Work for KERMOK. Toronto design studio.");
  assert.deepEqual(clothing.caseStudies, ["kermok"]);
  assert.deepEqual(clothing.services, ["/services/brand-identity/logo-design", "/services/brand-identity/packaging-design", "/services/digital-design", "/services/brand-identity"]);
  assert.deepEqual(clothing.insights, ["how-to-name-a-business-in-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada"]);
  assert.deepEqual(clothing.sections.map((s) => s.heading), [
    "The label carries the brand",
    "A clothing brand logo built for fabric and screens",
    "The box is the first store",
    "What we design for clothing brands",
    "Ready before the first drop",
  ]);
  assert.equal(clothing.faqs.length, 5);
  const LASTMOD: Record<string, string> = { "/industries/coffee-tea": "2026-12-08", "/industries/ice-cream-gelato": "2026-12-10", "/industries/clothing-apparel": "2026-12-11" };
  for (const { path } of allIndustries()) assert.equal(STATIC_LASTMOD[path], LASTMOD[path] ?? "2026-12-09", `${path}: lastmod`);
  assert.equal(STATIC_LASTMOD["/industries"], "2026-12-11");
  assert.equal(HUB.description, "Branding and packaging for the industries we know from client work: coffee and tea, restaurants and cafés, ice cream and gelato, clothing and apparel, jewellery, and beauty and cosmetics.");
});

test("an industry page exists only from its entry; anything else is the 404", () => {
  assert.equal(industry("bakeries", FIXTURE)?.h1, "Branding for bakeries");
  assert.equal(industry("bakeries"), undefined, "the fixture never ships");
  assert.equal(industry("constructor"), undefined, "no inherited keys");
  assert.deepEqual(allIndustries().map((i) => i.path), ["/industries/coffee-tea", "/industries/restaurants-cafes", "/industries/ice-cream-gelato", "/industries/jewellery", "/industries/clothing-apparel", "/industries/beauty-cosmetics"]);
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
  assert.equal(parsePlacement("industry_bakeries"), "direct", "accepted only while the page exists");
  assert.deepEqual(industryPlacements(FIXTURE_INDEX), ["industry_bakeries", "industry_coffee-roasters", "industry_jewellers"]);
});

test("the hub: its description names every live industry; one row per live industry", () => {
  for (const { page } of allIndustries()) assert.ok(HUB.description.toLowerCase().includes(page.name.toLowerCase()), page.name);
  assert.equal(HUB.title, "Industries | House of Singh Studios");
  assert.equal(HUB.h1, "Industries we know from the inside");
  assert.match(read(HUB_ROUTE), /<IndustryRows groups=\{groups\} size="hub" \/>/);
});

test("sitemap and llms.txt list only the industries that exist", () => {
  const sitemap = read("src/app/sitemap.ts");
  assert.match(sitemap, /if \(industries\.length\) add\("\/industries", staticLastmod\("\/industries"\)\);/);
  assert.match(sitemap, /industries\.forEach\(\(\{ path \}\) => add\(path, staticLastmod\(path\)\)\);/);
  const lines = buildLlmsTxt([]).split("\n");
  const group = lines.indexOf("## Industries");
  assert.ok(group > lines.indexOf("## Services") && group < lines.indexOf("## Tools"));
  assert.equal(lines[group + 2], "- [Branding and packaging for coffee and tea brands](https://studios.houseofsingh.com/industries/coffee-tea): Branding, packaging and websites for coffee roasters and tea companies, built as one system. Work for Kave and Tairn and Co. Toronto design studio.");
  assert.doesNotMatch(buildLlmsTxt([], SERVICE_SUBPAGES, {}), /## Industries/, "no group without a page");
});

test("links in: By industry on the sub pages that fit each industry, no longer on /services", () => {
  assert.deepEqual(liveIndustries().map((i) => i.name), ["Coffee and tea", "Restaurants and cafés", "Ice cream and gelato", "Jewellery", "Clothing and apparel", "Beauty and cosmetics"]);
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
