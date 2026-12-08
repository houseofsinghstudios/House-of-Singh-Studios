// Service pages, Phase 1 (HoS Service Pages Fix Brief, version 2, approved 3 Dec 2026): the titles and
// H1s, the proof numbers from one constant, the opening paragraph under the hero line, the added
// sections and questions (which feed the FAQPage data), the testimonial map, the Related work order and
// "Plan your project" opening the planner with the page's services chosen and its own placement.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { services } from "@/data/services";
import { SERVICE_PAGES, servicePageCopy, orderServiceProjects } from "@/data/service-pages";
import { STUDIO_PROOF_LINE } from "@/lib/constants/studio-proof";
import { plainText } from "@/lib/inline-links";
import { SERVICE_IDS } from "@/lib/project-planner/types";
import { ENTRY_PLACEMENTS, parsePlacement, parseService, startHref, type EntryPlacement } from "@/lib/project-planner/start-links";
import type { ServiceId } from "@/lib/project-planner/types";

const SLUGS = ["brand-identity", "digital-design", "visual-media", "creative-strategy"];
const service = (slug: string) => services.find((s) => s.slug === slug)!;

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

test("titles: the brief's four, each within 60 characters and ending with the studio's full name", () => {
  assert.deepEqual(SLUGS.map((s) => service(s).seoTitle), [
    "Brand Identity Design Toronto | House of Singh Studios",
    "Website Design Toronto | House of Singh Studios",
    "Video & Photo Production Toronto | House of Singh Studios",
    "Brand Strategy Consultant Toronto | House of Singh Studios",
  ]);
  for (const s of services) {
    assert.ok(s.seoTitle.length <= 60, s.slug);
    assert.ok(s.seoTitle.endsWith(" | House of Singh Studios"), s.slug);
    assert.ok(s.seoDescription.length >= 120 && s.seoDescription.length <= 160, `${s.slug}: ${s.seoDescription.length}`);
  }
  assert.equal(service("digital-design").seoH1, "Website design and redesign in Toronto");
  assert.equal(service("visual-media").seoH1, "Brand photography, headshots and video production in Toronto");
});

test("proof: one constant, in the strip, llms.txt and the Organization; the old counts are gone", () => {
  assert.equal(STUDIO_PROOF_LINE, "110+ brand projects across 15 industries");
  for (const slug of SLUGS) {
    const copy = servicePageCopy(slug)!;
    // Four statements, so the strip keeps its four columns (3 Dec 2026).
    assert.equal(copy.proof.length, 4, slug);
    assert.ok(copy.proof.includes("Clients in Canada and the US."), slug);
    assert.ok(copy.proof.some((p) => /RGD member/.test(p)), `${slug}: led by an RGD member`);
    if (slug !== "digital-design") assert.deepEqual(copy.proof, ["110+ brand projects across 15 industries.", "TEDxToronto identity system.", "Led by an RGD member.", "Clients in Canada and the US."], slug);
    else assert.deepEqual(copy.proof, ["Christmas Carnival website, from structure to launch.", "Tairn and Co. ecommerce website.", "110+ brand projects, led by an RGD member.", "Clients in Canada and the US."]);
  }
  assert.match(readFileSync("src/lib/llms.ts", "utf8"), /\$\{STUDIO_PROOF_LINE\}/);
  assert.match(readFileSync("src/lib/site-graph.ts", "utf8"), /\$\{STUDIO_PROOF_LINE\}/);
  const files: string[] = [];
  const walk = (dir: string) => readdirSync(dir).forEach((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : files.push(join(dir, f))));
  walk("src");
  for (const f of files) {
    if (!/\.(ts|tsx)$/.test(f)) continue;
    assert.doesNotMatch(readFileSync(f, "utf8"), /50\+ (brand )?projects|8\+ industries/i, f);
  }
});

test("the copy: every page has it, in house style, with no studio prices", () => {
  assert.deepEqual(Object.keys(SERVICE_PAGES).sort(), [...SLUGS].sort());
  assert.equal(servicePageCopy("unknown"), undefined);
  assert.equal(servicePageCopy("constructor"), undefined, "no inherited keys");
  const BANNED = ["bespoke", "holistic", "transformative", "synergy", "curated", "elevated", "journey", "passionate", "cutting edge", "timeless", "visionary", "full service", "end to end", "established business", "most of our", "often work with"];
  for (const slug of SLUGS) {
    const copy = SERVICE_PAGES[slug];
    assert.match(copy.opening, /Toronto/, slug);
    assert.doesNotMatch(copy.opening, /\]\(/, "the opening is plain text");
    for (const raw of strings({ ...copy, plan: null, testimonialId: null, leadCaseStudies: null })) {
      const text = plainText(raw);
      assert.doesNotMatch(text, /[-‐‑‒–—―]/, `${slug}: ${text}`);
      for (const word of BANNED) assert.ok(!text.toLowerCase().includes(word), `${slug}: ${word}`);
      assert.doesNotMatch(text, /\bcolor|organis|\bcenter\b|programme|\bfavor|\bbehavior/i, `${slug}: ${text}`);
    }
    for (const section of copy.sections) {
      assert.match(section.label, /^\([A-Z][a-z]+( [a-z]+)*\)$/, `${slug}: ${section.label} in sentence case`);
      assert.ok(section.body || section.list, `${slug}: ${section.heading}`);
    }
    // Dollar figures only in answers to cost questions; never a starting price of the studio's own.
    for (const f of copy.faqs) {
      assert.ok(f.question.endsWith("?"), f.question);
      if (!/cost|how much/i.test(f.question)) assert.doesNotMatch(plainText(f.answer), /\$\s?\d/, f.question);
      assert.doesNotMatch(plainText(f.answer), /projects start from|our prices|we charge/i, f.question);
    }
  }
  assert.ok(SERVICE_PAGES["digital-design"].sections.some((s) => s.heading === "Accessible websites for Ontario businesses"));
});

test("the added questions close each page's questions, so the FAQPage data carries them", () => {
  for (const slug of SLUGS) {
    const added = SERVICE_PAGES[slug].faqs;
    assert.ok(added.length > 0, slug);
    assert.deepEqual(service(slug).faqs!.slice(-added.length), added, slug);
    const questions = service(slug).faqs!.map((f) => f.question);
    assert.equal(new Set(questions).size, questions.length, `${slug}: no question twice`);
  }
  // The cost question renamed for Toronto (owner decision 2), not duplicated.
  const identity = service("brand-identity").faqs!.map((f) => f.question);
  assert.ok(identity.includes("How much does brand identity design cost in Toronto?"));
  assert.ok(!identity.includes("How much does branding cost in Canada?"));
  // The headshots cost question waits for its article (owner decision 4).
  assert.ok(!service("visual-media").faqs!.some((f) => /headshot/i.test(f.question) && /cost|how much/i.test(f.question)));
  // FaqSchema receives the page's questions as they are shown.
  const questions = readFileSync("src/components/services/ServiceQuestions.tsx", "utf8");
  assert.match(questions, /<FaqSchema/);
});

test("testimonials: one per page by id, none on visual media; no review markup", () => {
  assert.deepEqual(Object.fromEntries(SLUGS.map((s) => [s, SERVICE_PAGES[s].testimonialId ?? null])), {
    "brand-identity": "6335912c-23e6-47b8-b292-4e8ab883a40f",
    "digital-design": "0481180b-fa49-4bdb-b4cd-25bcc773cc81",
    "visual-media": null,
    "creative-strategy": "91a99820-bf50-4643-91a0-41808b27f156",
  });
  const quote = readFileSync("src/components/services/ServiceTestimonial.tsx", "utf8");
  const code = quote.replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(code, /Review|AggregateRating|application\/ld\+json/);
});

test("Plan your project: the page's planner services and its own placement, which the planner records", () => {
  const expected: Record<string, string> = {
    "brand-identity": "/start?service=identity&from=service_brand_identity",
    "digital-design": "/start?service=website&from=service_digital_design",
    "visual-media": "/start?service=photo,video&from=service_visual_media",
    "creative-strategy": "/start?service=strategy&from=service_creative_strategy",
  };
  for (const slug of SLUGS) {
    const { services: ids, from } = SERVICE_PAGES[slug].plan;
    for (const id of ids) assert.ok((SERVICE_IDS as readonly string[]).includes(id), `${slug}: ${id}`);
    assert.ok((ENTRY_PLACEMENTS as readonly string[]).includes(from), `${slug}: ${from}`);
    assert.equal(parsePlacement(from), from);
    const href = startHref(from as EntryPlacement, ids as ServiceId[]);
    assert.equal(decodeURIComponent(href), expected[slug]);
    const params = new URL(href, "https://studios.houseofsingh.com").searchParams;
    assert.deepEqual(parseService(params.get("service")), ids, `${slug}: the planner opens with them chosen`);
  }
  const detail = readFileSync("src/components/services/ServiceDetail.tsx", "utf8");
  assert.match(detail, /<ServiceCta heading=\{service\.ctaHeading\} planHref=\{planHref\} \/>/);
  assert.match(readFileSync("src/components/services/ServiceCta.tsx", "utf8"), /<Button href=\{planHref\}/);
});

test("the opening paragraph sits under the hero line, and the old description is not repeated under it", () => {
  const detail = readFileSync("src/components/services/ServiceDetail.tsx", "utf8");
  const headline = detail.indexOf('className="svcd-headline');
  const opening = detail.indexOf("{copy.opening}");
  assert.ok(headline > 0 && opening > headline, "headline, then the opening");
  assert.ok(!detail.includes("{service.description}"), "the description is not rendered on the service pages");
  // It stays in the data for the homepage What we do rows.
  assert.ok(services.every((s) => s.description.length > 0));
});

test("Related work: the lead case studies first, then client and Commons work, otherwise as given", () => {
  const projects = [
    { slug: "x", projectType: "exploration" },
    { slug: "tairn-and-co", projectType: "client" },
    { slug: "y", projectType: "client" },
    { slug: "christmas-carnival", projectType: "commons" },
    { slug: "z", projectType: null },
  ];
  assert.deepEqual(orderServiceProjects("digital-design", projects).map((p) => p.slug), ["christmas-carnival", "tairn-and-co", "y", "x", "z"]);
  assert.deepEqual(orderServiceProjects("visual-media", projects).map((p) => p.slug), ["tairn-and-co", "y", "christmas-carnival", "x", "z"]);
  assert.deepEqual(orderServiceProjects("unknown", []), []);
});

test("Across the GTA: who the work is built for, never past clients; the reach includes the United States", () => {
  const intro = (slug: string) => service(slug).localSection.intro;
  assert.ok(intro("brand-identity").startsWith("Our identity work is built for local businesses moving upmarket,"));
  assert.ok(intro("digital-design").startsWith("Our website work is built for businesses whose website is their front desk: clinics"));
  assert.ok(intro("visual-media").startsWith("Our photography and video work is built for restaurants and food producers,"));
  assert.ok(intro("creative-strategy").startsWith("Our strategy work is built for owner led businesses at a turning point:"));
  for (const slug of ["brand-identity", "digital-design", "creative-strategy"]) assert.match(intro(slug), /with clients across Canada and the United States\.$/, slug);
  // Nowhere in the code: the site does not claim past clients it cannot show.
  const files: string[] = [];
  const walk = (dir: string) => readdirSync(dir).forEach((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : files.push(join(dir, f))));
  walk("src");
  for (const f of files) if (/\.(ts|tsx)$/.test(f)) assert.doesNotMatch(readFileSync(f, "utf8"), /we often work with/i, f);
  assert.match(readFileSync("src/lib/llms.ts", "utf8"), /It serves businesses across the GTA, Canada and the United States\./);
});
