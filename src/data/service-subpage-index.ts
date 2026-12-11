// Which service sub pages exist, by pillar: their slugs only. The Project Planner runs in the browser
// and reads this to accept a sub page's placement (sub_<slug>, parsePlacement), so the pages' copy
// (src/data/service-subpages.ts) never goes into its bundle. It must list exactly the entries of
// that file (tests/service-subpages.test.ts).
export const SUBPAGE_INDEX: Record<string, readonly string[]> = {
  "brand-identity": ["logo-design", "packaging-design", "menu-design", "brand-guidelines", "graphic-design"],
  "visual-media": ["product-photography"],
  "digital-design": ["ecommerce-website-design"],
};

export const subpagePlacement = (sub: string) => `sub_${sub}`;

export function subpagePlacements(index: Record<string, readonly string[]> = SUBPAGE_INDEX): string[] {
  return Object.values(index).flat().map(subpagePlacement);
}
