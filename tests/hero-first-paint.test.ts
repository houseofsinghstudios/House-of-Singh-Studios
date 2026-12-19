// The hero text on /contact, /careers and /about paints at once (17 Dec 2026): the h1 and the intro
// never start at opacity 0, because Chrome never counts text first painted invisible as the page's
// largest paint, so the LCP fell to a small line or the header wordmark. Their entrance moves only
// (pageEnterMove, transform alone); the label and the About clock keep the fade. pageEnter and
// .reveal-text themselves are unchanged for the rest of the site.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file: string) => readFileSync(file, "utf8");
const css = read("src/app/globals.css");
const PAGES = {
  contact: "src/components/contact/ContactClient.tsx",
  careers: "src/components/careers/CareersClient.tsx",
  about: "src/components/about/AboutClient.tsx",
};

// The body of a CSS rule or keyframes block, by its exact header.
function block(header: string): string {
  const at = css.indexOf(header);
  assert.ok(at >= 0, header);
  return css.slice(at, css.indexOf("\n}", at));
}

test("the move only entrance never touches opacity; the fade stays for the label and the clock", () => {
  const move = block("@keyframes pageEnterMove {");
  assert.match(move, /transform: translateY\(20px\);/);
  assert.doesNotMatch(move, /opacity/);
  const enter = block("@media (prefers-reduced-motion: no-preference) {\n  [data-hero-label] {");
  assert.match(enter, /\[data-hero-heading\] \{\s*animation: pageEnterMove 0\.6s/);
  assert.match(enter, /\[data-hero-body\],\s*\[data-hero-sub\] \{\s*animation: pageEnterMove 0\.6s/);
  assert.match(enter, /\[data-hero-label\] \{\s*animation: pageEnter 0\.6s/);
  assert.match(enter, /\[data-hero-clock\] \{\s*animation: pageEnter 0\.6s/);
  // pageEnter itself is unchanged.
  assert.match(block("@keyframes pageEnter {"), /from \{\s*opacity: 0;\s*transform: translateY\(20px\);/);
});

test("the h1 and the intro on /contact, /careers and /about never start invisible", () => {
  for (const [page, file] of Object.entries(PAGES)) {
    const src = read(file);
    const h1 = src.slice(src.indexOf("<h1"), src.indexOf("</h1>"));
    assert.match(h1, /data-hero-heading/, `${page}: the h1 takes the move only entrance`);
    assert.doesNotMatch(h1, /reveal-text|css-reveal|opacity:\s*0[,;\s}]/, `${page}: no opacity reveal on the h1`);
    assert.match(src, page === "about" ? /data-hero-body/ : /data-hero-sub/, `${page}: the intro takes the move only entrance`);
  }
  // On /contact the line under the intro moves with it, so the two never touch mid entrance.
  assert.match(read(PAGES.contact), /<p data-hero-sub className="[^"]*">\s*\{PLACEMENTS\.contactLead\}/);
  // .reveal-text stays in the shared reveal for any later use; these pages no longer carry it.
  assert.match(css, /html\[data-reveal\] \.reveal-text > \* \{/);
});

// 18 Dec 2026 (UI and UX review, Fix 3): the same rule on the pages search sends people to. On
// /work/kave the h1 and the summary started at opacity 0 behind .css-reveal and were still blank about
// 3 seconds after load; on /services, the service pages, the industry pages and /approach Lighthouse
// counted the header wordmark as the largest paint. The h1 (and, on a service pillar, the hero line
// under its label style h1) takes data-hero-heading, the intro or summary data-hero-sub; labels,
// back links and meta lines keep their fade.
const TEMPLATES: Record<string, { file: string; subs: number }> = {
  "case study": { file: "src/components/casestudy/CaseStudyTemplate.tsx", subs: 2 },
  "service pillar": { file: "src/components/services/ServiceDetail.tsx", subs: 1 },
  "service sub page": { file: "src/components/services/ServiceSubpage.tsx", subs: 1 },
  "industry page": { file: "src/components/industries/IndustryPage.tsx", subs: 1 },
  "industries hub": { file: "src/app/(site)/industries/page.tsx", subs: 1 },
  "Insights article": { file: "src/components/insights/InsightArticle.tsx", subs: 0 },
  "/insights": { file: "src/components/insights/InsightsClient.tsx", subs: 2 },
  "/services": { file: "src/components/services/ServiceBlocks.tsx", subs: 2 },
  "/approach": { file: "src/components/approach/ApproachIntro.tsx", subs: 1 },
};
const HIDDEN_START = /css-reveal|svc-hero-stagger|reveal-text|opacity:\s*0[,;\s}]/;

// Every opening tag that carries the attribute, as written in the source.
const tagsWith = (src: string, attr: string) => [...src.matchAll(new RegExp(`<\\w+(?:(?!>)[\\s\\S])*?${attr}(?:(?!>)[\\s\\S])*?>`, "g"))].map((m) => m[0]);

test("search landing pages: the h1 and its intro or summary never start invisible", () => {
  for (const [page, { file, subs }] of Object.entries(TEMPLATES)) {
    const src = read(file);
    const h1s = [...src.matchAll(/<h1[\s\S]*?>/g)].map((m) => m[0]);
    assert.ok(h1s.length > 0, `${page}: has an h1`);
    for (const h1 of h1s) {
      assert.match(h1, /data-hero-heading/, `${page}: the h1 moves only`);
      assert.doesNotMatch(h1, HIDDEN_START, `${page}: no opacity reveal on the h1`);
    }
    const subTags = tagsWith(src, "data-hero-sub");
    assert.equal(subTags.length, subs, `${page}: ${subs} intro or summary tags`);
    for (const tag of [...subTags, ...tagsWith(src, "data-hero-heading")]) assert.doesNotMatch(tag, HIDDEN_START, `${page}: ${tag}`);
  }
  // The service pillar's large hero line (an h2 under the label style h1) moves only too.
  assert.match(read(TEMPLATES["service pillar"].file), /<h2 className="svcd-headline" data-hero-heading>/);
  // Nothing around the article title fades it: the meta lines carry the fade themselves.
  const article = read(TEMPLATES["Insights article"].file);
  assert.match(article, /<div className="art-hero-content">/);
  assert.match(article, /<div className="ins-meta css-reveal"/);
  // The case study keeps its view transition name on the h1.
  assert.match(read(TEMPLATES["case study"].file), /data-hero-heading\s+style=\{\{ viewTransitionName: `project-\$\{project\.slug\}` \}\}/);
});
