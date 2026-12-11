// Initiatives and project types. Pure, so pages, queries and tests share one set of rules.
// The lists must match sanity/schemas/initiative.ts, sanity/schemas/caseStudy.ts and
// scripts/import-portfolio/lib/config.mjs.
import { asText } from "../as-text";

export const PROJECT_TYPES = ["client", "exploration", "parallel", "commons", "associate"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

// The visible label for each project type. Client work shows nothing new.
const PROJECT_TYPE_LABELS: Record<ProjectType, string | null> = {
  client: null,
  exploration: "Exploration",
  parallel: "Parallel",
  commons: "Commons",
  associate: "Studio Associate",
};

// Studio Associates: a piece by an invited designer in our network, credited to them, never presented
// as studio work. The one rule for "counts as studio proof": everything the studio made (client,
// exploration, parallel, commons) and never an associate piece. A client or Commons project an
// associate worked on stays studio work; their credit on it never changes how the project counts.
const ASSOCIATE_TYPE = "associate";

export function isStudioWork(value: unknown): boolean {
  return projectType(value) !== ASSOCIATE_TYPE;
}

// The same rule inside a GROQ filter, for every case study query that feeds a page, a list, the
// sitemap or a count. A missing type is client work, as in projectType().
export const STUDIO_WORK_GROQ = `coalesce(projectType, "client") != "${ASSOCIATE_TYPE}"`;

// A Studio Associate piece that is shown on the site (since Dec 2026): its associate is published (the
// client reads the published perspective, so a draft only associate resolves to nothing) with "Show on
// website" on, the rule the network cards use. Any other associate piece stays the 404.
export const SHOWN_ASSOCIATE_PIECE_GROQ = `(projectType == "${ASSOCIATE_TYPE}" && associate->showOnWebsite == true)`;

// What a case study page, the sitemap and IndexNow read: studio work, or a shown associate piece.
// Every proof surface (lists, counts, related work) keeps STUDIO_WORK_GROQ alone.
export const CASE_PAGE_GROQ = `(${STUDIO_WORK_GROQ} || ${SHOWN_ASSOCIATE_PIECE_GROQ})`;

export const isAssociatePiece = (value: unknown): boolean => projectType(value) === ASSOCIATE_TYPE;

// Studio rules for the case study's associate fields (sanity/schemas/caseStudy.ts), pure so tests
// can read them: the associate reference shows, and is required, only on an associate piece; the
// credits list shows only on studio work.
export function associateFieldHidden(type: unknown): boolean {
  return type !== ASSOCIATE_TYPE;
}

export function associateFieldMessage(type: unknown, value: unknown): string | true {
  if (type !== ASSOCIATE_TYPE) return true;
  return value ? true : "Choose the Studio Associate who made this piece. Their pieces are always credited to them.";
}

export function creditsFieldHidden(type: unknown): boolean {
  return type === ASSOCIATE_TYPE;
}

// Anything missing or unknown is client work: existing case studies have no projectType.
export function projectType(value: unknown): ProjectType {
  return (PROJECT_TYPES as readonly unknown[]).includes(value) ? (value as ProjectType) : "client";
}

export function projectTypeLabel(value: unknown): string | null {
  return PROJECT_TYPE_LABELS[projectType(value)];
}

// The programme page a Parallel or Commons edition belongs to (its case study's type label links
// there); none for client work, explorations or Studio Associate pieces.
const PROGRAMME_PATHS: Partial<Record<ProjectType, string>> = { parallel: "/initiatives/parallel", commons: "/initiatives/commons" };
export function programmePath(value: unknown): string | null {
  return PROGRAMME_PATHS[projectType(value)] ?? null;
}

const INITIATIVE_STATUSES = ["live", "nominations-open", "opening-soon", "by-invitation", "hidden"] as const;
export type InitiativeStatus = (typeof INITIATIVE_STATUSES)[number];

// The words shown in brackets on the status line when no statusLabel override is set.
// A live program with no override shows no status line at all.
const STATUS_LABELS: Record<Exclude<InitiativeStatus, "hidden">, string> = {
  live: "",
  "nominations-open": "Nominations open",
  "opening-soon": "Opening soon",
  "by-invitation": "By invitation",
};

// One short fact for the landing panel, for example "3 projects a year". The label is optional.
export interface GlanceItem {
  label?: string;
  value: string;
}

const MAX_GLANCE = 3;

// An organization Commons has done pro bono work for, shown as its logo. Order as entered in Studio.
export interface Recognition {
  name: string;
  year?: number;
  logo: { url: string; alt: string; width: number; height: number };
}

// An initiative's wordmark from Sanity: the file as uploaded, its alt text and size. SVG files are
// shown as uploaded (no image optimizer); PNG files go through next/image.
export interface InitiativeLogo {
  url: string;
  alt: string;
  width: number;
  height: number;
  svg: boolean;
}

export interface Initiative {
  name: string;
  slug: string;
  category: string;
  tagline: string;
  summary: string;
  status: InitiativeStatus;
  statusLabel?: string;
  order: number;
  hasPage: boolean;
  seoTitle?: string;
  seoDescription?: string;
  atAGlance: GlanceItem[];
  recognitions: Recognition[];
  // Both optional: without a logo every page renders as it did before logos existed.
  logo?: InitiativeLogo;
  logoOnDark?: InitiativeLogo;
}

// An unknown status is treated as hidden: nothing appears by accident.
export function initiativeStatus(value: unknown): InitiativeStatus {
  return (INITIATIVE_STATUSES as readonly unknown[]).includes(value) ? (value as InitiativeStatus) : "hidden";
}

const isVisible = (i: Pick<Initiative, "status">) => i.status !== "hidden";

// Visible initiatives in their display order. Hidden ones never leave this function.
export function visibleInitiatives<T extends Pick<Initiative, "status" | "order" | "name">>(list: T[]): T[] {
  return list.filter(isVisible).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// The bracketed status text: the override if set, otherwise the default for the status (none for live).
export function statusText(i: Pick<Initiative, "status" | "statusLabel">): string {
  if (i.statusLabel && i.statusLabel.trim()) return i.statusLabel.trim();
  return i.status === "hidden" ? "" : STATUS_LABELS[i.status];
}

// Whether /initiatives/<slug> renders: visible and with its own page. Otherwise the route is a 404.
export function hasLivePage(i: Pick<Initiative, "status" | "hasPage"> | null | undefined): boolean {
  return !!i && isVisible(i) && i.hasPage;
}

// Empty category, tagline, summary or at a glance in Sanity keeps the built-in copy for the same
// slug, so a half filled document never blanks a row. Recognitions have no built-in copy.
export function withFallbackCopy(list: Initiative[], fallback: Initiative[]): Initiative[] {
  return list.map((i) => {
    const f = fallback.find((x) => x.slug === i.slug);
    if (!f) return i;
    return {
      ...i,
      category: i.category || f.category,
      tagline: i.tagline || f.tagline,
      summary: i.summary || f.summary,
      atAGlance: i.atAGlance.length > 0 ? i.atAGlance : f.atAGlance,
    };
  });
}

const records = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];

// At a glance items with a value, at most three.
export function toGlance(v: unknown): GlanceItem[] {
  return records(v)
    .map((item) => ({ label: asText(item.label) || undefined, value: asText(item.value) }))
    .filter((item) => item.value)
    .slice(0, MAX_GLANCE);
}

// Recognitions with a name, a logo URL, alt text and the logo's dimensions; anything incomplete is dropped.
export function toRecognitions(v: unknown): Recognition[] {
  return records(v).flatMap((item) => {
    const logo = item.logo && typeof item.logo === "object" ? (item.logo as Record<string, unknown>) : {};
    const name = asText(item.name);
    const url = asText(logo.url);
    const alt = asText(logo.alt);
    const width = typeof logo.width === "number" ? logo.width : 0;
    const height = typeof logo.height === "number" ? logo.height : 0;
    if (!name || !url || !alt || !width || !height) return [];
    const year = typeof item.year === "number" && Number.isInteger(item.year) ? item.year : undefined;
    return [{ name, year, logo: { url, alt, width, height } }];
  });
}

// A logo with a URL, alt text and its dimensions, or undefined: anything incomplete shows no logo.
export function toInitiativeLogo(v: unknown): InitiativeLogo | undefined {
  const logo = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const url = asText(logo.url);
  const alt = asText(logo.alt);
  const width = typeof logo.width === "number" ? logo.width : 0;
  const height = typeof logo.height === "number" ? logo.height : 0;
  if (!url || !alt || !width || !height) return undefined;
  const svg = asText(logo.extension).toLowerCase() === "svg" || /\.svg(\?|$)/i.test(url);
  return { url, alt, width, height, svg };
}

// The logo for a light or a dark background. On dark, logoOnDark when set, otherwise the logo.
export function initiativeLogo(i: Pick<Initiative, "logo" | "logoOnDark">, ground: "light" | "dark" = "light"): InitiativeLogo | undefined {
  return ground === "dark" ? i.logoOnDark ?? i.logo : i.logo;
}

// Recognitions grouped by year, in the order entered. Items without a year form their own group.
export function recognitionsByYear(list: Recognition[]): { year?: number; items: Recognition[] }[] {
  const groups: { year?: number; items: Recognition[] }[] = [];
  for (const r of list) {
    const group = groups.find((g) => g.year === r.year);
    if (group) group.items.push(r);
    else groups.push({ year: r.year, items: [r] });
  }
  return groups;
}

// The logo keys only when a logo is set, so an initiative without one is exactly as before.
function logos(doc: Record<string, unknown>): Pick<Initiative, "logo" | "logoOnDark"> {
  const logo = toInitiativeLogo(doc.logo);
  const logoOnDark = toInitiativeLogo(doc.logoOnDark);
  return { ...(logo && { logo }), ...(logoOnDark && { logoOnDark }) };
}

// One Sanity initiative document as an Initiative, or null without a name and slug.
// An unknown status reads as hidden.
export function toInitiative(doc: Record<string, unknown>): Initiative | null {
  const name = asText(doc.name);
  const slug = asText(doc.slug);
  if (!name || !slug) return null;
  return {
    name,
    slug,
    category: asText(doc.category),
    tagline: asText(doc.tagline),
    summary: asText(doc.summary),
    status: initiativeStatus(doc.status),
    statusLabel: asText(doc.statusLabel) || undefined,
    order: typeof doc.order === "number" ? doc.order : 999,
    hasPage: doc.hasPage === true,
    seoTitle: asText(doc.seoTitle) || undefined,
    seoDescription: asText(doc.seoDescription) || undefined,
    atAGlance: toGlance(doc.atAGlance),
    recognitions: toRecognitions(doc.recognitions),
    ...logos(doc),
  };
}
