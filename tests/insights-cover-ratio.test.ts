// Insights cover frames stay 16:9 at every width (Dec 2026). Every Insights cover is a 16:9 image with the
// article title and the "House of Singh Studios / Insights" line set into the left side of the artwork, and
// the frames crop with object-fit cover, so any other ratio cuts the title: a 4:3 frame on phones trimmed
// about a quarter of the width and read "w to Write a / line That Works". The guard reads every rule in
// insights.css, article.css and globals.css whose subject is one of the three cover frames (the /insights
// hero, the cards and the article hero), media queries included, and fails on any aspect-ratio but 16/9.
// Images inside the article text (.art-figure-inner) are not covers and are not checked.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const FILES = ["src/components/insights/insights.css", "src/components/insights/article.css", "src/app/globals.css"];
const FRAMES = ["ins-featured-img", "ins-card-img", "art-hero-img"];

type Hit = { file: string; frame: string; selector: string; ratio: string };

// Innermost rule blocks only, so a rule inside @media is read with its own selector.
function coverRatios(css: string, file: string): Hit[] {
  const hits: Hit[] = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const ratios = [...m[2].matchAll(/aspect-ratio\s*:\s*([^;]+)/g)].map((r) => r[1].trim());
    if (!ratios.length) continue;
    for (const selector of m[1].split(",").map((s) => s.trim())) {
      // The frame must be the selector's subject: ".ins-card-img", ".x .ins-card-img:hover", not ".ins-card-img-inner".
      const frame = FRAMES.find((f) => new RegExp(`\\.${f}(?![\\w-])[^\\s>+~]*$`).test(selector));
      if (frame) for (const ratio of ratios) hits.push({ file, frame, selector, ratio });
    }
  }
  return hits;
}

const is169 = (ratio: string) => ratio.replace(/\s+/g, "").replace(/!important$/, "") === "16/9";

test("insights covers: every cover frame is 16:9, at every width", () => {
  const hits = FILES.flatMap((f) => coverRatios(readFileSync(f, "utf8"), f));
  const wrong = hits.filter((h) => !is169(h.ratio));
  assert.deepEqual(wrong, [], "a cover frame has a ratio other than 16/9, which cuts the title set into the artwork");
  for (const frame of FRAMES) {
    assert.ok(hits.some((h) => h.frame === frame && is169(h.ratio)), `.${frame} declares aspect-ratio: 16/9`);
  }
});

test("insights covers: the guard catches a ratio inside a media query", () => {
  const css = `.ins-featured-img { aspect-ratio: 16/9; }
    .ins-card-img-inner { aspect-ratio: 1; }
    .art-figure-inner { aspect-ratio: 4/3; }
    @media (max-width: 767px) { .ins-grid { gap: 0; } .art-hero-img { aspect-ratio: 4 / 3; } }`;
  const hits = coverRatios(css, "sample.css");
  assert.deepEqual(
    hits.map((h) => [h.frame, h.ratio, is169(h.ratio)]),
    [
      ["ins-featured-img", "16/9", true],
      ["art-hero-img", "4 / 3", false],
    ],
  );
});
