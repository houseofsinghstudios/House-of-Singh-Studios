// The sitemap must change when Sanity publishes, not only when the site deploys.
//
// On 16 Dec 2026 the live /sitemap.xml still listed the content of the last deployment: the Insights
// posts of 15 and 16 Dec and the case study fern-and-form appeared only with the next deploy, and after
// a publish at 21:44 UTC (the webhook logged "[revalidate] site refreshed" and IndexNow answered 200)
// the sitemap kept the build's dates. Vercel answered it HIT with an age past 300 seconds and a
// Last-Modified header, never STALE, while /llms.txt, a plain route handler with the same settings,
// went STALE and refreshed. The sitemap was the app/sitemap.ts metadata file. A route handler at
// src/app/sitemap.xml/route.ts did no better on the preview (HIT at age 481): Next.js treats any route at
// /sitemap.xml as a metadata route. The handler is now src/app/site-urls.xml/route.ts, built from
// src/lib/sitemap.ts, and next.config.ts rewrites /sitemap.xml to it.
// Run with: npm run test
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { client } from "@/lib/sanity/client";
import { GET, revalidate, dynamic } from "@/app/site-urls.xml/route";
import { REVALIDATE_TARGETS } from "@/lib/revalidate";
import { isMetadataRoute } from "next/dist/lib/metadata/is-metadata-route";
import nextConfig from "../next.config";

const realFetch = client.fetch;
afterEach(() => { client.fetch = realFetch; });

// Sanity with one published article and one case study; anything else (initiatives) an empty list.
function sanityWith(post: string, caseStudy: string) {
  client.fetch = (async (query: string) => {
    if (query.includes('"posts"')) {
      return {
        caseStudies: [{ slug: caseStudy, _updatedAt: "2026-12-16T17:36:13Z" }],
        posts: [{ slug: post, _updatedAt: "2026-12-16T12:00:00Z" }],
      };
    }
    return [];
  }) as typeof client.fetch;
}

test("nothing at src/app/sitemap.xml, which Next.js treats as a metadata route", () => {
  for (const name of ["sitemap.ts", "sitemap.tsx", "sitemap.js", "sitemap.jsx", "sitemap.xml"]) {
    assert.ok(!existsSync(`src/app/${name}`), `src/app/${name} must not exist: the sitemap is src/app/site-urls.xml/route.ts`);
  }
  assert.ok(existsSync("src/app/site-urls.xml/route.ts"));
  // Next's own test, as its build and Vercel apply it (a test only: the route itself imports nothing
  // from next/dist).
  assert.equal(isMetadataRoute("/sitemap.xml/route"), true, "the reason for the rewrite still holds");
  assert.equal(isMetadataRoute("/site-urls.xml/route"), false, "the real route is an ordinary route, like /llms.txt");
});

test("/sitemap.xml is rewritten to the route", async () => {
  const rewrites = await nextConfig.rewrites!();
  const list = Array.isArray(rewrites) ? rewrites : [...(rewrites.beforeFiles ?? []), ...(rewrites.afterFiles ?? []), ...(rewrites.fallback ?? [])];
  assert.ok(list.some((r) => r.source === "/sitemap.xml" && r.destination === "/site-urls.xml"));
});

test("the route is static, rebuilt at least every five minutes, and refreshed by the webhook", () => {
  assert.equal(dynamic, "force-static");
  assert.equal(typeof revalidate, "number");
  assert.ok(revalidate > 0 && revalidate <= 300, `revalidate ${revalidate}`);
  assert.ok(REVALIDATE_TARGETS.some((t) => t.path === "/site-urls.xml"), "the webhook refreshes the route behind /sitemap.xml");
});

test("every rebuild reads Sanity again, so a publish reaches the sitemap", async () => {
  sanityWith("menu-design-2027", "kave");
  const before = await (await GET()).text();
  assert.match(before, /\/insights\/menu-design-2027</);
  assert.match(before, /\/work\/kave</);

  sanityWith("restaurant-cafe-branding-2027", "fern-and-form");
  const after = await (await GET()).text();
  assert.match(after, /\/insights\/restaurant-cafe-branding-2027<\/loc>/);
  assert.match(after, /\/work\/fern-and-form<\/loc>\s*<lastmod>2026-12-16T17:36:13Z<\/lastmod>/);
  assert.doesNotMatch(after, /menu-design-2027/, "nothing kept from the earlier build");
});

test("XML, with no Cache-Control of its own (Next's ISR sets it, as on /llms.txt)", async () => {
  sanityWith("menu-design-2027", "kave");
  const res = await GET();
  assert.equal(res.headers.get("content-type"), "application/xml");
  assert.equal(res.headers.get("cache-control"), null);
  const xml = await res.text();
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
  assert.match(xml, /<loc>https:\/\/studios.houseofsingh.com<\/loc>/);
});

// After `next build`: the build itself must mark the sitemap for rebuilding, like /llms.txt, and
// carry no Cache-Control of its own. Skipped when there is no build.
test("the build marks the sitemap for rebuilding every five minutes", (t) => {
  if (!existsSync(".next/prerender-manifest.json")) return t.skip("no build in .next");
  const routes = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes;
  assert.equal(routes["/sitemap.xml"], undefined, "no route of its own at /sitemap.xml");
  const sitemap = routes["/site-urls.xml"];
  assert.ok(sitemap, "/site-urls.xml is prerendered");
  assert.equal(sitemap.srcRoute, "/site-urls.xml");
  assert.ok(typeof sitemap.initialRevalidateSeconds === "number" && sitemap.initialRevalidateSeconds <= 300, `${sitemap.initialRevalidateSeconds}`);
  assert.equal(sitemap.initialHeaders?.["cache-control"], undefined);
  assert.deepEqual(
    { ...sitemap, initialHeaders: undefined, srcRoute: undefined, initialRevalidateSeconds: undefined },
    { ...routes["/llms.txt"], initialHeaders: undefined, srcRoute: undefined, initialRevalidateSeconds: undefined },
    "built the same way as /llms.txt"
  );
});
