// The sitemap's XML is written by our own builder (sitemapXml in src/lib/sitemap.ts), not by Next.js's
// internal resolveRouteData, which is not a public API. It must keep the exact format the live sitemap
// served: the entries below are copied from https://studios.houseofsingh.com/sitemap.xml on 16 Dec 2026.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { escapeXml, sitemapXml } from "@/lib/sitemap";

const LIVE_16_DEC_2026 =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  "<url>\n<loc>https://studios.houseofsingh.com</loc>\n<lastmod>2026-10-28</lastmod>\n<changefreq>weekly</changefreq>\n<priority>1</priority>\n</url>\n" +
  "<url>\n<loc>https://studios.houseofsingh.com/about</loc>\n<lastmod>2026-10-28</lastmod>\n<changefreq>monthly</changefreq>\n<priority>0.7</priority>\n</url>\n" +
  "<url>\n<loc>https://studios.houseofsingh.com/work/fern-and-form</loc>\n<lastmod>2026-12-16T17:36:13Z</lastmod>\n<changefreq>monthly</changefreq>\n<priority>0.7</priority>\n</url>\n" +
  "<url>\n<loc>https://studios.houseofsingh.com/insights/menu-design-2027</loc>\n<lastmod>2026-12-15T15:43:57Z</lastmod>\n<changefreq>monthly</changefreq>\n<priority>0.7</priority>\n</url>\n" +
  "</urlset>\n";

test("the same format as the live sitemap, byte for byte", () => {
  const xml = sitemapXml([
    { url: "https://studios.houseofsingh.com", lastModified: "2026-10-28", changeFrequency: "weekly", priority: 1.0 },
    { url: "https://studios.houseofsingh.com/about", lastModified: "2026-10-28", changeFrequency: "monthly", priority: 0.7 },
    { url: "https://studios.houseofsingh.com/work/fern-and-form", lastModified: "2026-12-16T17:36:13Z", changeFrequency: "monthly", priority: 0.7 },
    { url: "https://studios.houseofsingh.com/insights/menu-design-2027", lastModified: "2026-12-15T15:43:57Z", changeFrequency: "monthly", priority: 0.7 },
  ]);
  assert.equal(xml, LIVE_16_DEC_2026);
});

test("the five XML characters are escaped in every value", () => {
  assert.equal(escapeXml(`a & b < c > d " e ' f`), "a &amp; b &lt; c &gt; d &quot; e &apos; f");
  const xml = sitemapXml([{ url: "https://studios.houseofsingh.com/work/a&b?x='1'", lastModified: "2026-12-16" }]);
  assert.match(xml, /<loc>https:\/\/studios.houseofsingh.com\/work\/a&amp;b\?x=&apos;1&apos;<\/loc>/);
  assert.doesNotMatch(xml, /a&b/);
});

test("a Date lastmod is written as ISO, and missing fields are left out", () => {
  const xml = sitemapXml([{ url: "https://studios.houseofsingh.com/x", lastModified: new Date("2026-12-16T21:44:39Z") }]);
  assert.equal(xml.split("\n").slice(2, 6).join("\n"), "<url>\n<loc>https://studios.houseofsingh.com/x</loc>\n<lastmod>2026-12-16T21:44:39.000Z</lastmod>\n</url>");
  assert.equal(sitemapXml([]), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n');
});

test("no Next.js internals in the sitemap's code", () => {
  for (const file of ["src/app/site-urls.xml/route.ts", "src/lib/sitemap.ts"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /from "next\/dist\//, file);
  }
});
