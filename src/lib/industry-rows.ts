// The industry rows on /services and the hub: each live industry's name, path, meta description, and
// the thumbnails and count from its own case studies only (industryProjects: in its order, client and
// Commons work, the ones Sanity has). Never another page's projects. Guard: tests/industries-in-context.test.ts.
import { INDUSTRIES, allIndustries, industryGroups, industryProjects, type Industries } from "@/data/industries";
import { INDUSTRY_GROUP_MIN } from "@/data/industry-index";
import { BUSINESS_TYPE_DEFAULTS, type BusinessType } from "@/lib/work-index";

type Project = { slug: string; projectType?: string | null; image: string };

export type IndustryRow = { slug: string; name: string; description: string; path: string; thumbs: string[]; count: number };
export type IndustryRowGroup = { id: string | null; label: string | null; rows: IndustryRow[] };

function toRow(slug: string, path: string, page: Industries[string], projects: Project[]): IndustryRow {
  const own = industryProjects(page, projects);
  return { slug, name: page.name, description: page.description, path, thumbs: own.slice(0, 2).map((p) => p.image).filter(Boolean), count: own.length };
}

// Every live industry, one flat list (the /services section).
export function industryRows(projects: Project[], data: Industries = INDUSTRIES): IndustryRow[] {
  return allIndustries(data).map(({ slug, page, path }) => toRow(slug, path, page, projects));
}

// The hub: grouped by business type when one type holds INDUSTRY_GROUP_MIN or more pages.
// types: the business types (getBusinessTypes), for the group names and their order.
export function industryRowGroups(projects: Project[], data: Industries = INDUSTRIES, groupMin = INDUSTRY_GROUP_MIN, types: readonly BusinessType[] = BUSINESS_TYPE_DEFAULTS): IndustryRowGroup[] {
  return industryGroups(groupMin, data, types).map((g) => ({ id: g.id, label: g.label, rows: g.items.map(({ slug, page, path }) => toRow(slug, path, page, projects)) }));
}

export const caseStudyCount = (n: number) => `${n} case ${n === 1 ? "study" : "studies"}`;
