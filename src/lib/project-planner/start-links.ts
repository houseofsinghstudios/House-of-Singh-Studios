// Links into /start from elsewhere on the site, and the rules for reading them back. Tiny on
// purpose: Brand Pulse, the case study page and the browser side of the planner import it.
import type { Draft } from "./engine";
import { MAX_NEEDS, SERVICE_IDS, type DeliveredId, type ServiceId } from "./types";
import { subpagePlacements } from "@/data/service-subpage-index";
import { industryPlacements } from "@/data/industry-index";

// Where a visitor came from inside the site (?from=), recorded as attribution.entryPlacement.
// service_<slug>: the "Plan your project" button on that service page (since 3 Dec 2026), so Airtable
// shows which service page produces briefs; "services" stays for the /services overview.
export const ENTRY_PLACEMENTS = [
  "services",
  "case_study",
  "brand_pulse",
  "contact",
  "home_band_chip",
  "home_band_button",
  "home_start",
  "service_brand_identity",
  "service_digital_design",
  "service_visual_media",
  "service_creative_strategy",
  // The questions on /services ("plan your project" in an answer).
  "services_faq",
  // A Studio Associate piece: "Planning something similar?" and the dark call to action's "Plan your
  // project" (since Dec 2026).
  "associate_piece",
  // The Approach page's dark call to action (since Dec 2026). The AI Lab page it replaced had no
  // placement of its own.
  "approach",
  // The Insights cost articles' "Get a quote" (src/data/cost-articles.ts, since Dec 2026): the strip
  // before the second h2, and the call to action at the article's end.
  "insight_cost_mid",
  "insight_cost_end",
  // The menu drawer's "Plan your project" at 1080px and below, and the homepage hero's link under the
  // value line (owner decision, 18 Dec 2026).
  "drawer",
  "home_hero",
] as const;
// A service sub page's "Plan your project" carries sub_<sub slug> (src/data/service-subpage-index.ts),
// an industry page's industry_<slug> (src/data/industry-index.ts).
export type EntryPlacement = (typeof ENTRY_PLACEMENTS)[number] | `sub_${string}` | `industry_${string}`;

const first = (v: unknown): unknown => (Array.isArray(v) ? v[0] : v);

// A known placement (a sub page's or an industry page's only while the page exists), otherwise "direct".
export function parsePlacement(value: unknown): EntryPlacement | "direct" {
  const raw = first(value);
  if ((ENTRY_PLACEMENTS as readonly unknown[]).includes(raw)) return raw as EntryPlacement;
  if (typeof raw !== "string") return "direct";
  return subpagePlacements().includes(raw) || industryPlacements().includes(raw) ? (raw as EntryPlacement) : "direct";
}
const isService = (v: string): v is ServiceId => (SERVICE_IDS as readonly string[]).includes(v);

// ?service= preselects up to three known services, comma separated ("identity,website"), in the order
// given; a single value works as before. Unknown ids and repeats are ignored. "unsure" stands alone,
// as in the planner: with a named service beside it, it is dropped.
export function parseService(value: unknown): ServiceId[] {
  const raw = first(value);
  if (typeof raw !== "string") return [];
  const known = [...new Set(raw.split(",").filter(isService))];
  const named = known.filter((s) => s !== "unsure");
  return (named.length ? named : known).slice(0, MAX_NEEDS);
}
// ?begin=1: the link already counts as starting a brief, so the planner's started event goes on load
// (homepage (04) Start). Without it, started goes with the visitor's first answer or Continue, the tap
// that replaced the intro's button (Dec 2026). It no longer changes where the planner opens.
export function parseBegin(value: unknown): boolean {
  return first(value) === "1";
}

// Every entry opens on question 01 (there is no intro screen since Dec 2026). Preselected services fill
// question 01 (the first is the main focus), so it is answered and the planner opens on question 02.
export function plannerOpening(services: ServiceId[]): { screen: "step"; stepIndex: number; draft: Draft } {
  const draft: Draft = services.length ? { needs: services, primary: services[0] } : { needs: [] };
  return { screen: "step", stepIndex: services.length ? 1 : 0, draft };
}

const SERVICE_FOR_DELIVERED: Record<DeliveredId, ServiceId | null> = {
  identity: "identity",
  strategy: "strategy",
  website_design: "website",
  website_build: "website",
  photography: "photo",
  video: "video",
  packaging: "packaging",
  // Standalone print is not a planner service.
  print: null,
};
const SERVICE_FOR_SITE_SLUG: Record<string, ServiceId> = {
  "brand-identity": "identity",
  "digital-design": "website",
  "visual-media": "photo",
  "creative-strategy": "strategy",
};

// One service, or several in order (the planner reads up to three: parseService).
export function startHref(from: EntryPlacement, service?: ServiceId | readonly ServiceId[] | null): string {
  const list = service == null ? [] : typeof service === "string" ? [service] : [...service];
  return list.length ? `/start?service=${list.join(",")}&from=${from}` : `/start?from=${from}`;
}
// The case study's first delivered type, or no preselection.
export function serviceForCaseStudy(workDelivered: string[] | undefined): ServiceId | null {
  const first = workDelivered?.[0] as DeliveredId | undefined;
  return first && first in SERVICE_FOR_DELIVERED ? SERVICE_FOR_DELIVERED[first] : null;
}
export function serviceForSiteSlug(slug: string): ServiceId | null {
  return SERVICE_FOR_SITE_SLUG[slug] ?? null;
}
