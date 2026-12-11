// Internal linking: the article slug prefix map, the discipline to service map, related work and
// descriptive link names. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ARTICLE_LINES,
  RELATED_THINKING,
  articleLine,
  SERVICE_SLUGS,
  matchSlug,
  relatedThinking,
  relatedWork,
  serviceLinkLabel,
  serviceLinkTopic,
  servicesForArticle,
  servicesForDisciplines,
} from "@/lib/linking";

// The article slugs in Sanity today (the stand in export used for local builds).
const ARTICLES = [
  "why-your-brand-looks-different-everywhere-and-what-it-is-actually-costing-you",
  "rebrand-or-refresh-how-established-businesses-should-decide",
  "how-to-brief-a-design-studio-so-you-actually-get-what-you-want",
  "ai-made-design-faster-it-did-not-make-brands-better",
  "5-signs-your-brand-is-actively-costing-you-business",
  "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
  "how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown",
  "what-ai-can-and-cannot-do-for-your-brand-from-a-studio-that-uses-it",
  "brand-guidelines-what-to-include",
  "branding-agency-pricing-toronto",
  "how-much-does-a-website-cost-in-canada",
  "full-cost-of-rebranding-in-canada",
  "website-or-brand-first",
  "web-design-trends-2027",
  "brand-photography-toronto-cost",
  "corporate-video-production-toronto-cost",
  "what-is-brand-strategy-and-what-does-it-cost",
  "brand-positioning-statement",
  "brand-audit-checklist",
];
const posts = ARTICLES.map((slug) => ({ slug }));

test("every prefix in the map matches exactly one real article", () => {
  for (const service of SERVICE_SLUGS) {
    for (const prefix of RELATED_THINKING[service]) {
      assert.equal(ARTICLES.filter((s) => s.startsWith(prefix)).length, 1, `${service}: ${prefix}`);
    }
  }
  assert.equal(matchSlug(ARTICLES, "rebrand-or-refresh"), "rebrand-or-refresh-how-established-businesses-should-decide");
  assert.equal(matchSlug(ARTICLES, "no-such-article"), undefined);
});

test("each service page gets two or three related articles, in the configured order", () => {
  // The brief's priorities (3 Dec 2026): the cost and decision guides for each service.
  assert.deepEqual(relatedThinking("brand-identity", posts).map((p) => p.slug), ["how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown", "branding-agency-pricing-toronto", "full-cost-of-rebranding-in-canada"]);
  assert.deepEqual(relatedThinking("digital-design", posts).map((p) => p.slug), ["how-much-does-a-website-cost-in-canada", "website-or-brand-first", "web-design-trends-2027"]);
  assert.deepEqual(relatedThinking("visual-media", posts).map((p) => p.slug), ["brand-photography-toronto-cost", "corporate-video-production-toronto-cost"]);
  assert.deepEqual(relatedThinking("creative-strategy", posts).map((p) => p.slug), ["what-is-brand-strategy-and-what-does-it-cost", "brand-positioning-statement", "brand-audit-checklist"]);
  for (const service of SERVICE_SLUGS) {
    const n = relatedThinking(service, posts).length;
    assert.ok(n >= 2 && n <= 3, `${service}: ${n}`);
  }
  assert.deepEqual(relatedThinking("unknown", posts), []);
  assert.deepEqual(relatedThinking("brand-identity", []), [], "no articles, no row");
});

test("discipline tags map to services, as stored or as display names; unknown tags map to nothing", () => {
  assert.deepEqual(servicesForDisciplines(["brand-identity", "packaging", "website"]), ["brand-identity", "digital-design"]);
  assert.deepEqual(servicesForDisciplines(["Art Direction", "Social Content", "Photography", "video"]), ["visual-media"]);
  assert.deepEqual(servicesForDisciplines(["Strategy", "Positioning", "Naming"]), ["creative-strategy"]);
  assert.deepEqual(servicesForDisciplines(["Logo", "Print", "UX", "UI", "Digital", "Content"]), ["brand-identity", "visual-media", "digital-design"]);
  assert.deepEqual(servicesForDisciplines(["publication", "illustration"]), []);
  assert.deepEqual(servicesForDisciplines(undefined), []);
});

test("an article's services: Sanity first, then the slug prefix map, then brand identity", () => {
  assert.deepEqual(servicesForArticle("brand-photography-toronto-cost"), ["visual-media"]);
  assert.deepEqual(servicesForArticle("brand-audit-checklist"), ["creative-strategy"]);
  assert.deepEqual(servicesForArticle(ARTICLES[0]), ["brand-identity"], "an article on no service page falls back to brand identity");
  assert.deepEqual(servicesForArticle(ARTICLES[0], ["creative-strategy", "strategy"]), ["creative-strategy"], "old service slugs in Sanity are ignored");
  assert.deepEqual(servicesForArticle("a-new-article"), ["brand-identity"]);
  for (const slug of ARTICLES) assert.ok(servicesForArticle(slug).length > 0, slug);
});

test("related work: chosen first, then matching disciplines, then newest; at most two; never twice", () => {
  const projects = [
    { slug: "a", disciplines: ["website"] },
    { slug: "b", disciplines: ["strategy"] },
    { slug: "c", disciplines: ["photography"] },
    { slug: "d", disciplines: ["strategy", "brand-identity"] },
  ];
  assert.deepEqual(relatedWork(["creative-strategy"], projects).map((p) => p.slug), ["b", "d"]);
  assert.deepEqual(relatedWork(["visual-media"], projects).map((p) => p.slug), ["c", "a"], "one match, then the newest");
  assert.deepEqual(relatedWork(["visual-media"], projects, ["d", "missing"]).map((p) => p.slug), ["d", "c"]);
  assert.deepEqual(relatedWork(["brand-identity"], []), []);
});

test("descriptive link names keep the visible text first", () => {
  assert.equal(serviceLinkLabel("brand-identity", "Learn more"), "Learn more: Brand identity design and rebranding in Toronto");
  assert.equal(serviceLinkLabel("digital-design", "Digital Design and Experience"), "Digital Design and Experience: Website design and redesign in Toronto");
  assert.equal(serviceLinkLabel("unknown", "Learn more"), "Learn more");
});

test("every related article has a one line summary in house style; new articles fall back", () => {
  const BANNED = ["bespoke", "holistic", "transformative", "synergy", "curated", "elevated", "journey", "passionate", "cutting edge", "timeless", "visionary", "full service", "end to end", "established"];
  for (const service of SERVICE_SLUGS) for (const prefix of RELATED_THINKING[service]) assert.ok(ARTICLE_LINES[prefix], prefix);
  for (const line of Object.values(ARTICLE_LINES)) {
    assert.doesNotMatch(line, /[-‐‑‒–—―]|\$\d/, line);
    for (const word of BANNED) assert.ok(!line.toLowerCase().includes(word), `${line}: ${word}`);
  }
  assert.equal(articleLine(ARTICLES[1], "fallback"), ARTICLE_LINES["rebrand-or-refresh"]);
  assert.equal(articleLine("a-new-article", "Its SEO description."), "Its SEO description.");
});

test("/services: each Learn more link carries its topic as hidden text, and no aria-label", async () => {
  assert.equal(serviceLinkTopic("brand-identity"), " about brand identity design and rebranding in Toronto");
  assert.equal(serviceLinkTopic("visual-media"), " about brand photography, headshots and video production in Toronto");
  assert.equal(serviceLinkTopic("digital-design"), " about website design and redesign in Toronto");
  assert.equal(serviceLinkTopic("creative-strategy"), " about brand strategy and positioning in Toronto");
  assert.equal(serviceLinkTopic("unknown"), "");
  const { readFileSync } = await import("node:fs");
  const src = readFileSync("src/components/services/ServiceBlocks.tsx", "utf8");
  // The Learn more link (the block's sub page links come before it, under the deliverables).
  const start = src.lastIndexOf("<IntentLink", src.indexOf('className="svc-block-btn"'));
  const link = src.slice(start, src.indexOf("</IntentLink>", start));
  assert.doesNotMatch(link, /aria-label/, "the link text is the accessible name");
  assert.match(link, /Learn more<span className="sr-only">\{serviceLinkTopic\(block\.slug\)\}<\/span>/, "visible words first");
});

test("header logo and footer social links: their name is their text, not an aria-label", async () => {
  const { readFileSync } = await import("node:fs");
  const header = readFileSync("src/components/layout/Header.tsx", "utf8");
  // The header's home link is the studio's name as live text: its own text is its accessible name.
  const start = header.indexOf('<IntentLink href="/" className="header-wordmark">');
  assert.ok(start > 0, "the name is the home link");
  const logo = header.slice(start, header.indexOf("</IntentLink>", start));
  assert.doesNotMatch(logo, /aria-label=/);
  assert.match(logo, />\s*House of Singh Studios\s*$/, "the link text is the name, in normal case");
  const footer = readFileSync("src/components/layout/Footer.tsx", "utf8");
  const social = footer.slice(footer.indexOf("{SOCIAL.map("), footer.indexOf("</a>", footer.indexOf("{SOCIAL.map(")));
  assert.doesNotMatch(social, /aria-label=/);
  assert.match(social, /<span className="sr-only">\{`House of Singh Studios on \$\{social\.name\}`\}<\/span>/);
  assert.match(social, /aria-hidden="true"/, "the icon stays hidden");
  // Instagram and LinkedIn only: the X link left the footer on 11 Dec 2026 (owner decision); the account
  // stays in the structured data, and articles can still be shared to X.
  const list = footer.slice(footer.indexOf("const SOCIAL = ["), footer.indexOf("];", footer.indexOf("const SOCIAL = [")));
  assert.deepEqual([...list.matchAll(/name: "([^"]+)"/g)].map((m) => m[1]), ["Instagram", "LinkedIn"]);
  assert.doesNotMatch(footer, /x\.com|twitter\.com/, "the footer has no link to X");
});
