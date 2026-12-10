// Small text on a Cloudy White hover ground turns Gunmetal while the ground shows, as on .surface-cloudy
// panels and the homepage What we do rows: Accessible Ash is 3.91:1 on Cloudy White (22 Nov 2026).
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("hover grounds: every Cloudy White hover sets --text-label to Gunmetal", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const rule = css.match(/@media \(hover: hover\) \{\s*((?:\.[\w-]+:hover,?\s*)+)\{\s*--text-label: var\(--text-secondary\);/);
  assert.ok(rule, "the shared hover rule");
  for (const sel of [".row-bleed:hover", ".svc-del-row:hover", ".svc-acc-row:hover", ".about-team-card:hover"]) {
    assert.ok(rule[1].includes(sel), sel);
  }
  // The AI Lab comparison rows left with the AI Lab page (Dec 2026); the Approach rows are .row-bleed.
  assert.ok(!rule[1].includes(".ai-compare-data:hover"));
  assert.match(css, /\.surface-cloudy,\s*\.svc-block-img-placeholder \{\s*--text-label: var\(--text-secondary\);/);
});

test("About process numbers: Accessible Ash at full strength, read with their step", () => {
  const css = readFileSync("src/components/about/about.css", "utf8");
  const rule = css.slice(css.indexOf(".about-process-ghost {"), css.indexOf("}", css.indexOf(".about-process-ghost {")));
  assert.match(rule, /color: var\(--text-label\);/);
  assert.doesNotMatch(rule, /opacity|--text-muted/);
  assert.match(css, /font-size: clamp\(28px, 3vw, 40px\)/);
  const about = readFileSync("src/components/about/AboutClient.tsx", "utf8");
  assert.match(about, /<span className="about-process-ghost">\{String\(i \+ 1\)\.padStart\(2, "0"\)\}<\/span>/);
});

test("/about careers link: the hover changes colour, never opacity (site audit S-18)", () => {
  const css = readFileSync("src/components/about/about.css", "utf8");
  assert.match(css, /\.about-careers-link:hover \{\s*color: var\(--text-secondary\);\s*\}/);
  assert.doesNotMatch(css, /\.about-careers-link:hover \{[^}]*opacity/);
  assert.match(css, /\.about-careers-link \{[^}]*transition: color 0\.3s cubic-bezier\(0\.23, 1, 0\.32, 1\);/);
});
