// /llms.txt: a plain text map of the site for language models, in the llms.txt format (a title, a
// one paragraph summary, then sections of links with one line each). Every line uses the page's own
// meta description, from the same data the pages use. Pure, so it is tested without Sanity; the
// Sanity read is passed in (src/lib/sanity/articles.ts).
import { STUDIO_PROOF_LINE } from "@/lib/constants/studio-proof";
import { services } from "@/data/services";
import { SERVICE_SUBPAGES, subpagesOf, type ServiceSubpages } from "@/data/service-subpages";
import { INDUSTRIES, allIndustries, type Industries } from "@/data/industries";
import { readSanity, type SanityEnv } from "@/lib/sanity/resilience";
import { PAGE as PLANNER } from "@/lib/project-planner/content";
import { PAGE as PULSE } from "@/lib/brand-pulse/content";
import { LANDING } from "@/lib/initiatives/content";
import { PARTNERS } from "@/lib/partners/content";
import { PAGE_DESCRIPTIONS } from "@/lib/page-descriptions";

const SITE = "https://studios.houseofsingh.com";

export interface LlmsArticle {
  slug: string;
  title: string;
  // The article's SEO description; the article page falls back to the same line without one.
  description: string | null;
}

export const ARTICLE_FALLBACK = "Insights from House of Singh Studios.";

// The article list from a Sanity read. A failed read follows readSanity: no articles while building,
// and at runtime the error is rethrown, so the last good /llms.txt keeps being served (it refreshes
// every five minutes) instead of an empty list. The sitemap keeps its own fallback.
export async function loadLlmsArticles(read: () => Promise<unknown>, env?: SanityEnv): Promise<LlmsArticle[]> {
  return readSanity(
    "llms.txt articles",
    async () => {
      const docs = await read();
      if (!Array.isArray(docs)) return [];
      return docs
        .filter((d) => d && typeof d.slug === "string" && typeof d.title === "string")
        .map((d) => ({ slug: d.slug, title: d.title, description: typeof d.description === "string" && d.description.trim() ? d.description : null }));
    },
    () => [],
    env
  );
}

// Who is who: the studio, its parent brand and its founder, in plain sentences, so assistants keep
// the three apart and do not confuse them with businesses that use similar names. Word the
// studio's relation to House of Singh as a venture, never a division or subsidiary. Never publish
// the studio's founding day or month (founded in 2023, nothing more) or the trademark number.
export const WHO_IS_WHO = [
  "House of Singh Studios (studios.houseofsingh.com) is a Toronto design studio for brand identity, websites, photography and creative direction, founded in Canada in 2023. It is a venture of House of Singh.",
  "House of Singh (houseofsingh.com) is the creative practice and parent brand of Maninder Singh, active under that name since 2014. HOUSE OF SINGH is a registered Canadian trademark.",
  "Maninder Singh, RGD, is a creative director, photographer and multidisciplinary designer based in Toronto, Canada, and a member of RGD (Registered Graphic Designers of Canada). He is the founder and creative director of House of Singh Studios and led the TEDxToronto creative team.",
  "House of Singh and House of Singh Studios are not affiliated with other businesses that use similar names.",
];

const link = (title: string, path: string, description: string) => `- [${title}](${SITE}${path}): ${description}`;

// Articles in the order given (newest first from the query). Each service's sub pages, when it has
// any, are listed under it, indented; the industry pages have their own group (none without one).
export function buildLlmsTxt(articles: LlmsArticle[], subpages: ServiceSubpages = SERVICE_SUBPAGES, industries: Industries = INDUSTRIES): string {
  const serviceLines = services.flatMap((s) => [
    link(s.name, `/services/${s.slug}`, s.seoDescription),
    ...subpagesOf(s.slug, subpages).map((sub) => `  ${link(sub.page.h1, sub.path, sub.page.description)}`),
  ]);
  const industryLines = allIndustries(industries).map((i) => link(i.page.h1, i.path, i.page.description));
  const sections: [string, string[]][] = [
    ["Services", serviceLines],
    // Industry pages, only while there is one (src/data/industries.ts).
    ...(industryLines.length ? [["Industries", industryLines] as [string, string[]]] : []),
    ["Tools", [link("Project Planner", "/start", PLANNER.description), link("Brand Pulse", "/brand-pulse", PULSE.description)]],
    ["Work", [link("Work", "/work", PAGE_DESCRIPTIONS.work)]],
    ["Insights", articles.map((a) => link(a.title, `/insights/${a.slug}`, a.description || ARTICLE_FALLBACK))],
    ["Studio", [
      link("About", "/about", PAGE_DESCRIPTIONS.about),
      link("Approach", "/approach", PAGE_DESCRIPTIONS.approach),
      link("Initiatives", "/initiatives", LANDING.description),
      link("Partners", "/partners", PARTNERS.description),
      link("Contact", "/contact", PAGE_DESCRIPTIONS.contact),
    ]],
  ];
  return [
    "# House of Singh Studios",
    "",
    `> House of Singh Studios is a Toronto design studio for brand identity, websites, photography and video, and brand strategy, with ${STUDIO_PROOF_LINE}. It serves businesses across the GTA, Canada and the United States.`,
    "",
    "## Who is who",
    "",
    ...WHO_IS_WHO.flatMap((paragraph) => [paragraph, ""]),
    ...sections.flatMap(([heading, lines]) => [`## ${heading}`, "", ...lines, ""]),
  ].join("\n");
}
