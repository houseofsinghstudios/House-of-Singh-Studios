// Industries in context (owner approved on the canvas, 9 Dec 2026): the taxonomy (businessType,
// linkPhrase, linkedFrom), the (Industries) section on /services and the footer link from
// INDUSTRY_SECTION_MIN pages, the hub's groups from INDUSTRY_GROUP_MIN, the invitation row's
// "(Your market)" links, the case study's Industry row, the article's Related industries, and the rule
// that an industry shows only its own client and Commons case studies. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  INDUSTRIES,
  allIndustries,
  industriesForArticle,
  industriesForCaseStudy,
  industryGroups,
  industryLinks,
  industryProjects,
  industryWorkLink,
  type Industries,
} from "@/data/industries";
import { INDUSTRY_GROUP_MIN, INDUSTRY_SECTION_MIN, showIndustrySection } from "@/data/industry-index";
import { caseStudyCount, industryRowGroups, industryRows } from "@/lib/industry-rows";
import { BUSINESS_TYPE_DEFAULTS, marketFor } from "@/lib/work-index";
import { FIXTURE } from "./fixtures/industries";

const read = (f: string) => readFileSync(f, "utf8");
const pick = (keys: string[]): Industries => Object.fromEntries(keys.map((k) => [k, FIXTURE[k]]));

test("taxonomy: every entry has a valid business type and a link phrase; the work link is derived", () => {
  for (const data of [INDUSTRIES, FIXTURE]) {
    for (const { slug, page } of allIndustries(data)) {
      // A market without client work has a hub group instead (11 Dec 2026).
      assert.ok(BUSINESS_TYPE_DEFAULTS.some((t) => t.id === page.businessType) || (!page.businessType && Boolean(page.hubGroup)), `${slug}: ${page.businessType}`);
      assert.ok(page.linkPhrase.length > 0 && page.linkPhrase === page.linkPhrase.toLowerCase(), `${slug}: linkPhrase`);
      assert.ok(Array.isArray(page.linkedFrom), slug);
      assert.ok(!("work" in page), `${slug}: the work link is derived, never stored`);
    }
  }
  assert.deepEqual(industryWorkLink(INDUSTRIES["coffee-tea"]), { label: "All food and drink work", href: "/work?for=food-and-drink" });
  assert.deepEqual(industryWorkLink(FIXTURE.jewellers), { label: "All fashion and jewellery work", href: "/work?for=fashion-and-jewellery" });
});

test("thresholds: the section and the footer link from three live pages, hub groups from two in one type", () => {
  assert.equal(INDUSTRY_SECTION_MIN, 3);
  assert.equal(INDUSTRY_GROUP_MIN, 2);
  assert.deepEqual([1, 2, 3, 4].map((n) => showIndustrySection(n)), [false, false, true, true]);
  assert.equal(showIndustrySection(), true, "four pages are live (9 Dec 2026): the section and the footer link show");
  assert.match(read("src/components/industries/IndustriesSection.tsx"), /if \(!showIndustrySection\(rows\.length\)\) return null;/);
  // The footer's Studio column and the drawer's second group read one rule (industriesLinks, site-links.ts).
  assert.match(read("src/components/layout/site-links.ts"), /industriesLinks = \(\) => \(showIndustrySection\(\) \? \[INDUSTRIES_LINK\] : \[\]\)/);
  assert.match(read("src/components/layout/Footer.tsx"), /\{ label: "Services", href: "\/services" \},\s*\.\.\.industriesLinks\(\),\s*\{ label: "Work"/);
  assert.doesNotMatch(read("src/components/layout/site-links.ts"), /@\/data\/industries"/);
  // The footer runs in the browser: it reads the slugs only index, never the copy.
  assert.doesNotMatch(read("src/components/layout/Footer.tsx"), /@\/data\/industries"/);
});

test("hub groups: flat with one or two types of one page each, by business type once one type holds two", () => {
  // Live (16 Dec 2026): Food and drink holds three pages and Fashion and jewellery two, so the hub
  // groups, in BUSINESS_TYPE_DEFAULTS order (dental clinics under Health and wellness, the last type,
  // since Oradelle Dentistry), then the hub only groups of the markets without client work.
  assert.deepEqual(industryGroups(INDUSTRY_GROUP_MIN).map((g) => [g.id, g.label, g.items.map((i) => i.slug)]), [
    ["food-and-drink", "Food and drink", ["coffee-tea", "restaurants-cafes", "ice-cream-gelato"]],
    ["beauty-and-fragrance", "Beauty and fragrance", ["beauty-cosmetics"]],
    ["fashion-and-jewellery", "Fashion and jewellery", ["jewellery", "clothing-apparel"]],
    ["health-and-wellness", "Health and wellness", ["dental-clinics"]],
    ["professional-services", "Professional services", ["law-firms"]],
    ["construction-and-trades", "Construction and trades", ["construction-trades"]],
  ], "live: grouped");
  assert.deepEqual(industryGroups(INDUSTRY_GROUP_MIN, pick(["bakeries"])).map((g) => g.label), [null], "one page");
  assert.deepEqual(industryGroups(INDUSTRY_GROUP_MIN, pick(["bakeries", "jewellers"])).map((g) => g.label), [null], "two pages, two types");
  const three = industryGroups(INDUSTRY_GROUP_MIN, FIXTURE);
  assert.deepEqual(three.map((g) => [g.label, g.items.map((i) => i.slug)]), [
    ["Food and drink", ["bakeries", "coffee-roasters"]],
    ["Fashion and jewellery", ["jewellers"]],
  ], "in BUSINESS_TYPE_DEFAULTS order");
  const head = read("src/components/industries/IndustryRows.tsx");
  assert.match(head, /\{group\.label\} <span className="ind-group-count">\(\{String\(group\.rows\.length\)\.padStart\(2, "0"\)\}\)<\/span>/);
});

test("an industry shows only its own case studies, client and Commons work, in its order", () => {
  const projects = [
    { slug: "tairn-and-co", projectType: "client", image: "t.jpg" },
    { slug: "kave", projectType: "client", image: "k.jpg" },
    { slug: "trilokchand-jewellers", projectType: "client", image: "j.jpg" },
    { slug: "bruno-bakehouse", projectType: "exploration", image: "b.jpg" },
    { slug: "the-floreans", projectType: "commons", image: "f.jpg" },
  ];
  assert.deepEqual(industryProjects(FIXTURE["coffee-roasters"], projects).map((p) => p.slug), ["kave", "tairn-and-co"], "its order");
  assert.deepEqual(industryProjects(FIXTURE.bakeries, projects).map((p) => p.slug), ["the-floreans"], "no exploration");
  const rows = industryRows(projects, FIXTURE);
  assert.deepEqual(rows.map((r) => [r.slug, r.thumbs, r.count]), [
    ["bakeries", ["f.jpg"], 1],
    ["coffee-roasters", ["k.jpg", "t.jpg"], 2],
    ["jewellers", ["j.jpg"], 1],
  ], "thumbnails and counts from each industry's own list only");
  assert.deepEqual(industryRowGroups(projects, FIXTURE).map((g) => g.rows.length), [2, 1]);
  assert.equal(caseStudyCount(1), "1 case study");
  assert.equal(caseStudyCount(2), "2 case studies");
  assert.match(read("src/app/(site)/industries/[slug]/page.tsx"), /const projects = industryProjects<ServiceProject>\(page, Object\.values\(grouped\)\.flat\(\)\);/);
});

test("/services: the line is gone; the (Industries) section after the blocks, before the questions", () => {
  const page = read("src/app/(site)/services/page.tsx");
  assert.doesNotMatch(page, /IndustryLine/);
  const section = page.indexOf("<IndustriesSection");
  assert.ok(section > page.indexOf("<ServiceBlocks") && section < page.indexOf("<ServiceQuestions"));
  const comp = read("src/components/industries/IndustriesSection.tsx");
  assert.match(comp, /INDUSTRIES_HEADING = "Branding by industry\."/);
  // The line is the hub's own intro, imported, never retyped (the old "only where we have done real
  // client work" line stopped being true on 11 Dec 2026).
  assert.match(comp, /export const INDUSTRIES_LINE = HUB\.intro;/);
  assert.match(comp, /import \{ HUB \} from "@\/data\/industries";/);
  assert.doesNotMatch(comp, /only where we have done real client work/);
  assert.match(comp, /\(Industries\)/);
  assert.match(comp, /<IntentLink href="\/industries" className="ind-all-link">All industries<\/IntentLink>/);
  // Thumbnails: decorative, lazy, through the Sanity loader at 48 by 36; none on phones.
  const rows = read("src/components/industries/IndustryRows.tsx");
  assert.match(rows, /<span className="ind-row-thumbs" aria-hidden="true">/);
  assert.match(rows, /<Image key=\{src\} src=\{src\} alt="" width=\{48\} height=\{36\} sizes="48px" loading="lazy"/);
  const css = read("src/components/industries/industry-rows.css");
  assert.match(css.slice(css.indexOf("@media (max-width: 1080px)")), /\.ind-row-thumbs \{\s*display: none;/);
  assert.match(css, /@media \(hover: hover\) and \(min-width: 1081px\) \{\s*\.ind-row:hover::before \{\s*opacity: 1;/);
});

test("invitation row: (Your market) for the chosen business type only; the island gets no copy", () => {
  const links = industryLinks(FIXTURE);
  assert.deepEqual(Object.keys(links[0]).sort(), ["businessType", "linkPhrase", "slug"], "slugs and link words only");
  assert.deepEqual(marketFor(links, "food-and-drink").map((l) => l.slug), ["bakeries", "coffee-roasters"]);
  assert.deepEqual(marketFor(links, "events"), [], "a type without a page");
  assert.deepEqual(marketFor(links, undefined), [], "a discipline only");
  for (const f of ["WorkRows", "WorkIndex"]) {
    const src = read(`src/components/work/index/${f}.tsx`);
    assert.doesNotMatch(src, /import \{[^}]*\} from "@\/data\/industries"/, `${f}: type imports only`);
  }
  // The invitation row is shared by the Index and the Grid (WorkInvite, since Dec 2026); the homepage's
  // market links live in (02) Your market since 16 Dec 2026.
  const invite = read("src/components/work/index/WorkInvite.tsx");
  assert.match(invite, /<p className="editorial-label wi-market-label">\(Your market\)<\/p>/);
  assert.match(invite, /<span className="wi-market-text">How we work with \{m\.linkPhrase\}<\/span>/);
  assert.match(invite, /track\("industry_link_click", \{ industry: m\.slug, from: "work" \}\)/);
  assert.match(invite, /<Market market=\{market\} \/>/);
  assert.match(read("src/components/work/index/WorkRows.tsx"), /<Invite question=\{question\} market=\{market\} \/>/);
  assert.match(read("src/components/work/index/WorkGrid.tsx"), /<Invite question=\{question\} market=\{market\} \/>/);
  assert.match(read("src/app/(site)/work/page.tsx"), /const industries = industryLinks\(\);/);
  assert.match(read("src/components/homepage/your-market/market-links.tsx"), /track\("industry_link_click", \{ industry, from: "home" \}\)/);
  assert.match(read("src/components/homepage/your-market/YourMarketPanel.tsx"), /<MarketIndustryLink industry=\{market\.slug\}>/);
  const css = read("src/components/work/index/work-index.css");
  assert.match(css, /@media \(max-width: 1080px\) \{\s*\.wi-market-links \{\s*gap: 0;\s*\}\s*\.wi-market-link \{\s*display: block;\s*padding: 11px 0;/);
  // The underline follows the words onto every line, never the box (a long phrase wraps).
  assert.match(css, /\.wi-market-text \{[^}]*background-size: 100% 1px;[^}]*box-decoration-break: clone;/);
  assert.doesNotMatch(css, /\.wi-market-link::after/);
});

test("case study: Industry right after Client for a case study an industry lists, linked and tracked", () => {
  assert.deepEqual(industriesForCaseStudy("kave"), [{ slug: "coffee-tea", name: "Coffee and tea", path: "/industries/coffee-tea" }]);
  assert.deepEqual(industriesForCaseStudy("bruno-bakehouse").map((i) => i.slug), ["restaurants-cafes"]);
  assert.deepEqual(industriesForCaseStudy("the-floreans").map((i) => i.slug), ["restaurants-cafes"]);
  assert.deepEqual(industriesForCaseStudy("trilokchand-jewellers").map((i) => i.slug), ["jewellery"]);
  assert.deepEqual(industriesForCaseStudy("three"), [{ slug: "beauty-cosmetics", name: "Beauty and cosmetics", path: "/industries/beauty-cosmetics" }]);
  assert.deepEqual(industriesForCaseStudy("kermok"), [{ slug: "clothing-apparel", name: "Clothing and apparel", path: "/industries/clothing-apparel" }]);
  assert.deepEqual(industriesForCaseStudy("lenta-gelato"), [{ slug: "ice-cream-gelato", name: "Ice cream and gelato", path: "/industries/ice-cream-gelato" }]);
  assert.deepEqual(industriesForCaseStudy("christmas-carnival"), [], "no industry lists it");
  assert.deepEqual(industriesForCaseStudy("kave", FIXTURE).map((i) => i.slug), ["coffee-roasters"]);
  // The meta rows are built in caseMetaItems (since the Studio Associates surfaces, Dec 2026).
  const tpl = read("src/components/casestudy/caseMetaItems.tsx");
  assert.ok(tpl.indexOf('label: "Client"') < tpl.indexOf('label: "Industry"') && tpl.indexOf('label: "Industry"') < tpl.indexOf('label: "Service"'));
  assert.match(read("src/components/industries/IndustryMetaLink.tsx"), /track\("industry_link_click", \{ industry: slug, from: "case_study" \}\)/);
  const cs = read("src/components/casestudy/case-study.css");
  assert.match(cs, /\.cs-meta-link \{[^}]*text-decoration-color: var\(--text-muted\);\s*text-underline-offset: 0\.16em;/);
  // Tap area: 24px at every width, 44px at 1080px and below (vertical padding on an inline link).
  assert.match(cs, /\.cs-meta-link \{\s*padding: 4px 0;/);
  assert.match(cs, /@media \(max-width: 1080px\) \{\s*\.cs-meta-link \{\s*padding: 14px 0;/);
});

test("articles: Related industries under Related services, for the owner approved articles", () => {
  assert.deepEqual(INDUSTRIES["coffee-tea"].linkedFrom, [
    "packaging-design-cost-canada",
    "packaging-design-trends-2027",
    "2027-packaging-deadlines-canada",
    "made-in-canada-vs-product-of-canada-branding",
    "green-claims-packaging-canada-2026",
    "bill-96-packaging-signage-design-guide",
  ]);
  assert.deepEqual(industriesForArticle("brand-photography-toronto-cost"), [], "not approved");
  // Batch 2 (owner approved, 9 Dec 2026).
  assert.deepEqual(INDUSTRIES["restaurants-cafes"].linkedFrom, ["how-much-does-a-logo-cost-in-canada", "logo-vs-brand-kit-vs-brand-identity", "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough"]);
  assert.deepEqual(INDUSTRIES.jewellery.linkedFrom, ["packaging-design-cost-canada", "packaging-design-trends-2027", "brand-colour-meanings"]);
  assert.deepEqual(INDUSTRIES["beauty-cosmetics"].linkedFrom, ["green-claims-packaging-canada-2026", "bill-96-packaging-signage-design-guide", "packaging-design-trends-2027"]);
  // Batch 3 (owner approved, 10 Dec 2026).
  assert.deepEqual(INDUSTRIES["ice-cream-gelato"].linkedFrom, ["packaging-design-cost-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-trends-2027"]);
  // An article several pages name lists them in page order.
  // Batch 4 (owner approved, 11 Dec 2026).
  assert.deepEqual(INDUSTRIES["clothing-apparel"].linkedFrom, ["how-to-name-a-business-in-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada"]);
  assert.deepEqual(industriesForArticle("packaging-design-cost-canada").map((i) => i.name), ["Coffee and tea", "Ice cream and gelato", "Jewellery", "Clothing and apparel"]);
  assert.deepEqual(industriesForArticle("packaging-design-trends-2027").map((i) => i.name), ["Coffee and tea", "Ice cream and gelato", "Jewellery", "Beauty and cosmetics"]);
  assert.deepEqual(industriesForArticle("how-much-does-a-logo-cost-in-canada").map((i) => i.name), ["Restaurants and cafés", "Ice cream and gelato", "Clothing and apparel"]);
  assert.deepEqual(industriesForArticle("how-to-name-a-business-in-canada").map((i) => i.name), ["Clothing and apparel"]);
  // Each market's own Insights guide (owner decision, 17 Dec 2026; the guides published 17 Dec 2026).
  assert.deepEqual(INDUSTRIES["dental-clinics"].linkedFrom, ["dental-clinic-branding-ontario-2027"]);
  assert.deepEqual(INDUSTRIES["law-firms"].linkedFrom, ["law-firm-branding-ontario-2027"]);
  assert.deepEqual(INDUSTRIES["construction-trades"].linkedFrom, ["construction-trades-branding-ontario"]);
  assert.deepEqual(industriesForArticle("dental-clinic-branding-ontario-2027").map((i) => i.name), ["Dental clinics"]);
  assert.deepEqual(industriesForArticle("law-firm-branding-ontario-2027").map((i) => i.name), ["Law firms"]);
  assert.deepEqual(industriesForArticle("construction-trades-branding-ontario").map((i) => i.name), ["Construction and trades"]);
  const mod = read("src/components/insights/RelatedWork.tsx");
  assert.ok(mod.indexOf(">Related services<") > 0 && mod.indexOf(">Related services<") < mod.indexOf(">Related industries<"));
  assert.match(read("src/app/(site)/insights/[slug]/page.tsx"), /industries=\{industriesForArticle\(post\.slug\.current\)\.map/);
});

// Markets without client work (owner decision, 11 Dec 2026): law firms, construction and trades
// (dental clinics left the group on 16 Dec 2026, with Oradelle Dentistry). No case studies, no Related work or work link, no thumbnails or count in their rows, no
// /work business type and no "(Your market)" link, and nothing on the page names a client. linkedFrom
// may name only the market's own Insights guide (owner decision, 17 Dec 2026).
test("markets without client work: no case studies, no work link, no /work type, no client named", () => {
  const WITHOUT = ["law-firms", "construction-trades"];
  const OWN_GUIDE: Record<string, string> = { "law-firms": "law-firm-branding-ontario-2027", "construction-trades": "construction-trades-branding-ontario" };
  assert.deepEqual(allIndustries().filter(({ page }) => page.caseStudies.length === 0).map((i) => i.slug), WITHOUT);
  for (const slug of WITHOUT) {
    const page = INDUSTRIES[slug];
    assert.equal(page.businessType, undefined, slug);
    assert.deepEqual(page.linkedFrom, [OWN_GUIDE[slug]], `${slug}: only its own guide`);
    assert.equal(industryWorkLink(page), null, `${slug}: no "All <type> work" link`);
    const text = [page.title, page.description, page.h1, page.opening, ...page.sections.flatMap((s) => [s.heading, s.body ?? "", ...(s.list ?? []), s.after ?? ""]), ...page.faqs.flatMap((f) => [f.question, f.answer])].join(" ");
    assert.doesNotMatch(text, /Kave|Tairn|Bruno Bakehouse|Floreans|Lenta|Trilokchand|KERMOK|THREE|Christmas Carnival|TEDx|\/work\//, `${slug}: names no client`);
    for (const cs of ["kave", "three", "kermok"]) assert.ok(!industriesForCaseStudy(cs).some((i) => i.slug === slug), `${slug}: in no case study's Industry row`);
  }
  // The rows: no thumbnails and no count, even when projects exist.
  const projects = [{ slug: "kave", projectType: "client", image: "/a.jpg" }, { slug: "three", projectType: "client", image: "/b.jpg" }];
  for (const row of industryRows(projects).filter((r) => WITHOUT.includes(r.slug))) assert.deepEqual([row.thumbs, row.count], [[], 0], row.slug);
  assert.match(read("src/components/industries/IndustryRows.tsx"), /\{row\.count > 0 && <span className="ind-row-count">\{caseStudyCount\(row\.count\)\}<\/span>\}/);
  // The page: Related work only with projects, the work link only with a business type.
  const pageSrc = read("src/components/industries/IndustryPage.tsx");
  assert.match(pageSrc, /\{projects\.length > 0 && \(/);
  assert.match(pageSrc, /\{workLink && \(/);
  // /work and the homepage: no "(Your market)" link, and no new business type.
  assert.deepEqual(industryLinks().map((l) => l.slug), ["coffee-tea", "restaurants-cafes", "ice-cream-gelato", "jewellery", "clothing-apparel", "beauty-cosmetics", "dental-clinics"]);
  for (const t of BUSINESS_TYPE_DEFAULTS) assert.ok(marketFor(industryLinks(), t.id).every((l) => !WITHOUT.includes(l.slug)), t.id);
  assert.deepEqual(BUSINESS_TYPE_DEFAULTS.map((t) => t.id), ["food-and-drink", "events", "beauty-and-fragrance", "fashion-and-jewellery", "home-and-lifestyle", "health-and-wellness"]);
});

// Dental clinics has client work since 16 Dec 2026: Oradelle Dentistry (client, Health and wellness).
test("dental clinics: Oradelle Dentistry, Health and wellness", () => {
  const page = INDUSTRIES["dental-clinics"];
  assert.deepEqual([page.caseStudies, page.businessType, page.hubGroup], [["oradelle-dentistry"], "health-and-wellness", undefined]);
  assert.deepEqual(industryWorkLink(page), { label: "All health and wellness work", href: "/work?for=health-and-wellness" });
  assert.deepEqual(industriesForCaseStudy("oradelle-dentistry").map((i) => i.slug), ["dental-clinics"]);
  assert.deepEqual(marketFor(industryLinks(), "health-and-wellness").map((l) => [l.slug, l.linkPhrase]), [["dental-clinics", "dental clinics"]]);
  const row = industryRows([{ slug: "oradelle-dentistry", projectType: "client", image: "/o.jpg" }]).find((r) => r.slug === "dental-clinics")!;
  assert.equal(row.count, 1);
  assert.equal(row.thumbs.length, 1);
});
