// The website mockup block (blockWebsite): the auto scroll's rules (src/lib/website-scroll.ts), the
// hand over to the visitor and back, the pause, reduced motion, the Sanity mapping, and the rule that
// a mockup never becomes any other image on the site. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { initialScroll, keyPixels, mayRun, pauseLabel, release, step, take, togglePause, wheelGoesTo, wheelPixels, WEBSITE_SCROLL, type ScrollState } from "@/lib/website-scroll";
import { indexImages, WEBSITE_BLOCK, type IndexImageDoc } from "@/lib/work-index";
import {
  barText,
  DEFAULT_PAGE_NAME,
  hasTabs,
  isSentenceCase,
  MORE_PAGES_MAX,
  nextPage,
  PAGE_NAME_MAX,
  pageNameProblem,
  regionLabel,
  tabKeyTarget,
  tabNumber,
  turnLength,
  turnProgress,
  WEBSITE_PAGES,
  websitePages,
} from "@/lib/website-pages";

process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||= "test";
process.env.NEXT_PUBLIC_SANITY_DATASET ||= "test";
const read = (file: string) => readFileSync(file, "utf8");
// Source without comments, so a rule checks the code and not its explanation.
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

// Runs the auto scroll for `ms` in 16ms frames against a frame that can scroll `max` px.
function run(s: ScrollState, ms: number, max: number): ScrollState {
  let state = s;
  for (let t = 0; t < ms; t += 16) state = step(state, Math.min(16, ms - t), state.pos, max);
  return state;
}

test("the loop: hold at the top, read down at 40px a second, hold at the bottom, glide back, hold", () => {
  const max = 400;
  let s = run(initialScroll(), WEBSITE_SCROLL.holdTop - 50, max);
  assert.equal(s.phase, "top");
  assert.equal(s.pos, 0, "the top shows first, still");
  s = run(s, 100, max);
  assert.equal(s.phase, "down");
  s = run(s, 1000, max);
  assert.ok(Math.abs(s.pos - 40) < 3, `about 40px after a second, got ${s.pos}`);
  // 360px more at 40px a second: nine seconds to the bottom.
  s = run(s, 9100, max);
  assert.equal(s.phase, "bottom");
  assert.equal(s.pos, max);
  // Already a little way into the hold (the last frame overshot the bottom).
  s = run(s, WEBSITE_SCROLL.holdBottom - s.phaseTime - 50, max);
  assert.equal(s.phase, "bottom", "holds 2 seconds at the bottom");
  s = run(s, 100, max);
  assert.equal(s.phase, "up");
  s = run(s, WEBSITE_SCROLL.glide / 2, max);
  assert.ok(s.pos > 0 && s.pos < max / 2, "the glide eases: past halfway in half the time");
  s = run(s, WEBSITE_SCROLL.glide, max);
  assert.equal(s.phase, "top");
  assert.equal(s.pos, 0);
  assert.deepEqual(WEBSITE_SCROLL, { speed: 40, holdBottom: 2000, holdTop: 2000, glide: 1200, resumeAfter: 1500, engageAfter: 600 });
});

test("hand over: a pointer, touch or focus stops it at once; letting go resumes after 1.5s from the same place", () => {
  let s: ScrollState = { ...initialScroll(), phase: "down", pos: 120 };
  s = take(s);
  // The visitor scrolls by hand to 300: the auto scroll follows the real position and moves nothing.
  s = step(s, 16, 300, 1000);
  assert.equal(s.pos, 300);
  s = step(s, 500, 300, 1000);
  assert.equal(s.pos, 300, "still the visitor's while held");
  s = release(s);
  assert.equal(s.resumeIn, WEBSITE_SCROLL.resumeAfter);
  s = step(s, 1400, 300, 1000);
  assert.equal(s.pos, 300, "waits after letting go");
  assert.ok(s.resumeIn > 0);
  s = step(s, 100, 300, 1000);
  assert.equal(s.resumeIn, 0);
  assert.equal(s.phase, "down");
  assert.equal(s.pos, 300, "resumes from where the visitor left it, never the top");
  s = step(s, 1000, s.pos, 1000);
  assert.ok(s.pos > 330 && s.pos < 350, "then reads on from there");
  // Taking control again during the wait cancels it.
  s = take(release(take(s)));
  assert.equal(s.resumeIn, 0);
  assert.ok(s.held);
});

test("letting go at the bottom holds there before gliding back; release without a hold changes nothing", () => {
  let s = release(take({ ...initialScroll(), phase: "down" }));
  s = step(s, WEBSITE_SCROLL.resumeAfter, 999.5, 1000);
  assert.equal(s.phase, "bottom");
  const idle = initialScroll();
  assert.equal(release(idle), idle);
});

test("pause: nothing moves until played again, and hover still scrolls by hand", () => {
  let s = togglePause({ ...initialScroll(), phase: "down", pos: 50 });
  assert.ok(s.paused);
  s = run(s, 5000, 1000);
  assert.equal(s.pos, 50, "paused stays put");
  s = release(take(s));
  s = step(s, 5000, 80, 1000);
  assert.equal(s.pos, 80, "the hand still scrolls it; the pause holds after letting go");
  assert.ok(s.paused);
  s = togglePause(s);
  // The 1.5s wait from letting go, then a second of reading.
  s = run(s, WEBSITE_SCROLL.resumeAfter + 1000, 1000);
  assert.ok(s.pos > 80, "played again, it reads on from there");
  assert.equal(pauseLabel(false), "Pause the scrolling");
  assert.equal(pauseLabel(true), "Play the scrolling");
});

test("it runs only on screen, in a visible tab, with motion allowed; it waits for the mockup to load", () => {
  assert.equal(mayRun({ reducedMotion: false, inView: true, visible: true }), true);
  assert.equal(mayRun({ reducedMotion: true, inView: true, visible: true }), false, "reduced motion: never");
  assert.equal(mayRun({ reducedMotion: false, inView: false, visible: true }), false, "off screen: never");
  assert.equal(mayRun({ reducedMotion: false, inView: true, visible: false }), false, "hidden tab: never");
  const s = run({ ...initialScroll(), phase: "down" }, 3000, 0);
  assert.equal(s.pos, 0);
  assert.equal(s.phase, "down", "nothing to scroll yet, so it waits");
});

test("the island: the page comes first; hover, a click, focus, the view and visibility are watched; a tap pauses", () => {
  const hook = read("src/components/casestudy/blocks/use-website-scroll.ts");
  for (const event of ["pointerenter", "pointerleave", "pointerdown", "click", "focusin", "focusout", "wheel", "keydown"]) assert.match(hook, new RegExp(`"${event}"`), event);
  assert.match(hook, /new IntersectionObserver/);
  assert.match(hook, /visibilitychange/);
  assert.match(hook, /requestAnimationFrame/);
  assert.match(hook, /el\.scrollTop = next\.pos/, "the auto scroll only moves scrollTop");
  const frame = read("src/components/casestudy/blocks/WebsiteFrame.tsx");
  assert.match(frame, /className="cs-web-scroll" tabIndex=\{0\} role="region" aria-label=\{`Website design, \$\{kind\}`\}>/);
  // Lenis is told to leave a wheel event alone only when the mockup takes it, never always.
  assert.doesNotMatch(frame, /data-lenis-prevent/);
  assert.match(hook, /el\.setAttribute\("data-lenis-prevent", ""\);\s*w\.preventDefault\(\);/);
  assert.match(hook, /el\.removeAttribute\("data-lenis-prevent"\);/);
  // Engaging: a rest of engageAfter with no page scroll, or a click (mouse or pen only); a tap pauses.
  assert.match(hook, /WEBSITE_SCROLL\.engageAfter/);
  assert.match(hook, /\[window, "scroll", onPageScroll/);
  assert.match(hook, /"pointerdown", \(e\) => \{ lastPointer = \(e as PointerEvent\)\.pointerType; if \(mouse\(e\)\)/);
  assert.match(hook, /lastPointer === "touch" && !\(e\.target as Element\)\.closest\("\.cs-web-pause"\)\) onTap\.current\?\.\(\)/);
  assert.doesNotMatch(hook, /"touchstart"|"touchend"/, "a finger never takes the mockup: the swipe is the page's");
  assert.doesNotMatch(frame, /priority|fetchPriority/, "never priority");
  const frames = code("src/components/casestudy/blocks/WebsiteFrames.tsx");
  // One button for both frames, named for what it will do, no aria-pressed, only with motion allowed.
  // One button element, placed in each frame; the CSS shows the one in the frame on screen.
  assert.equal(frames.match(/<button/g)?.length, 1);
  assert.match(frames, /const moving = reduced === false;/);
  assert.match(frames, /moving && \(\s*<button type="button" className=\{`cs-web-pause cs-web-pause--\$\{kind\} needs-js`\} aria-label=\{pauseLabel\(paused\)\}/);
  assert.match(frames, /onTap: moving \? toggle : undefined/);
  assert.doesNotMatch(frames, /aria-pressed/);
  assert.match(frames, /const shared = \{ site, paused, enabled: moving, /);
  const css = read("src/components/casestudy/blocks/website-block.css");
  assert.doesNotMatch(css, /border-radius|box-shadow|gradient/);
  assert.match(css, /aspect-ratio: 16 \/ 10;/);
  assert.match(css, /aspect-ratio: 9 \/ 19\.5;/);
  // Once the page runs the viewport is no native scroller, so a swipe or an unengaged wheel is the page's.
  assert.match(css, /html\[data-js\] \.cs-web-scroll \{\s*overflow-y: hidden;/);
  // Tops aligned; at 1080px and below only the phone frame when there is one.
  assert.match(css, /\.cs-web-frames \{[^}]*align-items: start;/);
  // (With tabs, the desktop frame's column, .cs-web-desktop, hides with it.)
  assert.match(css, /@media \(max-width: 1080px\) \{\s*\.cs-web-frames\[data-phone\] \.cs-web-frame--desktop,\s*\.cs-web-frames\[data-phone\] \.cs-web-desktop \{\s*display: none;/);
  assert.match(css, /@media \(min-width: 1081px\) \{\s*\.cs-web-pause--phone \{\s*display: none;/);
});

test("mapping: the block maps with its frame widths, a plain site address, and an optional phone", async () => {
  const { mapBlocks } = await import("@/lib/sanity/projects");
  const image = (n: number, width: number, height: number) => ({
    alt: `page ${n}`,
    asset: { _id: `image-${String(n).repeat(40)}-${width}x${height}-jpg`, metadata: { dimensions: { width, height } } },
  });
  const [full, desktopOnly] = mapBlocks(
    [
      { _type: "blockWebsite", _key: "w1", site: "https://kave.com", caption: "Homepage design", desktop: image(1, 2880, 12000), phone: image(2, 1170, 15000) },
      { _type: "blockWebsite", _key: "w2", desktop: image(3, 2880, 9000), phone: { alt: "no file" } },
    ],
    "kave",
    "Kave",
  );
  assert.equal(full.type, "website");
  if (full.type !== "website" || desktopOnly.type !== "website") return;
  assert.match(full.desktop.src, /[?&]w=1800\b/, "desktop capped at 1800");
  assert.match(full.phone!.src, /[?&]w=900\b/, "phone capped at 900");
  assert.equal(full.desktop.height, 12000);
  assert.equal(full.site, "kave.com", "shown as plain text, never a link");
  assert.equal(full.caption, "Homepage design");
  assert.equal(desktopOnly.phone, undefined, "a phone without a file is left out");
  const original = console.warn;
  console.warn = () => {};
  try {
    assert.deepEqual(mapBlocks([{ _type: "blockWebsite", _key: "w3" }], "kave", "Kave"), [], "no desktop: skipped");
  } finally {
    console.warn = original;
  }
});

test("a website mockup is never another image: not the work strip or window, the hero, What we do or a card", () => {
  const img = (id: string): IndexImageDoc => ({ id, url: `https://cdn.sanity.io/images/x/y/${id}.jpg`, width: 1200, height: 900, alt: id });
  const images = indexImages(
    { featuredImage: img("cover"), blockImages: [{ _type: WEBSITE_BLOCK, image: img("mockup") }, { _type: "blockFull", image: img("photo") }] },
    "Kave",
  );
  assert.deepEqual(images.map((i) => i.alt), ["cover", "photo"]);
  const projects = read("src/lib/sanity/projects.ts");
  assert.match(projects, /"blockImages": blocks\[_type != "blockWebsite"\]/, "the index query leaves the block out");
  // Only the case study page's block projection reads a website block; no other query or mapper does.
  for (const file of readdirSync("src/lib/sanity")) {
    const src = code(`src/lib/sanity/${file}`);
    const reads = (src.match(/blockWebsite/g) || []).length;
    if (file === "projects.ts") assert.equal(reads, 3, "the projection, the index exclusion and the mapper");
    else assert.equal(reads, 0, file);
  }
  for (const file of ["src/lib/homepage-hero.ts", "src/lib/what-we-do.ts"]) assert.doesNotMatch(read(file), /blocks|blockWebsite/, file);
});

test("Studio: the block is registered, its desktop mockup required, described as our own design files", () => {
  const schema = read("sanity/schemas/blocks/blockWebsite.ts");
  assert.match(schema, /name: "blockWebsite"/);
  assert.match(schema, /name: "desktop",[\s\S]*?validation: \(rule\) => rule\.required\(\)/);
  assert.match(schema, /Never a screenshot of the client's live site/);
  assert.match(read("sanity/schemas/index.ts"), /blockWebsite,/);
  assert.match(read("sanity/schemas/caseStudy.ts"), /\{ type: "blockWebsite" \}/);
});

test("the wheel: the page's until the visitor engages; then the mockup's, passing on to the page at either end", () => {
  assert.equal(wheelGoesTo(false, 300, 1000, 100), "page", "not engaged: always the page");
  assert.equal(wheelGoesTo(true, 300, 1000, 100), "frame");
  assert.equal(wheelGoesTo(true, 300, 1000, -100), "frame");
  assert.equal(wheelGoesTo(true, 1000, 1000, 100), "page", "at the bottom, down goes to the page");
  assert.equal(wheelGoesTo(true, 0, 1000, -100), "page", "at the top, up goes to the page");
  assert.equal(wheelGoesTo(true, 0, 1000, 100), "frame");
  assert.equal(wheelGoesTo(true, 0, 0, 100), "page", "nothing loaded yet");
  assert.equal(wheelPixels(3, 1, 500), 48, "lines");
  assert.equal(wheelPixels(1, 2, 500), 500, "pages");
  assert.equal(wheelPixels(120, 0, 500), 120, "pixels");
  assert.equal(keyPixels("ArrowDown", false, 500, 2000, 100), 40);
  assert.equal(keyPixels("PageUp", false, 500, 2000, 100), -450);
  assert.equal(keyPixels(" ", true, 500, 2000, 100), -450);
  assert.equal(keyPixels("End", false, 500, 2000, 100), 1900);
  assert.equal(keyPixels("Home", false, 500, 2000, 100), -100);
  assert.equal(keyPixels("Tab", false, 500, 2000, 100), null, "other keys stay the browser's");
});

// ── More pages: one frame, a tab per page (Dec 2026, the canvas "Website preview module", artboard A) ──

test("pages: the main page first (Home unless named), then the more pages; tabs only from two pages", () => {
  const more = [{ name: "Shop", image: "shop" }, { name: "Product page", image: "product" }];
  assert.deepEqual(websitePages("home", undefined, more).map((p) => p.name), ["Home", "Shop", "Product page"]);
  assert.deepEqual(websitePages("home", " Start ", more)[0], { name: "Start", image: "home" });
  assert.equal(DEFAULT_PAGE_NAME, "Home");
  assert.equal(hasTabs(websitePages("home", undefined)), false, "one page: no tabs, as before");
  assert.equal(hasTabs(websitePages("home", undefined, more.slice(0, 1))), true);
  assert.deepEqual([MORE_PAGES_MAX, PAGE_NAME_MAX, WEBSITE_PAGES.shortHold, WEBSITE_PAGES.crossfade], [7, 24, 5000, 600]);
  assert.deepEqual([0, 1, 9].map(tabNumber), ["01", "02", "10"]);
  // The top bar: the site, then the page in lower case; the page alone without a site; one page as before.
  assert.equal(barText("kave.com", "Product page"), "kave.com / product page");
  assert.equal(barText(undefined, "Shop"), "shop");
  assert.equal(barText("kave.com", undefined), "kave.com");
  assert.equal(regionLabel("desktop", "Shop"), "Website design, desktop, Shop");
  assert.equal(regionLabel("desktop"), "Website design, desktop");
  assert.equal(pageNameProblem("Shop"), null);
  assert.match(pageNameProblem("") ?? "", /Name the page/);
  assert.match(pageNameProblem("A very long page name indeed") ?? "", /At most 24/);
  assert.equal(isSentenceCase("Product page"), true);
  assert.equal(isSentenceCase("Product Page"), false);
});

test("tabs: arrows move and wrap, Home and End go to the ends, other keys stay the browser's", () => {
  assert.equal(tabKeyTarget("ArrowRight", 0, 3), 1);
  assert.equal(tabKeyTarget("ArrowRight", 2, 3), 0, "wraps to the first");
  assert.equal(tabKeyTarget("ArrowLeft", 0, 3), 2, "wraps to the last");
  assert.equal(tabKeyTarget("Home", 2, 3), 0);
  assert.equal(tabKeyTarget("End", 0, 3), 2);
  assert.equal(tabKeyTarget("Enter", 0, 3), null);
  assert.equal(nextPage(2, 3), 0, "after the last page, the first");
});

const TURN = { pages: true, ready: true, shortHold: WEBSITE_PAGES.shortHold };
function runTurn(s: ScrollState, ms: number, max: number, turn = TURN): ScrollState {
  let state = s;
  for (let t = 0; t < ms; t += 16) state = step(state, Math.min(16, ms - t), state.pos, max, turn);
  return state;
}

test("a page's turn: the usual scroll, then the next page instead of gliding back; a short page holds 5s", () => {
  const max = 400;
  // 2s at the top, 10s down, 2s at the bottom: 14s, and the line fills over the same turn.
  assert.equal(turnLength(max), 14000);
  let s = runTurn(initialScroll(), 7000, max);
  assert.equal(s.phase, "down");
  assert.ok(Math.abs(turnProgress(s, max, true) - 0.5) < 0.02, "halfway through the turn, halfway along the line");
  s = runTurn(s, 7100, max);
  assert.equal(s.phase, "next", "after the hold at the bottom: the next page, never the glide back");
  assert.equal(turnProgress(s, max, true), 1);
  assert.equal(step(s, 500, max, max, TURN), s, "it waits for the frame to turn");
  // Without the turn options the one page block glides back, exactly as before.
  const one = run({ ...initialScroll(), phase: "bottom", pos: max }, WEBSITE_SCROLL.holdBottom + 50, max);
  assert.equal(one.phase, "up");
  // A loaded page shorter than the viewport holds 5s, then turns; a page still loading waits.
  let short = runTurn(initialScroll(), WEBSITE_PAGES.shortHold - 100, 0);
  assert.equal(short.phase, "short");
  assert.ok(turnProgress(short, 0, true) > 0.95);
  short = runTurn(short, 200, 0);
  assert.equal(short.phase, "next");
  const loading = runTurn(initialScroll(), 8000, 0, { ...TURN, ready: false });
  assert.equal(loading.phase, "top", "not loaded yet: nothing turns");
  assert.equal(turnProgress(loading, 0, false), 0);
  // Held or paused, the turn and its line stand still.
  const held = runTurn(take({ ...initialScroll(), phase: "down", pos: 100 }), 5000, max);
  assert.equal(held.phase, "down");
  assert.equal(turnProgress(held, max, true), turnProgress({ ...held, pos: 100 }, max, true));
  const paused = runTurn({ ...initialScroll(), phase: "bottom", pos: max, phaseTime: 1900, paused: true }, 5000, max);
  assert.equal(paused.phase, "bottom", "paused: no page change");
});

test("the frame with tabs: only from two pages; a tablist of real tabs controlling the viewport", () => {
  const frames = code("src/components/casestudy/blocks/WebsiteFrames.tsx");
  assert.match(frames, /const all = websitePages\(desktop, desktopName, pages\);\s*const tabs = hasTabs\(all\);/);
  assert.match(frames, /\{tabs \? \(\s*<WebsitePagesFrame pages=\{all\}[\s\S]*?\) : \(\s*<WebsiteFrame kind="desktop" image=\{desktop\}/, "one page: the frame as before");
  assert.match(read("src/components/casestudy/blocks/WebsiteBlock.tsx"), /desktopName=\{block\.desktopName\} pages=\{block\.pages\}/);
  const tabs = read("src/components/casestudy/blocks/WebsiteTabs.tsx");
  assert.match(tabs, /role="tablist" aria-label="Website pages" className="cs-web-tabs needs-js"/);
  for (const attr of [/type="button"\s+role="tab"/, /aria-selected=\{i === active\}/, /aria-controls=\{controls\}/, /tabIndex=\{i === active \? 0 : -1\}/]) assert.match(tabs, attr);
  assert.match(tabs, /tabKeyTarget\(e\.key, from, names\.length\)/);
  assert.match(tabs, /\{tabNumber\(i\)\} \{name\}/);
  const pagesFrame = read("src/components/casestudy/blocks/WebsitePagesFrame.tsx");
  assert.match(pagesFrame, /id=\{viewId\} className="cs-web-scroll" tabIndex=\{0\} role="region" aria-label=\{regionLabel\("desktop", page\.name\)\}/);
  assert.match(pagesFrame, /<span className="cs-web-site">\{barText\(site, page\.name\)\}<\/span>/);
  // The crossfade only with motion allowed; the next page fetched before its turn; never priority.
  assert.match(pagesFrame, /if \(enabled\) setLeaving\(/);
  assert.match(pagesFrame, /prefetch\(pages\[nextPage\(active, pages\.length\)\]\.image, sizes\)/);
  assert.doesNotMatch(pagesFrame, /priority|fetchPriority|loading="eager"/);
  // The hook: the turn reports its share and asks for the next page; a new page starts at its top.
  const hook = read("src/components/casestudy/blocks/use-website-scroll.ts");
  assert.match(hook, /turn\.onProgress\(turnProgress\(next, max, turn\.ready\.current\)\)/);
  assert.match(hook, /if \(next\.phase === "next"\) \{/);
  assert.match(hook, /toTop\(scroller\.current\);\s*\}, \[page, scroller\]\);/);
  const css = read("src/components/casestudy/blocks/website-block.css");
  assert.match(css, /\.cs-web-tabs \{[^}]*gap: 28px;[^}]*border-bottom: 1px solid var\(--border\);[^}]*overflow-x: auto;/);
  assert.match(css, /\.cs-web-tab \{[^}]*height: 32px;[^}]*font-size: 11px;[^}]*text-transform: uppercase;[^}]*color: var\(--text-label\);/);
  assert.match(css, /\.cs-web-tab\[aria-selected="true"\] \{\s*color: var\(--text-primary\);/);
  assert.match(css, /\.cs-web-tab-line \{[^}]*height: 2px;[^}]*transform: scaleX\(0\);\s*transform-origin: left;/);
  assert.match(css, /animation: cs-web-leave 0\.6s/);
  assert.match(css, /@media \(max-width: 1080px\) \{[\s\S]*?\.cs-web-tab \{\s*height: 44px;/, "44px to the finger");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.cs-web-leaving \{\s*display: none;/);
});

test("Studio and the query: More pages (1 to 7, a name and a mockup each) and the main page's name", async () => {
  const schema = read("sanity/schemas/blocks/blockWebsite.ts");
  assert.match(schema, /name: "pages",\s*title: "More pages",/);
  assert.match(schema, /Optional\. Other pages of the same website, shown as tabs in one browser frame after the main page\. Full length desktop pages from our own design files, never screenshots of the client's live site\./);
  assert.match(schema, /validation: \(rule\) => rule\.min\(1\)\.max\(MORE_PAGES_MAX\)/);
  assert.match(schema, /name: "name",[\s\S]*?rule\.required\(\)\.custom\(\(value: string \| undefined\) => pageNameProblem\(value\) \?\? true\)/);
  assert.match(schema, /name: "image",\s*title: "Page mockup",\s*type: "blockImage",[\s\S]*?validation: \(rule\) => rule\.required\(\)/);
  assert.match(schema, /name: "desktopName",\s*title: "Main page name",/);
  assert.match(schema, /count > 1 \? \[`\$\{count\} pages`, about\]/);
  const projects = read("src/lib/sanity/projects.ts");
  assert.match(projects, /_type == "blockWebsite" => \{ site, caption, desktopName, desktop \$\{blockImageProjection\}, phone \$\{blockImageProjection\}, "pages": pages\[\] \{ name, "image": image \$\{blockImageProjection\} \} \}/);
  const { mapBlocks } = await import("@/lib/sanity/projects");
  const image = (n: number) => ({ alt: `page ${n}`, asset: { _id: `image-${String(n).repeat(40)}-2880x9000-jpg`, metadata: { dimensions: { width: 2880, height: 9000 } } } });
  const [block] = mapBlocks(
    [
      {
        _type: "blockWebsite",
        _key: "w",
        desktop: image(1),
        desktopName: "Start",
        pages: [{ name: "Shop", image: image(2) }, { name: "", image: image(3) }, { name: "No file", image: { alt: "x" } }, { name: "Product page", image: image(4) }],
      },
    ],
    "kave",
    "Kave",
  );
  if (block.type !== "website") throw new Error("not a website block");
  assert.equal(block.desktopName, "Start");
  assert.deepEqual(block.pages?.map((p) => p.name), ["Shop", "Product page"], "a page without a name or a file is left out");
  assert.match(block.pages![0].image.src, /[?&]w=1800\b/, "capped as the desktop mockup");
  const [plain] = mapBlocks([{ _type: "blockWebsite", _key: "p", desktop: image(5) }], "kave", "Kave");
  assert.deepEqual(Object.keys(plain).sort(), ["caption", "desktop", "key", "phone", "site", "type"], "one page: the block as before");
});
