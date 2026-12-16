// Studio Associates for the pages that show them (Branch 4, Dec 2026): the associates shown on the
// website with a published piece (the About block, the careers sentence, the band's "Also in the
// network" line and the credit links), and their pieces for the /work tier. Published documents only.
// A failed read follows readSanity: nothing while building without Sanity, the last good page at
// runtime. No associate in Sanity means empty lists, so nothing on the site changes.
import { client } from "./client";
import { readSanity } from "./resilience";
import { wwdPreviewUrl } from "./image";
import { INDEX_PROJECT_FIELDS, SHOWN_PIECE } from "./projects";
import { heroObjectPosition } from "@/lib/homepage-hero";
import { toIndexProject, type BusinessType, type IndexProject, type IndexProjectDoc } from "@/lib/work-index";
import { asText } from "@/lib/as-text";
import type { ShownAssociate } from "@/lib/associates";

const PUBLISHED = `!(_id in path("drafts.**")) && !(_id in path("versions.**"))`;

// Every associate with "Show on website" on, in their order, with their newest published piece.
const associatesQuery = `*[_type == "associate" && showOnWebsite == true && defined(slug.current) && ${PUBLISHED}] | order(order asc, name asc) {
  name,
  "slug": slug.current,
  specialty,
  oneLine,
  "piece": *[${SHOWN_PIECE} && associate._ref == ^._id && defined(slug.current) && ${PUBLISHED}] | order(publishedAt desc)[0] {
    "slug": slug.current,
    title,
    "image": featuredImage { crop, hotspot, "url": asset->url }
  }
}`;

type Crop = { top: number; bottom: number; left: number; right: number };
interface AssociateDoc {
  name?: unknown;
  slug?: unknown;
  specialty?: unknown;
  oneLine?: unknown;
  piece?: { slug?: unknown; title?: unknown; image?: { url?: string; crop?: Crop; hotspot?: { x: number; y: number } } | null } | null;
}

// Only associates with a name, a slug and a published piece; the preview from the piece's cover.
export function toShownAssociates(docs: unknown): ShownAssociate[] {
  if (!Array.isArray(docs)) return [];
  return (docs as AssociateDoc[]).flatMap((d) => {
    const name = asText(d.name);
    const slug = asText(d.slug);
    const pieceSlug = asText(d.piece?.slug);
    if (!name || !slug || !pieceSlug) return [];
    const image = d.piece?.image;
    const preview = image?.url ? { src: wwdPreviewUrl({ url: image.url, crop: image.crop }), position: heroObjectPosition({ hotspot: image.hotspot, crop: image.crop }) } : undefined;
    return [{ name, slug, specialty: asText(d.specialty), oneLine: asText(d.oneLine), piece: { slug: pieceSlug, title: asText(d.piece?.title), ...(preview ? { preview } : {}) } }];
  });
}

export async function getShownAssociates(): Promise<ShownAssociate[]> {
  return readSanity(
    "studio associates",
    async () => toShownAssociates(await client.fetch(associatesQuery, {}, { next: { revalidate: 60 } })),
    () => []
  );
}

// The /work tier: every shown associate piece, newest first, with the index fields and the name.
const associatePiecesQuery = `*[${SHOWN_PIECE} && defined(slug.current) && ${PUBLISHED}] | order(publishedAt desc) {${INDEX_PROJECT_FIELDS},
  "associateName": associate->name
}`;

export interface AssociatePiece {
  project: IndexProject;
  associate: string;
}

export function toAssociatePieces(docs: unknown, types: readonly BusinessType[]): AssociatePiece[] {
  if (!Array.isArray(docs)) return [];
  return (docs as (IndexProjectDoc & { associateName?: unknown })[]).flatMap((d) => {
    const project = toIndexProject(d, types);
    const associate = asText(d.associateName);
    return project && associate ? [{ project, associate }] : [];
  });
}

export async function getAssociatePieces(types: readonly BusinessType[]): Promise<AssociatePiece[]> {
  return readSanity("studio associate pieces", async () => toAssociatePieces(await client.fetch(associatePiecesQuery), types), () => []);
}
