// /llms.txt, built when the site builds and refreshed every five minutes like the sitemap (and at once
// when Sanity publishes), so new articles appear without a deploy. Plain text; not listed in the sitemap.
import { buildLlmsTxt } from "@/lib/llms";
import { getLlmsArticles } from "@/lib/sanity/articles";

export const revalidate = 300;
// Static, refreshed by the revalidate above; its Sanity read is never cached (getLlmsArticles), which
// force-static allows without turning the route dynamic.
export const dynamic = "force-static";

export async function GET() {
  return new Response(buildLlmsTxt(await getLlmsArticles()), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
