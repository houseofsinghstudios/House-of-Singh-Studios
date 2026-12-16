// The sitemap, served at /sitemap.xml through a rewrite in next.config.ts. A plain route handler like
// /llms.txt: built when the site builds, rebuilt every five minutes, and at once when Sanity publishes
// (src/app/api/revalidate refreshes /site-urls.xml), so a new article or case study is listed without a
// deploy. The entries and the XML come from src/lib/sitemap.ts.
//
// Not at src/app/sitemap.xml, on purpose, as a metadata file (app/sitemap.ts) or a route handler
// (app/sitemap.xml/route.ts): Next.js treats any route at that path as a metadata route (its own
// isMetadataRoute says so), and Vercel served it as a file fixed at its first render. On 16 Dec 2026
// both answered HIT with an age past 300 seconds and a Last-Modified header, never STALE, while
// /llms.txt went STALE and refreshed; in production the webhook's refresh left the build's content in
// place. The path here holds no metadata name, so it is cached and rebuilt like /llms.txt.
// Guard: tests/sitemap-fresh.test.ts.
import { sitemapEntries, sitemapXml } from "@/lib/sitemap";

export const revalidate = 300;
// Static, refreshed by the revalidate above; its Sanity read is never cached (revalidate 0 in
// src/lib/sitemap.ts), which force-static allows without turning the route dynamic.
export const dynamic = "force-static";

export async function GET() {
  return new Response(sitemapXml(await sitemapEntries()), {
    headers: { "content-type": "application/xml" },
  });
}
