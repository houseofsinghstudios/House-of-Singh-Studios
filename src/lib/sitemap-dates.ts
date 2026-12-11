// The sitemap's lastmod for pages written in code. Sanity pages (case studies, articles) use their
// own _updatedAt. When a page's content changes, update its date here in the same commit: a test
// fails if a code page is missing.

// Code pages listed in the sitemap, besides the service pages from src/data/services.ts and the
// service sub pages from src/data/service-subpages.ts and the industry pages and their hub from
// src/data/industries.ts (each needs its own date below).
export const STATIC_PAGES = ["", "/about", "/approach", "/brand-pulse", "/careers", "/contact", "/insights", "/partners", "/privacy", "/services", "/start", "/terms", "/work", "/initiatives", "/industries"];

export const STATIC_LASTMOD: Record<string, string> = {
  "": "2026-10-28",
  "/about": "2026-10-28",
  "/approach": "2026-12-10",
  "/brand-pulse": "2026-10-28",
  "/careers": "2026-12-09",
  "/contact": "2026-10-26",
  "/insights": "2026-10-26",
  "/partners": "2026-10-26",
  "/privacy": "2026-12-09",
  "/services": "2026-10-28",
  "/start": "2026-10-26",
  "/terms": "2026-10-26",
  "/work": "2026-10-28",
  "/initiatives": "2026-10-26",
  "/initiatives/parallel": "2026-10-26",
  "/initiatives/commons": "2026-10-26",
  "/services/brand-identity": "2026-10-28",
  "/services/visual-media": "2026-10-28",
  "/services/digital-design": "2026-10-28",
  "/services/creative-strategy": "2026-10-28",
  "/services/brand-identity/logo-design": "2026-12-11",
  "/services/brand-identity/packaging-design": "2026-12-11",
  "/services/brand-identity/menu-design": "2026-12-08",
  "/services/brand-identity/brand-guidelines": "2026-12-08",
  "/services/visual-media/product-photography": "2026-12-08",
  "/services/brand-identity/graphic-design": "2026-12-11",
  "/services/digital-design/ecommerce-website-design": "2026-12-11",
  "/industries": "2026-12-11",
  "/industries/coffee-tea": "2026-12-11",
  "/industries/restaurants-cafes": "2026-12-11",
  "/industries/ice-cream-gelato": "2026-12-11",
  "/industries/jewellery": "2026-12-11",
  "/industries/clothing-apparel": "2026-12-11",
  "/industries/beauty-cosmetics": "2026-12-11",
  "/industries/dental-clinics": "2026-12-11",
  "/industries/law-firms": "2026-12-11",
  "/industries/construction-trades": "2026-12-11",
};

// A programme page added later takes the Initiatives date until it has its own.
export function staticLastmod(path: string): string | undefined {
  return STATIC_LASTMOD[path] ?? (path.startsWith("/initiatives/") ? STATIC_LASTMOD["/initiatives"] : undefined);
}

// The /insights listing changes whenever a post does, so its lastmod is the newest _updatedAt among
// the published posts, not a date in the map above (that date stays as the fallback when Sanity
// cannot be read). Undefined when there is no valid date.
export function latestUpdatedAt(docs: ReadonlyArray<{ _updatedAt?: string }>): string | undefined {
  let latest: string | undefined;
  let latestTime = -Infinity;
  for (const doc of docs) {
    const t = doc._updatedAt ? Date.parse(doc._updatedAt) : NaN;
    if (!Number.isNaN(t) && t > latestTime) {
      latestTime = t;
      latest = doc._updatedAt;
    }
  }
  return latest;
}
