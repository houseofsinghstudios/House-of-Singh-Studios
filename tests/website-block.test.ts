// The website mockup block (blockWebsite): the auto scroll's rules (src/lib/website-scroll.ts), the
// hand over to the visitor and back, the pause, reduced motion, the Sanity mapping, and the rule that
// a mockup never becomes any other image on the site. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { initialScroll, mayRun, pauseLabel, release, step, take, togglePause, WEBSITE_SCROLL, type ScrollState } from "@/lib/website-scroll";
import { indexImages, WEBSITE_BLOCK, type IndexImageDoc } from "@/lib/work-index";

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
  assert.deepEqual(WEBSITE_SCROLL, { speed: 40, holdBottom: 2000, holdTop: 2000, glide: 1200, resumeAfter: 1500 });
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

test("the island: the frame is a real scroll container out of Lenis; hands, focus, view and visibility are watched", () => {
  const hook = read("src/components/casestudy/blocks/use-website-scroll.ts");
  for (const event of ["pointerenter", "pointerleave", "touchstart", "touchend", "touchcancel", "focusin", "focusout"]) assert.match(hook, new RegExp(`"${event}"`), event);
  assert.match(hook, /new IntersectionObserver/);
  assert.match(hook, /visibilitychange/);
  assert.match(hook, /requestAnimationFrame/);
  assert.match(hook, /el\.scrollTop = next\.pos/, "the auto scroll only moves scrollTop");
  const frame = read("src/components/casestudy/blocks/WebsiteFrame.tsx");
  assert.match(frame, /className="cs-web-scroll" tabIndex=\{0\} role="region" aria-label=\{`Website design, \$\{kind\}`\} data-lenis-prevent/);
  assert.doesNotMatch(frame, /priority|fetchPriority/, "never priority");
  const frames = code("src/components/casestudy/blocks/WebsiteFrames.tsx");
  // One button for both frames, named for what it will do, no aria-pressed, only with motion allowed.
  assert.equal(frames.match(/<button/g)?.length, 1);
  assert.match(frames, /const moving = reduced === false;/);
  assert.match(frames, /\{moving && \(\s*<button type="button" className="cs-web-pause needs-js" aria-label=\{pauseLabel\(paused\)\}/);
  assert.doesNotMatch(frames, /aria-pressed/);
  assert.match(frames, /enabled=\{moving\}/);
  const css = read("src/components/casestudy/blocks/website-block.css");
  assert.doesNotMatch(css, /border-radius|box-shadow|gradient/);
  assert.match(css, /aspect-ratio: 16 \/ 10;/);
  assert.match(css, /aspect-ratio: 9 \/ 19\.5;/);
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
