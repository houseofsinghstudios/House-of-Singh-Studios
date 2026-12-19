// The conversion fixes from the 18 Dec 2026 UI and UX review (owner decisions, Maninder, 18 Dec 2026):
// the main action in the drawer, in the homepage hero and in the header from 768px up; a taller hero
// image on tablets; a shorter (02) Your market panel on phones; and the hero caption in step with the
// image and the word. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_WORD, HERO_PLAN, heroFrame, heroWordFor } from "@/lib/homepage-hero";
import { ENTRY_PLACEMENTS, parsePlacement } from "@/lib/project-planner/start-links";

const read = (f: string) => readFileSync(f, "utf8");
// The CSS of the first block that opens with this exact header.
function block(css: string, header: string): string {
  const at = css.indexOf(header);
  assert.ok(at >= 0, header);
  return css.slice(at, css.indexOf("\n}", at));
}

test("placements: drawer and home_hero are recorded as attribution.entryPlacement", () => {
  for (const p of ["drawer", "home_hero"] as const) {
    assert.ok(ENTRY_PLACEMENTS.includes(p), p);
    assert.equal(parsePlacement(p), p);
  }
  assert.equal(parsePlacement("drawer_cta"), "direct");
});

test("drawer: Plan your project, full width, after the More pages group and before the foot", () => {
  const drawer = read("src/components/layout/MenuDrawer.tsx");
  assert.ok(drawer.indexOf('className="menu-drawer-more"') < drawer.indexOf("menu-drawer-cta"));
  assert.ok(drawer.indexOf("menu-drawer-cta") < drawer.indexOf("<DrawerFoot"));
  assert.match(drawer, /<IntentLink\s+href="\/start\?from=drawer"\s+className="btn-primary menu-drawer-cta"/);
  // It closes the drawer like the links, and is tracked as the header's action from the drawer.
  assert.match(drawer, /track\("header_cta_click", \{ location: "drawer" \}\);\s*onClose\(\);/);
  // Its stagger index follows the last link.
  assert.match(drawer, /const CTA_INDEX = DRAWER_LINKS\.length \+ MORE_LINKS\.length;/);
  assert.match(drawer, /style=\{\{ "--i": CTA_INDEX \} as React\.CSSProperties\}/);
  // Inside the panel, so the Tab loop (every focusable element in it) reaches it.
  assert.match(drawer, /const FOCUSABLE = 'a\[href\]/);
  const css = read("src/app/globals.css");
  const cta = block(css, ".menu-drawer-cta {");
  assert.match(cta, /height: 48px;/);
  assert.match(cta, /margin-top: 32px;/);
  assert.match(block(css, '.menu-drawer[data-open="true"] .menu-drawer-cta {'), /transition-delay: calc\(0\.16s \+ var\(--i, 0\) \* 50ms\);/);
});

test("header: Plan your project from 768px up, beside the menu button; wordmark and menu only below", () => {
  const css = read("src/app/globals.css");
  const tablet = css.slice(css.indexOf("/* ── Responsive: Nav hamburger at 1080px and below ── */"), css.indexOf("/* ── Responsive: Mobile below 768px ── */"));
  assert.match(tablet, /\.header-desktop-nav \.header-nav-link \{\s*display: none;/);
  assert.doesNotMatch(tablet, /\.header-desktop-nav \{\s*display: none/);
  assert.match(tablet, /\.header-desktop-nav \{\s*margin-right: 6px;/, "16px from the menu's lines (its box starts 10px before them)");
  // 44px to the finger, painted 36px.
  assert.match(tablet, /\.header-cta \{\s*padding: 10px 16px;\s*border-block: 4px solid transparent;\s*background-clip: padding-box;/);
  const phone = css.slice(css.indexOf("/* ── Responsive: Mobile below 768px ── */"));
  assert.match(phone.slice(0, phone.indexOf("/* ── Interaction 4")), /\.header-desktop-nav \{\s*display: none;/);
  // Same tracking as before.
  assert.match(read("src/components/layout/Header.tsx"), /track\("header_cta_click", \{ location: "header" \}\)/);
});

test("hero: one action under the value line on phones, the standalone action link, tracked as hero", () => {
  assert.deepEqual(HERO_PLAN, { label: "Plan your project", href: "/start?from=home_hero" });
  const interactive = read("src/components/homepage/HeroInteractive.tsx");
  const statement = interactive.slice(interactive.indexOf('<div className="hero-statement">'));
  assert.ok(statement.indexOf("<HeroLine") < statement.indexOf("hero-plan"), "after the value line");
  assert.match(statement, /<IntentLink href=\{HERO_PLAN\.href\} className="as-link hero-plan" data-cursor="link" onClick=\{\(\) => track\("header_cta_click", \{ location: "hero" \}\)\}>\s*<span className="as-link-text">\{HERO_PLAN\.label\}<\/span>/);
  // The value line itself stays non interactive.
  assert.doesNotMatch(read("src/components/homepage/HeroLine.tsx"), /<a |href=|onClick/);
  const css = read("src/components/homepage/hero.css");
  assert.match(css, /\.hero-plan \{\s*width: fit-content;\s*margin-top: 24px;/);
  // 44px to the finger at 1080px and below: .as-link's 11px of padding, taken back by the margins.
  const below = css.slice(css.indexOf("@media (max-width: 1080px)"));
  assert.match(below, /\.hero-plan \{\s*margin-top: 13px;\s*margin-bottom: -11px;/);
  assert.match(read("src/components/associates/associates.css"), /@media \(max-width: 1080px\) \{\s*\.as-link \{\s*display: block;\s*padding: 11px 0;/);
  assert.match(read("src/components/homepage/HeroSection.tsx"), /import "@\/components\/associates\/associates\.css";/);
  // Phones only (owner decision, 19 Dec 2026): from 768px up the header carries the action, so the hero
  // link is not rendered (display none: no space, not in the tab order), at the header button's own
  // breakpoint, with two classes so .as-link's display: block never wins.
  assert.match(css, /@media \(min-width: 768px\) \{\s*\.hero-statement \.hero-plan \{\s*display: none;\s*\}\s*\}/);
  assert.match(read("src/app/globals.css"), /Below 768px the header is the studio's name and the menu button only[^*]*\*\/\s*\.header-desktop-nav \{\s*display: none;/, "the header button hides below 768px");
});

test("hero image: clamp(360px, 42vw, 460px) from 768px to 1080px, 270px below; sizes unchanged", () => {
  const css = read("src/components/homepage/hero.css");
  assert.match(css, /@media \(min-width: 768px\) and \(max-width: 1080px\) \{\s*\.hero-media \{\s*height: clamp\(360px, 42vw, 460px\);/);
  assert.match(css, /\.hero-media \{\s*height: 270px;/);
  // Full width at every width up to 1080px, so the sizes stay right for the taller band.
  assert.match(read("src/components/homepage/HeroImages.tsx"), /const SIZES = "\(max-width: 1080px\) 100vw, 54vw";/);
});

test("hero: the image, the caption and the word read one index (heroFrame)", () => {
  const entries = [{ heroWord: "gelato shops" }, { heroWord: "apparel labels" }, { heroWord: "beauty labels" }];
  assert.deepEqual(heroFrame(entries, 0, false, true), { index: 0, word: DEFAULT_WORD });
  assert.deepEqual(heroFrame(entries, 2, false, true), { index: 2, word: "beauty labels" });
  assert.deepEqual(heroFrame(entries, 0, true, true), { index: 0, word: "gelato shops" });
  for (let i = 0; i < entries.length; i++) assert.equal(heroFrame(entries, i, true, true).word, heroWordFor(entries, i, true));
  // Nothing moves: the first project and "businesses", whatever the rotation says.
  assert.deepEqual(heroFrame(entries, 2, true, false), { index: 0, word: DEFAULT_WORD });

  const interactive = read("src/components/homepage/HeroInteractive.tsx");
  assert.match(interactive, /const \{ index, word \} = heroFrame\(entries, rotation\.index, rotation\.looped, moving\);/);
  assert.match(interactive, /<HeroImages\s+entries=\{entries\}\s+index=\{index\}/);
  assert.match(interactive, /<HeroCaption entries=\{entries\} index=\{index\}/);
  assert.match(interactive, /<HeroLine word=\{word\}/);
  // The caption has no copy of the project on show and no clock of its own: it shows the entry at index.
  const caption = read("src/components/homepage/HeroCaption.tsx");
  assert.doesNotMatch(caption, /useState|useEffect|setTimeout|FADE_MS/);
  assert.match(caption, /data-visible=\{i === index\} inert=\{i !== index\}/);
  // The old caption fades out over the first half of the image's crossfade, the new one in over the second.
  const css = read("src/components/homepage/hero.css");
  assert.match(css, /\.hero-slide \{[^}]*transition: opacity 1\.2s cubic-bezier\(0\.45, 0, 0\.25, 1\);/);
  assert.match(block(css, ".hero-caption-body {"), /transition: opacity 0\.6s cubic-bezier\(0\.45, 0, 0\.25, 1\), visibility 0s linear 0\.6s;/);
  assert.match(block(css, '.hero-caption-body[data-visible="true"] {'), /transition: opacity 0\.6s cubic-bezier\(0\.45, 0, 0\.25, 1\) 0\.6s, visibility 0s linear 0\.6s;/);
  const below = css.slice(css.indexOf("@media (max-width: 1080px)"));
  assert.match(below, /\.hero-slide \{\s*transition-duration: 1\.4s;/);
  assert.match(below, /\.hero-caption-body \{\s*transition-duration: 0\.7s, 0s;\s*transition-delay: 0s, 0\.7s;/);
  // The late image rule is unchanged: the index moves only once the next image is ready.
  assert.match(read("src/components/homepage/HeroImages.tsx"), /if \(!waiting\.current \|\| haltedRef\.current \|\| !ready\.current\.has\(nextRef\.current\)\) return;/);
});

test("Your market on phones: why, our work and the link only; the desktop panel keeps all four blocks", () => {
  const panel = read("src/components/homepage/your-market/YourMarketPanel.tsx");
  const desktopOnly = panel.slice(panel.indexOf("{!phone && (\n        <>"), panel.indexOf("</>\n      )}"));
  assert.match(desktopOnly, /MARKET_COPY\.rule/);
  assert.match(desktopOnly, /MARKET_COPY\.design/);
  assert.doesNotMatch(desktopOnly, /MARKET_COPY\.(why|work)/);
  const rest = panel.replace(desktopOnly, "");
  assert.match(rest, /MARKET_COPY\.why/);
  assert.match(rest, /MARKET_COPY\.work/);
  assert.match(rest, /MARKET_COPY\.noWork/);
  assert.match(rest, /MARKET_COPY\.link\(market\.linkPhrase\)/);
  // The accordion asks for the phone panel whether or not the page runs in the browser.
  // (Rendered on the server since 19 Dec 2026: the section builds both panels and the island places them.)
  assert.match(read("src/components/homepage/your-market/YourMarketSection.tsx"), /desk: <YourMarketPanel market=\{m\} \/>, phone: <YourMarketPanel market=\{m\} phone \/>/);
  assert.match(read("src/components/homepage/your-market/MarketAccordion.tsx"), /\{m\.phone\}/);
  assert.match(read("src/components/homepage/your-market/MarketDesk.tsx"), /\{m\.desk\}/);
});
