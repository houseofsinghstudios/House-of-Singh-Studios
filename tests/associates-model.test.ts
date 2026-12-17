import { BUSINESS_TYPE_DEFAULTS } from "@/lib/work-index";
// Studio Associates: the Sanity model, and the guards that keep associate pieces out of every place
// where the studio's own work is the proof, and (since Branch 4, Dec 2026) the surfaces that show them:
// the piece page, credits, the /work tier, the About block and the careers sentence. Every surface
// lights up only when its content exists. Fixtures only: nothing here reads or writes Sanity.
// Run with: npm run test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import {
  CASE_PAGE_GROQ,
  PROJECT_TYPES,
  SHOWN_ASSOCIATE_PIECE_GROQ,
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
import {
  ABOUT,
  ASSOCIATES_HREF,
  BAND,
  CAREERS,
  NEXT_FROM_ASSOCIATES,
  TIER,
  alsoInNetwork,
  associateCreativeWork,
  associateLine,
  creditRows,
  nextProjectFor,
  showAssociates,
  showsCredits,
  type ShownAssociate,
} from "../src/lib/associates";
import { mapSanityToProjectDetail } from "../src/lib/sanity/projects";
import { toAssociatePieces, toShownAssociates } from "../src/lib/sanity/associates";
import { parsePlacement } from "../src/lib/project-planner/start-links";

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

test("the piece page: shown associate pieces have a page; a piece whose associate is missing or hidden is the 404", () => {
  assert.equal(SHOWN_ASSOCIATE_PIECE_GROQ, '(projectType == "associate" && associate->showOnWebsite == true)');
  assert.equal(CASE_PAGE_GROQ, `(${STUDIO_WORK_GROQ} || ${SHOWN_ASSOCIATE_PIECE_GROQ})`);
  const page = read("src/app/(site)/work/[slug]/page.tsx");
  // A piece reaches the page only with its associate (the query resolves published associates only).
  assert.match(page, /const hasPage = \(p: Project\) => isStudioWork\(p\.projectType\) \|\| Boolean\(p\.associate\);/);
  assert.match(page, /return projects\.filter\(hasPage\)\.map\(\(p\) => \(\{ slug: p\.slug \}\)\);/);
  assert.match(page, /if \(!project \|\| !hasPage\(project\)\) return \{ title: "Project not found" \};/);
  assert.match(page, /if \(!hasPage\(project\)\) return redirectOrNotFound\(`\/work\/\$\{slug\}`\);/);
  const projects = read("src/lib/sanity/projects.ts");
  assert.match(projects, /const projectBySlugQuery = `\*\[\$\{CASE_PAGE\} && slug\.current == \$slug/);
  assert.match(projects, /const allProjectsQuery = `\*\[\$\{CASE_PAGE\} && /);
  assert.match(projects, /"associate": associate->\{ name, "slug": slug\.current \}/);
});

test("queries: every case study query reads studio work, a case study page or a shown piece; proof surfaces studio work only", () => {
  const FILTERS = [" && ${STUDIO_WORK_GROQ}", " && ${CASE_PAGE_GROQ}", " && ${SHOWN_ASSOCIATE_PIECE_GROQ}"];
  let checked = 0;
  for (const file of sourceFiles("src")) {
    const src = read(file);
    for (const m of src.matchAll(/_type == "caseStudy"/g)) {
      checked++;
      assert.ok(FILTERS.some((f) => src.startsWith(f, m.index! + m[0].length)), `${file}: a case study query without one of the rules`);
    }
  }
  assert.equal(checked, 4, "STUDIO_CASE, CASE_PAGE and SHOWN_PIECE in projects.ts, and the sitemap");
  const projects = read("src/lib/sanity/projects.ts");
  // The proof surfaces read studio work only: the Next project order, hero, index, by service
  // (services, sub pages, industries), cards (Insights), planner, by type and What we do.
  assert.equal(projects.match(/\*\[\$\{STUDIO_CASE\} &&/g)?.length, 8);
  for (const q of ["heroProjectsQuery", "indexProjectsQuery", "serviceCategoryQuery", "plannerCaseStudiesQuery", "whatWeDoQuery", "projectsByTypeQuery"]) {
    assert.match(projects, new RegExp(`const ${q} = \`\\*\\[\\$\\{STUDIO_CASE\\}`), q);
  }
  assert.match(projects, /client\.fetch<CaseStudyDoc\[\]>\(`\*\[\$\{STUDIO_CASE\} && defined\(slug\.current\)/, "the Insights cards");
  // The sitemap lists the pages, so shown pieces too; llms.txt never.
  assert.match(read("src/lib/sitemap.ts"), /"caseStudies": \*\[_type == "caseStudy" && \$\{CASE_PAGE_GROQ\}/);
});

test("proof: service, industry and What we do work never include an associate piece", () => {
  assert.ok(!orderServiceProjects("brand-identity", FIXTURES).some((p) => p.slug === "associate-piece"));
  assert.equal(orderServiceProjects("brand-identity", FIXTURES).length, 4, "studio work keeps its place");
  const page = { ...Object.values(INDUSTRIES)[0], caseStudies: FIXTURES.map((p) => p.slug) };
  assert.deepEqual(industryProjects(page, FIXTURES).map((p) => p.slug), ["tairn-and-co", "commons-one"]);
  assert.deepEqual(rankWorkProjects(FIXTURES).map((p) => p.slug).sort(), ["commons-one", "tairn-and-co"]);
});

test("IndexNow: a piece only while its associate is shown; the associate document itself never", () => {
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "associate-piece", projectType: "associate", associateShown: false }), { skip: "Studio Associate piece without a page" });
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "associate-piece", projectType: "associate" }), { skip: "Studio Associate piece without a page" });
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "associate-piece", projectType: "associate", associateShown: true }), { paths: ["/work/associate-piece", "/work"] });
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "tairn-and-co", projectType: "client" }), { paths: ["/work/tairn-and-co", "/work"] });
  assert.deepEqual(indexNowPaths({ _type: "associate", slug: "jane-doe" }), { skip: "type associate has no page" });
  assert.match(read("src/lib/indexnow.ts"), /status, hasPage, projectType, "associateShown": associate->showOnWebsite == true \}`/);
});

test("llms.txt and the site graph read no case study list; the proof line is a fixed constant", () => {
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

// ── The surfaces (Branch 4, owner approved 9 Dec 2026) ──

const shown = (slug: string, specialty: string): ShownAssociate => ({ name: `Name ${slug}`, slug, specialty, oneLine: "What they do best.", piece: { slug: `${slug}-piece`, title: `Piece ${slug}` } });

test("copy: the band, the tier, the About block and the careers sentence, word for word", () => {
  assert.equal(BAND.text, "This piece is by a designer in our invited network of specialists. When a project needs this kind of work, the studio writes the brief, directs the work and reviews every file, and you deal with one senior contact from the first call to the final file.");
  assert.deepEqual([BAND.label, BAND.link], ["(Studio Associates)", "How we work with specialists"]);
  assert.deepEqual([TIER.heading, TIER.line, TIER.link], ["From Studio Associates", "Designers we invite to work with us on specific projects, directed by the studio.", "Who they are"]);
  assert.deepEqual([ABOUT.label, ABOUT.line, ABOUT.rowLink], ["Studio Associates", "By invitation. Designers whose work we would put our name next to, called in when a brief needs their specialty.", "See their work"]);
  assert.equal(CAREERS.before + CAREERS.link + CAREERS.after, "Not every strong portfolio becomes a hire. Some designers we invite to work with us on specific projects, as Studio Associates.");
  assert.equal(NEXT_FROM_ASSOCIATES, "(Next project) From Studio Associates");
  assert.equal(ASSOCIATES_HREF, "/about#associates");
});

test("the hero credit line, the Designed by row, no Industry row, and the band before Planning something similar", () => {
  const credit = read("src/components/associates/AssociateCredit.tsx");
  assert.match(credit, /Designed by\{" "\}\s*<IntentLink href=\{ASSOCIATES_HREF\} className="as-credit-name"[^>]*>\s*\{name\}\s*<\/IntentLink>\s*, \{ASSOCIATE_TITLE\}\./);
  const css = read("src/components/associates/associates.css");
  assert.match(css, /\.as-credit \{[^}]*font-size: 14px;\s*line-height: 20px;\s*color: var\(--text-secondary\);/);
  assert.match(css, /\.as-credit-name \{[^}]*font-weight: 500;\s*color: var\(--text-primary\);/);
  const meta = read("src/components/casestudy/caseMetaItems.tsx");
  assert.match(meta, /const industries = piece \? \[\] : industriesForCaseStudy\(project\.slug\);/, "no Industry row on a piece");
  assert.ok(meta.indexOf('label: "Client"') < meta.indexOf('label: "Designed by"'));
  const tpl = read("src/components/casestudy/CaseStudyTemplate.tsx");
  assert.ok(tpl.indexOf("<AssociateBand") > 0 && tpl.indexOf("<AssociateBand") < tpl.indexOf("PLAN SOMETHING SIMILAR"), "the band before Planning something similar");
  const band = read("src/components/associates/AssociateBand.tsx");
  assert.match(band, /className="as-band css-reveal"/);
  assert.doesNotMatch(read("src/components/associates/associates.css").slice(css.indexOf(".as-band {"), css.indexOf(".as-band-label")), /text-primary\);\s*$|background: var\(--text-primary\)/, "never dark");
  assert.match(read("src/components/associates/AssociateBandLink.tsx"), /track\("associate_band_click", \{ associate \}\)/);
});

test("the band's quiet line: other shown associates' specialties, lower case, in order, once each", () => {
  const list = [shown("a", "Illustration"), shown("b", "Type design"), shown("c", "Illustration")];
  assert.equal(alsoInNetwork(list, "b"), "Also in the network: illustration.");
  assert.equal(alsoInNetwork(list, "a"), "Also in the network: type design, illustration.");
  assert.equal(alsoInNetwork([shown("a", "Illustration")], "a"), null, "nobody else: no line");
});

test("planner: every brief from a piece records associate_piece; Book a discovery call and studio pages unchanged", () => {
  assert.equal(parsePlacement("associate_piece"), "associate_piece");
  const tpl = read("src/components/casestudy/CaseStudyTemplate.tsx");
  assert.match(tpl, /const ASSOCIATE_START = "\/start\?from=associate_piece";/);
  assert.match(tpl, /href=\{piece \? ASSOCIATE_START : startHref\("case_study", serviceForCaseStudy\(project\.workDelivered\)\)\}/);
  assert.match(tpl, /<Button href=\{piece \? ASSOCIATE_START : "\/start"\} variant="secondary-inverted"/);
  assert.match(tpl, /<Button href=\{DISCOVERY_CALL_URL\} variant="primary-inverted"/);
});

test("next project: studio work cycles studio work; a piece goes to the next piece, then the first studio project", () => {
  const studio = [{ slug: "s1", title: "S1" }, { slug: "s2", title: "S2" }];
  const pieces = [{ slug: "a1", title: "A1" }, { slug: "a2", title: "A2" }];
  assert.deepEqual(nextProjectFor("s1", studio, pieces), { slug: "s2", name: "S2", fromAssociates: false });
  assert.deepEqual(nextProjectFor("s2", studio, pieces), { slug: "s1", name: "S1", fromAssociates: false }, "never into the pieces");
  assert.deepEqual(nextProjectFor("a1", studio, pieces), { slug: "a2", name: "A2", fromAssociates: true });
  assert.deepEqual(nextProjectFor("a2", studio, pieces), { slug: "s1", name: "S1", fromAssociates: false });
  const doc = { slug: "a1", title: "A1", projectType: "associate", associate: { name: "Jane Doe", slug: "jane-doe" } };
  const detail = mapSanityToProjectDetail(doc, studio, pieces);
  assert.deepEqual(detail.nextProject, { slug: "a2", name: "A2", fromAssociates: true });
  assert.deepEqual(detail.associate, { name: "Jane Doe", slug: "jane-doe" });
  assert.deepEqual(mapSanityToProjectDetail({ slug: "s1", title: "S1", projectType: "client" }, studio, pieces).nextProject, { slug: "s2", name: "S2" }, "studio shape unchanged");
  assert.match(read("src/components/casestudy/CaseStudyTemplate.tsx"), /label=\{project\.nextProject\.fromAssociates \? NEXT_FROM_ASSOCIATES : undefined\}/);
});

test("structured data and share image: the associate as a Person by name only, never the studio", () => {
  const work = associateCreativeWork({ name: "Piece", url: "https://studios.houseofsingh.com/work/piece", genre: ["Illustration"] }, "Jane Doe");
  assert.deepEqual(work.creator, { "@type": "Person", name: "Jane Doe" });
  const text = JSON.stringify(work);
  assert.doesNotMatch(text, /sameAs|@id|House of Singh|Organization|houseofsingh\.com\/#/);
  const page = read("src/app/(site)/work/[slug]/page.tsx");
  assert.match(page, /const creativeWork = project\.associate\s*\? associateCreativeWork\(/);
  assert.match(page, /url: `https:\/\/studios\.houseofsingh\.com\/work\/\$\{slug\}\/share-image`/);
  const route = read("src/app/(site)/work/[slug]/share-image/route.tsx");
  assert.match(route, /if \(!project\?\.associate \|\| project\.projectType !== "associate"\) return fallback\(\);/);
  assert.match(route, /heading: project\.name, line: `by \$\{project\.associate\.name\}, \$\{ASSOCIATE_TITLE\}`/);
});

test("credits: client and Commons only, one per credit, linked only when the associate is in the About block", () => {
  assert.deepEqual([showsCredits("client"), showsCredits("commons"), showsCredits("exploration"), showsCredits("parallel"), showsCredits("associate")], [true, true, false, false, false]);
  const raw = [{ role: "Illustration", name: "Jane Doe", slug: "jane-doe" }, { role: "Type", name: "Hidden Person", slug: "hidden" }, { role: "", name: "No role" }, null, { role: "Copy" }];
  assert.deepEqual(creditRows(raw, ["jane-doe"]), [
    { role: "Illustration", name: "Jane Doe", linked: true },
    { role: "Type", name: "Hidden Person", linked: false },
  ]);
  assert.deepEqual(creditRows(undefined, []), []);
  const meta = read("src/components/casestudy/caseMetaItems.tsx");
  assert.match(meta, /\{c\.role\}: \{c\.linked \? <AssociateLink name=\{c\.name\} \/> : c\.name\}, \{ASSOCIATE_TITLE\}/);
  assert.match(read("src/lib/sanity/projects.ts"), /"credits": credits\[\]\{ role, "name": associate->name, "slug": associate->slug\.current \}/);
});

test("shown associates: name, slug and a published piece required; the About block and careers share one decision", () => {
  const docs = [
    { name: "Jane Doe", slug: "jane-doe", specialty: "Illustration", oneLine: "Line.", piece: { slug: "jane-piece", title: "Jane piece", image: { url: "https://cdn.sanity.io/images/x/y/a-100x100.jpg" } } },
    { name: "No Piece", slug: "no-piece", specialty: "Type", oneLine: "Line.", piece: null },
    { name: "", slug: "nameless", piece: { slug: "p", title: "P" } },
  ];
  const list = toShownAssociates(docs);
  assert.deepEqual(list.map((a) => a.slug), ["jane-doe"]);
  assert.ok(list[0].piece.preview?.src.startsWith("https://cdn.sanity.io/"));
  assert.equal(showAssociates(list), true);
  assert.equal(showAssociates([]), false);
  const sanity = read("src/lib/sanity/associates.ts");
  assert.match(sanity, /\*\[_type == "associate" && showOnWebsite == true && defined\(slug\.current\)/);
  assert.match(sanity, /"piece": \*\[\$\{SHOWN_PIECE\} && associate\._ref == \^\._id && defined\(slug\.current\) && \$\{PUBLISHED\}\] \| order\(publishedAt desc\)\[0\]/, "their newest piece");
  assert.match(read("src/components/about/AboutClient.tsx"), /\{showAssociates\(associates\) && <AssociatesBlock associates=\{associates\} \/>\}/);
  assert.match(read("src/app/(site)/careers/page.tsx"), /associatesLine=\{showAssociates\(associates\)\}/);
  assert.match(read("src/components/careers/CareersClient.tsx"), /\{associatesLine && <AssociatesLine \/>\}/);
});

test("the About block: the anchor, the rows, the whole row a link, the hover preview, phones and reduced motion", () => {
  const block = read("src/components/associates/AssociatesBlock.tsx");
  assert.match(block, /<div id="associates" className="as-block"/);
  assert.match(block, /<li className="as-row row-bleed"/);
  assert.match(block, /<h3 className="as-row-name">\{a\.name\}<\/h3>/);
  assert.match(block, /track\("associate_row_click", \{ associate: a\.slug \}\)/);
  assert.match(block, /href=\{`\/work\/\$\{a\.piece\.slug\}`\}/);
  assert.match(block, /placePreview\(pointer, words\.getBoundingClientRect\(\)/);
  assert.match(block, /\{armed &&/, "images only after the pointer first enters");
  // Fixed to the viewport from document.body: the About section reveals with a transform, which would
  // otherwise turn position: fixed into positioning inside it (found in the fixture check, Dec 2026).
  assert.match(block, /createPortal\(\s*<div\s+className="as-preview"[\s\S]*?document\.body\s*\)/);
  assert.match(block, /sizes="300px"/);
  assert.doesNotMatch(block, /\spriority[\s=/>]/, "never a priority image");
  const css = read("src/components/associates/associates.css");
  assert.match(css, /\.as-block \{[^}]*scroll-margin-top: calc\(var\(--header-bar\) \+ 24px\);/);
  assert.match(css, /\.as-row \{[^}]*min-height: 72px;/);
  assert.match(css, /\.as-row-see::after \{\s*content: "";\s*position: absolute;\s*inset: 0;/);
  assert.match(css, /@media \(hover: hover\) and \(min-width: 1081px\) \{\s*\.as-row:hover::before \{\s*opacity: 1;\s*\}\s*\.as-row:hover \.as-row-name \{\s*letter-spacing: -0\.01em;/);
  assert.match(css, /@media \(max-width: 1080px\), \(hover: none\) \{\s*\.as-preview \{\s*display: none;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.as-row-name,\s*\.as-preview,/);
});

test("/work tier: never in the count, the matches, the choices or the homepage; the window says Studio Associate", () => {
  const work = read("src/app/(site)/work/page.tsx");
  assert.match(work, /const associates = toAssociateItems\(pieces, items\.length\);/);
  assert.match(work, /const count = String\(items\.length\)\.padStart\(2, "0"\);/, "Work (08) counts studio work");
  // Both views (Grid and Index) rank, count and offer studio work only (WorkViews, since Dec 2026).
  const views = read("src/components/work/index/WorkViews.tsx");
  assert.match(views, /rankProjects\(items, choice\)/);
  assert.match(views, /businessOptions\(items, types, choice, choose\)/);
  assert.match(views, /disciplineOptions\(items, choice, choose\)/);
  assert.match(views, /statusText\(choice, types, matches\.length, rest\.length\)/);
  assert.match(read("src/components/work/index/WorkIndex.tsx"), /\[\.\.\.matches, \.\.\.rest, \.\.\.associates\]/, "the window follows the tier");
  const grid = read("src/components/work/index/WorkGrid.tsx");
  assert.match(grid, /\{associates\.length > 0 && \(\s*<Tier>\s*<ul className="wg-grid">\{associates\.map\(\(item\) => card\(item, hasChoice\)\)\}<\/ul>/, "the Grid's tier, last");
  for (const f of ["src/components/homepage/selected-work/SelectedWorkSection.tsx", "src/components/homepage/selected-work/HomeWorkRow.tsx", "src/app/(site)/(home)/page.tsx"]) {
    assert.doesNotMatch(read(f), /associate/i, `${f}: never on the homepage`);
  }
  const rows = read("src/components/work/index/WorkRows.tsx");
  assert.match(rows, /\{associates\.length > 0 && \(\s*<Tier>\s*<ul className="wi-rows">\{associates\.map\(\(item\) => row\(item, hasChoice\)\)\}<\/ul>/);
  assert.match(read("src/components/work/index/WorkInvite.tsx"), /<h2 className="editorial-label wi-other">\{TIER\.heading\}<\/h2>/);
  assert.ok(rows.indexOf("{rest.map(") < rows.indexOf("<Tier>"), "after Other work");
  // The rows as index rows, numbered on; the type slots and the window line.
  const pieces = toAssociatePieces([
    { title: "Piece one", slug: "piece-one", projectType: "associate", sector: "food-and-drink", heroLine: "A label system for a small press.", associateName: "Jane Doe" },
    { title: "No name", slug: "no-name", projectType: "associate" },
  ], BUSINESS_TYPE_DEFAULTS);
  assert.deepEqual(pieces.map((p) => [p.project.slug, p.associate]), [["piece-one", "Jane Doe"]]);
  assert.match(read("src/components/work/index/work-items.ts"), /return \{ \.\.\.item, typeLabel: ASSOCIATE_TITLE, kind: ASSOCIATE_TITLE, line: associateLine\(item\.line, associate\) \};/);
  assert.equal(associateLine("A label system for a small press.", "Jane Doe"), "A label system for a small press by Jane Doe.");
  assert.equal(associateLine("", "Jane Doe"), "By Jane Doe.");
});

test("naming: never partner, staff, team, our designers or in house, and no contact or social details, in the new copy", () => {
  const copy = [BAND.text, BAND.link, TIER.heading, TIER.line, TIER.link, ABOUT.label, ABOUT.line, ABOUT.rowLink, CAREERS.before + CAREERS.link].join(" ");
  assert.doesNotMatch(copy, /\bpartners?\b|\bstaff\b|\bteam\b|our designers|in house/i);
  for (const f of ["src/components/associates/AssociatesBlock.tsx", "src/components/associates/AssociateBand.tsx", "src/components/associates/AssociateCredit.tsx", "src/lib/sanity/associates.ts"]) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
    assert.doesNotMatch(code, /email|phone|instagram|linkedin|website:|\brates?\b|photo/i, f);
  }
  for (const text of [BAND.text, TIER.line, ABOUT.line, CAREERS.before]) assert.doesNotMatch(text, /[‐‑‒–—―]| - /, "no dashes");
});
