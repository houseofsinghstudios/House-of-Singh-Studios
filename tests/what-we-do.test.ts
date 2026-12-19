// The homepage's (03) What we do (it was (02) until 16 Dec 2026): interleaving, counts and the heading, the work picked per discipline,
// the link builders, the Studio rules, the events and the homepage order. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { services } from "@/data/services";
import {
  caseStudyHref,
  countLabel,
  countWord,
  detailLinkText,
  interleave,
  pickWork,
  placePreview,
  previewCaption,
  rankWorkProjects,
  repeatedDiscipline,
  seeItText,
  serviceHref,
  totalDisciplines,
  WWD_MAX_ENTRIES,
  wwdHeading,
  wwdLight,
  type WwdProjectDoc,
  type WwdService,
} from "@/lib/what-we-do";

const read = (file: string) => readFileSync(file, "utf8");
const LIST: WwdService[] = services.map((s) => ({ slug: s.slug, number: s.number, name: s.name, tagline: s.tagline, description: s.description, disciplines: s.deliverables }));
const ALL = services.flatMap((s) => s.deliverables.map((d) => d.name));

test("interleaving: the first of each service, then the second of each, and so on", () => {
  const terms = interleave(LIST);
  assert.equal(terms.length, ALL.length);
  assert.deepEqual(terms.slice(0, 8).map((t) => t.name), ["Brand Strategy", "Brand Photography", "UX Research", "Brand Audit", "Brand Naming", "Video Production", "Information Architecture", "Positioning"]);
  assert.deepEqual(terms.map((t) => t.order), terms.map((_, i) => i), "reading order");
  assert.deepEqual(new Set(terms.map((t) => t.name)), new Set(ALL), "every discipline once");
  // Brand identity has the most disciplines, so the last round holds only its ninth.
  assert.equal(terms.at(-1)!.name, "Art Direction");
  assert.equal(terms.at(-1)!.service, "brand-identity");
  // A small case: services of different lengths.
  const small = interleave([
    { slug: "a", number: "01", name: "A", tagline: "", description: "", disciplines: [{ name: "a1", description: "" }, { name: "a2", description: "" }, { name: "a3", description: "" }] },
    { slug: "b", number: "02", name: "B", tagline: "", description: "", disciplines: [{ name: "b1", description: "" }] },
  ]);
  assert.deepEqual(small.map((t) => t.name), ["a1", "b1", "a2", "a3"]);
});

test("counts and the heading: derived from the data, the number written as a word", () => {
  assert.deepEqual(services.map((s) => s.deliverables.length), [9, 6, 8, 7]);
  assert.equal(totalDisciplines(LIST), 30);
  assert.equal(wwdHeading(LIST), "Four services. Thirty disciplines. One studio.");
  // The heading's number always equals the total, whatever the total is.
  assert.ok(wwdHeading(LIST).includes(`${countWord(totalDisciplines(LIST))} disciplines`));
  const plusOne = LIST.map((s, i) => (i === 0 ? { ...s, disciplines: [...s.disciplines, { name: "New", description: "" }] } : s));
  assert.equal(wwdHeading(plusOne), "Four services. Thirty one disciplines. One studio.");
  assert.equal(countWord(4), "Four");
  assert.equal(countWord(19), "Nineteen");
  assert.equal(countWord(40), "Forty");
  assert.equal(countWord(99), "Ninety nine");
  assert.equal(countWord(100), "100");
  assert.equal(countLabel(9), "09");
  // The section builds the heading from the data: no number word written into the component.
  const section = read("src/components/homepage/what-we-do/WhatWeDoSection.tsx");
  assert.match(section, /\{wwdHeading\(list\)\}/);
  assert.doesNotMatch(section, /Thirty|Four services/);
});

const img = (id: string) => ({ url: `https://cdn.sanity.io/images/x/y/${id}.jpg`, alt: `${id} alt`, hotspot: { x: 0.5, y: 0.25 } });
const build = (image: { url?: string }) => ({ src: `${image.url}?w=900`, position: "50% 25%" });

test("picking the work per discipline: Homepage order first, then newest", () => {
  const docs: WwdProjectDoc[] = [
    { slug: "late", title: "Late Co", projectType: "client", publishedAt: "2026-11-01", whatWeDo: [{ discipline: "Logo System", image: img("late") }] },
    { slug: "ordered", title: "Ordered Co", heroName: "Ordered", projectType: "client", homeOrder: 2, publishedAt: "2025-01-01", whatWeDo: [{ discipline: "Logo System", image: img("ordered") }, { discipline: "Brand Naming", image: img("naming") }] },
    { slug: "explore", title: "Explore", projectType: "exploration", homeOrder: 1, publishedAt: "2026-11-10", whatWeDo: [{ discipline: "Brand Audit", image: img("explore") }, { discipline: "Logo System", image: img("x") }] },
    { slug: "plain", title: "Plain Co", projectType: "client", publishedAt: "2026-10-01", whatWeDo: [{ discipline: "UX Research", image: img("ux") }] },
    { slug: "no-image", title: "No Image", projectType: "client", publishedAt: "2026-11-20", whatWeDo: [{ discipline: "Positioning", image: null }, { discipline: "Brand Voice", image: { alt: "x" } }] },
    { slug: "unknown", title: "Unknown", projectType: "client", publishedAt: "2026-11-20", whatWeDo: [{ discipline: "Juggling", image: img("j") }] },
  ];
  const work = pickWork(docs, ALL, build);
  assert.equal(work["Logo System"].slug, "ordered", "Homepage order beats a newer project");
  assert.equal(work["Logo System"].client, "Ordered", "the Hero name when set");
  assert.equal(work["Logo System"].image.src, "https://cdn.sanity.io/images/x/y/ordered.jpg?w=900");
  assert.equal(work["Logo System"].image.alt, "ordered alt");
  assert.equal(work["Brand Naming"].slug, "ordered");
  assert.equal(work["UX Research"].client, "Plain Co", "the title when no Hero name");
  assert.equal(work["Brand Audit"], undefined, "explorations are never used");
  assert.equal(work["Positioning"], undefined, "no image: the word stays plain text");
  assert.equal(work["Brand Voice"], undefined, "an image without its file: plain text");
  assert.equal(work["Juggling"], undefined, "only the thirty disciplines");
  assert.deepEqual(rankWorkProjects(docs).map((p) => p.slug), ["ordered", "no-image", "unknown", "late", "plain"]);
  // Nothing from Sanity: every word plain text.
  assert.deepEqual(pickWork([], ALL, build), {});
});

test("which projects count: client and Commons in; explorations, Parallel and untyped out", () => {
  const entry = (id: string) => [{ discipline: "Logo System", image: img(id) }];
  const docs: WwdProjectDoc[] = [
    { slug: "explore", title: "Explore", projectType: "exploration", homeOrder: 1, whatWeDo: entry("explore") },
    { slug: "parallel", title: "Parallel", projectType: "parallel", homeOrder: 2, whatWeDo: entry("parallel") },
    { slug: "untyped", title: "Untyped", homeOrder: 3, whatWeDo: entry("untyped") },
    { slug: "empty", title: "Empty", projectType: "", homeOrder: 4, whatWeDo: entry("empty") },
    { slug: "commons", title: "Commons", projectType: "commons", homeOrder: 5, whatWeDo: entry("commons") },
    { slug: "client", title: "Client", projectType: "client", homeOrder: 6, whatWeDo: entry("client") },
  ];
  assert.deepEqual(rankWorkProjects(docs).map((p) => p.slug), ["commons", "client"]);
  // An untyped project earlier in Homepage order never wins the word: the Commons project after it does.
  assert.equal(pickWork(docs, ALL, build)["Logo System"].slug, "commons");
  // With only explorations, Parallel and untyped projects behind a word, it stays plain text.
  assert.deepEqual(pickWork(docs.slice(0, 4), ALL, build), {});
  // Studio: the type is required, so every new project says what it is.
  const schema = read("sanity/schemas/caseStudy.ts");
  const field = schema.slice(schema.indexOf('name: "projectType"'), schema.indexOf('name: "heroShow"'));
  assert.match(field, /description:\s*"Every project must say what it is\. Explorations and Parallel projects never show as client work\. Exploration: self initiated work for an invented brand\. Parallel: a real business reimagined with written permission\. Commons: pro bono work\. Studio Associate: a piece by an invited designer in our network, credited to them, never presented as studio work\.",/);
  assert.match(field, /validation: \(rule\) => rule\.required\(\)/);
});

test("the preview never covers the word or its line", () => {
  const size = { width: 300, height: 264 };
  const view = { width: 1440, top: 72 };
  const line = { top: 600, bottom: 640 };
  // Pointer near the line's top: bottom left corner 24px right of the pointer and 24px above it.
  assert.deepEqual(placePreview({ x: 400, y: 610 }, line, size, view), { left: 424, top: 586 - 264, side: "right", below: false });
  // Pointer low on the line: 24px above it would still be on the line, so the preview ends at its top.
  const low = placePreview({ x: 400, y: 636 }, line, size, view);
  assert.equal(low.top + size.height, line.top);
  // Near the right edge: mirrored to the left of the pointer.
  const right = placePreview({ x: 1300, y: 630 }, line, size, view);
  assert.deepEqual([right.left, right.side], [1300 - 24 - 300, "left"]);
  // Near the top (under the header): below the pointer's line instead.
  const top = placePreview({ x: 400, y: 200 }, { top: 180, bottom: 220 }, size, view);
  assert.deepEqual([top.top, top.below], [224, true]);
  assert.ok(top.top >= 220, "below the line, not on it");
  // With the header slid away, the whole viewport counts.
  assert.equal(placePreview({ x: 400, y: 320 }, { top: 300, bottom: 340 }, size, { width: 1440, top: 0 }).below, false);
  // The component reads the line and the header edge, never fixed offsets.
  const field = read("src/components/homepage/what-we-do/WwdField.tsx");
  assert.match(field, /closest\(".wwd-term"\)/);
  assert.match(field, /--header-edge/);
  assert.doesNotMatch(field, /OFFSET_/);
});

test("the link builders and the words around them", () => {
  assert.equal(caseStudyHref("tairn"), "/work/tairn");
  assert.equal(serviceHref("brand-identity"), "/services/brand-identity");
  assert.equal(detailLinkText("Brand Identity and Visual Design"), "Brand Identity and Visual Design in detail");
  assert.equal(seeItText("Tairn and Co"), "See it in Tairn and Co");
  assert.equal(previewCaption("Logo System", "Tairn and Co"), "Logo System for Tairn and Co");
});

test("Studio: the What we do fieldset, its list from the services, each discipline once, twelve at most", () => {
  const schema = read("sanity/schemas/caseStudy.ts");
  assert.match(schema, /import \{ services \} from "\.\.\/\.\.\/src\/data\/services";/);
  assert.match(schema, /services\.flatMap\(\(s\) => s\.deliverables\.map\(\(d\) => \(\{ title: `\$\{d\.name\} \(\$\{s\.name\}\)`, value: d\.name \}\)\)\)/);
  assert.match(schema, /description: "Choose the disciplines this project shows on the homepage, and the image for each\. Client and Commons work only\. Explorations and Parallel projects are never shown here\.",/);
  const fieldsets = schema.slice(schema.indexOf("fieldsets: ["), schema.indexOf("fields: ["));
  assert.ok(fieldsets.indexOf('name: "workIndex"') < fieldsets.indexOf('name: "homepageWhatWeDo"'), "after Work index");
  assert.match(fieldsets, /name: "homepageWhatWeDo",\s*title: "What we do",[\s\S]*?collapsed: true/);
  assert.match(schema, /options: \{ hotspot: true \}/);
  assert.equal(WWD_MAX_ENTRIES, 12);
  assert.equal(repeatedDiscipline([{ discipline: "Logo System" }, { discipline: "Brand Naming" }, { discipline: "Logo System" }]), "Logo System");
  assert.equal(repeatedDiscipline([{ discipline: "Logo System" }, {}, null]), null);
  assert.equal(repeatedDiscipline(undefined), null);
});

test("events: the three names, with their parameters, and no hover events", () => {
  const root = read("src/components/homepage/what-we-do/WhatWeDo.tsx");
  const field = read("src/components/homepage/what-we-do/WwdField.tsx");
  const term = read("src/components/homepage/what-we-do/field-term.tsx");
  const rows = read("src/components/homepage/what-we-do/WwdRows.tsx");
  const detail = read("src/components/homepage/what-we-do/wwd-detail-link.tsx");
  const phone = read("src/components/homepage/what-we-do/WwdPhoneWords.tsx");
  assert.match(root, /track\("home_wwd_service_open", \{ service: services\[i\]\.slug \}\)/);
  assert.match(term, /track\("home_wwd_word_click", \{ discipline: t\.name, has_work: true, layout: "desktop" \}\)/);
  assert.match(phone, /track\("home_wwd_word_click", \{ discipline: name, has_work: Boolean\(work\[name\]\), layout: "phone" \}\)/);
  assert.match(detail, /track\("home_service_click", \{ service: slug \}\)/);
  for (const src of [root, field, term, rows, detail, phone]) assert.doesNotMatch(src, /track\("[a-z_]*hover/);
});

test("the homepage: What we do replaces The Argument and Capabilities; the sections renumbered", () => {
  const page = read("src/app/(site)/(home)/page.tsx");
  // Since 16 Dec 2026: Hero, (01) Selected work, (02) Your market, (03) What we do, (04) Start.
  const order = ["<HeroSection", "<SelectedWorkSection", "<YourMarketSection", "<WhatWeDoSection", "<StartSection"].map((tag) => page.indexOf(tag));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), `order ${order}`);
  assert.doesNotMatch(page, /ArgumentSection|ServicesSection|NextPageLink/);
  assert.match(read("src/components/homepage/what-we-do/WhatWeDoSection.tsx"), /<EditorialLabel number="03" text="What we do"/);
  assert.doesNotMatch(page, /ProofSection/, "(03) Proof is gone: tests/proof.test.ts");
  // (02) Your market: tests/home-your-market.test.ts; (04) Start: tests/home-start.test.ts.
  // The preview images: next/image at 300px, never priority, and only after the pointer enters.
  const field = read("src/components/homepage/what-we-do/WwdField.tsx");
  assert.match(field, /sizes="300px"/);
  assert.match(field, /\{armed &&/);
  assert.doesNotMatch(field, /\bpriority\b|fetchPriority|loading="eager"/);
});

test("desktop side by side (WWDSideBySide): the field sticky on 1 to 7, the rows on 8 to 12", () => {
  const css = read("src/components/homepage/what-we-do/wwd.css");
  const desktop = css.slice(0, css.indexOf("@media (max-width: 1080px)"));
  assert.match(desktop, /\.wwd-label \{\n {2}grid-column: 1 \/ -1;/, "the label over a full width heading");
  assert.match(desktop, /@media \(min-width: 1280px\) \{\n {2}\.wwd-heading \{\n {4}white-space: nowrap;/);
  assert.match(desktop, /\.wwd-line \{[^}]*margin: 16px 0 0;/);
  assert.match(desktop, /\.wwd-island \{\n {2}margin-top: 72px;\n {2}align-items: start;/);
  assert.match(desktop, /\.wwd-field-wrap \{\n {2}grid-column: 1 \/ 8;\n {2}padding-right: 56px;\n {2}position: sticky;\n {2}top: calc\(var\(--header-edge\) \+ 32px\);\n {2}transition: top var\(--header-slide\);/);
  assert.match(desktop, /\.wwd-field \{[^}]*font-size: 25px;\n {2}line-height: 32px;\n {2}letter-spacing: -0\.02em;/);
  assert.match(desktop, /\.wwd-rows \{\n {2}grid-column: 8 \/ -1;/);
  assert.match(desktop, /\.wwd-row-btn \{[^}]*gap: 16px;[^}]*padding: 24px 0;/);
  assert.match(desktop, /\.wwd-num \{\n {2}flex: 0 0 24px;/);
  assert.match(desktop, /\.wwd-panel-desktop \{\n {2}padding: 0 0 32px 40px;/);
  assert.match(desktop, /\.wwd-panel-desktop \.wwd-desc \{\n {2}margin-top: 12px;/);
  assert.match(desktop, /\.wwd-detail \{[^}]*margin-top: 20px;/);
  assert.doesNotMatch(css, /wwd-include|wwd-panel-list|wwd-panel-about/, "no discipline list on desktop");
});

test("the desktop panel: tagline, description and the detail link only; the protected hidden text kept", () => {
  // Rendered on the server since 19 Dec 2026 (wwd-row-parts.tsx), placed by WwdRows.
  const parts = read("src/components/homepage/what-we-do/wwd-row-parts.tsx");
  const rows = read("src/components/homepage/what-we-do/WwdRows.tsx");
  assert.doesNotMatch(parts, /^"use client"/);
  const panel = parts.slice(parts.indexOf("function DesktopPanel"), parts.indexOf("// One service's slot"));
  assert.doesNotMatch(panel, /What it includes|disciplines\.map/);
  assert.match(panel, /<p className="wwd-tagline">\{service\.tagline\}<\/p>\s*<p className="wwd-desc">\{service\.description\}<\/p>\s*\{detail\}/);
  assert.match(parts, /const detail = <WwdDetailLink slug=\{service\.slug\} name=\{service\.name\} topic=\{topic\} \/>;/);
  assert.match(read("src/components/homepage/what-we-do/wwd-detail-link.tsx"), /\{topic && <span className="sr-only">: \{topic\}<\/span>\}/);
  assert.match(rows, /\{slot\.desktop\}/);
  assert.match(rows, /\{slot\.detail\}/);
  // The phone panel keeps its own disciplines.
  assert.match(rows, /<WwdPhoneWords key=\{`\$\{s\.slug\}-\$\{isOpen\}`\} service=\{s\} work=\{work\} \/>/);
});

test("the field's light: the row pointed at lights its words with bands; else the open row, by colour only", () => {
  // Pointed at (or focused): that row's words lit, with the marker band.
  assert.deepEqual(wwdLight("digital-design", "brand-identity"), { lit: "digital-design", band: "digital-design" });
  assert.deepEqual(wwdLight("brand-identity", "brand-identity"), { lit: "brand-identity", band: "brand-identity" }, "the open row pointed at bands too");
  // Nothing pointed at: the open row, colour only, no bands at rest.
  assert.deepEqual(wwdLight(null, "brand-identity"), { lit: "brand-identity", band: null });
  // Every row closed: every word Obsidian, no bands.
  assert.deepEqual(wwdLight(null, null), { lit: null, band: null });
  assert.deepEqual(wwdLight("visual-media", null), { lit: "visual-media", band: "visual-media" });
  const island = read("src/components/homepage/what-we-do/WhatWeDo.tsx");
  assert.match(island, /const light = wwdLight\(litService, open !== null \? services\[open\]\.slug : null\);/);
  assert.match(island, /<WwdField [^>]*litService=\{light\.lit\} bandService=\{light\.band\}/);
  assert.match(island, /pointed=\{litService\}/);
  // Leaving the rows returns the light to the open row after 150ms.
  assert.match(island, /const RESET_MS = 150;/);
  // The terms are rendered on the server (WhatWeDoSection) and read the light from context.
  const term = read("src/components/homepage/what-we-do/field-term.tsx");
  assert.match(term, /data-dim=\{dim \|\| undefined\} data-band=\{band \|\| undefined\}/);
  assert.match(term, /const dim = lit !== null && service !== lit;\s*const band = banded !== null && service === banded;/);
  assert.match(term, /<span className="wwd-ink">\{t\.name\}<\/span>/, "the band sits on an inner span");
  const field = read("src/components/homepage/what-we-do/WwdField.tsx");
  assert.match(field, /<FieldLight value=\{light\}>\s*<FieldHandlers value=\{handlers\}>\{children\}<\/FieldHandlers>/);
  assert.match(read("src/components/homepage/what-we-do/WhatWeDoSection.tsx"), /<FieldTerm key=\{t\.name\} service=\{t\.service\} order=\{t\.order\}>\s*<FieldWord term=\{t\} work=\{work\[t\.name\]\} \/>/);
  const rows = read("src/components/homepage/what-we-do/WwdRows.tsx");
  assert.match(rows, /data-pointed=\{pointed === s\.slug \|\| undefined\}/);
});

test("the light in CSS (desktop only): the row's background, the looser name, the word bands, reduced motion", () => {
  const css = read("src/components/homepage/what-we-do/wwd.css");
  const block = css.slice(css.indexOf("/* ── The shared light"), css.indexOf("/* ── End of the shared light"));
  assert.match(block, /@media \(min-width: 1081px\)/, "desktop only");
  assert.match(block, /\.wwd-row::before \{[^}]*left: -16px;\n\s*right: -16px;[^}]*background: var\(--bg-shift\);[^}]*opacity: 0;[^}]*transition: opacity 0\.5s var\(--wwd-ease\);/);
  assert.match(block, /\.wwd-row\[data-pointed\]::before \{\s*opacity: 1;/);
  assert.match(block, /\.wwd-row\[data-pointed\] \.wwd-name \{\s*letter-spacing: -0\.01em;/);
  assert.match(block, /transition: color 0\.3s var\(--wwd-ease\), letter-spacing 0\.5s ease;/);
  assert.match(block, /\.wwd-ink \{[^}]*background-position: 0 0\.14em;[^}]*background-size: 0% 0\.9em;[^}]*box-decoration-break: clone;[^}]*transition: background-size 0\.45s var\(--wwd-ease\);\s*transition-delay: calc\(var\(--i, 0\) \* 12ms\);/);
  assert.match(block, /\.wwd-term\[data-band\] \.wwd-ink \{\s*background-size: 100% 0\.9em;/);
  assert.match(block, /@media \(min-width: 1081px\) and \(prefers-reduced-motion: reduce\) \{\s*\.wwd-row::before,\s*\.wwd-ink,\s*\.wwd-num,\s*\.wwd-name \{\s*transition: none;/);
  // Phones: the inner span carries no band at all.
  assert.doesNotMatch(css.slice(css.indexOf("@media (max-width: 1080px)")), /wwd-ink/);
});

// Homepage audit H-05 (22 Nov 2026): without JavaScript all four panels read in full.
test("panels: open by default, collapsed only when JavaScript runs, inert only in the browser", () => {
  const css = readFileSync("src/components/homepage/what-we-do/wwd.css", "utf8");
  assert.match(css, /\.wwd-panel \{\n  display: grid;\n  grid-template-rows: 1fr;/, "open without JavaScript");
  assert.match(css, /html\[data-js\] \.wwd-panel \{\n  grid-template-rows: 0fr;\n\}\nhtml\[data-js\] \.wwd-panel\[data-open="true"\] \{\n  grid-template-rows: 1fr;/);
  assert.match(css, /html:not\(\[data-js\]\) \.wwd-plus \{\n  display: none;/, "no plus where the button cannot work");
  const rows = readFileSync("src/components/homepage/what-we-do/WwdRows.tsx", "utf8");
  assert.match(rows, /inert=\{inBrowser && !isOpen\}/);
  assert.match(rows, /const inBrowser = useInBrowser\(\);/);
});

// Homepage audit H-02 (22 Nov 2026): small text on the lit row's Cloudy White ground is Gunmetal.
test("the lit row's ground turns its small text Gunmetal, the .surface-cloudy rule", () => {
  const css = readFileSync("src/components/homepage/what-we-do/wwd.css", "utf8");
  const desktop = css.slice(css.indexOf("@media (min-width: 1081px) {"));
  assert.match(desktop, /\.wwd-row\[data-pointed\]::before \{\s*opacity: 1;/);
  assert.match(desktop, /\.wwd-row\[data-pointed\] \{\s*--text-label: var\(--text-secondary\);/);
  assert.match(css, /\.wwd-num \{[^}]*color: var\(--text-label\);/, "the number reads the variable");
});
