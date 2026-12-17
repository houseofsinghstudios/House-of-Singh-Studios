// The homepage's (01) Selected work, a manual scroll row since 16 Dec 2026 (owner decision: no auto
// rotating carousels; a manual scroll row for work is allowed, and it never moves on its own): six at
// most from Homepage order, no business type choice, no timer that moves the track, the arrows' names,
// the drag's click guard, the card, the spacing and the analytics.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  BUSINESS_TYPE_DEFAULTS,
  HOME_MAX,
  homeAllWorkText,
  homeCardLabel,
  homeCardLine,
  homeSelection,
  gridCardLine,
  sortIndexProjects,
  toIndexProject,
  type IndexProject,
  type IndexProjectDoc,
} from "@/lib/work-index";
import { DRAG_THRESHOLD, arrowTarget, settleLeft } from "@/lib/home-work-row";

const read = (file: string) => readFileSync(file, "utf8");
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const DIR = "src/components/homepage/selected-work";

const doc = (slug: string, extra: Partial<IndexProjectDoc> = {}): IndexProjectDoc => ({
  title: slug,
  slug,
  projectType: "client",
  publishedAt: "2026-10-01T12:00:00.000Z",
  featuredImage: { id: `${slug}-cover`, url: `https://cdn.sanity.io/images/x/y/${slug}.jpg`, width: 1200, height: 900, alt: slug },
  ...extra,
});
// Nine projects: seven featured with a Homepage order (one too many), two food and drink not featured.
const PORTFOLIO = sortIndexProjects(
  [
    doc("floreans", { sector: "food-and-drink", featured: true, homeOrder: 3 }),
    doc("carnival", { sector: "events", featured: true, homeOrder: 6 }),
    doc("marell", { sector: "fashion-and-jewellery", featured: true, homeOrder: 1 }),
    doc("tairn", { sector: "home-and-lifestyle", featured: true, homeOrder: 2 }),
    doc("three", { sector: "beauty-and-fragrance", featured: true, homeOrder: 4 }),
    doc("trilokchand", { sector: "fashion-and-jewellery", featured: true, homeOrder: 5 }),
    doc("lenta", { sector: "food-and-drink", featured: true, homeOrder: 7, projectType: "exploration" }),
    doc("bruno", { sector: "food-and-drink" }),
    doc("olive", { sector: "food-and-drink" }),
  ]
    .map((d) => toIndexProject(d, BUSINESS_TYPE_DEFAULTS))
    .filter((p): p is IndexProject => p !== null),
);

test("six at most, the Show on Homepage projects by Homepage order", () => {
  assert.equal(HOME_MAX, 6);
  assert.deepEqual(homeSelection(PORTFOLIO).map((p) => p.slug), ["marell", "tairn", "floreans", "three", "trilokchand", "carnival"]);
  // Fewer featured, fewer cards: nothing fills the row from the rest.
  assert.deepEqual(homeSelection(PORTFOLIO.filter((p) => p.slug !== "marell" && p.slug !== "lenta")).length, 5);
  assert.equal(homeSelection.length, 1, "no business type argument");
});

test("no business type choice anywhere in the row, and nothing shared with Start from it", () => {
  const files = ["SelectedWorkSection.tsx", "HomeWorkRow.tsx", "HomeWorkCard.tsx", "use-row-scroll.ts", "use-row-drag.ts", "use-row-hint.ts"];
  for (const f of files) {
    const c = code(`${DIR}/${f}`);
    assert.doesNotMatch(c, /Choice|WorkChoicePanel|sentenceWords|setHomeMarket|home-choice|businessType|useRouter|history\./, f);
  }
  for (const gone of ["src/components/work/index/HomeWorkIndex.tsx", "src/components/work/index/home-work.css", "src/components/homepage/SelectedWorkSection.tsx"]) {
    assert.equal(existsSync(gone), false, gone);
  }
});

test("no timer moves the track: only the visitor scrolls it (and the phone hint, once, by CSS)", () => {
  for (const f of ["HomeWorkRow.tsx", "HomeWorkCard.tsx", "use-row-scroll.ts", "use-row-drag.ts", "use-row-hint.ts"]) {
    const c = code(`${DIR}/${f}`);
    assert.doesNotMatch(c, /setInterval/, f);
    // The only timeouts: the click guard's reset and the snap's return after a drag.
    for (const m of c.matchAll(/setTimeout\(([^;]*)/g)) assert.match(m[1], /swallow = false|done/, `${f}: ${m[1]}`);
    // One frame's wait, only for keyboard focus: the reveal checks after the browser's own focus scroll.
    assert.equal((c.match(/requestAnimationFrame/g) || []).length, f === "use-row-scroll.ts" ? 1 : 0, f);
  }
  // scrollBy and scrollTo run only from an arrow, a drag's release, keyboard focus or Shift and the wheel.
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  assert.equal((scroll.match(/\.scroll(By|To)\(/g) || []).length, 3);
  // The hint moves the cards by transform, once a session, never on desktop or with reduced motion.
  const hint = code(`${DIR}/use-row-hint.ts`);
  assert.match(hint, /if \(!row \|\| reduced \|\| seen\(\)\) return;/);
  assert.match(hint, /\(max-width: 1080px\) and \(hover: none\) and \(pointer: coarse\)/);
  assert.match(hint, /threshold: 0\.5/);
  assert.match(hint, /window\.sessionStorage\.getItem\(HINT_KEY\)/);
  assert.match(hint, /try \{\s*window\.sessionStorage\.setItem\(HINT_KEY, "1"\);\s*\} catch/);
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-row\[data-hint\] \.sw-card \{\s*animation: sw-hint 1\.6s cubic-bezier\(0\.23, 1, 0\.32, 1\);/);
  assert.match(css, /@keyframes sw-hint \{\s*50% \{ transform: translateX\(-64px\); \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.sw-row\[data-hint\] \.sw-card \{\s*animation: none;/);
});

test("the arrows: named Previous projects and Next projects, aria-disabled at an end, hidden when every card fits", () => {
  const row = code(`${DIR}/HomeWorkRow.tsx`);
  assert.match(row, /arrow\(-1, "Previous projects", ends\.start\)/);
  assert.match(row, /arrow\(1, "Next projects", ends\.end\)/);
  assert.match(row, /<span className="sr-only">\{name\}<\/span>/);
  assert.match(row, /aria-disabled=\{disabled \|\| undefined\}/);
  assert.doesNotMatch(row, /disabled=\{disabled\}/, "still focusable at an end");
  assert.match(row, /className="sw-arrows needs-js" data-fits=\{ends\.fits \|\| undefined\}/);
  // Sized to the 11px labels (owner review, 17 Dec 2026): 16 by 9, a 1px stroke.
  assert.match(row, /<svg className="sw-arrow-icon" width="16" height="9"[^>]*aria-hidden="true">/);
  assert.match(row, /strokeWidth="1"/);
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  // At an end an arrow does nothing (arrowTarget answers null); otherwise onto a card's start, instant
  // with reduced motion.
  assert.match(scroll, /if \(target === null\) return;/);
  assert.match(scroll, /const behavior: ScrollBehavior = reduced \? "auto" : "smooth";/);
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-arrow \{[^}]*width: 44px;\s*height: 44px;[^}]*border: 0;/);
  assert.match(css, /\.sw-arrows\[data-fits\] \{\s*visibility: hidden;/, "their space kept");
  assert.match(css, /\.sw-arrow\[aria-disabled="true"\] \{\s*color: var\(--text-muted\);/);
  assert.match(css, /\.sw-arrow \{[^}]*color: var\(--text-label\);/, "Accessible Ash at rest");
  assert.match(css, /\.sw-arrow:not\(\[aria-disabled="true"\]\):hover \{\s*color: var\(--text-primary\);/, "Obsidian on hover");
  assert.match(css, /transform: translateX\(4px\);/);
});

test("the drag: more than 6px starts it, it settles on a card, and the click after it is swallowed", () => {
  assert.equal(DRAG_THRESHOLD, 6);
  // Cards 400px apart, the row 2000px long: a release near a card settles on it, leaning with the drag.
  assert.equal(settleLeft(90, 400, 2000, 1), 400, "a third of a card on goes on");
  assert.equal(settleLeft(90, 400, 2000, -1), 0);
  assert.equal(settleLeft(1990, 400, 1900, 1), 1900, "never past the end");
  assert.equal(settleLeft(-20, 400, 1900, -1), 0, "never before the start");
  const drag = code(`${DIR}/use-row-drag.ts`);
  assert.match(drag, /if \(e\.pointerType !== "mouse" \|\| e\.button !== 0\) return;/, "touch keeps the native swipe");
  assert.match(drag, /if \(Math\.abs\(dx\) <= DRAG_THRESHOLD\) return;/);
  assert.match(drag, /swallow = true;\s*setTimeout\(\(\) => \{ swallow = false; \}, 0\);/);
  assert.match(drag, /const click = \(e: MouseEvent\) => \{\s*if \(!swallow\) return;\s*e\.preventDefault\(\);\s*e\.stopPropagation\(\);/);
  assert.match(drag, /row\.addEventListener\("click", click, true\);/);
  assert.match(drag, /row\.addEventListener\("scrollend", done, \{ once: true \}\);\s*setTimeout\(done, reduced \? 0 : 700\);/, "the snap always comes back");
  assert.match(drag, /const dragStart = \(e: DragEvent\) => e\.preventDefault\(\);/);
  const card = code(`${DIR}/HomeWorkCard.tsx`);
  assert.equal((card.match(/draggable=\{false\}/g) || []).length, 2, "the image and the link");
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-row\[data-dragging\] \{\s*scroll-snap-type: none;/);
});

test("the track: native scroll with snap, the bleed, Lenis leaving sideways gestures alone, Shift and the wheel", () => {
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-row \{[^}]*overflow-x: auto;[^}]*scroll-snap-type: x mandatory;[^}]*overscroll-behavior-x: contain;[^}]*scrollbar-width: none;/);
  assert.match(css, /\.sw-card \{[^}]*scroll-snap-align: start;/);
  assert.match(css, /margin: 16px calc\(-1 \* var\(--page-px\)\) -8px -8px;\s*padding: 8px var\(--page-px\) 8px 8px;/, "to the window's right edge");
  // 2.5 cards with 24px gaps above 1080px (capped at the 1440 layout), 1.35 with 16px at 1080px and below.
  assert.match(css, /--sw-card: min\(calc\(\(100cqw - 2 \* var\(--sw-gap\)\) \/ 2\.5\), 465px\);/);
  assert.match(css, /@media \(max-width: 1080px\) \{[\s\S]*--sw-gap: 16px;\s*--sw-card: calc\(\(100cqw - var\(--sw-gap\)\) \/ 1\.35\);/);
  const row = code(`${DIR}/HomeWorkRow.tsx`);
  assert.match(row, /<ul className="sw-row" ref=\{rowRef\} data-lenis-prevent-horizontal="">/);
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  assert.match(scroll, /if \(!e\.shiftKey \|\| e\.deltaY === 0\) return;/);
  assert.match(scroll, /row\.addEventListener\("wheel", onWheel, \{ passive: false \}\);/);
});

test("keyboard: Tab moves through the card links, and a focused card scrolls fully into view", () => {
  const card = code(`${DIR}/HomeWorkCard.tsx`);
  assert.match(card, /if \(card\) onCardFocus\(card\);/);
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  assert.match(scroll, /requestAnimationFrame\(\(\) => \{[\s\S]*if \(c\.left >= r\.left - 1 && c\.right <= r\.right \+ 1\) return;\s*row\.scrollTo\(\{ left: row\.scrollLeft \+ c\.left - r\.left - ROOM, behavior \}\);/);
});

test("the card: one link, the 3:4 frame, the number, the name and label, the one line, lazy images", () => {
  const card = code(`${DIR}/HomeWorkCard.tsx`);
  assert.match(card, /export const HOME_CARD_SIZES = "\(max-width: 1080px\) 74vw, 40vw";/);
  assert.equal((card.match(/<IntentLink/g) || []).length, 1, "the whole card is one link");
  assert.match(card, /href=\{`\/work\/\$\{item\.slug\}`\}/);
  assert.match(card, /data-cursor="view"/);
  assert.match(card, /<h3 className="sw-name" style=\{\{ viewTransitionName: `project-\$\{item\.slug\}` \}\}>/);
  // No number badge (owner review, 17 Dec 2026).
  assert.doesNotMatch(card, /sw-num|padStart/);
  assert.doesNotMatch(card, /priority|preload|fetchPriority/, "nothing here competes with the hero image");
  assert.match(card, /alt=\{first\.alt\} fill sizes=\{HOME_CARD_SIZES\} loading="lazy"/);
  assert.equal((card.match(/<Image\b/g) || []).length, 1, "one image per card: no flip images");
  assert.doesNotMatch(card, /item\.year/);
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-frame \{[^}]*aspect-ratio: 3 \/ 4;[^}]*background: var\(--bg-shift\);/);
  assert.doesNotMatch(css, /\.sw-num|\.sw-img-flip|\.sw-track-line|\.sw-fill/);
  assert.match(css, /\.sw-card-head \{[^}]*margin-top: 14px;/);
  assert.match(css, /\.sw-name \{[^}]*font-size: 22px;\s*line-height: 28px;\s*font-weight: 500;\s*letter-spacing: -0\.02em;/);
  assert.match(css, /\.sw-line \{\s*margin: 6px 0 0;\s*font-size: 13px;\s*line-height: 20px;\s*color: var\(--text-secondary\);\s*white-space: nowrap;/);
  assert.match(css, /-webkit-line-clamp: 2;/);
  // The label: the business type for client work, else the Grid's type label.
  const [client, exploration] = ["floreans", "lenta"].map((s) => PORTFOLIO.find((p) => p.slug === s)!);
  assert.equal(homeCardLabel(client), "Food and drink");
  assert.equal(homeCardLabel(exploration), "Studio exploration");
  assert.equal(homeCardLabel({ projectType: "commons", sectorLabel: "Events" }), "Commons");
  assert.equal(homeCardLabel({ projectType: "parallel", sectorLabel: "" }), "Parallel");
});

// Owner review, 17 Dec 2026: no image flip on the homepage. A pointer or keyboard focus scales the image
// to 1.03 over 0.7s and turns the name Gunmetal over 0.3s (the site's image card rule); no scale with
// reduced motion; the View cursor stays.
test("no flip on the homepage: the image card hover and focus, nothing more", () => {
  for (const f of ["HomeWorkRow.tsx", "HomeWorkCard.tsx", "SelectedWorkSection.tsx"]) {
    assert.doesNotMatch(code(`${DIR}/${f}`), /useCardFlip|use-card-flip|CardFlip|flip\.|onCycleEnd|onLoaded|sw-track-line/, f);
  }
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-img \{\s*transition: transform 0\.7s cubic-bezier\(0\.23, 1, 0\.32, 1\);/);
  assert.match(css, /\.sw-name \{[^}]*transition: color 0\.3s cubic-bezier\(0\.23, 1, 0\.32, 1\);/);
  assert.match(css, /\.sw-card:has\(\.sw-link:focus-visible\) \.sw-img \{\s*transform: scale\(1\.03\);/);
  assert.match(css, /\.sw-card:has\(\.sw-link:focus-visible\) \.sw-name \{\s*color: var\(--text-secondary\);/);
  assert.match(css, /@media \(hover: hover\) \{\s*\.sw-card:hover \.sw-img \{\s*transform: scale\(1\.03\);\s*\}\s*\.sw-card:hover \.sw-name \{\s*color: var\(--text-secondary\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.sw-card:hover \.sw-img,\s*\.sw-card:has\(\.sw-link:focus-visible\) \.sw-img \{\s*transform: none;/);
  assert.match(code(`${DIR}/HomeWorkCard.tsx`), /data-cursor="view"/);
});

// Owner review, 17 Dec 2026: mandatory snap pulled short or slow trackpad gestures back to the card
// they started from. A mouse or trackpad scrolls freely; touch screens keep the snap.
test("no snap on fine pointers, mandatory snap on touch", () => {
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-row \{[^}]*scroll-snap-type: x mandatory;/, "the base, for touch");
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{\s*\.sw-row \{\s*scroll-snap-type: none;/);
  assert.ok(css.indexOf("(hover: hover) and (pointer: fine)") > css.indexOf("scroll-snap-type: x mandatory"), "after the base rule, so it wins");
});

test("the header and spacing: the h2 is the label, All work to /work, 120px under the hero (56px on phones)", () => {
  const section = code(`${DIR}/SelectedWorkSection.tsx`);
  assert.doesNotMatch(section, /^"use client"/);
  assert.match(section, /<section className="sw-section css-reveal" aria-labelledby=\{HEADING_ID\}>/);
  assert.match(section, /<h2 id=\{HEADING_ID\} className="editorial-label sw-heading">\s*\(01\) Selected work\s*<\/h2>/);
  assert.match(section, /allWork=\{homeAllWorkText\(projects\.length\)\}/);
  assert.equal(homeAllWorkText(8), "All work (08)");
  assert.equal(homeAllWorkText(12), "All work (12)");
  const row = code(`${DIR}/HomeWorkRow.tsx`);
  // All work in the label's own style (owner review, 17 Dec 2026): editorial-label, Obsidian on hover
  // with the text link underline wipe; the arrows and the link centred on the label's line.
  assert.match(row, /<Link href="\/work" className="editorial-label sw-all" data-cursor="link">/);
  const allCss = read(`${DIR}/selected-work.css`);
  assert.doesNotMatch(allCss.slice(allCss.indexOf(".sw-all {"), allCss.indexOf(".sw-all::after")), /font-size|font-weight|color: var\(--text-primary\)/, "the label's size and colour at rest");
  assert.match(allCss, /\.sw-all:hover \{\s*color: var\(--text-primary\);/);
  assert.match(allCss, /\.sw-all:hover::after \{\s*transform: scaleX\(1\);\s*transform-origin: left;/);
  assert.match(allCss, /\.sw-head \{\s*display: flex;\s*align-items: center;/);
  assert.match(allCss, /\.sw-controls \{\s*display: flex;\s*align-items: center;/);
  // Phones: one line from 375px; the arrows' empty tap padding reaches into the gap before them, never
  // over the label; on a narrower phone the controls wrap to their own line.
  const phoneCss = allCss.slice(allCss.indexOf("@media (max-width: 1080px)"));
  assert.match(phoneCss, /\.sw-head \{\s*flex-wrap: wrap;/);
  assert.match(phoneCss, /\.sw-heading \{\s*white-space: nowrap;/);
  assert.match(phoneCss, /\.sw-controls \{\s*gap: 2px;\s*margin-left: auto;/);
  assert.match(phoneCss, /\.sw-arrows \{\s*margin-left: -15px;/);
  const css = read(`${DIR}/selected-work.css`);
  assert.match(css, /\.sw-section \{\s*padding: 120px var\(--page-px\) 0;/);
  assert.match(css, /\.sw-controls \{\s*display: flex;\s*align-items: center;\s*gap: 16px;/);
  assert.match(css, /@media \(max-width: 1080px\) \{\s*\.sw-section \{\s*padding-top: 56px;/);
  // The cards 24px under the header row: 16px of margin and 8px of the track's padding.
  assert.match(css, /margin: 16px calc/);
});

test("analytics: home_work_card_click and home_work_scroll once per method; nothing from /work's events", () => {
  const row = code(`${DIR}/HomeWorkRow.tsx`);
  assert.match(row, /track\("home_work_card_click", \{ project, position \}\)/);
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  assert.match(scroll, /export type ScrollMethod = "arrow" \| "drag" \| "swipe" \| "wheel";/);
  assert.match(scroll, /if \(reported\.has\(method\)\) return;\s*reported\.add\(method\);\s*track\("home_work_scroll", \{ method \}\);/);
  for (const m of ["arrow", "swipe", "wheel"]) assert.match(scroll, new RegExp(`reportScroll\\("${m}"\\)`));
  assert.match(code(`${DIR}/use-row-drag.ts`), /reportScroll\("drag"\)/);
  for (const f of ["HomeWorkRow.tsx", "HomeWorkCard.tsx"]) assert.doesNotMatch(code(`${DIR}/${f}`), /work_project_click|industry_link_click/, f);
});

test("the page: Selected work takes only the projects, and the hero is 600px above 1080px, 270px image below", () => {
  assert.match(read("src/app/(site)/(home)/page.tsx"), /<SelectedWorkSection projects=\{indexProjects\} \/>/);
  const hero = read("src/components/homepage/hero.css");
  assert.match(hero, /\.hero \{[^}]*min-height: calc\(var\(--header-bar\) \+ 600px\);/);
  assert.doesNotMatch(hero, /100svh|110vw/);
  assert.match(hero, /\.hero-media \{\s*height: 270px;/);
});

// Owner review, 17 Dec 2026: the card's label already names the business type, so the home one line
// never repeats it. A Studio Grid line shows as written; /work keeps the full line.
test("the home one line: the deliverables alone, or the Studio Grid line as written; /work unchanged", () => {
  const deliverables = ["Logo and wordmark", "Brand specifications", "Labels", "Packaging"];
  assert.equal(homeCardLine(undefined, deliverables), "Logo and wordmark, brand specifications, labels.");
  assert.equal(gridCardLine(undefined, "Fashion and jewellery", deliverables), "Fashion and jewellery. Logo and wordmark, brand specifications, labels.");
  assert.equal(homeCardLine("Fashion and jewellery for a new label.", deliverables), "Fashion and jewellery for a new label.", "a Studio line as written");
  assert.equal(homeCardLine("", []), "", "nothing to show, no line");
  assert.equal(homeCardLine(undefined, ["TEDx stage graphics", "Signage"]), "TEDx stage graphics, signage.");
  const kermok = toIndexProject(doc("kermok", { sector: "fashion-and-jewellery", deliverables }), BUSINESS_TYPE_DEFAULTS)!;
  assert.equal(kermok.homeLine, "Logo and wordmark, brand specifications, labels.");
  assert.equal(kermok.gridLine, "Fashion and jewellery. Logo and wordmark, brand specifications, labels.");
  assert.doesNotMatch(kermok.homeLine, new RegExp(kermok.sectorLabel, "i"));
  const own = toIndexProject(doc("own", { sector: "events", gridLine: "Events. A stage system.", deliverables }), BUSINESS_TYPE_DEFAULTS)!;
  assert.equal(own.homeLine, "Events. A stage system.");
  // The homepage card takes homeLine; /work's items keep gridLine.
  assert.match(code(`${DIR}/SelectedWorkSection.tsx`), /gridLine: project\.homeLine/);
  assert.match(read("src/components/work/index/work-items.ts"), /gridLine: project\.gridLine,/);
});

// Owner review, 17 Dec 2026: with no snap on a trackpad the row can stop anywhere; an arrow always lands
// on a card's start. Next: the first start past the position; Previous: the last start before it;
// nothing at either end. Six cards 489px apart, a 900px window: the row scrolls to 2045 at most.
test("arrows land on a card's start from anywhere, the row stopped halfway through a card either way", () => {
  const starts = [0, 489, 978, 1467, 1956, 2445];
  const max = 2045;
  // Halfway through the second card (489 + 244).
  assert.equal(arrowTarget(733, starts, max, 1), 978, "Next: the third card's start");
  assert.equal(arrowTarget(733, starts, max, -1), 489, "Previous: the second card's start, not a whole card back");
  // Halfway through the first card.
  assert.equal(arrowTarget(244, starts, max, 1), 489);
  assert.equal(arrowTarget(244, starts, max, -1), 0);
  // Already on a start: one card either way.
  assert.equal(arrowTarget(978, starts, max, 1), 1467);
  assert.equal(arrowTarget(978, starts, max, -1), 489);
  // Rounding never skips a card: 1px either side of a start counts as on it.
  assert.equal(arrowTarget(978.6, starts, max, 1), 1467);
  assert.equal(arrowTarget(977.4, starts, max, -1), 489);
  // Near the end: the last start (2445) is past the row's end, so Next goes to the end; at the end, nothing.
  assert.equal(arrowTarget(1800, starts, max, 1), 1956);
  assert.equal(arrowTarget(1990, starts, max, 1), max);
  assert.equal(arrowTarget(max, starts, max, 1), null);
  assert.equal(arrowTarget(max, starts, max, -1), 1956);
  // At the start: nothing back.
  assert.equal(arrowTarget(0, starts, max, -1), null);
  assert.equal(arrowTarget(0.5, starts, max, -1), null);
  // The drag's release lands on a start too (cards evenly spaced, start i at i times the step).
  for (const left of [100, 300, 733, 1200]) for (const dir of [1, -1]) assert.ok(starts.includes(settleLeft(left, 489, max, dir)) || settleLeft(left, 489, max, dir) === max);
  // The hook measures the starts from the cards and scrolls to the target.
  const scroll = code(`${DIR}/use-row-scroll.ts`);
  assert.match(scroll, /const target = arrowTarget\(row\.scrollLeft, cardStarts\(row\), row\.scrollWidth - row\.clientWidth, direction\);\s*if \(target === null\) return;\s*row\.scrollTo\(\{ left: target, behavior \}\);/);
  assert.doesNotMatch(scroll, /scrollBy\(\{ left: direction/);
});
