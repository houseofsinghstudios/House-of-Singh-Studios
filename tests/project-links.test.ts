// Project names in the coded copy of the industry pages and the service sub pages: the first mention of
// each client project in a section body, a line after a list or an answer links to its case study, in
// the inline link syntax; later mentions on the same page stay plain, and no project is linked twice.
// Titles, H1s, descriptions, openings, headings, list items and link phrases render as plain text, so
// they never carry a link. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { INDUSTRIES } from "@/data/industries";
import { SERVICE_SUBPAGES } from "@/data/service-subpages";
import { parseInlineLinks, plainText } from "@/lib/inline-links";

const PROJECTS: [slug: string, name: RegExp][] = [
  ["kave", /\bKave\b/],
  ["tairn-and-co", /\bTairn and Co\b/],
  ["bruno-bakehouse", /\bBruno Bakehouse\b/],
  ["the-floreans", /\bFloreans\b/],
  ["lenta-gelato", /\bLenta Gelato\b/],
  ["trilokchand-jewellers", /\bTrilokchand\b/],
  ["kermok", /\bKERMOK\b/],
  ["three", /\bTHREE\b/],
  ["christmas-carnival", /\bChristmas Carnival\b/],
];

type Page = {
  title: string;
  description: string;
  h1: string;
  opening: string;
  sections: { heading: string; body?: string; list?: string[]; after?: string }[];
  faqs: { question: string; answer: string }[];
};

const pages: [string, Page][] = [
  ...Object.entries(INDUSTRIES).map(([slug, p]): [string, Page] => [`/industries/${slug}`, p]),
  ...Object.entries(SERVICE_SUBPAGES).flatMap(([pillar, subs]) =>
    Object.entries(subs).map(([sub, p]): [string, Page] => [`/services/${pillar}/${sub}`, p]),
  ),
];

// The fields that render through InlineLinks, in the order they show on the page.
const linkable = (p: Page) => [...p.sections.flatMap((s) => [s.body ?? "", s.after ?? ""]), ...p.faqs.map((f) => f.answer)];

test("project links: the first mention of each project links to its case study, once per page", () => {
  let total = 0;
  for (const [path, page] of pages) {
    const fields = linkable(page);
    for (const [slug, name] of PROJECTS) {
      // Each mention in reading order, with whether it sits inside a link and where that link goes.
      const mentions = fields.flatMap((text, field) =>
        parseInlineLinks(text).flatMap((part) => [...part.text.matchAll(new RegExp(name, "g"))].map(() => ({ field, href: part.href }))),
      );
      const links = fields.flatMap((text, field) => parseInlineLinks(text).filter((p) => p.href === `/work/${slug}`).map(() => field));
      if (mentions.length === 0) {
        assert.equal(links.length, 0, `${path}: a link to /work/${slug} without the name`);
        continue;
      }
      assert.equal(links.length, 1, `${path}: ${slug} linked exactly once`);
      total += 1;
      const first = mentions[0];
      // The first mention is the link, or (packaging design) its own paragraph already ends with the
      // project's case study link, which stays the page's one link.
      assert.ok(first.href === `/work/${slug}` || links[0] === first.field, `${path}: first mention of ${slug} links to its case study`);
      for (const m of mentions) if (m.href) assert.equal(m.href, `/work/${slug}`, `${path}: ${slug} links only to its own case study`);
    }
    // Nothing that renders as plain text carries link markup.
    const plain = [page.title, page.description, page.h1, page.opening, ...page.sections.flatMap((s) => [s.heading, ...(s.list ?? [])]), ...page.faqs.map((f) => f.question)];
    for (const text of plain) assert.doesNotMatch(text, /\]\(\/work\//, `${path}: no link in plain text: ${text}`);
    // The FAQPage text keeps the words only.
    for (const f of page.faqs) assert.doesNotMatch(plainText(f.answer), /\]\(|\/work\//, `${path}: ${f.question}`);
  }
  assert.equal(total, 28, "every project named on a page has its one link");
});

test("project links: the agreed links, page by page", () => {
  const linked = (p: Page) => [...new Set(linkable(p).flatMap((t) => parseInlineLinks(t).filter((s) => s.href?.startsWith("/work/")).map((s) => s.href)))];
  assert.deepEqual(Object.fromEntries(pages.map(([path, p]) => [path, linked(p)])), {
    "/industries/coffee-tea": ["/work/kave", "/work/tairn-and-co"],
    "/industries/restaurants-cafes": ["/work/the-floreans", "/work/bruno-bakehouse"],
    "/industries/ice-cream-gelato": ["/work/lenta-gelato"],
    "/industries/jewellery": ["/work/trilokchand-jewellers"],
    "/industries/clothing-apparel": ["/work/kermok"],
    "/industries/beauty-cosmetics": ["/work/three"],
    // Markets without client work (11 Dec 2026) name no client, so they link to none.
    "/industries/dental-clinics": [],
    "/industries/law-firms": [],
    "/industries/construction-trades": [],
    "/services/brand-identity/logo-design": ["/work/trilokchand-jewellers", "/work/bruno-bakehouse", "/work/the-floreans", "/work/three"],
    "/services/brand-identity/packaging-design": ["/work/kave", "/work/tairn-and-co", "/work/three", "/work/trilokchand-jewellers"],
    "/services/brand-identity/menu-design": ["/work/bruno-bakehouse", "/work/the-floreans"],
    "/services/brand-identity/brand-guidelines": ["/work/the-floreans", "/work/three"],
    "/services/brand-identity/graphic-design": ["/work/trilokchand-jewellers", "/work/bruno-bakehouse", "/work/the-floreans", "/work/three"],
    "/services/visual-media/product-photography": ["/work/tairn-and-co"],
    "/services/digital-design/ecommerce-website-design": ["/work/kave", "/work/tairn-and-co", "/work/kermok"],
  });
});
