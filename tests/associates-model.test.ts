// Studio Associates: the Sanity model, and the guards that keep associate pieces out of every place
// where the studio's own work is the proof. Associate pieces stay dark (the 404, in no list, query,
// sitemap or llms.txt) until their pages ship. Fixtures only: nothing here reads or writes Sanity.
// Run with: npm run test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import {
  PROJECT_TYPES,
  STUDIO_WORK_GROQ,
  associateFieldHidden,
  associateFieldMessage,
  creditsFieldHidden,
  isStudioWork,
  projectType,
  projectTypeLabel,
} from "../src/lib/initiatives/types";
import { orderServiceProjects } from "../src/data/service-pages";
import { INDUSTRIES, industryProjects } from "../src/data/industries";
import { rankWorkProjects } from "../src/lib/what-we-do";
import { indexNowPaths } from "../src/lib/indexnow";
import { STUDIO_PROOF_LINE } from "../src/lib/constants/studio-proof";
import { checkProjectType } from "../scripts/import-portfolio/lib/project.mjs";
import { buildDocument, findAssociate } from "../scripts/import-portfolio/lib/sanity.mjs";
import { runProject } from "../scripts/import-portfolio/lib/run.mjs";
import { PROJECT_TYPES as IMPORT_TYPES } from "../scripts/import-portfolio/lib/config.mjs";

const read = (file: string) => fs.readFileSync(file, "utf8");
const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx|mjs)$/.test(e.name) ? [p] : [];
  });

// Fixtures: one of each kind, the associate piece last so an order bug would show.
const piece = (slug: string, type: string) => ({ slug, projectType: type, title: slug, publishedAt: "2026-12-01", homeOrder: 1 });
const FIXTURES = [
  piece("tairn-and-co", "client"),
  piece("nivora", "exploration"),
  piece("parallel-one", "parallel"),
  piece("commons-one", "commons"),
  piece("associate-piece", "associate"),
];

test("project types: associate is the fifth type, labelled Studio Associate, in step with the importer", () => {
  assert.deepEqual([...PROJECT_TYPES], ["client", "exploration", "parallel", "commons", "associate"]);
  assert.deepEqual(IMPORT_TYPES, [...PROJECT_TYPES]);
  assert.equal(projectType("associate"), "associate", "never read as client work");
  assert.equal(projectTypeLabel("associate"), "Studio Associate");
  assert.equal(projectType(undefined), "client", "a missing type is still client work");
  const schema = read("sanity/schemas/caseStudy.ts");
  assert.match(schema, /\{ title: "Studio Associate", value: "associate" \}/);
  assert.match(schema, /Studio Associate: a piece by an invited designer in our network, credited to them, never presented as studio work\./);
});

test("isStudioWork: every studio type counts, an associate piece never does", () => {
  for (const t of ["client", "exploration", "parallel", "commons", undefined, null]) assert.equal(isStudioWork(t), true, String(t));
  assert.equal(isStudioWork("associate"), false);
  assert.equal(STUDIO_WORK_GROQ, 'coalesce(projectType, "client") != "associate"');
});

test("schema rules: the associate reference shows and is required only on an associate piece; credits hide there", () => {
  assert.equal(associateFieldHidden("associate"), false);
  for (const t of ["client", "exploration", "parallel", "commons", undefined]) {
    assert.equal(associateFieldHidden(t), true, String(t));
    assert.equal(associateFieldMessage(t, undefined), true, `${t}: never required`);
    assert.equal(creditsFieldHidden(t), false, `${t}: credits show`);
  }
  assert.match(String(associateFieldMessage("associate", undefined)), /Choose the Studio Associate/);
  assert.equal(associateFieldMessage("associate", { _ref: "abc" }), true);
  assert.equal(creditsFieldHidden("associate"), true);

  const fields = read("sanity/schemas/caseStudyAssociate.ts");
  assert.match(fields, /hidden: \(\{ document \}\) => associateFieldHidden\(document\?\.projectType\)/);
  assert.match(fields, /rule\.custom\(\(value, context\) => associateFieldMessage\(/);
  assert.match(fields, /hidden: \(\{ document \}\) => creditsFieldHidden\(document\?\.projectType\)/);
  assert.match(fields, /name: "role",[\s\S]*?rule\.required\(\)/);
  assert.match(fields, /name: "associate",[\s\S]*?to: \[\{ type: "associate" \}\],[\s\S]*?rule\.required\(\)/);
  // Placed right after Project type.
  assert.match(read("sanity/schemas/caseStudy.ts"), /validation: \(rule\) => rule\.required\(\),\s*\}\),\s*associateField,\s*creditsField,/);
});

test("the associate document: fields, public data warning, preview, desk title", () => {
  const s = read("sanity/schemas/associate.ts");
  assert.match(s, /name: "associate",\s*title: "Studio Associate",/);
  assert.match(s, /"Shown publicly on the website\. The dataset is public: never store email, phone, rates, payment details, agreement terms or private notes here\. Those live in Airtable\."/);
  for (const f of ["name", "specialty"]) assert.match(s, new RegExp(`name: "${f}",[\\s\\S]*?rule\\.required\\(\\)`), f);
  assert.match(s, /name: "slug",[\s\S]*?options: \{ source: "name"[\s\S]*?rule\.required\(\)/);
  assert.match(s, /name: "oneLine",[\s\S]*?rule\.required\(\)\.max\(120\)/);
  assert.match(s, /name: "order",[\s\S]*?type: "number"/);
  assert.match(s, /name: "showOnWebsite",[\s\S]*?type: "boolean",[\s\S]*?initialValue: true/);
  assert.match(s, /select: \{ title: "name", subtitle: "specialty" \}/);
  // Never a contact or money field in a public dataset.
  assert.doesNotMatch(s, /name: "(email|phone|rate|rates|payment|agreement|notes)"/);
  assert.match(read("sanity/schemas/index.ts"), /import associate from "\.\/associate";[\s\S]*?\n {2}associate,\n/);
  assert.match(read("sanity/structure.ts"), /associate: "Studio Associates",/);
});

test("the importer: an associate piece needs its associate's slug; no other type takes one", () => {
  const ok: string[] = [];
  checkProjectType({ projectType: "associate", associate: "jane-doe" }, ok);
  assert.deepEqual(ok, []);
  for (const bad of [undefined, "", "Jane Doe", 3]) {
    const e: string[] = [];
    checkProjectType({ projectType: "associate", associate: bad }, e);
    assert.equal(e.length, 1, String(bad));
    assert.match(e[0], /needs "associate": the associate's slug in Studio/);
  }
  const other: string[] = [];
  checkProjectType({ projectType: "client", associate: "jane-doe" }, other);
  assert.equal(other.length, 1);
  assert.match(other[0], /"associate" is only for "projectType": "associate"/);
});

test("the importer: the associate is looked up published only, written as a reference, and only on associate pieces", async () => {
  let seen: { query: string; params: unknown } | null = null;
  const id = await findAssociate({ fetch: async (query: string, params: unknown) => ((seen = { query, params }), "assoc-1") }, "jane-doe");
  assert.equal(id, "assoc-1");
  assert.match(seen!.query, /_type == "associate" && slug\.current == \$slug && !\(_id in path\("drafts\.\*\*"\)\)/);
  assert.deepEqual(seen!.params, { slug: "jane-doe" });

  const project = (type: string) => ({
    slug: "x",
    meta: { title: "X", projectType: type, associate: "jane-doe", publishedAt: "2026-12-01", serviceCategories: ["brand-identity"], disciplines: ["brand-identity"] },
    copy: { overview: { paragraphs: [{ plain: "Overview." }] } },
    cover: { file: "cover.jpg", alt: "Cover" },
    plan: [],
    altMap: {},
  });
  const refs = new Map([["cover.jpg", "image-1"]]);
  const assoc = buildDocument(project("associate"), refs, "assoc-1");
  assert.deepEqual(assoc.associate, { _type: "reference", _ref: "assoc-1" });
  assert.equal(buildDocument(project("client"), refs, "assoc-1").associate, undefined);
});

let root = "";
before(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "hos-associate-test-"));
});
after(() => fs.rmSync(root, { recursive: true, force: true }));

test("the importer: an unknown associate slug stops the project before any upload", async () => {
  const example = path.join(process.cwd(), "scripts/import-portfolio/example");
  const dir = path.join(root, "associate-one");
  fs.mkdirSync(dir, { recursive: true });
  const meta = JSON.parse(read(path.join(example, "project.json")));
  Object.assign(meta, { projectType: "associate", associate: "nobody-here" });
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(meta));
  fs.copyFileSync(path.join(example, "copy.md"), path.join(dir, "copy.md"));
  for (const file of Object.keys(meta.images)) {
    await sharp({ create: { width: 1200, height: 900, channels: 3, background: { r: 229, g: 227, b: 224 } } }).jpeg().toFile(path.join(dir, file));
  }
  // A fake client: no existing case study, no associate, and any write fails the test.
  const client = {
    fetch: async (query: string) => (query.includes('"associate"') ? null : []),
    assets: { upload: async () => assert.fail("nothing is uploaded") },
    create: async () => assert.fail("nothing is written"),
    createOrReplace: async () => assert.fail("nothing is written"),
  };
  const log = console.log;
  console.log = () => {};
  try {
    const result = await runProject("associate-one", { dryRun: false, client, overwrite: false, importDir: root });
    assert.equal(result.status, "failed");
    assert.match(result.detail, /No published Studio Associate has the slug "nobody-here"/);
  } finally {
    console.log = log;
  }
});

test("dark: /work/[slug] answers the 404 for an associate piece and never builds one", () => {
  const page = read("src/app/(site)/work/[slug]/page.tsx");
  assert.match(page, /projects\.filter\(\(p\) => isStudioWork\(p\.projectType\)\)\.map\(\(p\) => \(\{ slug: p\.slug \}\)\)/);
  assert.match(page, /if \(!project \|\| !isStudioWork\(project\.projectType\)\) return \{ title: "Project not found" \};/);
  assert.match(page, /if \(!isStudioWork\(project\.projectType\)\) return redirectOrNotFound\(`\/work\/\$\{slug\}`\);/);
});

test("dark: every case study query in src reads studio work only", () => {
  const projects = read("src/lib/sanity/projects.ts");
  assert.match(projects, /const STUDIO_CASE = `_type == "caseStudy" && \$\{STUDIO_WORK_GROQ\}`;/);
  let checked = 0;
  for (const file of sourceFiles("src")) {
    const src = read(file);
    for (const m of src.matchAll(/_type == "caseStudy"/g)) {
      checked++;
      assert.ok(src.startsWith(" && ${STUDIO_WORK_GROQ}", m.index! + m[0].length), `${file}: a case study query without the studio work filter`);
    }
  }
  assert.equal(checked, 2, "the STUDIO_CASE fragment and the sitemap");
  // Every case study read in projects.ts goes through it: all projects (the build list), by slug,
  // the Next project order, hero, index, by service, cards (Insights), planner, by type, What we do.
  assert.equal(projects.match(/\*\[\$\{STUDIO_CASE\} &&/g)?.length, 10);
  assert.match(read("src/app/sitemap.ts"), /"caseStudies": \*\[_type == "caseStudy" && \$\{STUDIO_WORK_GROQ\}/);
});

test("dark: service, industry and What we do work never include an associate piece", () => {
  assert.ok(!orderServiceProjects("brand-identity", FIXTURES).some((p) => p.slug === "associate-piece"));
  assert.equal(orderServiceProjects("brand-identity", FIXTURES).length, 4, "studio work keeps its place");
  const page = { ...Object.values(INDUSTRIES)[0], caseStudies: FIXTURES.map((p) => p.slug) };
  assert.deepEqual(industryProjects(page, FIXTURES).map((p) => p.slug), ["tairn-and-co", "commons-one"]);
  assert.deepEqual(rankWorkProjects(FIXTURES).map((p) => p.slug).sort(), ["commons-one", "tairn-and-co"]);
});

test("dark: IndexNow never submits an associate piece", () => {
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "associate-piece", projectType: "associate" }), { skip: "Studio Associate piece without a page" });
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "tairn-and-co", projectType: "client" }), { paths: ["/work/tairn-and-co", "/work"] });
  assert.deepEqual(indexNowPaths({ _type: "associate", slug: "jane-doe" }), { skip: "type associate has no page" });
  assert.match(read("src/lib/indexnow.ts"), /status, hasPage, projectType \}`/);
});

test("dark: llms.txt and the structured data read no case study list; the proof line is a fixed constant", () => {
  for (const file of ["src/lib/llms.ts", "src/lib/site-graph.ts", "src/lib/schema.ts", ...sourceFiles("src/app/llms.txt")]) {
    if (fs.existsSync(file)) assert.doesNotMatch(read(file), /caseStudy|getAllProjects|getIndexProjects|getProjectCards/, file);
  }
  assert.equal(STUDIO_PROOF_LINE, "110+ brand projects across 15 industries");
  assert.doesNotMatch(read("src/lib/constants/studio-proof.ts"), /^import /m, "never counted from Sanity");
});

test("naming: an associate is never a partner and never staff, in the schema copy", () => {
  const copy = read("sanity/schemas/associate.ts") + read("sanity/schemas/caseStudyAssociate.ts");
  const strings = [...copy.matchAll(/(?:title|description): "([^"]+)"/g)].map((m) => m[1]).join(" ");
  assert.doesNotMatch(strings, /\bpartners?\b|\bstaff\b|\bour team\b|\bin house\b|our designers/i);
});
