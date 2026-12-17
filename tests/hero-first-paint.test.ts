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
