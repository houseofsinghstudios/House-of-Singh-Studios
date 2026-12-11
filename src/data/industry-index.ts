// Which industry pages exist: their slugs only. The Project Planner runs in the browser and reads this
// to accept an industry page's placement (industry_<slug>, parsePlacement), so the pages' copy
// (src/data/industries.ts) never goes into its bundle. It must list exactly the entries of that file
// (tests/industries.test.ts).
export const INDUSTRY_INDEX: readonly string[] = ["coffee-tea", "restaurants-cafes", "ice-cream-gelato", "jewellery", "clothing-apparel", "beauty-cosmetics", "dental-clinics", "law-firms", "construction-trades"];

export const industryPlacement = (slug: string) => `industry_${slug}`;

export function industryPlacements(index: readonly string[] = INDUSTRY_INDEX): string[] {
  return index.map(industryPlacement);
}

// The (Industries) section on /services and the footer's "Industries" link show from this many live
// industry pages; the hub groups its rows by business type when one type holds INDUSTRY_GROUP_MIN.
// Here, with the slugs, so the footer (a client component) can count without loading any copy.
export const INDUSTRY_SECTION_MIN = 3;
export const INDUSTRY_GROUP_MIN = 2;
export const showIndustrySection = (count: number = INDUSTRY_INDEX.length) => count >= INDUSTRY_SECTION_MIN;
