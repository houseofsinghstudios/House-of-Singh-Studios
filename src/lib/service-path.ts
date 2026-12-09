// The path at the top of a service or industry page ("Services / Brand identity / Rebranding") and its
// BreadcrumbList, from one source so the two always match: the same names, addresses and order, after
// Home, which only the structured data carries. The pillar names are the /services block labels.
// Guard: tests/service-subpages.test.ts.

export const SITE = "https://studios.houseofsingh.com";

export const PILLAR_NAMES: Record<string, string> = {
  "brand-identity": "Brand identity",
  "visual-media": "Visual media",
  "digital-design": "Digital design",
  "creative-strategy": "Creative strategy",
};

// "(More in brand identity)": the label over a pillar's links, in sentence case.
export const moreInLabel = (pillarName: string) => `(More in ${pillarName.toLowerCase()})`;

export type PathPart = { name: string; path: string; current: boolean };

// Services, the pillar, and the sub page when there is one; the last part is the page itself.
export function servicePath(pillar: string, sub?: { slug: string; name: string }): PathPart[] {
  const parts = [
    { name: "Services", path: "/services" },
    { name: PILLAR_NAMES[pillar] ?? pillar, path: `/services/${pillar}` },
    ...(sub ? [{ name: sub.name, path: `/services/${pillar}/${sub.slug}` }] : []),
  ];
  return parts.map((p, i) => ({ ...p, current: i === parts.length - 1 }));
}

// An industry page: Industries, then the page itself (src/data/industries.ts).
export function industryPathParts(slug: string, name: string): PathPart[] {
  return [
    { name: "Industries", path: "/industries", current: false },
    { name, path: `/industries/${slug}`, current: true },
  ];
}

// The BreadcrumbList items: Home, then the visible path.
export function breadcrumbItems(parts: PathPart[]): { name: string; url: string }[] {
  return [{ name: "Home", url: SITE }, ...parts.map((p) => ({ name: p.name, url: `${SITE}${p.path}` }))];
}
