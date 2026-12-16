import { MetadataRoute } from "next";
import { client } from "@/lib/sanity/client";
import { services } from "@/data/services";
import { allSubpages } from "@/data/service-subpages";
import { allIndustries } from "@/data/industries";
import { programmePage } from "@/lib/initiatives/pages";
import { getInitiatives } from "@/lib/sanity/initiatives";
import { CASE_PAGE_GROQ } from "@/lib/initiatives/types";
import { STATIC_PAGES, latestUpdatedAt, staticLastmod } from "@/lib/sitemap-dates";

// The sitemap's entries, served as XML at /sitemap.xml by src/app/site-urls.xml/route.ts (through a
// rewrite in next.config.ts), which rebuilds them every five minutes and at once when Sanity publishes
// (src/app/api/revalidate). Deliberately nothing at src/app/sitemap.xml: Next.js treats any route there
// as a metadata route, and Vercel served it as a file fixed at its first render (always a HIT, never
// STALE, a Last-Modified header and the build's content after every refresh; 16 Dec 2026), so a
// published article or case study waited for the next deployment. tests/sitemap-fresh.test.ts.

const baseUrl = "https://studios.houseofsingh.com";

// Every URL has a lastModified: code pages from the date map in src/lib/sitemap-dates.ts (never the
// build date, which would claim changes that never happened), Sanity pages from _updatedAt, and
// /insights from its newest post's _updatedAt. The archive pages /insights/page/N are deliberately
// not listed: they are reached through links.

// Published documents only. Drafts and release versions are unpublished and never listed.
// The legacy fallback projects in src/data/projects.ts are deliberately not listed either.
const sitemapQuery = `{
  "caseStudies": *[_type == "caseStudy" && ${CASE_PAGE_GROQ} && defined(slug.current) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{ "slug": slug.current, _updatedAt },
  "posts": *[_type == "post" && defined(slug.current) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{ "slug": slug.current, _updatedAt }
}`;

type SitemapDoc = { slug: string; _updatedAt?: string };

function changeFrequency(path: string): MetadataRoute.Sitemap[number]["changeFrequency"] {
  if (path === "") return "weekly";
  if (path === "/privacy" || path === "/terms") return "yearly";
  return "monthly";
}

function priority(path: string): number {
  if (path === "") return 1.0;
  if (path === "/services" || path === "/work" || path === "/contact") return 0.9;
  if (path === "/privacy" || path === "/terms") return 0.3;
  return 0.7;
}

export async function sitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, lastModified?: string) => {
    const url = `${baseUrl}${path}`;
    if (entries.has(url)) return;
    entries.set(url, {
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: changeFrequency(path),
      priority: priority(path),
    });
  };

  // /initiatives, /insights and /industries are added below, by their own rules.
  STATIC_PAGES.filter((path) => path !== "/initiatives" && path !== "/insights" && path !== "/industries").forEach((path) => add(path, staticLastmod(path)));
  services.forEach((service) => add(`/services/${service.slug}`, staticLastmod(`/services/${service.slug}`)));
  // Service sub pages: only the ones written (src/data/service-subpages.ts), each with its own date.
  allSubpages().forEach(({ path }) => add(path, staticLastmod(path)));
  // Industry pages, and their hub while there is at least one (src/data/industries.ts).
  const industries = allIndustries();
  if (industries.length) add("/industries", staticLastmod("/industries"));
  industries.forEach(({ path }) => add(path, staticLastmod(path)));

  // Initiatives: the landing page and every programme page that renders. Hidden ones never appear.
  const initiatives = await getInitiatives();
  add("/initiatives", staticLastmod("/initiatives"));
  initiatives.forEach((i) => {
    if (programmePage(i.slug, initiatives)) add(`/initiatives/${i.slug}`, staticLastmod(`/initiatives/${i.slug}`));
  });

  // If Sanity is unreachable the sitemap still serves the pages above, and retries at the next rebuild.
  // Never from Next's fetch cache (revalidate 0), so each rebuild reads what Sanity's CDN has now. With
  // { next: { revalidate } } the answer sat in Vercel's data cache: on 3 Dec 2026 the sitemap still
  // listed the 36 posts of the 28 Nov deployment while Sanity had 41 (tests/sitemap-posts.test.ts).
  try {
    const { caseStudies, posts } = await client.fetch<{ caseStudies: SitemapDoc[]; posts: SitemapDoc[] }>(
      sitemapQuery,
      {},
      { next: { revalidate: 0 } }
    );
    (caseStudies || []).forEach((doc) => add(`/work/${doc.slug}`, doc._updatedAt));
    add("/insights", latestUpdatedAt(posts || []) ?? staticLastmod("/insights"));
    (posts || []).forEach((doc) => add(`/insights/${doc.slug}`, doc._updatedAt));
  } catch (error) {
    console.warn("[sitemap] Sanity fetch failed, serving static and services pages only:", error);
  }
  // Without Sanity, /insights keeps its date from the map.
  add("/insights", staticLastmod("/insights"));

  return [...entries.values()];
}

// The sitemap as XML, written here rather than with Next.js's internal resolveRouteData, which is not a
// public API and could change in any upgrade. The same format the live sitemap has served since the
// metadata file: the declaration, a urlset, and per URL loc, lastmod, changefreq and priority on lines of
// their own, each value escaped. tests/sitemap-xml.test.ts compares it with entries of the live sitemap.
type SitemapEntry = MetadataRoute.Sitemap[number];

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

export function sitemapXml(entries: SitemapEntry[]): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const entry of entries) {
    xml += "<url>\n";
    xml += `<loc>${escapeXml(entry.url)}</loc>\n`;
    if (entry.lastModified) {
      const date = entry.lastModified instanceof Date ? entry.lastModified.toISOString() : entry.lastModified;
      xml += `<lastmod>${escapeXml(date)}</lastmod>\n`;
    }
    if (entry.changeFrequency) xml += `<changefreq>${escapeXml(entry.changeFrequency)}</changefreq>\n`;
    if (typeof entry.priority === "number") xml += `<priority>${entry.priority}</priority>\n`;
    xml += "</url>\n";
  }
  return `${xml}</urlset>\n`;
}
