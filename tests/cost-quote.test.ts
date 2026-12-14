// "Get a quote" on the Insights cost articles (Dec 2026): the slug map, the two planner placements, the
// strip before the second h2 and the call to action at the end in place of Brand Pulse. The element
// trees come from tests/support/cost-quote-tree.ts, run in its own process (client components such as
// Button cannot be imported under the react-server condition this suite runs with).
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { COST_ARTICLES, COST_QUOTE, costArticleServices } from "@/data/cost-articles";
import { NAMED_SERVICES, MAX_NEEDS } from "@/lib/project-planner/types";
import { parsePlacement, parseService, startHref } from "@/lib/project-planner/start-links";
import { splitBeforeSecondH2 } from "@/lib/article-split";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";

const read = (f: string) => readFileSync(f, "utf8");
type Found = { headings: string[]; text: string[]; buttons: { href: string; label: string }[]; links: { href: string; label: string; target?: string }[] };
const trees = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "tests/support/cost-quote-tree.ts"], { encoding: "utf8" })) as {
  mid: Found;
  end: Found;
  ctas: Record<string, { end: string | null; mid?: string | null }>;
  body: Record<string, string[]>;
};

test("cost articles: the ten slugs, each with valid named planner services the planner reads back", () => {
  assert.equal(Object.keys(COST_ARTICLES).length, 10);
  for (const [slug, services] of Object.entries(COST_ARTICLES)) {
    assert.ok(services.length >= 1 && services.length <= MAX_NEEDS, slug);
    for (const s of services) assert.ok((NAMED_SERVICES as readonly string[]).includes(s), `${slug}: ${s}`);
    assert.equal(new Set(services).size, services.length, `${slug}: no repeats`);
    const href = startHref("insight_cost_end", services);
    assert.deepEqual(parseService(new URL(href, "https://x").searchParams.get("service")), [...services], slug);
  }
  assert.deepEqual(costArticleServices("full-cost-of-rebranding-in-canada"), ["identity", "strategy"]);
  assert.deepEqual(costArticleServices("how-much-does-a-website-cost-in-canada"), ["website"]);
  assert.equal(costArticleServices("brand-colour-meanings"), null);
  assert.equal(costArticleServices("constructor"), null, "own keys only");
});

test("planner: both cost article placements are accepted and recorded", () => {
  assert.equal(parsePlacement("insight_cost_mid"), "insight_cost_mid");
  assert.equal(parsePlacement("insight_cost_end"), "insight_cost_end");
  assert.equal(parsePlacement("insight_cost_other"), "direct");
  assert.equal(startHref("insight_cost_mid", ["identity", "strategy"]), "/start?service=identity,strategy&from=insight_cost_mid");
});

test("the mid strip: its copy word for word, one button into the planner", () => {
  assert.deepEqual(trees.mid.text, ["(Your project)", "Ranges show the market. Your scope sets your number."]);
  assert.deepEqual(trees.mid.buttons, [{ href: "/start?service=identity,strategy&from=insight_cost_mid", label: "Get a quote" }]);
  assert.deepEqual(trees.mid.headings, [], "the strip adds no heading to the article outline");
  assert.deepEqual(trees.mid.links, []);
});

test("the end call to action: its copy word for word, Get a quote, then Book a discovery call in a new tab", () => {
  assert.deepEqual(trees.end.headings, ["Get a quote for your project."]);
  assert.deepEqual(trees.end.text, [
    "(Next step)",
    "Tell us what you need in two minutes. We reply within one business day, scope it with you on a 30 minute call, then send a written quote.",
    "Prefer to talk first? Book a discovery call.",
  ]);
  assert.deepEqual(trees.end.buttons, [{ href: "/start?service=website&from=insight_cost_end", label: "Get a quote" }]);
  assert.deepEqual(trees.end.links, [{ href: DISCOVERY_CALL_URL, label: "Book a discovery call", target: "_blank" }]);
  // Same footprint as Brand Pulse: its aside, label, heading, text and button classes.
  const src = read("src/components/insights/CostQuoteCta.tsx");
  for (const cls of ["bp-article-cta", "editorial-label bp-label", "bp-block-heading", "bp-text", "bp-btn"]) assert.ok(src.includes(`className="${cls}"`), cls);
});

test("the copy: no prices, no hyphens or dashes", () => {
  const all = JSON.stringify(COST_QUOTE);
  assert.doesNotMatch(all, /[$€£]|\d+\s*(k|K|CAD|dollars?)\b/);
  assert.doesNotMatch(all, /[-‐-―]/);
});

test("the article page: the quote on a mapped slug, Brand Pulse on every other", () => {
  assert.deepEqual(trees.ctas.mapped, { end: "CostQuoteCta:end:identity", mid: "CostQuoteCta:mid:identity" });
  assert.deepEqual(trees.ctas.rebrand, { end: "CostQuoteCta:end:identity,strategy", mid: "CostQuoteCta:mid:identity,strategy" });
  assert.deepEqual(trees.ctas.other, { end: "BrandPulseArticleCta", mid: null });
  assert.deepEqual(trees.ctas.prototype, { end: "BrandPulseArticleCta" });
  const page = read("src/app/(site)/insights/[slug]/page.tsx");
  assert.match(page, /const ctas = articleCtas\(post\.slug\.current\);/);
  assert.match(page, /<InsightArticle post=\{withImageUrls\(post\)\} endCta=\{ctas\.end\} midCta=\{ctas\.mid\}/);
  assert.doesNotMatch(page, /BrandPulseArticleCta/, "the choice lives in article-ctas.tsx");
  assert.match(read("src/components/insights/InsightArticle.tsx"), /<ArticleBody body=\{post\.body\} mid=\{midCta\} \/>/);
});

test("the mid strip lands just before the second h2, and nowhere with fewer than two", () => {
  assert.deepEqual(trees.body.three, ["a h1 b", "MID", "h2 c h3"]);
  assert.deepEqual(trees.body.one, ["a h1 b"]);
  assert.deepEqual(trees.body.none, ["a"]);
  const h2 = (k: string) => ({ _type: "block", _key: k, style: "h2" });
  const p = (k: string) => ({ _type: "block", _key: k, style: "normal" });
  // An h3 or an image never counts as an h2.
  const split = splitBeforeSecondH2([h2("a"), { _type: "block", _key: "b", style: "h3" }, { _type: "image", _key: "c" }, p("d"), h2("e"), p("f")]);
  assert.deepEqual(split && [split.before.map((b) => b._key), split.after.map((b) => b._key)], [["a", "b", "c", "d"], ["e", "f"]]);
  assert.equal(splitBeforeSecondH2([p("a"), h2("b")]), null);
  assert.equal(splitBeforeSecondH2([]), null);
});
