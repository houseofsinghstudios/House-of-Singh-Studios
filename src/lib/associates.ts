// Studio Associates on the site (Branch 4, owner approved on the canvas and in the Website Blueprint,
// 9 Dec 2026): the copy and the rules every surface shares. Pure, so pages, client islands and tests
// read one source. Naming (CLAUDE.md, Studio Associates): never "partner", "staff", "team", "our
// designers" or "in house"; credited by name; no photos, emails, websites, social links or rates.
// Every surface renders only when its content exists: no associate in Sanity means nothing changes.

export const ASSOCIATES_HREF = "/about#associates";
export const ASSOCIATE_TITLE = "Studio Associate";

// The band on an associate piece, after the work and before "Planning something similar?".
export const BAND = {
  label: "(Studio Associates)",
  text: "This piece is by a designer in our invited network of specialists. When a project needs this kind of work, the studio writes the brief, directs the work and reviews every file, and you deal with one senior contact from the first call to the final file.",
  link: "How we work with specialists",
};

// The /work tier, after "Other work".
export const TIER = {
  heading: "From Studio Associates",
  line: "Designers we invite to work with us on specific projects, directed by the studio.",
  link: "Who they are",
};

// The About block, in (06) Collaborators.
export const ABOUT = {
  label: "Studio Associates",
  line: "By invitation. Designers whose work we would put our name next to, called in when a brief needs their specialty.",
  rowLink: "See their work",
};

// Careers: after the Apply intro. The link words are "Studio Associates".
export const CAREERS = {
  before: "Not every strong portfolio becomes a hire. Some designers we invite to work with us on specific projects, as ",
  link: "Studio Associates",
  after: ".",
};

// The row label of the next project when it comes from an associate piece.
export const NEXT_FROM_ASSOCIATES = "(Next project) From Studio Associates";

// An associate as the pages read them: shown on the website, with at least one published piece.
export interface ShownAssociate {
  name: string;
  slug: string;
  specialty: string;
  oneLine: string;
  // Their newest published piece: "See their work" and the hover preview.
  piece: { slug: string; title: string; preview?: { src: string; position: string } };
}

// The one decision for the About block and the careers sentence: at least one associate is shown on
// the website with a published piece.
export function showAssociates(associates: readonly ShownAssociate[]): boolean {
  return associates.length > 0;
}

// "Also in the network: illustration, type design." Every other shown associate's specialty, lower
// case, in associate order, each once. Null when there is nobody else.
export function alsoInNetwork(associates: readonly ShownAssociate[], current: string): string | null {
  const specialties = [...new Set(associates.filter((a) => a.slug !== current).map((a) => a.specialty.trim().toLowerCase()).filter(Boolean))];
  return specialties.length ? `Also in the network: ${specialties.join(", ")}.` : null;
}

// The /work window line of an associate piece ends "by <name>.": the project's line without its full
// stop, then the credit; "By <name>." alone when the project has no line.
export function associateLine(line: string, name: string): string {
  const base = line.trim().replace(/[.!?]+$/, "");
  return base ? `${base} by ${name}.` : `By ${name}.`;
}

// A credit on a client or Commons case study: "<Role>: <name>, Studio Associate". The name links to
// the About block only when that associate appears there (shown, with a published piece).
export interface Credit {
  role: string;
  name: string;
  linked: boolean;
}

export function creditRows(raw: unknown, shownSlugs: readonly string[]): Credit[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c) => (c && typeof c === "object" ? (c as { role?: unknown; name?: unknown; slug?: unknown }) : {}))
    .filter((c) => typeof c.role === "string" && c.role.trim() && typeof c.name === "string" && c.name.trim())
    .map((c) => ({ role: String(c.role).trim(), name: String(c.name).trim(), linked: typeof c.slug === "string" && shownSlugs.includes(c.slug) }));
}

// Credits show on client and Commons case studies only (decision 4).
export const showsCredits = (type: unknown) => type === "client" || type === "commons";

// The next project. From studio work: the next studio project, round the list (unchanged). From an
// associate piece: the next associate piece, and after the last one, the first studio project.
type Ordered = { slug?: string; title?: string };
export function nextProjectFor(slug: string, studio: readonly Ordered[], associates: readonly Ordered[]): { slug: string; name: string; fromAssociates: boolean } {
  const pick = (d: Ordered | undefined, fromAssociates: boolean) => ({ slug: d?.slug || "", name: d?.title || "", fromAssociates });
  const a = associates.findIndex((d) => d.slug === slug);
  if (a >= 0) return a + 1 < associates.length ? pick(associates[a + 1], true) : pick(studio[0], false);
  const i = studio.findIndex((d) => d.slug === slug);
  return pick(studio[(i + 1) % studio.length] || studio[0], false);
}

// The structured data of an associate piece: a CreativeWork whose creator is the associate, a Person
// by name only. Never the studio as creator, never in the studio's graph, no sameAs.
export function associateCreativeWork(p: { name: string; description?: string; image?: string; url: string; genre: string[] }, associate: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    ...(p.description ? { description: p.description } : {}),
    ...(p.image ? { image: p.image } : {}),
    creator: { "@type": "Person", name: associate },
    genre: p.genre,
    url: p.url,
  };
}
