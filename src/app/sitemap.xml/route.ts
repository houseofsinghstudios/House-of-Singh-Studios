// /sitemap.xml, a plain route handler like /llms.txt: built when the site builds, rebuilt every five
// minutes, and at once when Sanity publishes (src/app/api/revalidate refreshes /sitemap.xml), so a new
// article or case study is listed without a deploy. The entries come from src/lib/sitemap.ts.
//
// Not the app/sitemap.ts metadata file, on purpose. With that file, Vercel served the sitemap as a
// file fixed at deploy: on 16 Dec 2026 it answered HIT with an age past 300 seconds and a Last-Modified
// header (an ISR page answers STALE, then REVALIDATED), and after the webhook's refresh it served the
// build's content again, while /llms.txt, this same pattern, refreshed on time. Next's metadata route
// also sets Cache-Control itself; this one leaves it to Next's ISR, as /llms.txt does.
// Guard: tests/sitemap-fresh.test.ts.
import { resolveRouteData } from "next/dist/build/webpack/loaders/metadata/resolve-route-data";
import { sitemapEntries } from "@/lib/sitemap";

export const revalidate = 300;
// Static, refreshed by the revalidate above; its Sanity read is never cached (revalidate 0 in
// src/lib/sitemap.ts), which force-static allows without turning the route dynamic.
export const dynamic = "force-static";

export async function GET() {
  return new Response(resolveRouteData(await sitemapEntries(), "sitemap"), {
    headers: { "content-type": "application/xml" },
  });
}
