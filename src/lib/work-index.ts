// The work index (the Living Index): the data the homepage's Selected work and the /work list read.
// Pure, no React and no Sanity client, so the rules are tested without either. getIndexProjects in
// src/lib/sanity/projects.ts reads the case studies and maps them through toIndexProject below.
//
// A visitor can say what kind of business they run ("Work for food and drink") and which
// discipline they care about ("in packaging"). Matching projects move to the top; nothing is hidden.

import { compareClientFirst, type HeroImage } from "@/lib/homepage-hero";
import { projectType, projectTypeLabel, type ProjectType } from "@/lib/initiatives/types";
import { asText } from "./as-text";

// ── Business types (Studio: "Business types", one document each; a case study's "Business type") ──

// label: the list and the project line. short: the sentence ("Work for food and drink"), kept short so
// each choice fits one line on a 320px phone. word: the full words, for the polite status line ("3
// projects for food and drink brands"). question: the invitation under the matching projects on /work.
// id: the Studio slug, used in ?for= and stored on projects.
export interface BusinessType {
  id: string;
  label: string;
  short: string;
  word: string;
  question: string;
}

// The coded defaults (owner approved, Dec 2026): what the site shows while Sanity holds no Business type
// document, and while building when Sanity fails (getBusinessTypes, src/lib/sanity/business-types.ts).
// An empty list must never empty the filter. The industry pages (src/data/industries.ts) may name only
// these ids. Edit the live words in Studio, under Business types.
export const BUSINESS_TYPE_DEFAULTS: readonly BusinessType[] = [
  { id: "food-and-drink", label: "Food and drink", short: "food and drink", word: "food and drink brands", question: "Building a food or drink brand?" },
  { id: "events", label: "Events", short: "events", word: "events", question: "Planning an event people will remember?" },
  { id: "beauty-and-fragrance", label: "Beauty and fragrance", short: "beauty and fragrance", word: "beauty and fragrance labels", question: "Launching a beauty or fragrance label?" },
  { id: "fashion-and-jewellery", label: "Fashion and jewellery", short: "fashion and jewellery", word: "fashion and jewellery houses", question: "Building a fashion or jewellery house?" },
  { id: "home-and-lifestyle", label: "Home and lifestyle", short: "home and lifestyle", word: "home and lifestyle brands", question: "Growing a home or lifestyle brand?" },
  { id: "health-and-wellness", label: "Health and wellness", short: "health and wellness", word: "health and wellness businesses", question: "Opening a clinic or wellness studio?" },
];

// A business type's slug (from Studio, so any string).
export type BusinessTypeId = string;

// The sentence before a business type is chosen.
export const DEFAULT_BUSINESS_WORD = "your kind of business";

// A business type's id, or "other": the project shows on /work but belongs to no business type.
export type SectorId = string;

const isBusinessType = (types: readonly BusinessType[], value: unknown): value is BusinessTypeId =>
  typeof value === "string" && types.some((t) => t.id === value);

// Only the business types with studio work somewhere in the portfolio, in their order: a type added in
// Studio appears in the lists once a project uses it. items: the studio work only (never Studio
// Associate pieces, which are never counted). keep: a type always kept, such as the current choice.
export function visibleBusinessTypes(types: readonly BusinessType[], items: readonly { sector: SectorId }[], keep?: BusinessTypeId): BusinessType[] {
  const used = new Set(items.map((p) => p.sector));
  return types.filter((t) => used.has(t.id) || t.id === keep);
}

// The Studio validation for a Business type document (sanity/schemas/businessType.ts). Each returns
// true, or the message Studio shows. Pure, so the limits are tested. shortWords: 21, the length of the
// longest default, "fashion and jewellery" (the brief said 20, which would refuse it); the widest
// measured on a 320px phone is "beauty and fragrance", about 10.2em of the 10.3em the sentence allows.
export const BUSINESS_TYPE_LIMITS = { name: 24, shortWords: 21, pluralWords: 40, question: 60 } as const;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
function within(value: unknown, max: number, what: string): true | string {
  const v = text(value);
  if (!v) return `${what} is required.`;
  return v.length <= max ? true : `${what} must be ${max} characters or fewer (now ${v.length}).`;
}
export function businessTypeNameError(value: unknown): true | string {
  const fit = within(value, BUSINESS_TYPE_LIMITS.name, "The name");
  if (fit !== true) return fit;
  const v = text(value);
  // Sentence case: a capital first, the rest lower case except a name or an initialism the editor keeps.
  return /^[A-Z]/.test(v) && !/ [A-Z][a-z]/.test(v) ? true : "Write the name in sentence case, for example Food and drink.";
}
export function shortWordsError(value: unknown): true | string {
  const fit = within(value, BUSINESS_TYPE_LIMITS.shortWords, "The short words");
  if (fit !== true) return fit;
  return text(value) === text(value).toLowerCase() ? true : "Write the short words in lower case, for example food and drink.";
}
export function pluralWordsError(value: unknown): true | string {
  return within(value, BUSINESS_TYPE_LIMITS.pluralWords, "The plural words");
}
// The slug is locked once it matches the document's fixed id (businessType-<slug>, a dash: Sanity
// treats an id with a dot as a private sub path the site cannot read), so a published type's
// slug never changes under shared links (/work?for=<slug>) or the projects that point at it. Studio
// passes the draft (drafts.businessType-<slug>) and the published copy alike. A document created from the
// desk gets a random id and never locks.
export function businessTypeSlugLocked(document: { _id?: unknown; slug?: { current?: unknown } | null } | null | undefined): boolean {
  const id = String(document?._id ?? "").replace(/^drafts\./, "");
  const slug = document?.slug?.current;
  return typeof slug === "string" && slug !== "" && id === `businessType-${slug}`;
}

const BUSINESS_TYPE_ID_PREFIX = "businessType-";

// A document created under the fixed id must carry the matching slug.
export function businessTypeSlugError(slug: unknown, document: { _id?: unknown } | null | undefined): true | string {
  const id = String(document?._id ?? "").replace(/^drafts\./, "");
  const current = (slug as { current?: unknown } | null | undefined)?.current;
  if (!id.startsWith(BUSINESS_TYPE_ID_PREFIX)) return true;
  const expected = id.slice(BUSINESS_TYPE_ID_PREFIX.length);
  return current === expected ? true : `The slug must match the document id: ${expected}.`;
}

export function questionError(value: unknown): true | string {
  const fit = within(value, BUSINESS_TYPE_LIMITS.question, "The question");
  if (fit !== true) return fit;
  return text(value).endsWith("?") ? true : "End the question with a question mark.";
}

// ── Disciplines, in the words a buyer uses ──

export const BUYER_DISCIPLINES = [
  { id: "identity", label: "Identity", word: "identity", question: "Ready for an identity that fits where you are going?" },
  { id: "packaging", label: "Packaging", word: "packaging", question: "Need packaging that earns its place on the shelf?" },
  { id: "websites", label: "Websites", word: "websites", question: "Planning a website that works as hard as you do?" },
  { id: "photography", label: "Photography", word: "photography", question: "Need photography that shows your brand at its best?" },
] as const;
export type BuyerDisciplineId = (typeof BUYER_DISCIPLINES)[number]["id"];

// The sentence before a discipline is chosen.
export const DEFAULT_DISCIPLINE_WORD = "every discipline";

// The Studio disciplines (the case study "Disciplines" field) that count as each buyer discipline.
// Publication, video, social content and strategy count as none.
const DISCIPLINE_TO_BUYER: Readonly<Record<string, BuyerDisciplineId>> = {
  "brand-identity": "identity",
  packaging: "packaging",
  website: "websites",
  photography: "photography",
  "art-direction": "photography",
};

const BUYER_IDS: readonly string[] = BUYER_DISCIPLINES.map((d) => d.id);
const isBuyerDiscipline = (value: unknown): value is BuyerDisciplineId => typeof value === "string" && BUYER_IDS.includes(value);

// A project's Studio disciplines as buyer disciplines: each once, in the BUYER_DISCIPLINES order.
export function buyerDisciplines(disciplines: readonly unknown[] | null | undefined): BuyerDisciplineId[] {
  const mapped = new Set((disciplines || []).map((d) => (typeof d === "string" ? DISCIPLINE_TO_BUYER[d] : undefined)));
  return BUYER_DISCIPLINES.map((d) => d.id).filter((id) => mapped.has(id));
}

// ── What the UI reads ──

// The url is the original file; the editor's hotspot and crop (fractions of the original, as Sanity
// stores them) come along when set, so the image window can keep the focal point in frame the way the
// hero does (heroObjectPosition in src/lib/homepage-hero.ts).
export interface IndexImage {
  url: string;
  width: number;
  height: number;
  alt: string;
  lqip?: string;
  hotspot?: HeroImage["hotspot"];
  crop?: HeroImage["crop"];
}

export interface IndexProject {
  slug: string;
  title: string;
  // Unset in Studio reads as "other".
  sector: SectorId;
  // The business type's label; empty for "other".
  sectorLabel: string;
  // Buyer disciplines, in the BUYER_DISCIPLINES order.
  disciplines: BuyerDisciplineId[];
  // The buyer disciplines as a phrase: "Identity, packaging and photography". Empty when none.
  deliveredLine: string;
  // The Studio "Year" field; null when it is not set (then no year is shown). Never the publish date.
  year: number | null;
  // One short line about the project: its Hero line, else the first sentence of its overview.
  line: string;
  // The Grid card's one line (gridCardLine): the Studio "Grid line", else "<Business type>. <first
  // three deliverables>.".
  gridLine: string;
  isExploration: boolean;
  // Kept for the order: client work first (projectType), then newest (publishedAt).
  projectType: ProjectType;
  publishedAt: string;
  images: IndexImage[];
  homeOrder?: number;
  featured: boolean;
}

export const INDEX_IMAGE_MAX = 6;
// The Studio "Grid line" (Work index fieldset): one line on the Work grid card, at most 70 characters.
export const GRID_LINE_MAX = 70;
// The website mockup block's Sanity type: its full length pages never feed the strip or the window.
export const WEBSITE_BLOCK = "blockWebsite";
export const HOME_MAX = 6;

// "Identity", "Identity and packaging", "Identity, packaging and photography".
function deliveredPhrase(disciplines: readonly BuyerDisciplineId[]): string {
  const words = disciplines.map((id, i) => {
    const label = BUYER_DISCIPLINES.find((d) => d.id === id)?.label ?? id;
    return i === 0 ? label : label.toLowerCase();
  });
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

// ── From the Sanity query (getIndexProjects) ──

// An image as the query projects it: the asset's id (to drop repeats), file and size, alt text and
// blurred placeholder.
export interface IndexImageDoc {
  id?: string;
  url?: string;
  width?: number;
  height?: number;
  alt?: string;
  lqip?: string;
  hotspot?: { x?: number; y?: number } | null;
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null;
}

export interface IndexProjectDoc {
  title?: string;
  slug?: string;
  sector?: string;
  disciplines?: unknown[] | null;
  year?: number;
  publishedAt?: string;
  projectType?: unknown;
  featured?: boolean;
  homeOrder?: number;
  heroLine?: string;
  overview?: string;
  // The Grid card's one line: the Studio "Grid line" (optional, at most 70 characters) and the
  // deliverables it falls back to.
  gridLine?: string;
  deliverables?: unknown[] | null;
  indexImages?: (IndexImageDoc | null)[] | null;
  featuredImage?: IndexImageDoc | null;
  // The page blocks in page order, each with whichever images it has.
  blockImages?: ({ _type?: string; image?: IndexImageDoc | null; detail?: IndexImageDoc | null; images?: (IndexImageDoc | null)[] | null } | null)[] | null;
}


// The first sentence of a text: up to the first full stop, question or exclamation mark.
function firstSentence(value: unknown): string {
  const all = asText(value).replace(/\s+/g, " ");
  const match = all.match(/^.*?[.!?](?=\s|$)/);
  return (match ? match[0] : all).trim();
}

const num = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

// The hotspot only when both coordinates are numbers; the crop only when all four sides are.
function focalPoint(raw: IndexImageDoc["hotspot"]): IndexImage["hotspot"] {
  return raw && num(raw.x) && num(raw.y) ? { x: raw.x, y: raw.y } : undefined;
}

function cropBox(raw: IndexImageDoc["crop"]): IndexImage["crop"] {
  return raw && num(raw.top) && num(raw.bottom) && num(raw.left) && num(raw.right) ? { top: raw.top, bottom: raw.bottom, left: raw.left, right: raw.right } : undefined;
}

function toIndexImage(doc: IndexImageDoc | null | undefined, title: string): IndexImage | null {
  const url = asText(doc?.url);
  const { width, height } = doc || {};
  if (!url || typeof width !== "number" || typeof height !== "number" || width <= 0 || height <= 0) return null;
  const lqip = asText(doc?.lqip);
  const hotspot = focalPoint(doc?.hotspot);
  const crop = cropBox(doc?.crop);
  return { url, width, height, alt: asText(doc?.alt) || title, ...(lqip ? { lqip } : {}), ...(hotspot ? { hotspot } : {}), ...(crop ? { crop } : {}) };
}

// The images for the strip and the image window: the Index images when there are any; otherwise
// the featured image, then the images in the page blocks in page order. Each asset once, six at most.
// Never a website mockup (blockWebsite): a full length page is no strip or window image (the query
// leaves those blocks out too).
export function indexImages(doc: IndexProjectDoc, title: string): IndexImage[] {
  const own = (doc.indexImages || []).filter(Boolean) as IndexImageDoc[];
  const pageBlocks = (doc.blockImages || []).filter((b) => b && b._type !== WEBSITE_BLOCK);
  const fromPage = [doc.featuredImage, ...pageBlocks.flatMap((b) => (b ? [b.image, b.detail, ...(b.images || [])] : []))];
  const candidates = own.length > 0 ? own : fromPage;
  const seen = new Set<string>();
  const out: IndexImage[] = [];
  for (const candidate of candidates) {
    if (out.length === INDEX_IMAGE_MAX) break;
    const image = toIndexImage(candidate, title);
    if (!image) continue;
    const key = asText(candidate?.id) || image.url;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(image);
  }
  return out;
}

// The Grid card's one line: the Studio "Grid line" when set; otherwise "<Business type>. <the first
// three deliverables, comma separated, sentence case>." ("Food and drink. Logo and mascot, packaging
// system, signage."), either part alone when the other is missing, and empty when both are.
const GRID_DELIVERABLES = 3;
// Lowered only when the second letter is lower case, so a name or an acronym ("TEDx", "UI") is kept.
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export function gridCardLine(gridLine: unknown, businessLabel: string, deliverables: unknown): string {
  const own = asText(gridLine);
  if (own) return own;
  const list = (Array.isArray(deliverables) ? deliverables : []).map(asText).filter(Boolean).slice(0, GRID_DELIVERABLES);
  const made = list.length ? upperFirst(list.map((d, i) => (i === 0 ? d : lowerFirst(d))).join(", ")) : "";
  return [businessLabel, made].filter(Boolean).map((part) => `${part.replace(/[.!?]+$/, "")}.`).join(" ");
}

// One case study as the index shows it, or null without a title or slug. types: the business types
// (getBusinessTypes); a sector not among them reads as "other".
export function toIndexProject(doc: IndexProjectDoc, types: readonly BusinessType[]): IndexProject | null {
  const title = asText(doc.title);
  const slug = asText(doc.slug);
  if (!title || !slug) return null;
  const sector: SectorId = isBusinessType(types, doc.sector) ? doc.sector : "other";
  const sectorLabel = types.find((t) => t.id === sector)?.label ?? "";
  const disciplines = buyerDisciplines(doc.disciplines);
  // publishedAt orders the list; it never stands in for the year.
  const publishedAt = asText(doc.publishedAt);
  const year = num(doc.year) ? doc.year : null;
  const type = projectType(doc.projectType);
  return {
    slug,
    title,
    sector,
    sectorLabel,
    disciplines,
    deliveredLine: deliveredPhrase(disciplines),
    year,
    line: asText(doc.heroLine) || firstSentence(doc.overview),
    gridLine: gridCardLine(doc.gridLine, sectorLabel, doc.deliverables),
    isExploration: type === "exploration",
    projectType: type,
    publishedAt,
    images: indexImages(doc, title),
    ...(typeof doc.homeOrder === "number" && Number.isFinite(doc.homeOrder) ? { homeOrder: doc.homeOrder } : {}),
    featured: doc.featured === true,
  };
}

// ── Order and selection ──

// The index order: client work first, then explorations and the other types (the hero's rule,
// compareClientFirst); within each, newest first; then by title.
export function sortIndexProjects<T extends Pick<IndexProject, "title" | "publishedAt" | "projectType">>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => compareClientFirst(a, b) || b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
}

export interface IndexChoice {
  sector?: BusinessTypeId;
  discipline?: BuyerDisciplineId;
}

// The matching projects first, the rest after, each in the order given (pass them in index order).
// A project matches when it has the chosen business type and the chosen discipline (both, when both
// are chosen). With no choice every project is in "rest". Nothing is ever left out.
export function rankProjects<T extends Pick<IndexProject, "sector" | "disciplines">>(projects: readonly T[], choice: IndexChoice = {}): { matches: T[]; rest: T[] } {
  const { sector, discipline } = choice;
  if (!sector && !discipline) return { matches: [], rest: [...projects] };
  const matches: T[] = [];
  const rest: T[] = [];
  for (const p of projects) {
    const ok = (!sector || p.sector === sector) && (!discipline || p.disciplines.includes(discipline));
    (ok ? matches : rest).push(p);
  }
  return { matches, rest };
}

const homeRank = (p: Pick<IndexProject, "homeOrder">) => (typeof p.homeOrder === "number" ? p.homeOrder : Infinity);

// The homepage six. No business type: the projects with "Show on Homepage" on, by Homepage order
// (no number last), then in index order. A business type: every project of that type from the whole
// portfolio first, then the usual six fill the places left, six in total.
export function homeSelection<T extends IndexProject>(projects: readonly T[], sector?: BusinessTypeId): T[] {
  const ordered = sortIndexProjects(projects);
  const position = new Map(ordered.map((p, i) => [p, i]));
  const featured = ordered
    .filter((p) => p.featured)
    .sort((a, b) => {
      const ra = homeRank(a);
      const rb = homeRank(b);
      return (ra === rb ? 0 : ra - rb) || (position.get(a) ?? 0) - (position.get(b) ?? 0);
    })
    .slice(0, HOME_MAX);
  if (!sector) return featured;
  const picked = rankProjects(ordered, { sector }).matches.slice(0, HOME_MAX);
  for (const p of featured) {
    if (picked.length === HOME_MAX) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

// ── The address bar: /work?for=food-and-drink&in=packaging ──

type SearchParamsLike = URLSearchParams | Record<string, string | string[] | undefined>;

function param(params: SearchParamsLike, key: string): string | undefined {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key];
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === "string" ? first : undefined;
}

// ?for= a business type in this list, ?in= a discipline. Unknown values (and "other") are ignored.
export function parseWorkParams(params: SearchParamsLike, types: readonly BusinessType[]): IndexChoice {
  const sector = param(params, "for");
  const discipline = param(params, "in");
  return {
    ...(isBusinessType(types, sector) ? { sector } : {}),
    ...(isBuyerDiscipline(discipline) ? { discipline } : {}),
  };
}

// ?view=index selects the Index; anything else, or nothing, is the Grid (the default, never written).
export type WorkView = "grid" | "index";
export function parseWorkView(params: SearchParamsLike): WorkView {
  return param(params, "view") === "index" ? "index" : "grid";
}

// ── The words on /work ──

const businessType = (types: readonly BusinessType[], id: BusinessTypeId | undefined) => (id ? types.find((t) => t.id === id) : undefined);
const buyerDiscipline = (id: BuyerDisciplineId | undefined) => BUYER_DISCIPLINES.find((d) => d.id === id);

// The two choices in "Work for [your kind of business] in [every discipline]", for a choice: the
// business type's short words ("food and drink"), never its full words ("food and drink brands").
export function sentenceWords(choice: IndexChoice, types: readonly BusinessType[]): { business: string; discipline: string } {
  return {
    business: businessType(types, choice.sector)?.short ?? DEFAULT_BUSINESS_WORD,
    discipline: buyerDiscipline(choice.discipline)?.word ?? DEFAULT_DISCIPLINE_WORD,
  };
}

// The invitation under the matching projects: the business type's question, else the discipline's.
export function invitationQuestion(choice: IndexChoice, types: readonly BusinessType[]): string | null {
  return businessType(types, choice.sector)?.question ?? buyerDiscipline(choice.discipline)?.question ?? null;
}

// The address for a choice: /work, /work?for=food-and-drink, /work?for=food-and-drink&in=packaging,
// with &view=index when the Index is the view (the Grid, the default, is never written).
export function workHref(choice: IndexChoice, view: WorkView = "grid"): string {
  const params = new URLSearchParams();
  if (choice.sector) params.set("for", choice.sector);
  if (choice.discipline) params.set("in", choice.discipline);
  if (view === "index") params.set("view", "index");
  const query = params.toString();
  return query ? `/work?${query}` : "/work";
}

const projectsWord = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;

// What the polite status reads after a choice: "3 projects for food and drink brands. 5 more below."
// With nothing chosen, the count of everything. With no match, says so.
export function statusText(choice: IndexChoice, types: readonly BusinessType[], matches: number, rest: number): string {
  const business = businessType(types, choice.sector);
  const discipline = buyerDiscipline(choice.discipline);
  if (!business && !discipline) return `${projectsWord(matches + rest)}.`;
  if (matches === 0) return `Nothing for that combination yet. ${projectsWord(rest)} below.`;
  const what = [business ? `for ${business.word}` : "", discipline ? `in ${discipline.word}` : ""].filter(Boolean).join(", ");
  return `${projectsWord(matches)} ${what}.${rest > 0 ? ` ${rest} more below.` : ""}`;
}

// The line under a project name: "Food and drink. Identity, packaging and photography." Either part
// alone when the other is empty.
export function projectMeta(project: Pick<IndexProject, "sectorLabel" | "deliveredLine">): string {
  return [project.sectorLabel, project.deliveredLine].filter(Boolean).map((part) => `${part}.`).join(" ");
}

// The kind of work, under the image window: "Client work", "Studio exploration", or the initiative.
export function workKindLabel(type: ProjectType): string {
  if (type === "client") return "Client work";
  if (type === "exploration") return "Studio exploration";
  return projectTypeLabel(type) ?? "";
}

// The image window's frame code: the project's number and the image's letter, "05B".
export function frameCode(projectNumber: number, imageIndex: number): string {
  return `${String(projectNumber).padStart(2, "0")}${String.fromCharCode(65 + imageIndex)}`;
}

// ── The homepage's Selected work: a short Living Index ──

// "all", or a business type's id.
export type HomeKey = string;

// The homepage six for every choice, as slugs in order. Worked out on the server, where the Studio
// fields homeSelection reads (Show on Homepage, Homepage order) are; the browser gets only the slugs.
export function homeOrders(projects: readonly IndexProject[], types: readonly BusinessType[]): Record<HomeKey, string[]> {
  const orders: Record<HomeKey, string[]> = { all: homeSelection(projects).map((p) => p.slug) };
  for (const t of types) orders[t.id] = homeSelection(projects, t.id).map((p) => p.slug);
  return orders;
}

// The rows as the homepage shows them, numbered 1 to 6 in the order shown (not the /work number).
// With a business type: its matches first, then the rest ("More from the studio").
export function homeRows<T extends { slug: string; sector: SectorId; number: number }>(
  items: readonly T[],
  order: readonly string[],
  sector?: BusinessTypeId,
): { matches: T[]; rest: T[] } {
  const bySlug = new Map(items.map((p) => [p.slug, p]));
  const shown = order.flatMap((slug) => bySlug.get(slug) ?? []).map((p, i) => ({ ...p, number: i + 1 }));
  if (!sector) return { matches: [], rest: shown };
  return { matches: shown.filter((p) => p.sector === sector), rest: shown.filter((p) => p.sector !== sector) };
}

// The closing link: "All work (08)" to /work, or "All work for food and drink (03)" to
// /work?for=food-and-drink, so /work opens with the same choice. count: across the whole portfolio.
export function homeAllWorkLink(types: readonly BusinessType[], sector: BusinessTypeId | undefined, count: number): { text: string; href: string } {
  const type = businessType(types, sector);
  const n = String(count).padStart(2, "0");
  if (!type) return { text: `All work (${n})`, href: workHref({}) };
  return { text: `All work for ${type.label.toLowerCase()} (${n})`, href: workHref({ sector: type.id }) };
}

// The invitation row's "(Your market)" links: the live industry pages for the chosen business type,
// none without a business type (a discipline alone shows none).
export function marketFor<T extends { businessType: string }>(industries: T[], sector: string | undefined): T[] {
  return sector ? industries.filter((i) => i.businessType === sector) : [];
}
