// The business types for "Work for [your kind of business]" on /work and the homepage's Selected work,
// and the industry pages' links and groups: the Studio "Business types" documents (since Dec 2026),
// published only, by order then name. Server pages read the list once and pass it down as props.
//
// Owner approved exception to the empty answer rule (tests/sanity-empty-answer.test.ts): when Sanity
// returns no Business type document, the coded defaults stand in at runtime too, because an empty list
// must never empty the filter. A failed read follows readSanity: the defaults while building, the last
// good page at runtime.
//
// Document ids are businessType-<slug> (a dash): an id with a dot is a private sub path in Sanity, which
// this tokenless client would never see, so the defaults would stand in forever and every reference
// would read as null.
import { cache } from "react";
import { client } from "./client";
import { readSanity } from "./resilience";
import { asText } from "@/lib/as-text";
import { BUSINESS_TYPE_DEFAULTS, type BusinessType } from "@/lib/work-index";

const PUBLISHED = `!(_id in path("drafts.**")) && !(_id in path("versions.**"))`;

export const businessTypesQuery = `*[_type == "businessType" && defined(slug.current) && ${PUBLISHED}] | order(order asc, name asc) {
  "id": slug.current,
  "label": name,
  "short": shortWords,
  "word": pluralWords,
  question
}`;

// Only complete documents, each id once; none at all reads as the defaults.
export function toBusinessTypes(docs: unknown): BusinessType[] {
  const list = Array.isArray(docs) ? (docs as Record<string, unknown>[]) : [];
  const seen = new Set<string>();
  const types = list.flatMap((d) => {
    const type = { id: asText(d?.id), label: asText(d?.label), short: asText(d?.short), word: asText(d?.word), question: asText(d?.question) };
    if (!type.id || !type.label || !type.short || !type.word || !type.question || seen.has(type.id)) return [];
    seen.add(type.id);
    return [type];
  });
  return types.length > 0 ? types : [...BUSINESS_TYPE_DEFAULTS];
}

// cache: one read per request, however many sections ask.
export const getBusinessTypes = cache(async (): Promise<BusinessType[]> =>
  readSanity("business types", async () => toBusinessTypes(await client.fetch(businessTypesQuery)), () => [...BUSINESS_TYPE_DEFAULTS]),
);
