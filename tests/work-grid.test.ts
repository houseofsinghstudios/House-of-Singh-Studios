// /work's Grid view (owner approved on the canvas, Dec 2026): the default view, with the Living Index
// as the second (?view=index). The address, the one line, the cards' images and their flip, the switch,
// the analytics, no year in the Index, and the phone sentence where a choice never wraps.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GRID_LINE_MAX, gridCardLine, parseWorkParams, parseWorkView, toIndexProject, workHref } from "@/lib/work-index";
import { BUSINESS_TYPE_DEFAULTS } from "@/lib/work-index";

const read = (f: string) => readFileSync(f, "utf8");
const DIR = "src/components/work/index";

test("the view: the Grid by default, the Index only with ?view=index, never written for the Grid", () => {
  assert.equal(parseWorkView(new URLSearchParams("")), "grid");
  assert.equal(parseWorkView(new URLSearchParams("view=index")), "index");
  assert.equal(parseWorkView(new URLSearchParams("view=grid")), "grid");
  assert.equal(parseWorkView(new URLSearchParams("view=list")), "grid", "anything else is the Grid");
  assert.equal(parseWorkView({ view: ["index", "grid"] }), "index", "the first value");
  assert.equal(workHref({}), "/work");
  assert.equal(workHref({}, "grid"), "/work", "the Grid is never written");
  assert.equal(workHref({}, "index"), "/work?view=index");
  assert.equal(workHref({ sector: "food-and-drink", discipline: "packaging" }, "index"), "/work?for=food-and-drink&in=packaging&view=index");
  // The view is not part of the choice: the choice parser (and the homepage) never see it.
  assert.deepEqual(parseWorkParams(new URLSearchParams("for=events&view=index"), BUSINESS_TYPE_DEFAULTS), { sector: "events" });
  const views = read(`${DIR}/WorkViews.tsx`);
  assert.match(views, /router\.replace\(workHref\(next, view\), \{ scroll: false \}\)/, "a new choice keeps the view");
  assert.match(views, /router\.replace\(workHref\(choice, next\), \{ scroll: false \}\)/, "a new view keeps the choice");
  assert.match(views, /return \{ choice: parseWorkParams\(p, props\.types\), view: parseWorkView\(p\) \};/);
});

test("the one line: the Studio Grid line, else the business type and the first three deliverables", () => {
  assert.equal(gridCardLine("Gelato that takes its time.", "Food and drink", ["Logo"]), "Gelato that takes its time.");
  assert.equal(gridCardLine("", "Food and drink", ["Logo and mascot", "Packaging system", "Signage", "Brand guidelines"]), "Food and drink. Logo and mascot, packaging system, signage.");
  assert.equal(gridCardLine(undefined, "", ["Logo and mascot", "Brand guidelines"]), "Logo and mascot, brand guidelines.", "no business type (Other)");
  assert.equal(gridCardLine(undefined, "Events", []), "Events.", "no deliverables");
  assert.equal(gridCardLine(undefined, "", null), "", "nothing at all");
  assert.equal(gridCardLine(undefined, "Events", ["Stage design", "TEDx talk graphics", "UI kit"]), "Events. Stage design, TEDx talk graphics, UI kit.", "names and acronyms keep their capitals");
  assert.equal(gridCardLine(undefined, "Events", ["logo design."]), "Events. Logo design.", "sentence case, one full stop");
  const project = toIndexProject({ title: "Lenta Gelato", slug: "lenta-gelato", sector: "food-and-drink", deliverables: ["Logo and mascot", "Brand guidelines", "Packaging system"] }, BUSINESS_TYPE_DEFAULTS);
  assert.equal(project?.gridLine, "Food and drink. Logo and mascot, brand guidelines, packaging system.");
  assert.equal(toIndexProject({ title: "X", slug: "x", gridLine: "  Our own line.  " }, BUSINESS_TYPE_DEFAULTS)?.gridLine, "Our own line.");
  // Studio: an optional field in the Work index fieldset, at most 70 characters, with the owner's words.
  assert.equal(GRID_LINE_MAX, 70);
  const schema = read("sanity/schemas/caseStudy.ts");
  assert.match(schema, /name: "gridLine",\s*title: "Grid line",\s*type: "string",\s*fieldset: "workIndex",\s*description: "One line shown when someone points at the project in the Work grid\. Leave empty to use the business type and the first three deliverables\.",\s*validation: \(rule\) => rule\.max\(GRID_LINE_MAX\),/);
  // The schema reads the limit from a file the schema deploy workflow already watches.
  assert.match(schema, /import \{ GRID_LINE_MAX, INDEX_IMAGE_MAX \} from "\.\.\/\.\.\/src\/lib\/work-index";/);
  const query = read("src/lib/sanity/projects.ts");
  assert.match(query, /gridLine,\s*"deliverables": deliverables\[0\.\.\.3\],/);
});

test("the Grid: never a website mockup, never an associate piece counted, matched or offered", () => {
  // Card images are the index images only, which never include the website mockup block.
  assert.match(read("src/lib/sanity/projects.ts"), /"blockImages": blocks\[_type != "blockWebsite"\]/);
  const card = read(`${DIR}/WorkCard.tsx`);
  assert.match(card, /const \[first, \.\.\.more\] = item\.images;/);
  const grid = read(`${DIR}/WorkGrid.tsx`);
  assert.match(grid, /\{associates\.length > 0 && \(\s*<Tier>/, "the tier comes last, under its own heading");
  const views = read(`${DIR}/WorkViews.tsx`);
  assert.match(views, /rankProjects\(items, choice\)/, "only studio work is ranked");
  assert.match(views, /businessOptions\(items, types, choice, choose\)/, "only studio work is offered");
  assert.match(read("src/app/(site)/work/page.tsx"), /const count = String\(items\.length\)\.padStart\(2, "0"\);/, "Work (10) counts studio work only");
});

test("loading: only the first image per card with the page; the flip images mount after intent", () => {
  const card = read(`${DIR}/WorkCard.tsx`);
  // The flip images render only once the card is armed, which only pointer entry or focus does.
  assert.match(card, /\{flip\.armed &&\s*more\.map\(/);
  const hook = read(`${DIR}/use-card-flip.ts`);
  assert.match(hook, /const enter = useCallback\(\(item: WorkItem\) => \{\s*arm\(item\.slug\);/);
  assert.match(hook, /const focus = useCallback\(\(item: WorkItem\) => \{\s*arm\(item\.slug\);/);
  assert.equal((hook.match(/arm\(item\.slug\)/g) ?? []).length, 2, "nothing else arms a card");
  // The first image: alt text, sizes by column, the very first fetched first, the first row eager.
  assert.match(card, /export const GRID_SIZES = "\(max-width: 768px\) 100vw, 45vw";/);
  assert.match(card, /alt=\{first\.alt\}/);
  assert.match(card, /preload=\{loading === "first"\}\s*fetchPriority=\{loading === "first" \? "high" : "auto"\}\s*loading=\{loading === "lazy" \? "lazy" : "eager"\}/);
  assert.match(read(`${DIR}/WorkGrid.tsx`), /loading=\{at === 0 \? "first" : at < 2 \? "eager" : "lazy"\}/);
  // Flip images are decorative, and a flip waits for the next image to have decoded.
  assert.match(card, /alt=""\s*aria-hidden="true"/);
  assert.match(card, /img\.decode \? img\.decode\(\) : Promise\.resolve\(\)/);
  assert.match(hook, /if \(nextImage === 0 \|\| loaded\.current\.get\(slug\)\?\.has\(nextImage\)\) advance\(\);\s*else waiting\.current = true;/);
});

test("the flip: a mouse only, 700ms hard cuts, one round on focus, none with reduced motion", () => {
  const card = read(`${DIR}/WorkCard.tsx`);
  assert.match(card, /const isMouse = \(e: React\.PointerEvent\) => e\.pointerType === "mouse" && window\.matchMedia\("\(hover: hover\)"\)\.matches;/);
  assert.match(card, /onPointerEnter=\{\(e\) => isMouse\(e\) && onEnter\(item\)\}/);
  const hook = read(`${DIR}/use-card-flip.ts`);
  assert.match(hook, /const mode = s\.mode === "focus" && image === 0 \? "held" : s\.mode;/, "focus plays one round, then holds");
  assert.match(hook, /const cycling = !reduced && /);
  const css = read(`${DIR}/work-grid.css`);
  assert.match(css, /\.wg-fill \{[^}]*animation: wg-fill 0\.7s linear both;/, "700ms per image");
  assert.match(css, /\.wg-img-flip \{\s*opacity: 0;\s*\}\s*\.wg-img-flip\[data-on\] \{\s*opacity: 1;/, "hard cuts");
  assert.match(css, /\.wg-card:hover \.wg-img \{\s*transform: scale\(1\.03\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.wg-track \{\s*display: none;/);
  // Fixed frames, so nothing shifts: 16:9, 4:3 at 768px and below.
  assert.match(css, /\.wg-frame \{[^}]*aspect-ratio: 16 \/ 9;/);
  assert.match(css, /@media \(max-width: 768px\) \{[\s\S]*?\.wg-frame \{\s*aspect-ratio: 4 \/ 3;/);
  // The line keeps its space while hidden (opacity and transform only).
  assert.match(css, /@media \(hover: hover\) and \(min-width: 769px\) \{\s*\.wg-line \{\s*opacity: 0;\s*transform: translateY\(6px\);/);
  // Other work: the name by colour (never opacity on text), the image at 45 percent.
  assert.match(css, /\.wg-card\[data-dim\] \.wg-name \{\s*color: var\(--text-label\);/);
  assert.match(css, /\.wg-card\[data-dim\] \.wg-frame \{\s*opacity: 0\.45;/);
});

test("the switch: a group named View, two pressed buttons, needs JavaScript, 44px on phones", () => {
  const sw = read(`${DIR}/WorkViewSwitch.tsx`);
  assert.match(sw, /<div role="group" aria-label="View" className="wi-switch needs-js">/);
  assert.match(sw, /\{ id: "grid", label: "Grid" \},\s*\{ id: "index", label: "Index" \},/, "Grid, then Index");
  assert.match(sw, /aria-pressed=\{view === v\.id\}/);
  const css = read(`${DIR}/work-grid.css`);
  assert.match(css, /@media \(max-width: 1080px\) \{\s*\.wi-switch-btn \{\s*padding: 14px 0;\s*margin: -10px 0;/);
});

test("no JavaScript: the Grid in the default order, and a ?view=index link never flashes it", () => {
  const page = read("src/app/(site)/work/page.tsx");
  assert.match(page, /<Suspense fallback=\{<WorkViews items=\{items\} types=\{types\} count=\{count\} choice=\{\{\}\} view="grid"/);
  assert.match(page, /const WORK_VIEW_SCRIPT = `if\(new URLSearchParams\(location\.search\)\.get\("view"\)==="index"\)document\.documentElement\.setAttribute\("data-work-view","index"\)`;/);
  assert.ok(page.indexOf("WORK_VIEW_SCRIPT }} />") < page.indexOf("<Suspense"), "the script runs before the fallback paints");
  assert.match(read(`${DIR}/work-grid.css`), /html\[data-work-view="index"\] \[data-fallback\] \.wg \{\s*visibility: hidden;/);
});

test("analytics: work_view_switch and work_project_click from /work only, never from the homepage", () => {
  const views = read(`${DIR}/WorkViews.tsx`);
  assert.match(views, /track\("work_view_switch", \{ view: next \}\)/);
  assert.match(views, /track\("work_project_click", \{ project: slug, view \}\)/);
  assert.match(read(`${DIR}/WorkCard.tsx`), /onClick=\{onProjectClick \? \(\) => onProjectClick\(item\.slug\) : undefined\}/);
  assert.match(read(`${DIR}/WorkRows.tsx`), /onClick=\{onProjectClick \? \(\) => onProjectClick\(item\.slug\) : undefined\}/);
  assert.doesNotMatch(read(`${DIR}/HomeWorkIndex.tsx`), /onProjectClick/, "the homepage rows send nothing new");
});

test("the Index: no year on any row; the type label of non client work stays on the right", () => {
  const rows = read(`${DIR}/WorkRows.tsx`);
  assert.doesNotMatch(rows, /item\.year/);
  assert.match(rows, /<span className="editorial-label wi-type">\{item\.typeLabel\}<\/span>/);
});

test("phones: a choice never breaks across lines, on /work and the homepage", () => {
  const sentence = read(`${DIR}/WorkSentence.tsx`);
  assert.match(sentence, /Work for <br className="wi-br-m" \/>\s*<Choice/, "a break before the first choice");
  assert.match(sentence, /<br className="wi-br" \/> in\{" "\}/, "and before the second");
  assert.match(read(`${DIR}/HomeWorkIndex.tsx`), /See our work for <br className="wi-br-m" \/>\s*<Choice/);
  const css = read(`${DIR}/work-index.css`);
  const phone = css.slice(css.lastIndexOf("@media (max-width: 768px)"));
  assert.match(phone, /\.wi-br-m \{\s*display: inline;/);
  assert.match(phone, /\.wi-choice,\s*\.wi-choice-words \{\s*white-space: nowrap;/);
  // The longest choice in its short words, "beauty and fragrance" with its chevron, is about 10.2em:
  // the text column (24px padding) over 10.3em fits it at 320px (measured: 26.4px there, 30.3px at
  // 360, 33.2px at 390). Line height 1.25 and a chevron that grows with the text.
  assert.match(phone, /\.wi-sentence \{\s*font-size: min\(34px, calc\(\(100vw - 2 \* var\(--page-px\)\) \/ 10\.3\)\);\s*letter-spacing: -0\.035em;\s*line-height: 1\.25;/);
  assert.match(phone, /\.wi-chev \{\s*width: 0\.26em;\s*height: 0\.26em;[^}]*border-width: 0 0\.075em 0\.075em 0;/);
  assert.ok(css.lastIndexOf("@media (max-width: 768px)") > css.lastIndexOf("@media (max-width: 1080px)"), "after the 1080px rules, so it wins");
  assert.match(css, /\.wi-br-m \{\s*display: none;/, "no break above 768px");
  assert.match(read(`${DIR}/home-work.css`), /@media \(max-width: 768px\) \{\s*\.hw-sentence \{\s*font-size: min\(32px, calc\(\(100vw - 2 \* var\(--page-px\)\) \/ 10\.3\)\);\s*letter-spacing: -0\.035em;\s*line-height: 1\.25;/);
});
