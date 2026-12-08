// Search Growth Plan, PR 1: room for service sub pages (/services/<pillar>/<sub>), the path at the
// top of the service pages and its BreadcrumbList, the links between levels, the sitemap and llms.txt,
// and the "branding agency" placements. The shipped data file is empty; a fixture (tests/fixtures)
// stands in for an entry. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SERVICE_SUBPAGES, allSubpages, serviceSubpage, subpagesOf, type ServiceSubpages } from "@/data/service-subpages";
import { SUBPAGE_INDEX, subpagePlacements } from "@/data/service-subpage-index";
import { HUB_FAQS, HUB_LINE } from "@/data/services-hub";
import { services } from "@/data/services";
import { PILLAR_NAMES, breadcrumbItems, servicePath } from "@/lib/service-path";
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
    for (const text of [page.name, page.title, page.description, page.h1, page.opening, ...page.sections.flatMap((s) => [s.heading, s.body]), ...page.faqs.flatMap((f) => [f.question, plainText(f.answer)])]) {
      assert.doesNotMatch(text, /[‐‑‒–—―]| - /, `${path}: no dashes: ${text}`);
      assert.doesNotMatch(text, /projects start from|our prices|we charge|starting at \$/i, `${path}: no studio prices`);
    }
    assert.equal(page.opening.split(/(?<=\.)\s+/).length, 2, `${path}: a two sentence opening`);
  }
}

test("the shipped file starts empty, and every entry (here the fixture) follows the rules", () => {
  assert.deepEqual(SERVICE_SUBPAGES, {});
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
  assert.equal(serviceSubpage("brand-identity", "rebranding"), undefined, "the shipped file has no entry");
  assert.deepEqual(allSubpages(FIXTURE).map((s) => s.path), ["/services/brand-identity/rebranding"]);
  assert.deepEqual(allSubpages(), []);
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
  assert.deepEqual(subpagesOf("brand-identity"), [], "nothing ships, so no list shows");
  assert.deepEqual(subpagesOf("brand-identity", FIXTURE).map((s) => s.page.name), ["Rebranding"]);
  assert.match(read("src/components/services/ServiceMoreLinks.tsx"), /if \(links\.length === 0\) return null;/);
  assert.match(read("src/components/services/ServiceMoreLinks.tsx"), /\(More in \{pillarName\.toLowerCase\(\)\}\)/);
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
  const shipped = buildLlmsTxt([]);
  assert.doesNotMatch(shipped, /\/services\/[a-z-]+\/[a-z-]+/);
  const lines = buildLlmsTxt([], FIXTURE).split("\n");
  const pillar = lines.findIndex((l) => l.includes("(https://studios.houseofsingh.com/services/brand-identity)"));
  assert.equal(lines[pillar + 1], "  - [Rebranding in Toronto](https://studios.houseofsingh.com/services/brand-identity/rebranding): A test entry: rebranding for Toronto businesses that have outgrown the brand they started with.");
});

test("Plan your project: the sub page's service and sub_ placement, and services_faq from the hub's questions", () => {
  assert.equal(parsePlacement("services_faq"), "services_faq");
  assert.equal(parsePlacement("sub_rebranding"), "direct", "accepted only while the sub page exists");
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
  assert.ok(description.endsWith(" House of Singh Studios is a Toronto design studio that does the work of a branding agency: brand identity, packaging, websites, photography and brand strategy for established businesses."));
  assert.equal((description.match(/branding agenc/gi) ?? []).length, 1);
  assert.doesNotMatch(buildLlmsTxt([]), /branding agenc/i);
});
