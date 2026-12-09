// IndexNow from the site itself: tells Bing (and the other IndexNow engines) which pages changed, the
// moment Sanity publishes, and once a day for posts whose date has come (src/app/api/cron/indexnow).
// The submission is the shared code in scripts/indexnow/lib/submit.mjs; the key comes from
// INDEXNOW_KEY (public by design: Bing checks it against public/<key>.txt). Nothing here throws:
// every outcome is one "[indexnow]" log line, so a failure never blocks the webhook or the cron.
import { client } from "@/lib/sanity/client";
import { BUILT_PAGES } from "@/lib/initiatives/pages";
import { hasLivePage, isStudioWork, type InitiativeStatus } from "@/lib/initiatives/types";
import { checkUrls, submitUrls } from "../../scripts/indexnow/lib/submit.mjs";

const SITE = "https://studios.houseofsingh.com";
// The cron's window: a day plus two hours, so a late or early run never misses a post.
export const RECENT_POSTS_HOURS = 26;

// A document as the webhook lookup reads it. Every field may be missing.
export type IndexNowDoc = {
  _type?: string;
  slug?: string | null;
  publishedAt?: string | null;
  status?: string | null;
  hasPage?: boolean | null;
  projectType?: string | null;
  // A Studio Associate piece: whether its associate is published with "Show on website" on.
  associateShown?: boolean | null;
};

export type IndexNowPlan = { paths: string[] } | { skip: string };

// Which live pages a published document changes. A post: its article and /insights, unless its
// publishedAt is still to come. A case study: its page and /work (a Studio Associate piece only while
// its associate is shown on the website). An initiative: its programme page,
// only when that page renders (parallel and commons; never Foundry). Anything else: nothing.
export function indexNowPaths(doc: IndexNowDoc | null, now: number = Date.now()): IndexNowPlan {
  if (!doc) return { skip: "not found in Sanity" };
  const slug = typeof doc.slug === "string" ? doc.slug.trim() : "";
  switch (doc._type) {
    case "post": {
      if (!slug) return { skip: "post without a slug" };
      const at = doc.publishedAt ? Date.parse(doc.publishedAt) : NaN;
      if (Number.isFinite(at) && at > now) return { skip: "post publishedAt is in the future" };
      return { paths: [`/insights/${slug}`, "/insights"] };
    }
    case "caseStudy":
      // A Studio Associate piece has a page only while its associate is shown on the website.
      if (!isStudioWork(doc.projectType) && !doc.associateShown) return { skip: "Studio Associate piece without a page" };
      return slug ? { paths: [`/work/${slug}`, "/work"] } : { skip: "case study without a slug" };
    case "initiative": {
      const live = hasLivePage({ status: (doc.status || "hidden") as InitiativeStatus, hasPage: !!doc.hasPage });
      return live && (BUILT_PAGES as readonly string[]).includes(slug) ? { paths: [`/initiatives/${slug}`] } : { skip: "initiative without a built page" };
    }
    default:
      return { skip: `type ${doc._type || "unknown"} has no page` };
  }
}

type Submit = typeof submitUrls;
type Deps = { key?: string; submit?: Submit; fetchImpl?: typeof fetch };

// Sends the paths' full addresses in one request. Never throws; logs one line.
export async function submitPaths(paths: string[], label: string, deps: Deps = {}): Promise<boolean> {
  const key = deps.key ?? process.env.INDEXNOW_KEY;
  if (!key) {
    console.warn(`[indexnow] INDEXNOW_KEY is not set, skipped ${label}`);
    return false;
  }
  try {
    const { ok } = checkUrls(paths.map((p) => `${SITE}${p}`));
    if (!ok.length) return false;
    const results = await (deps.submit ?? submitUrls)(ok, { key, ...(deps.fetchImpl ? { fetchImpl: deps.fetchImpl } : {}) });
    const failed = results.find((r) => !r.ok);
    if (failed) console.error(`[indexnow] ${label} failed: HTTP ${failed.status}. ${failed.message}`);
    else console.log(`[indexnow] submitted ${paths.join(", ")} (HTTP ${results[0]?.status})`);
    return !failed;
  } catch (error) {
    console.error(`[indexnow] ${label} failed (${error instanceof Error ? error.name : "error"})`);
    return false;
  }
}

const documentQuery = `*[_id == $id][0]{ _type, "slug": slug.current, publishedAt, status, hasPage, projectType, "associateShown": associate->showOnWebsite == true }`;

// The webhook's part: look the document up by the id Sanity sends in the sanity-document-id header
// (the webhook body carries only _type), then submit its pages. Creates and updates only: after a
// delete the document and its slug are gone. Read from Sanity directly, not its CDN or Next's fetch
// cache, since it has just been published.
export async function indexNowForDocument(
  id: string | null,
  operation: string | null,
  deps: Deps & { fetchDoc?: (id: string) => Promise<IndexNowDoc | null>; now?: number } = {}
): Promise<void> {
  try {
    if (!id || id.startsWith("drafts.") || id.startsWith("versions.")) return;
    if (operation !== "create" && operation !== "update") return;
    const fetchDoc = deps.fetchDoc ?? ((docId: string) => client.withConfig({ useCdn: false }).fetch<IndexNowDoc | null>(documentQuery, { id: docId }, { cache: "no-store" }));
    const plan = indexNowPaths(await fetchDoc(id), deps.now);
    if ("skip" in plan) {
      if (!/^type /.test(plan.skip)) console.log(`[indexnow] skipped: ${plan.skip}`);
      return;
    }
    await submitPaths(plan.paths, "publish", deps);
  } catch (error) {
    console.error(`[indexnow] publish lookup failed (${error instanceof Error ? error.name : "error"})`);
  }
}

const recentPostsQuery = `*[_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt > $since && publishedAt <= $now]{ "slug": slug.current }`;

// The cron's part: every post whose publishedAt falls in the last RECENT_POSTS_HOURS, and /insights
// with them. This submits scheduled posts once their date arrives, and any publish the webhook missed.
export async function indexNowRecentPosts(
  deps: Deps & { fetchPosts?: (since: string, now: string) => Promise<{ slug?: string | null }[]>; now?: number } = {}
): Promise<{ submitted: number }> {
  try {
    const now = deps.now ?? Date.now();
    const since = new Date(now - RECENT_POSTS_HOURS * 3600 * 1000).toISOString();
    const fetchPosts = deps.fetchPosts ?? ((s: string, n: string) => client.withConfig({ useCdn: false }).fetch<{ slug?: string | null }[]>(recentPostsQuery, { since: s, now: n }, { cache: "no-store" }));
    const posts = (await fetchPosts(since, new Date(now).toISOString())) || [];
    const slugs = posts.map((p) => (typeof p.slug === "string" ? p.slug.trim() : "")).filter(Boolean);
    if (!slugs.length) {
      console.log(`[indexnow] daily: no posts published in the last ${RECENT_POSTS_HOURS} hours`);
      return { submitted: 0 };
    }
    const ok = await submitPaths([...slugs.map((s) => `/insights/${s}`), "/insights"], "daily", deps);
    return { submitted: ok ? slugs.length : 0 };
  } catch (error) {
    console.error(`[indexnow] daily lookup failed (${error instanceof Error ? error.name : "error"})`);
    return { submitted: 0 };
  }
}
