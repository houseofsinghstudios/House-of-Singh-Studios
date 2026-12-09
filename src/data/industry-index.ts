// Which industry pages exist: their slugs only. The Project Planner runs in the browser and reads this
// to accept an industry page's placement (industry_<slug>, parsePlacement), so the pages' copy
// (src/data/industries.ts) never goes into its bundle. It must list exactly the entries of that file
// (tests/industries.test.ts).
export const INDUSTRY_INDEX: readonly string[] = ["coffee-tea"];

export const industryPlacement = (slug: string) => `industry_${slug}`;

export function industryPlacements(index: readonly string[] = INDUSTRY_INDEX): string[] {
  return index.map(industryPlacement);
}
