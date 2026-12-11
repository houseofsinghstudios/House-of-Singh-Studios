// The Parallel page fixes (11 Dec 2026): each project in the WorkCards markup once, the initiatives copy
// without "exciting", and a Parallel or Commons edition's type label linking back to its programme.
// The element trees come from tests/support/element-tree.ts, run in its own process (client components
// such as IntentLink cannot be imported under the react-server condition this suite runs with).
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { FALLBACK_INITIATIVES, LANDING, PARALLEL } from "@/lib/initiatives/content";
import { programmePath } from "@/lib/initiatives/types";

const read = (f: string) => readFileSync(f, "utf8");
type Found = { h3: string[]; links: string[]; images: number; vtn: string[] };
const trees = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "tests/support/element-tree.ts"], { encoding: "utf8" })) as Record<string, Found>;

test("WorkCards: one project renders one h3, one link, one image and one view transition name each", () => {
  assert.deepEqual(trees.cards, {
    h3: ["Marell Studio"],
    links: ["/work/marell-studio"],
    images: 1,
    vtn: ["project-image-marell-studio", "project-marell-studio"],
  });
  // No second phone card anywhere: the phone and tablet layout is CSS on the single card.
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  for (const f of files("src")) assert.doesNotMatch(read(f), /WorkMobileCard|wp-mobile-grid|wp-grid-desc-mobile/, f);
  assert.match(read("src/components/initiatives/InitiativeWork.tsx"), /return <WorkCardGrid projects=\{projects\} className="init-work" \/>;/);
  const css = read("src/components/work/work-cards.css");
  assert.match(css, /@media \(hover: hover\) and \(min-width: 1024px\) \{\s*\.wp-grid-card:hover \.wp-grid-name \{\s*opacity: 0;/, "the swap stays desktop only");
  assert.match(css, /@media \(max-width: 1023px\) \{\s*\.wp-grid \{\s*grid-template-columns: 1fr;\s*gap: 32px;/);
  assert.match(css, /\.wp-grid-desc \{\s*position: static;\s*opacity: 1;\s*margin-top: 4px;/, "the description under the name, as the phone card had it");
  assert.match(read("src/components/work/WorkCards.tsx"), /sizes="\(max-width: 1023px\) 100vw, 50vw"/);
});

test("the type label links a Parallel or Commons edition to its programme, and nothing else", () => {
  assert.deepEqual(trees.parallel.links, ["/initiatives/parallel"]);
  assert.deepEqual(trees.commons.links, ["/initiatives/commons"]);
  for (const t of ["client", "exploration", "associate"]) assert.deepEqual(trees[t].links, [], t);
  assert.deepEqual(["parallel", "commons", "client", "exploration", "associate", undefined].map(programmePath), ["/initiatives/parallel", "/initiatives/commons", null, null, null, null]);
  assert.match(read("src/components/casestudy/CaseStudyTemplate.tsx"), /<CaseTypeLabel type=\{project\.projectType\} \/>/);
  const css = read("src/components/casestudy/case-study.css");
  assert.match(css, /\.cs-type-link \{\s*position: relative;\s*padding: 5px 0;/, "24px tall");
  assert.match(css, /@media \(max-width: 1080px\) \{\s*\.cs-type-link \{\s*padding: 15px 0;/, "44px at 1080px and below");
  assert.match(css, /\.cs-type-link:hover::after \{\s*transform: scaleX\(1\);\s*transform-origin: left;/, "the underline wipe");
});

test("the initiatives copy: real brands, with their permission; never exciting", () => {
  const source = read("src/lib/initiatives/content.ts");
  assert.doesNotMatch(source, /exciting/i);
  assert.equal(FALLBACK_INITIATIVES.find((i) => i.slug === "parallel")?.summary, "A series where we reimagine real brands we admire, with their permission. New directions, and the thinking behind every choice.");
  assert.equal(LANDING.intro, "Work the studio does for its own reasons. Parallel reimagines real brands, with their permission. Commons gives pro bono design to organizations doing good in Toronto.");
  assert.equal(LANDING.questions.find((q) => q.q === "What are House of Singh Studios Initiatives?")?.a, "Work the studio does outside client briefs. Parallel is a series reimagining real brands, with their permission. Commons is our pro bono design program for charities and community organizations in Toronto.");
  assert.equal(PARALLEL.intro, "Parallel is a studio series. We choose real businesses and reimagine them from the ground up, with their permission. Same business, a different direction. Each edition shows how we think, what we see, and where a brand could go.");
  assert.equal(PARALLEL.glance.find((g) => g.label === "Subjects")?.value, "Real businesses, with permission");
});
