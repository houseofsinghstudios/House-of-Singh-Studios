// The Approach page (/approach), which replaced the AI Lab page (/ai) in Dec 2026 (owner approved):
// the redirect, the menu name, the demo behind its flag, nothing left of the AI Lab page, the
// "approach" placement, and copy in the house style. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import nextConfig from "../next.config";
import { SITE_LINKS } from "@/components/layout/site-links";
import { APPROACH_DEMO_LIVE } from "@/lib/constants/features";
import { APPROACH_DEMO_IMAGES } from "@/data/approach-demo";
import * as COPY from "@/lib/approach";
import { parsePlacement } from "@/lib/project-planner/start-links";
import { ARTICLE_CTA, INTRO } from "@/lib/brand-pulse/content";
import { PAGE_DESCRIPTIONS } from "@/lib/page-descriptions";
import { STATIC_LASTMOD, STATIC_PAGES } from "@/lib/sitemap-dates";

const read = (file: string) => readFileSync(file, "utf8");
const DIR = "src/components/approach";
const pageFiles = ["ApproachPage", "ApproachIntro", "ApproachDemo", "StackDemo", "ApproachRows", "ApproachTech", "ApproachCta"].map(
  (name) => `${DIR}/${name}.tsx`,
);
const pageSource = () => [...pageFiles, "src/lib/approach.ts", `${DIR}/approach.css`].map(read).join("\n");

// Every string in the copy module, however deeply nested.
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

test("/ai redirects to /approach with a 301; the AI Lab route and components are gone", async () => {
  const rule = (await nextConfig.redirects!()).find((r) => r.source === "/ai");
  assert.ok(rule, "/ai");
  assert.equal(rule.destination, "/approach");
  assert.equal("statusCode" in rule ? rule.statusCode : undefined, 301);
  assert.ok(existsSync("src/app/(site)/approach/page.tsx"));
  assert.ok(!existsSync("src/app/(site)/ai"), "no /ai route left");
  assert.ok(!existsSync("src/components/ai"), "no AI Lab components left");
});

test("the menu, footer, sitemap, llms.txt and descriptions name Approach, never AI Lab", () => {
  assert.deepEqual(SITE_LINKS.find((l) => l.href === "/approach"), { label: "Approach", href: "/approach" });
  assert.equal(SITE_LINKS.findIndex((l) => l.label === "Approach"), 2, "the AI Lab slot");
  assert.match(read("src/components/layout/Footer.tsx"), /\{ label: "Approach", href: "\/approach" \}/);
  assert.match(read("src/components/layout/NextPageLink.tsx"), /"\/approach": \{ name: "Services", href: "\/services" \}/);
  assert.ok(STATIC_PAGES.includes("/approach") && !STATIC_PAGES.includes("/ai"));
  assert.ok(STATIC_LASTMOD["/approach"] && !("/ai" in STATIC_LASTMOD));
  assert.match(read("src/lib/llms.ts"), /link\("Approach", "\/approach", PAGE_DESCRIPTIONS\.approach\)/);
  assert.equal(
    PAGE_DESCRIPTIONS.approach,
    "How House of Singh Studios works: every mark drawn by a person, technology only where it helps. Brand identity for growing businesses in Toronto.",
  );
  for (const file of ["src/components/layout/site-links.ts", "src/components/layout/Footer.tsx", "src/lib/llms.ts", "src/lib/page-descriptions.ts"]) {
    assert.doesNotMatch(read(file), /AI Lab|"\/ai"/, file);
  }
  const page = read("src/app/(site)/approach/page.tsx");
  assert.match(page, /title: APPROACH_TITLE/);
  assert.match(page, /\{ name: "Home", url: "https:\/\/studios\.houseofsingh\.com" \},\s*\{ name: APPROACH_TITLE, url: URL \}/);
  assert.equal(COPY.APPROACH_TITLE, "Approach");
});

test("the sameness demo renders only behind APPROACH_DEMO_LIVE, on since 9 Dec 2026 with its six files", () => {
  assert.equal(APPROACH_DEMO_LIVE, true);
  assert.match(read(`${DIR}/ApproachPage.tsx`), /\{APPROACH_DEMO_LIVE && <ApproachDemo kave=\{kave\} \/>\}/);
  // Kave is read from Sanity only while the demo is live.
  assert.match(read("src/app/(site)/approach/page.tsx"), /APPROACH_DEMO_LIVE \? getProjectDetailBySlug\(DEMO\.kaveSlug\) : Promise\.resolve\(null\)/);
  assert.match(read(`${DIR}/StackDemo.tsx`), /className="ap-stack-btn needs-js" aria-pressed=\{stacked\}/);
  assert.match(read(`${DIR}/StackDemo.tsx`), /track\("approach_stack_toggle", \{ state: next \? "stacked" : "grid" \}\)/);
});

test("the demo's six files are in /public/approach before the flag can be turned on", () => {
  assert.equal(APPROACH_DEMO_IMAGES.length, 6);
  for (const image of APPROACH_DEMO_IMAGES) {
    // WebP at the size they are shown (18 Dec 2026): resized and re-encoded, never edited.
    assert.match(image.src, /^\/approach\/[a-z0-9-]+\.webp$/, image.src);
    assert.ok(image.alt.trim().length > 0, image.src);
    if (!APPROACH_DEMO_LIVE) continue;
    // /public files pass through the image loader unchanged: they are served as they are.
    const file = path.join("public", image.src);
    assert.ok(existsSync(file), `${file} is missing`);
    assert.ok(statSync(file).size <= 300 * 1024, `${file} is over 300 KB`);
  }
});

test("nothing of the AI Lab page is left: no comparison table, old statistics, outcomes or argument", () => {
  const source = pageSource();
  for (const gone of [/ai-compare/, /ai-outcome/, /ai-argument/, /COMPARISON_ROWS/, /OUTCOMES/, /Traditional studio/, /creative direction argument/i, /State of the Designer/, /IBM Institute/, /\b91\b|\b83\b/]) {
    assert.doesNotMatch(source, gone, String(gone));
  }
  assert.doesNotMatch(read("src/app/globals.css"), /ai-compare/);
  assert.deepEqual(COPY.BUYERS.stats.map((s) => s.value), [78, 55, 87]);
  // Two dark sections only: The shift and the closing call to action.
  const dark = pageSource().match(/^\.ap-[a-z-]+ \{\n  background: var\(--text-primary\);/gm) ?? [];
  assert.deepEqual(dark.map((rule) => rule.split(" ")[0]), [".ap-shift", ".ap-cta"]);
});

test("the call to action records the approach placement; both Brand Pulse buttons read Take the Brand Pulse", () => {
  assert.equal(COPY.CTA.planHref, "/start?from=approach");
  assert.equal(parsePlacement("approach"), "approach");
  assert.equal(parsePlacement("ai"), "direct", "the AI Lab page never had a placement of its own");
  assert.equal(INTRO.buttonElsewhere, "Take the Brand Pulse");
  assert.match(read(`${DIR}/ApproachPage.tsx`), /<BrandPulse startLabel=\{INTRO\.buttonElsewhere\} \/>/);
  assert.equal(ARTICLE_CTA.button, "Take the Brand Pulse", "the end of article call to action too");
  // Brand Pulse's own intro introduces it: no "(Try it)" label or line above it.
  const page = read(`${DIR}/ApproachPage.tsx`);
  assert.doesNotMatch(page, /Try it|ap-try/);
  assert.match(page, /<section id="brand-pulse" className="ap-section">\s*<BrandPulse/);
});

test("the copy: no dashes, no prices, sentence case labels, the action names", () => {
  const all = strings(COPY);
  assert.ok(all.length > 30);
  for (const text of all) {
    assert.doesNotMatch(text, /[‐‑‒–—―]| - /, `no dashes: ${text}`);
    assert.doesNotMatch(text, /\$\d/, `no prices: ${text}`);
  }
  for (const label of [COPY.HERO, COPY.SHIFT, COPY.PATTERN, COPY.DEMO, COPY.STUDIO_ROWS, COPY.TECH, COPY.BUYERS, COPY.TECH.commitments, COPY.CTA].map((s) => s.label)) {
    assert.match(label, /^\([A-Z][a-z ,]*\)$/, `sentence case label: ${label}`);
  }
  assert.match(read(`${DIR}/ApproachCta.tsx`), />\s*Book a discovery call\s*</);
  assert.match(read(`${DIR}/ApproachCta.tsx`), />\s*Plan your project\s*</);
  assert.equal(COPY.CTA.heading, "Start with your business, not a prompt.");
  assert.equal(COPY.HERO.heading, "Anyone can make a logo now. Knowing which one is right for your business is the work.");
});

test("every section has its heading; the commitments are a block of their own", () => {
  assert.equal(COPY.PATTERN.heading, "How a quick logo turns into a slow problem.");
  assert.equal(COPY.BUYERS.heading, "Buyers notice the difference.");
  // In the site's section heading style, under the label: the split's left column for the pattern
  // (above the body once it stacks on phones), above the statistics for the buyers.
  assert.match(read(`${DIR}/ApproachIntro.tsx`), /<div className="init-split-head">\s*<p className="editorial-label ap-label css-reveal">\{PATTERN\.label\}<\/p>\s*<h2 id="ap-pattern-heading" className="svcd-process-heading/);
  assert.match(read(`${DIR}/ApproachPage.tsx`), /\{BUYERS\.label\}<\/p>\s*<h2 id="ap-buyers-heading" className="svcd-process-heading css-reveal">\{BUYERS\.heading\}<\/h2>\s*<div className="css-reveal">\s*<ProofStats/);
  assert.deepEqual(COPY.TECH.commitments, {
    label: "(Our two commitments)",
    lines: ["Every mark is drawn by a person.", "A person reviews everything before it reaches you."],
  });
  const css = read(`${DIR}/approach.css`);
  assert.match(css, /\.ap-commitments \{[^}]*border-top: 1px solid var\(--text-muted\);/, "a hairline above");
  assert.match(css, /\.ap-commitment \{[^}]*font-size: 20px;\s*line-height: 28px;\s*font-weight: 500;\s*color: var\(--text-primary\);/);
  // The consulting line stays under them.
  const tech = read(`${DIR}/ApproachTech.tsx`);
  assert.ok(tech.indexOf("ap-commitments") < tech.indexOf("TECH.teamLink"));
  // The consulting line (owner approved wording, 10 Dec 2026); the link and the full stop after it unchanged.
  assert.equal(COPY.TECH.teamBefore, "We also offer consultations for teams that want to put these tools to work. ");
  assert.deepEqual([COPY.TECH.teamLink, COPY.TECH.teamAfter], ["Ask us on a discovery call", "."]);
});
