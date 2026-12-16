// Business types editable in Sanity (since Dec 2026): the Studio "Business types" documents, the coded
// defaults that stand in without them (Health and wellness among them), the hide when empty rule, the
// address parser against the list, the Studio validation, and the coded industry pages held to the
// defaults. Run with: npm run test
import { test, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { client } from "@/lib/sanity/client";
import { businessTypesQuery, getBusinessTypes, toBusinessTypes } from "@/lib/sanity/business-types";
import {
  BUSINESS_TYPE_DEFAULTS,
  BUSINESS_TYPE_LIMITS,
  businessTypeNameError,
  businessTypeSlugError,
  businessTypeSlugLocked,
  homeOrders,
  parseWorkParams,
  pluralWordsError,
  questionError,
  sentenceWords,
  shortWordsError,
  statusText,
  toIndexProject,
  visibleBusinessTypes,
  type BusinessType,
} from "@/lib/work-index";
import { INDUSTRIES, industryGroups, industryWorkLink } from "@/data/industries";

const read = (path: string) => readFileSync(path, "utf8");
const KEYS = ["NEXT_PHASE", "NEXT_PUBLIC_SANITY_PROJECT_ID", "NEXT_PUBLIC_SANITY_DATASET"] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

function phase(name: "runtime" | "build") {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "abc123";
  process.env.NEXT_PUBLIC_SANITY_DATASET = "production";
  process.env.NEXT_PHASE = name === "build" ? "phase-production-build" : "phase-production-server";
}

afterEach(() => {
  mock.restoreAll();
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

// A type that exists only in Studio.
const PETS: BusinessType = { id: "pets", label: "Pets", short: "pets", word: "pet brands", question: "Building a pet brand?" };

test("the defaults: the five types, then Health and wellness after Home and lifestyle", () => {
  assert.deepEqual(BUSINESS_TYPE_DEFAULTS.map((t) => t.id), ["food-and-drink", "events", "beauty-and-fragrance", "fashion-and-jewellery", "home-and-lifestyle", "health-and-wellness"]);
  assert.deepEqual(BUSINESS_TYPE_DEFAULTS[5], {
    id: "health-and-wellness",
    label: "Health and wellness",
    short: "health and wellness",
    word: "health and wellness businesses",
    question: "Opening a clinic or wellness studio?",
  });
  // Every default passes the Studio validation it would meet as a document.
  for (const t of BUSINESS_TYPE_DEFAULTS) {
    assert.equal(businessTypeNameError(t.label), true, t.label);
    assert.equal(shortWordsError(t.short), true, t.short);
    assert.equal(pluralWordsError(t.word), true, t.word);
    assert.equal(questionError(t.question), true, t.question);
  }
});

test("getBusinessTypes: the published documents in order; the defaults on an empty answer, at runtime too", async () => {
  phase("runtime");
  mock.method(client, "fetch", async () => [
    { id: "food-and-drink", label: "Food and drink", short: "food and drink", word: "food and drink brands", question: "Building a food or drink brand?" },
    { id: "pets", label: "Pets", short: "pets", word: "pet brands", question: "Building a pet brand?" },
    { id: "pets", label: "Pets again", short: "pets", word: "pet brands", question: "Again?" },
    { id: "half", label: "Half" },
  ]);
  assert.deepEqual((await getBusinessTypes()).map((t) => t.id), ["food-and-drink", "pets"], "complete documents only, each id once");
  mock.restoreAll();
  mock.method(client, "fetch", async () => []);
  assert.deepEqual(await getBusinessTypes(), [...BUSINESS_TYPE_DEFAULTS], "no document: the defaults (owner approved exception)");
  assert.deepEqual(toBusinessTypes(null), [...BUSINESS_TYPE_DEFAULTS]);
  // The query: published documents, by order then name.
  assert.match(businessTypesQuery, /_type == "businessType"/);
  assert.match(businessTypesQuery, /!\(_id in path\("drafts\.\*\*"\)\)/);
  assert.match(businessTypesQuery, /order\(order asc, name asc\)/);
});

test("getBusinessTypes: a failed read gives the defaults while building and rethrows at runtime", async () => {
  mock.method(client, "fetch", async () => {
    throw new Error("down");
  });
  mock.method(console, "warn", () => {});
  mock.method(console, "error", () => {});
  phase("build");
  assert.deepEqual(await getBusinessTypes(), [...BUSINESS_TYPE_DEFAULTS]);
  phase("runtime");
  await assert.rejects(getBusinessTypes());
});

test("a type with no studio work is hidden from the lists; the current choice always stays", () => {
  const types = [...BUSINESS_TYPE_DEFAULTS, PETS];
  const items = [{ sector: "food-and-drink" }, { sector: "events" }, { sector: "other" }, { sector: "food-and-drink" }];
  assert.deepEqual(visibleBusinessTypes(types, items).map((t) => t.id), ["food-and-drink", "events"]);
  assert.deepEqual(visibleBusinessTypes(types, [...items, { sector: "health-and-wellness" }]).map((t) => t.id), ["food-and-drink", "events", "health-and-wellness"]);
  assert.deepEqual(visibleBusinessTypes(types, items, "pets").map((t) => t.id), ["food-and-drink", "events", "pets"]);
  // The /work and homepage lists call it with the studio items only (never the associate tier).
  const shared = read("src/components/work/index/index-shared.ts");
  assert.match(shared, /\.\.\.visibleBusinessTypes\(types, items, choice\.sector\)\.map\(/);
});

test("parseWorkParams accepts a slug from the Sanity list and rejects one not in it", () => {
  assert.deepEqual(parseWorkParams({ for: "pets" }, [PETS]), { sector: "pets" });
  assert.deepEqual(parseWorkParams({ for: "pets" }, BUSINESS_TYPE_DEFAULTS), {});
  assert.deepEqual(parseWorkParams({ for: "health-and-wellness", in: "identity" }, BUSINESS_TYPE_DEFAULTS), { sector: "health-and-wellness", discipline: "identity" });
  assert.deepEqual(parseWorkParams({ for: "food-and-drink" }, [PETS]), {}, "a type removed from Studio no longer parses");
});

test("the words and the projects follow the list given, not a constant", () => {
  const types = [...BUSINESS_TYPE_DEFAULTS, PETS];
  assert.equal(sentenceWords({ sector: "pets" }, types).business, "pets");
  assert.equal(sentenceWords({ sector: "health-and-wellness" }, types).business, "health and wellness");
  assert.equal(statusText({ sector: "health-and-wellness" }, types, 2, 8), "2 projects for health and wellness businesses. 8 more below.");
  const project = toIndexProject({ title: "Fern & Form", slug: "fern-and-form", sector: "pets" }, types);
  assert.equal(project?.sector, "pets");
  assert.equal(project?.sectorLabel, "Pets");
  assert.equal(toIndexProject({ title: "Fern & Form", slug: "fern-and-form", sector: "pets" }, BUSINESS_TYPE_DEFAULTS)?.sector, "other", "a type not in the list reads as Other");
  assert.deepEqual(Object.keys(homeOrders([], types)), ["all", ...types.map((t) => t.id)]);
  // The short words fit the phone sentence: never longer than the longest measured default.
  for (const t of BUSINESS_TYPE_DEFAULTS) assert.ok(t.short.length <= BUSINESS_TYPE_LIMITS.shortWords, t.short);
});

test("Studio validation: limits, sentence case, lower case short words, a question mark", () => {
  // 21, the longest default ("fashion and jewellery"); the brief's 20 would refuse it.
  assert.equal(BUSINESS_TYPE_LIMITS.shortWords, 21);
  assert.equal(shortWordsError("fashion and jewellery"), true);
  assert.match(String(shortWordsError("health and wellbeing x")), /21 characters or fewer/);
  assert.match(String(shortWordsError("Food and drink")), /lower case/);
  assert.match(String(shortWordsError("")), /required/);
  assert.match(String(businessTypeNameError("A name much too long for the list")), /24 characters or fewer/);
  assert.match(String(businessTypeNameError("Food And Drink")), /sentence case/);
  assert.match(String(businessTypeNameError("food and drink")), /sentence case/);
  assert.match(String(pluralWordsError("x".repeat(41))), /40 characters or fewer/);
  assert.match(String(questionError("Building a pet brand")), /question mark/);
  assert.match(String(questionError(`${"x".repeat(60)}?`)), /60 characters or fewer/);
  // The slug locks once it matches the fixed id businessType-<slug>, in the draft and the published copy.
  assert.equal(businessTypeSlugLocked({ _id: "businessType-health-and-wellness", slug: { current: "health-and-wellness" } }), true);
  assert.equal(businessTypeSlugLocked({ _id: "drafts.businessType-health-and-wellness", slug: { current: "health-and-wellness" } }), true);
  assert.equal(businessTypeSlugLocked({ _id: "drafts.abc123", slug: { current: "health-and-wellness" } }), false);
  assert.equal(businessTypeSlugLocked({ _id: "businessType-health-and-wellness", slug: { current: "" } }), false);
  assert.equal(businessTypeSlugLocked({ _id: "businessType.health-and-wellness", slug: { current: "health-and-wellness" } }), false);
  assert.equal(businessTypeSlugError({ current: "health-and-wellness" }, { _id: "businessType-health-and-wellness" }), true);
  assert.equal(businessTypeSlugError({ current: "health-and-wellness" }, { _id: "drafts.businessType-health-and-wellness" }), true);
  assert.match(String(businessTypeSlugError({ current: "wellness" }, { _id: "drafts.businessType-health-and-wellness" })), /must match the document id: health-and-wellness/);
  assert.equal(businessTypeSlugError({ current: "anything" }, { _id: "drafts.abc123" }), true);
  // The schema uses these functions and says what the short words are for.
  const schema = read("sanity/schemas/businessType.ts");
  assert.match(schema, /name: "businessType",\s*title: "Business type",\s*type: "document"/);
  assert.match(schema, /custom\(shortWordsError\)/);
  assert.match(schema, /Shown in the sentence 'Work for ___'\. Keep it \$\{BUSINESS_TYPE_LIMITS\.shortWords\} characters or fewer so it fits on a phone\./);
  assert.match(schema, /readOnly: \(\{ document \}\) => businessTypeSlugLocked/);
  for (const field of ["name", "slug", "shortWords", "pluralWords", "question", "order"]) assert.match(schema, new RegExp(`name: "${field}",`), field);
  assert.match(read("sanity/schemas/index.ts"), /\n  businessType,\n/);
  assert.match(read("sanity/structure.ts"), /businessType: "Business types",/);
});

test("projects point at a business type; the GROQ reads it, with the old string as the fallback", () => {
  const projects = read("src/lib/sanity/projects.ts");
  assert.match(projects, /"sector": coalesce\(businessType->slug\.current, sector\),/);
  // Nothing in src reads the old list, its type guard or the Studio options any more.
  for (const path of ["src/lib/work-index.ts", "src/components/work/index/index-shared.ts", "src/components/homepage/start/StartSheet.tsx", "src/data/industries.ts", "sanity/schemas/caseStudy.ts"]) {
    assert.doesNotMatch(read(path), /\bBUSINESS_TYPES\b|SECTOR_OPTIONS/, path);
  }
});

test("industry pages: every coded businessType is a default id; labels and groups follow the list given", () => {
  const ids = BUSINESS_TYPE_DEFAULTS.map((t) => t.id);
  for (const [slug, page] of Object.entries(INDUSTRIES)) {
    if (page.businessType) assert.ok(ids.includes(page.businessType), `${slug}: ${page.businessType} is not a default business type`);
  }
  const renamed = BUSINESS_TYPE_DEFAULTS.map((t) => (t.id === "food-and-drink" ? { ...t, label: "Food and beverage" } : t));
  assert.deepEqual(industryWorkLink(INDUSTRIES["coffee-tea"], renamed), { label: "All food and beverage work", href: "/work?for=food-and-drink" });
  assert.equal(industryWorkLink(INDUSTRIES["coffee-tea"], [PETS]), null, "a type missing from the list gives no link");
  assert.equal(industryGroups(2, INDUSTRIES, renamed)[0].label, "Food and beverage");
  // The pages read the list once on the server and pass it down.
  assert.match(read("src/app/(site)/industries/[slug]/page.tsx"), /workLink=\{industryWorkLink\(page, types\)\}/);
  assert.match(read("src/app/(site)/industries/page.tsx"), /industryRowGroups\(Object\.values\(grouped\)\.flat\(\), undefined, undefined, types\)/);
});

test("no Business type id convention uses a dot, which Sanity keeps private", () => {
  const files = [
    "CLAUDE.md",
    ...execFileSync("git", ["ls-files", "src", "sanity"], { encoding: "utf8" }).split("\n").filter((f) => /\.(ts|tsx|md)$/.test(f)),
  ];
  // businessType.ts (the schema file name) is allowed; businessType.<slug> or businessType.${...} is not.
  const dotted = /businessType\.(?!ts\b)[A-Za-z<${]/;
  const found = files.filter((f) => dotted.test(read(f)));
  assert.deepEqual(found, []);
  assert.match(read("src/lib/work-index.ts"), /BUSINESS_TYPE_ID_PREFIX = "businessType-"/);
  assert.match(read("CLAUDE.md"), /businessType-<slug> \(businessType-food-and-drink/);
});
