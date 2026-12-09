// "(Related services)" on an industry page: a service page named by path, a pillar (its /services block
// label and meta description) or a sub page (its name and meta description). A path that is not a live
// service page gives nothing, so a page never links to one that does not exist. Guard:
// tests/industries.test.ts.
import { getServiceBySlug } from "@/data/services";
import { serviceSubpage } from "@/data/service-subpages";
import { PILLAR_NAMES } from "@/lib/service-path";

export type RelatedService = { name: string; path: string; line: string };

export function relatedService(path: string): RelatedService | null {
  if (!path.startsWith("/services/")) return null;
  const [pillar, sub, ...rest] = path.slice("/services/".length).split("/");
  if (rest.length || !pillar) return null;
  if (sub) {
    const page = serviceSubpage(pillar, sub);
    return page ? { name: page.name, path, line: page.description } : null;
  }
  const service = getServiceBySlug(pillar);
  return service ? { name: PILLAR_NAMES[pillar] ?? service.name, path, line: service.seoDescription } : null;
}
