// Search Growth Plan, PR 1: room for service sub pages (/services/<pillar>/<sub>), the path at the
// top of the service pages and its BreadcrumbList, the links between levels, the sitemap and llms.txt,
// and the "branding agency" placements; since PR 2 the first two pages, logo design and packaging
// design. A fixture (tests/fixtures) stands in for a page that does not ship. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SERVICE_SUBPAGES, allSubpages, serviceSubpage, subpagesOf, type ServiceSubpages } from "@/data/service-subpages";
import { SUBPAGE_INDEX, subpagePlacements } from "@/data/service-subpage-index";
import { HUB_FAQS, HUB_LINE } from "@/data/services-hub";
import { services } from "@/data/services";
import { PILLAR_NAMES, breadcrumbItems, moreInLabel, servicePath } from "@/lib/service-path";
import { buildLlmsTxt } from "@/lib/llms";
import { STATIC_LASTMOD } from "@/lib/sitemap-dates";
import { parsePlacement } from "@/lib/project-planner/start-links";
import { SERVICE_IDS } from "@/lib/project-planner/types";
import { siteGraph } from "@/lib/site-graph";
import { plainText } from "@/lib/inline-links";
import { FIXTURE, FIXTURE_INDEX } from "./fixtures/service-subpages";

const read = (f: string) => readFileSync(f, "utf8");
const SUB_ROUTE = "src/app/(site)/services/[slug]/[sub]/page.tsx";
const PILLAR_ROUTE = "src/app/(site)/services/[slug]/page.tsx";

// The pillar pages' banned words (tests/service-pages.test.ts).
const BANNED = ["bespoke", "holistic", "transformative", "synergy", "curated", "elevated", "journey", "passionate", "cutting edge", "timeless", "visionary", "full service", "end to end", "established business", "most of our", "often work with"];

// Every rule an entry must meet, for the shipped file and the fixture alike.
function checkEntries(data: ServiceSubpages, index: Record<string, readonly string[]>) {
  const pillars = services.map((s) => s.slug);
  assert.deepEqual(Object.fromEntries(Object.entries(data).map(([p, subs]) => [p, Object.keys(subs)])), index, "the index lists exactly the entries");
  const slugs = allSubpages(data).map((s) => s.slug);
  assert.equal(new Set(slugs).size, slugs.length, "sub slugs are unique, so no two pages share a placement");
  for (const { pillar, slug, page, path } of allSubpages(data)) {
    assert.ok(pillars.includes(pillar), `${path}: under a real pillar`);
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, path);
    assert.ok(page.title.length <= 60, `${path}: title within 60 characters`);
    assert.ok(page.title.endsWith(" | House of Singh Studios"), `${path}: title ends with the studio's name`);
    assert.equal(page.placement, `sub_${slug}`, path);
    assert.ok((SERVICE_IDS as readonly string[]).includes(page.plannerService), path);
    assert.match(page.name, /^[A-Z][a-z0-9]*( [a-z0-9]+)*$/, `${path}: the name in sentence case`);
    // House style, as on the pillar pages (tests/service-pages.test.ts): no dashes, no banned words,
    // Canadian spelling, never a price of the studio's own, and dollar figures only in an answer to a
    // cost question (market ranges from our own Insights guides).
    const sectionText = page.sections.flatMap((s) => [s.heading, s.body ?? "", ...(s.list ?? []), s.after ?? ""]).map(plainText);
    const prose = [page.name, page.title, page.description, page.h1, page.opening, ...sectionText];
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
    assert.equal(page.opening.split(/(?<=\.)\s+/).length, 2, `${path}: a two sentence opening`);
  }
}

test("the shipped pages (PR 2 and PR 3) and the fixture follow the rules", () => {
  assert.deepEqual(SUBPAGE_INDEX, {
    "brand-identity": ["logo-design", "packaging-design", "menu-design", "brand-guidelines", "graphic-design"],
    "visual-media": ["product-photography"],
    "digital-design": ["ecommerce-website-design"],
  });
  // 11 Dec 2026 (owner approved copy, word for word): graphic design, last in brand identity, and
  // ecommerce website design, the first digital design sub page.
  const graphic = SERVICE_SUBPAGES["brand-identity"]["graphic-design"];
  const ecommerce = SERVICE_SUBPAGES["digital-design"]["ecommerce-website-design"];
  assert.deepEqual([graphic.name, graphic.title, graphic.h1, graphic.plannerService, graphic.placement, graphic.industries], ["Graphic design", "Graphic Designer Toronto | House of Singh Studios", "Graphic design in Toronto, led by an RGD designer", "identity", "sub_graphic-design", undefined]);
  assert.deepEqual([ecommerce.name, ecommerce.title, ecommerce.h1, ecommerce.plannerService, ecommerce.placement, ecommerce.industries], ["Ecommerce website design", "Ecommerce Website Design Toronto | House of Singh Studios", "Ecommerce website design in Toronto, built with your brand", "website", "sub_ecommerce-website-design", ["coffee-tea", "clothing-apparel"]]);
  assert.deepEqual(graphic.caseStudies, ["trilokchand-jewellers", "bruno-bakehouse", "the-floreans", "three"]);
  assert.deepEqual(ecommerce.caseStudies, ["kave", "tairn-and-co", "kermok"]);
  assert.deepEqual([graphic.sections.length, graphic.faqs.length, ecommerce.sections.length, ecommerce.faqs.length], [4, 4, 4, 4]);
  const logo = SERVICE_SUBPAGES["brand-identity"]["logo-design"];
  const packaging = SERVICE_SUBPAGES["brand-identity"]["packaging-design"];
  assert.deepEqual([logo.plannerService, logo.placement], ["identity", "sub_logo-design"]);
  assert.deepEqual([packaging.plannerService, packaging.placement], ["packaging", "sub_packaging-design"]);
  const menu = SERVICE_SUBPAGES["brand-identity"]["menu-design"];
  const guidelines = SERVICE_SUBPAGES["brand-identity"]["brand-guidelines"];
  const photo = SERVICE_SUBPAGES["visual-media"]["product-photography"];
  assert.deepEqual([menu.plannerService, menu.placement, menu.title], ["identity", "sub_menu-design", "Menu Design Toronto | House of Singh Studios"]);
  assert.deepEqual([guidelines.plannerService, guidelines.placement, guidelines.title], ["identity", "sub_brand-guidelines", "Brand Guidelines Design Toronto | House of Singh Studios"]);
  assert.deepEqual([photo.plannerService, photo.placement, photo.title], ["photo", "sub_product-photography", "Product Photography Toronto | House of Singh Studios"]);
  assert.deepEqual(menu.caseStudies, ["the-floreans", "bruno-bakehouse"]);
  assert.deepEqual(guidelines.caseStudies, ["three", "the-floreans"]);
  assert.deepEqual(photo.caseStudies, ["tairn-and-co"]);
  assert.deepEqual(logo.caseStudies, ["trilokchand-jewellers", "bruno-bakehouse", "the-floreans", "three"]);
  assert.deepEqual(packaging.caseStudies, ["kave", "tairn-and-co", "three", "trilokchand-jewellers"]);
  assert.equal(logo.title, "Logo Design Toronto | House of Singh Studios");
  assert.equal(packaging.title, "Packaging Design Toronto | House of Singh Studios");
  checkEntries(SERVICE_SUBPAGES, SUBPAGE_INDEX);
  checkEntries(FIXTURE, FIXTURE_INDEX);
  // Each sub page that ships has its own date in the sitemap's map.
  for (const { path } of allSubpages()) assert.ok(STATIC_LASTMOD[path], `${path}: lastmod`);
});

test("a sub page exists only from its entry; anything else is the 404", () => {
  assert.equal(serviceSubpage("brand-identity", "rebranding", FIXTURE)?.h1, "Rebranding in Toronto");
  assert.equal(serviceSubpage("brand-identity", "logo-design", FIXTURE), undefined);
  assert.equal(serviceSubpage("digital-design", "rebranding", FIXTURE), undefined, "the entry belongs to its own pillar");
  assert.equal(serviceSubpage("brand-identity", "constructor", FIXTURE), undefined, "no inherited keys");
  assert.equal(serviceSubpage("brand-identity", "rebranding"), undefined, "rebranding does not ship yet");
  assert.equal(serviceSubpage("digital-design", "logo-design"), undefined, "a page belongs to its own pillar");
  assert.deepEqual(allSubpages(FIXTURE).map((s) => s.path), ["/services/brand-identity/rebranding"]);
  assert.deepEqual(allSubpages().map((s) => s.path), [
    "/services/brand-identity/logo-design",
    "/services/brand-identity/packaging-design",
    "/services/brand-identity/menu-design",
    "/services/brand-identity/brand-guidelines",
    "/services/brand-identity/graphic-design",
    "/services/visual-media/product-photography",
    "/services/digital-design/ecommerce-website-design",
  ]);
  const route = read(SUB_ROUTE);
  assert.match(route, /export const revalidate = 60;/);
  assert.match(route, /return allSubpages\(\)\.map\(\(\{ pillar, slug \}\) => \(\{ slug: pillar, sub: slug \}\)\);/);
  assert.match(route, /if \(!service \|\| !page\) return redirectOrNotFound\(`\/services\/\$\{slug\}\/\$\{sub\}`, \{ notFoundIfUnreachable: true \}\);/);
  assert.match(route, /if \(!page\) return \{ title: "Service not found" \};/);
});

test("the path at the top and the BreadcrumbList match: the same names, addresses and order, after Home", () => {
  const parts = servicePath("brand-identity", { slug: "rebranding", name: "Rebranding" });
  assert.deepEqual(parts.map((p) => p.name).join(" / "), "Services / Brand identity / Rebranding");
  assert.deepEqual(parts.map((p) => p.current), [false, false, true], "every part a link except the page itself");
  assert.deepEqual(breadcrumbItems(parts), [
    { name: "Home", url: "https://studios.houseofsingh.com" },
    { name: "Services", url: "https://studios.houseofsingh.com/services" },
    { name: "Brand identity", url: "https://studios.houseofsingh.com/services/brand-identity" },
    { name: "Rebranding", url: "https://studios.houseofsingh.com/services/brand-identity/rebranding" },
  ]);
  assert.deepEqual(servicePath("visual-media").map((p) => p.name), ["Services", "Visual media"]);
  // The /services block labels, in sentence case, name the pillars.
  assert.deepEqual(PILLAR_NAMES, { "brand-identity": "Brand identity", "visual-media": "Visual media", "digital-design": "Digital design", "creative-strategy": "Creative strategy" });
  assert.equal((read("src/components/services/ServiceBlocks.tsx").match(/label: PILLAR_NAMES\["[a-z-]+"\],/g) ?? []).length, 4);
  // One source for both, on the pillars and the sub pages.
  assert.match(read(PILLAR_ROUTE), /<BreadcrumbSchema items=\{breadcrumbItems\(servicePath\(slug\)\)\} \/>/);
  assert.match(read("src/components/services/ServiceDetail.tsx"), /<ServicePath parts=\{servicePath\(slug\)\} \/>/);
  assert.match(read(SUB_ROUTE), /<BreadcrumbSchema items=\{breadcrumbItems\(servicePath\(slug, \{ slug: sub, name: page\.name \}\)\)\} \/>/);
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /<ServicePath parts=\{servicePath\(pillar, \{ slug: sub, name: page\.name \}\)\} \/>/);
  const path = read("src/components/services/ServicePath.tsx");
  assert.match(path, /<nav aria-label="Breadcrumb"/);
  assert.match(path, /<span className="svc-path-current" aria-current="page">\{part\.name\}<\/span>/);
  assert.match(path, /<IntentLink href=\{part\.path\} className="svc-path-link">\{part\.name\}<\/IntentLink>/);
  assert.match(path, /<span className="svc-path-sep" aria-hidden="true">\/<\/span>/);
});

test("links between levels: only when sub pages exist, and every sub page links up to its pillar", () => {
  assert.deepEqual(subpagesOf("brand-identity").map((s) => s.page.name), ["Logo design", "Packaging design", "Menu design", "Brand guidelines", "Graphic design"]);
  assert.deepEqual(subpagesOf("visual-media").map((s) => s.page.name), ["Product photography"]);
  assert.deepEqual(subpagesOf("digital-design").map((s) => s.page.name), ["Ecommerce website design"]);
  assert.deepEqual(subpagesOf("creative-strategy"), [], "a pillar without sub pages shows no list");
  // The pillar's Logo design section points to the page; no link to rebranding, which does not ship.
  const pages = read("src/data/service-pages.ts");
  assert.match(pages, /See what \[a logo costs in Canada\]\(\$\{POST\.logoCost\}\)\. See \[logo design\]\(\/services\/brand-identity\/logo-design\)\.`,/);
  assert.doesNotMatch(pages, /\/services\/brand-identity\/rebranding/);
  // The visual media pillar's Product photography section points to its page.
  assert.match(pages, / See \[product photography\]\(\/services\/visual-media\/product-photography\)\.",/);
  assert.deepEqual(subpagesOf("brand-identity", FIXTURE).map((s) => s.page.name), ["Rebranding"]);
  assert.match(read("src/components/services/ServiceMoreLinks.tsx"), /if \(links\.length === 0\) return null;/);
  // The label is the caller's: "(More in brand identity)" on pillars and sub pages (moreInLabel).
  assert.equal(moreInLabel("Brand identity"), "(More in brand identity)");
  assert.match(read("src/components/services/ServiceMoreLinks.tsx"), /\{label\}/);
  assert.match(read("src/components/services/ServiceDetail.tsx"), /label=\{moreInLabel\(PILLAR_NAMES\[slug\] \?\? service\.name\)\}/);
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /<ServiceMoreLinks label=\{moreInLabel\(pillarName\)\} links=\{more\} \/>/);
  assert.match(read("src/components/services/ServiceDetail.tsx"), /links=\{subpagesOf\(slug\)\.map/);
  assert.match(read("src/components/services/ServiceBlocks.tsx"), /\{subpagesOf\(block\.slug\)\.length > 0 && \(/);
  // The sub page's own list opens with its pillar.
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /\{ name: pillarName, path: `\/services\/\$\{pillar\}`, line: pillarLine \},/);
  // The Next link: sub pages go to Work, as the pillars do.
  assert.match(read("src/components/layout/NextPageLink.tsx"), /if \(pathname\.startsWith\("\/services\/"\)\) return \{ name: "Work", href: "\/work" \};/);
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /<NextPageLink current=\{`\/services\/\$\{pillar\}\/\$\{sub\}`\} \/>/);
});

test("sitemap and llms.txt list only the sub pages that exist, under their pillar", () => {
  assert.match(read("src/app/sitemap.ts"), /allSubpages\(\)\.forEach\(\(\{ path \}\) => add\(path, staticLastmod\(path\)\)\);/);
  const shipped = buildLlmsTxt([]).split("\n");
  const identity = shipped.findIndex((l) => l.includes("(https://studios.houseofsingh.com/services/brand-identity)"));
  assert.match(shipped[identity + 1], /^  - \[Logo design in Toronto: a mark built to work everywhere\]\(https:\/\/studios\.houseofsingh\.com\/services\/brand-identity\/logo-design\): Logo design in Toronto/);
  assert.match(shipped[identity + 2], /^  - \[Packaging design for Toronto product brands\]\(https:\/\/studios\.houseofsingh\.com\/services\/brand-identity\/packaging-design\): /);
  assert.match(shipped[identity + 3], /^  - \[Menu design for Toronto restaurants, cafés and bakeries\]\(https:\/\/studios\.houseofsingh\.com\/services\/brand-identity\/menu-design\): /);
  assert.match(shipped[identity + 4], /^  - \[Brand guidelines your team will actually use\]\(https:\/\/studios\.houseofsingh\.com\/services\/brand-identity\/brand-guidelines\): /);
  assert.match(shipped[identity + 5], /^  - \[Graphic design in Toronto, led by an RGD designer\]\(https:\/\/studios\.houseofsingh\.com\/services\/brand-identity\/graphic-design\): /);
  const digital = shipped.findIndex((l) => l.includes("(https://studios.houseofsingh.com/services/digital-design)"));
  assert.match(shipped[digital + 1], /^  - \[Ecommerce website design in Toronto, built with your brand\]\(https:\/\/studios\.houseofsingh\.com\/services\/digital-design\/ecommerce-website-design\): /);
  const visual = shipped.findIndex((l) => l.includes("(https://studios.houseofsingh.com/services/visual-media)"));
  assert.match(shipped[visual + 1], /^  - \[Product photography in Toronto, planned from your brand\]\(https:\/\/studios\.houseofsingh\.com\/services\/visual-media\/product-photography\): /);
  assert.equal(shipped.filter((l) => /\/services\/[a-z-]+\/[a-z-]+\)/.test(l)).length, 7, "only the pages that exist");
  // Logo design and packaging design changed on 10 and 11 Dec 2026: their By industry line gained Ice
  // cream and gelato, then Clothing and apparel.
  const CHANGED: Record<string, string> = {
    "/services/brand-identity/logo-design": "2026-12-11",
    "/services/brand-identity/packaging-design": "2026-12-11",
    "/services/brand-identity/graphic-design": "2026-12-11",
    "/services/digital-design/ecommerce-website-design": "2026-12-11",
  };
  for (const { path } of allSubpages()) assert.equal(STATIC_LASTMOD[path], CHANGED[path] ?? "2026-12-08", path);
  const lines = buildLlmsTxt([], FIXTURE).split("\n");
  const pillar = lines.findIndex((l) => l.includes("(https://studios.houseofsingh.com/services/brand-identity)"));
  assert.equal(lines[pillar + 1], "  - [Rebranding in Toronto](https://studios.houseofsingh.com/services/brand-identity/rebranding): A test entry: rebranding for Toronto businesses that have outgrown the brand they started with.");
});

test("Plan your project: the sub page's service and sub_ placement, and services_faq from the hub's questions", () => {
  assert.equal(parsePlacement("services_faq"), "services_faq");
  assert.equal(parsePlacement("sub_rebranding"), "direct", "accepted only while the sub page exists");
  assert.equal(parsePlacement("sub_logo-design"), "sub_logo-design");
  assert.equal(parsePlacement("sub_packaging-design"), "sub_packaging-design");
  for (const p of ["sub_menu-design", "sub_brand-guidelines", "sub_product-photography", "sub_graphic-design", "sub_ecommerce-website-design"]) assert.equal(parsePlacement(p), p);
  assert.deepEqual(subpagePlacements(FIXTURE_INDEX), ["sub_rebranding"]);
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /startHref\(page\.placement as EntryPlacement, page\.plannerService\)/);
  assert.match(HUB_FAQS[1].answer, /\[plan your project\]\(\/start\?from=services_faq\)/);
});

test("the /services hub: the line under the intro and the unnumbered questions, with FAQPage data", () => {
  assert.equal(HUB_LINE, "Comparing branding agencies in Toronto? This is what working with a studio looks like: four services, one senior contact, one connected system.");
  assert.deepEqual(HUB_FAQS.map((f) => f.question), [
    "Do you offer the same services as a branding agency?",
    "Which service should we start with?",
    "Do you work with businesses outside Toronto?",
  ]);
  const page = read("src/app/(site)/services/page.tsx");
  assert.ok(page.indexOf("<ServiceQuestions faqs={HUB_FAQS} />") > 0 && page.indexOf("<ServiceQuestions faqs={HUB_FAQS} />") < page.indexOf("<PlannerInvite />"), "before the planner invite, unnumbered");
  assert.match(read("src/components/services/ServiceQuestions.tsx"), /<FaqSchema questions=/);
  // The brand identity question stays exactly as it was.
  const identity = services.find((s) => s.slug === "brand-identity")!.faqs!.find((f) => f.question === "Is House of Singh Studios a branding agency?");
  assert.ok(identity && identity.answer.startsWith("We are a design studio, not an agency: you work directly with the people doing the work, not an account team."));
});

// The five places the owner set (the four new ones and the brand identity question), plus one that
// was already there: the brand identity cost answer's link to the pricing article, "what Toronto
// branding agencies charge" (a protected service FAQ, left unchanged; flagged for the owner).
test("branding agency: in the five set places and the existing pricing link only, never hidden, never in llms.txt", () => {
  const files: string[] = [];
  const walk = (dir: string) => readdirSync(dir).forEach((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : files.push(join(dir, f))));
  walk("src");
  const hits = files.flatMap((f) => read(f).split("\n").filter((l) => /branding agenc/i.test(l)).map((l) => ({ f, l: l.trim() })));
  assert.deepEqual(hits.map((h) => h.f).sort(), [
    "src/app/(site)/(home)/page.tsx",
    "src/data/service-pages.ts",
    "src/data/services-hub.ts",
    "src/data/services-hub.ts",
    "src/data/services.ts",
    "src/lib/site-graph.ts",
  ]);
  for (const { f, l } of hits) assert.doesNotMatch(l, /sr-only|aria-label|alt=|keywords|hidden/i, `${f}: visible text only`);
  assert.match(hits.find((h) => h.f === "src/data/services.ts")!.l, /\[what Toronto branding agencies charge\]\(\/insights\/branding-agency-pricing-toronto\)/);
  assert.match(hits.find((h) => h.f === "src/data/service-pages.ts")!.l, /^question: "Is House of Singh Studios a branding agency\?",$/);
  // a. The homepage meta description, not repeated in its share description.
  const home = read("src/app/(site)/(home)/page.tsx");
  assert.match(home, /  description: 'A Toronto design studio for businesses comparing branding agencies: brand identity, packaging, websites and photography, led by an RGD designer\.',/);
  // b. One sentence added to the studio's description; the rest unchanged.
  const description = (siteGraph()["@graph"][0] as { description: string }).description;
  assert.ok(description.startsWith("Brand identity and design studio in Toronto, with 110+ brand projects across 15 industries. We change how businesses are seen, chosen and valued through strategy, identity, digital design and visual media, led by creative direction, with AI built into how the studio works."));
  assert.ok(description.endsWith(" House of Singh Studios is a Toronto design studio that does the work of a branding agency: brand identity, packaging, websites, photography and brand strategy for growing businesses."));
  assert.equal((description.match(/branding agenc/gi) ?? []).length, 1);
  assert.doesNotMatch(buildLlmsTxt([]), /branding agenc/i);
});
