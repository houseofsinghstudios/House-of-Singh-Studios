// The sitemap and llms.txt list the same published posts, read from Sanity at every rebuild and never
// from Next's fetch cache. On 3 Dec 2026 the live sitemap still listed the 36 posts of the 28 Nov
// deployment while llms.txt listed 41: its Sanity answer, fetched with { next: { revalidate: 3600 } },
// sat in Vercel's data cache. Now both routes are force-static with revalidate 300 and read Sanity with
// revalidate 0, which Next never caches and which, under force-static, keeps the routes static.
// Run with: npm run test
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { client } from "@/lib/sanity/client";
import { sitemapEntries as sitemap } from "@/lib/sitemap";
import { revalidate as sitemapRevalidate, dynamic as sitemapDynamic } from "@/app/site-urls.xml/route";
import { revalidate as llmsRevalidate, dynamic as llmsDynamic } from "@/app/llms.txt/route";
import { getLlmsArticles } from "@/lib/sanity/articles";

const realFetch = client.fetch;
afterEach(() => { client.fetch = realFetch; });

const POSTS = [
  { slug: "web-design-trends-2027", title: "Web Design Trends 2027", description: "A", _updatedAt: "2026-12-02T10:00:00Z" },
  { slug: "packaging-design-trends-2027", title: "Packaging Design Trends 2027", description: "B", _updatedAt: "2026-12-01T10:00:00Z" },
  { slug: "colour-of-the-year-2027", title: "Colour of the Year 2027", description: null, _updatedAt: "2026-11-20T10:00:00Z" },
];

// One Sanity: the sitemap's query gets the posts (and no case studies), the llms.txt query the same
// posts, anything else (initiatives) an empty list. Every call's options are kept.
function stubSanity() {
  const calls: { query: string; options: unknown }[] = [];
  client.fetch = (async (query: string, _params?: unknown, options?: unknown) => {
    calls.push({ query, options });
    if (query.includes('"posts"')) return { caseStudies: [], posts: POSTS.map(({ slug, _updatedAt }) => ({ slug, _updatedAt })) };
    if (query.includes('"description": seoDescription')) return POSTS.map(({ slug, title, description }) => ({ slug, title, description }));
    return [];
  }) as typeof client.fetch;
  return calls;
}

const sitemapPosts = (map: Awaited<ReturnType<typeof sitemap>>) =>
  map.map((e) => e.url.match(/\/insights\/([^/]+)$/)?.[1]).filter((s): s is string => !!s && s !== "page").sort();

test("the sitemap and llms.txt list the same posts", async () => {
  stubSanity();
  const inSitemap = sitemapPosts(await sitemap());
  const inLlms = (await getLlmsArticles()).map((a) => a.slug).sort();
  assert.deepEqual(inSitemap, POSTS.map((p) => p.slug).sort());
  assert.deepEqual(inSitemap, inLlms);
});

test("each post's lastmod is still its _updatedAt", async () => {
  stubSanity();
  const map = await sitemap();
  for (const p of POSTS) assert.equal(map.find((e) => e.url.endsWith(`/insights/${p.slug}`))?.lastModified, p._updatedAt, p.slug);
});

test("both reads ask for revalidate 0, so neither sits in Next's fetch cache", async () => {
  const calls = stubSanity();
  await sitemap();
  await getLlmsArticles();
  const posts = calls.filter((c) => c.query.includes('"posts"') || c.query.includes('"description": seoDescription'));
  assert.equal(posts.length, 2, "the sitemap's read and llms.txt's read");
  for (const c of posts) assert.deepEqual(c.options, { next: { revalidate: 0 } }, c.query.slice(0, 40));
  // In the source too, so a later edit cannot slip a cached read back in.
  assert.match(readFileSync("src/lib/sitemap.ts", "utf8"), /sitemapQuery,\s*\{\},\s*\{ next: \{ revalidate: 0 \} \}/);
  assert.match(readFileSync("src/lib/sanity/articles.ts", "utf8"), /client\.fetch\(llmsArticlesQuery, \{\}, \{ next: \{ revalidate: 0 \} \}\)/);
});

test("both stay static and rebuild at least every five minutes", () => {
  // force-static keeps a revalidate 0 read from turning the route dynamic (Next's patch-fetch).
  assert.equal(sitemapDynamic, "force-static");
  assert.equal(llmsDynamic, "force-static");
  assert.ok(sitemapRevalidate <= 300, `sitemap ${sitemapRevalidate}`);
  assert.ok(llmsRevalidate <= 300, `llms.txt ${llmsRevalidate}`);
});
