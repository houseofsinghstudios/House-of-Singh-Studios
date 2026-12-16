// The sitemap must change when Sanity publishes, not only when the site deploys.
//
// On 16 Dec 2026 the live /sitemap.xml still listed the content of the last deployment: the Insights
// posts of 15 and 16 Dec and the case study fern-and-form appeared only with the next deploy, and after
// a publish at 21:44 UTC (the webhook logged "[revalidate] site refreshed" and IndexNow answered 200)
// the sitemap kept the build's dates. Vercel answered it HIT with an age past 300 seconds and a
// Last-Modified header, never STALE, while /llms.txt, a plain route handler with the same settings,
// went STALE and refreshed. The sitemap was the app/sitemap.ts metadata file; it is now a plain route
// handler, src/app/sitemap.xml/route.ts, built from src/lib/sitemap.ts.
// Run with: npm run test
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { client } from "@/lib/sanity/client";
import { GET, revalidate, dynamic } from "@/app/sitemap.xml/route";
import { REVALIDATE_TARGETS } from "@/lib/revalidate";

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

test("no metadata sitemap file in src/app, which Vercel served as fixed at deploy", () => {
  for (const name of ["sitemap.ts", "sitemap.tsx", "sitemap.js", "sitemap.jsx"]) {
    assert.ok(!existsSync(`src/app/${name}`), `src/app/${name} must not exist: serve the sitemap from src/app/sitemap.xml/route.ts`);
  }
  assert.ok(existsSync("src/app/sitemap.xml/route.ts"));
});

test("the route is static, rebuilt at least every five minutes, and refreshed by the webhook", () => {
  assert.equal(dynamic, "force-static");
  assert.equal(typeof revalidate, "number");
  assert.ok(revalidate > 0 && revalidate <= 300, `revalidate ${revalidate}`);
  assert.ok(REVALIDATE_TARGETS.some((t) => t.path === "/sitemap.xml"), "the webhook refreshes /sitemap.xml");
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
test("the build marks /sitemap.xml for rebuilding every five minutes", (t) => {
  if (!existsSync(".next/prerender-manifest.json")) return t.skip("no build in .next");
  const routes = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes;
  const sitemap = routes["/sitemap.xml"];
  assert.ok(sitemap, "/sitemap.xml is prerendered");
  assert.equal(sitemap.srcRoute, "/sitemap.xml");
  assert.ok(typeof sitemap.initialRevalidateSeconds === "number" && sitemap.initialRevalidateSeconds <= 300, `${sitemap.initialRevalidateSeconds}`);
  assert.equal(sitemap.initialHeaders?.["cache-control"], undefined);
  assert.deepEqual(
    { ...sitemap, initialHeaders: undefined, srcRoute: undefined, initialRevalidateSeconds: undefined },
    { ...routes["/llms.txt"], initialHeaders: undefined, srcRoute: undefined, initialRevalidateSeconds: undefined },
    "built the same way as /llms.txt"
  );
});
