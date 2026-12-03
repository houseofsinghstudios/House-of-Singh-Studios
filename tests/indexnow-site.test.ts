// IndexNow from the site (src/lib/indexnow.ts): which pages a published document changes, a key from
// INDEXNOW_KEY, failures logged and never thrown, and the daily run for posts whose date has come.
// Nothing here reaches IndexNow or Sanity: both are stand ins. Run with: npm run test
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { indexNowForDocument, indexNowPaths, indexNowRecentPosts, RECENT_POSTS_HOURS, submitPaths } from "@/lib/indexnow";
import { buildPayloads } from "../scripts/indexnow/lib/submit.mjs";
import { KEY } from "../scripts/indexnow/config.mjs";

const NOW = Date.parse("2026-12-04T15:00:00Z");
const SITE = "https://studios.houseofsingh.com";

// Records what would be sent, and answers with the given status (or throws for a network error).
function stubSubmit(status: number | "network" = 202) {
  const sent: { urls: string[]; key?: string }[] = [];
  const submit = (async (urls: string[], options?: { key?: string }) => {
    sent.push({ urls, key: options?.key });
    if (status === "network") return [{ count: urls.length, status: 0, ok: false, message: "Could not reach IndexNow (TypeError)." }];
    return [{ count: urls.length, status, ok: status === 200 || status === 202, message: "" }];
  }) as unknown as Parameters<typeof submitPaths>[2] extends infer D ? D extends { submit?: infer S } ? S : never : never;
  return { sent, submit };
}

// Quiet logs, kept for the assertions.
const logs: string[] = [];
const original = { log: console.log, warn: console.warn, error: console.error };
for (const level of ["log", "warn", "error"] as const) console[level] = (...a: unknown[]) => { logs.push(`${level} ${a.join(" ")}`); };
afterEach(() => { logs.length = 0; delete process.env.INDEXNOW_KEY; });
process.on("exit", () => Object.assign(console, original));

test("a post: its article and /insights; a future post is skipped", () => {
  assert.deepEqual(indexNowPaths({ _type: "post", slug: "web-design-trends-2027", publishedAt: "2026-12-04T14:00:00Z" }, NOW), { paths: ["/insights/web-design-trends-2027", "/insights"] });
  assert.deepEqual(indexNowPaths({ _type: "post", slug: "later", publishedAt: "2026-12-05T14:00:00Z" }, NOW), { skip: "post publishedAt is in the future" });
  assert.ok("paths" in indexNowPaths({ _type: "post", slug: "no-date" }, NOW), "no publishedAt is not in the future");
  assert.ok("skip" in indexNowPaths({ _type: "post", publishedAt: "2026-12-01T00:00:00Z" }, NOW), "no slug");
});

test("a case study: its page and /work", () => {
  assert.deepEqual(indexNowPaths({ _type: "caseStudy", slug: "nivora" }, NOW), { paths: ["/work/nivora", "/work"] });
});

test("an initiative only when its programme page renders: parallel and commons, never foundry", () => {
  assert.deepEqual(indexNowPaths({ _type: "initiative", slug: "parallel", status: "live", hasPage: true }, NOW), { paths: ["/initiatives/parallel"] });
  assert.deepEqual(indexNowPaths({ _type: "initiative", slug: "commons", status: "live", hasPage: true }, NOW), { paths: ["/initiatives/commons"] });
  assert.ok("skip" in indexNowPaths({ _type: "initiative", slug: "foundry", status: "live", hasPage: true }, NOW), "foundry stays a 404");
  assert.ok("skip" in indexNowPaths({ _type: "initiative", slug: "parallel", status: "hidden", hasPage: true }, NOW), "hidden");
  assert.ok("skip" in indexNowPaths({ _type: "initiative", slug: "parallel", status: "live", hasPage: false }, NOW), "no page");
});

test("every other type has no page", () => {
  for (const type of ["sanity.imageAsset", "testimonial", "role", "siteSettings", "service", "networkMember"]) assert.ok("skip" in indexNowPaths({ _type: type, slug: "x" }, NOW), type);
  assert.ok("skip" in indexNowPaths(null, NOW));
});

test("the key comes from INDEXNOW_KEY; without it nothing is sent", async () => {
  const { sent, submit } = stubSubmit();
  assert.equal(await submitPaths(["/work"], "publish", { submit }), false);
  assert.equal(sent.length, 0);
  assert.ok(logs.some((l) => l.includes("INDEXNOW_KEY is not set")));
  process.env.INDEXNOW_KEY = KEY;
  assert.equal(await submitPaths(["/work"], "publish", { submit }), true);
  assert.deepEqual(sent[0], { urls: [`${SITE}/work`], key: KEY });
});

test("the payload: the site's host, the key and its file, from the shared script code", () => {
  const [p] = buildPayloads([`${SITE}/insights/x`], { key: KEY });
  assert.deepEqual(p, { host: "studios.houseofsingh.com", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: [`${SITE}/insights/x`] });
  assert.equal(readFileSync(`public/${KEY}.txt`, "utf8").trim(), KEY, "the key file Bing checks");
});

test("an IndexNow failure is logged and never thrown", async () => {
  process.env.INDEXNOW_KEY = KEY;
  for (const status of [403, 429, "network"] as const) {
    const { submit } = stubSubmit(status);
    assert.equal(await submitPaths(["/work"], "publish", { submit }), false);
  }
  assert.equal(logs.filter((l) => l.startsWith("error [indexnow] publish failed")).length, 3);
  const throwing = (async () => { throw new TypeError("boom"); }) as unknown as ReturnType<typeof stubSubmit>["submit"];
  assert.equal(await submitPaths(["/work"], "publish", { submit: throwing }), false);
});

test("on publish: creates and updates are looked up by id and submitted; deletes, drafts and other types are not", async () => {
  process.env.INDEXNOW_KEY = KEY;
  const docs: Record<string, object> = {
    p1: { _type: "post", slug: "web-design-trends-2027", publishedAt: "2026-12-04T14:00:00Z" },
    p2: { _type: "post", slug: "later", publishedAt: "2026-12-09T14:00:00Z" },
    c1: { _type: "caseStudy", slug: "nivora" },
    i1: { _type: "sanity.imageAsset" },
  };
  const looked: string[] = [];
  const fetchDoc = async (id: string) => { looked.push(id); return (docs[id] as never) ?? null; };
  const { sent, submit } = stubSubmit();
  const run = (id: string | null, op: string | null) => indexNowForDocument(id, op, { fetchDoc, submit, now: NOW });
  await run("p1", "update");
  await run("c1", "create");
  await run("p2", "update");
  await run("i1", "create");
  await run("p1", "delete");
  await run("drafts.p1", "update");
  await run(null, "update");
  assert.deepEqual(sent.map((s) => s.urls), [
    [`${SITE}/insights/web-design-trends-2027`, `${SITE}/insights`],
    [`${SITE}/work/nivora`, `${SITE}/work`],
  ]);
  assert.deepEqual(looked, ["p1", "c1", "p2", "i1"], "no lookup for a delete, a draft or no id");
  assert.ok(logs.some((l) => l.includes("skipped: post publishedAt is in the future")));
  // A failed lookup is logged, not thrown.
  await indexNowForDocument("p1", "update", { fetchDoc: async () => { throw new Error("down"); }, submit });
  assert.ok(logs.some((l) => l.includes("publish lookup failed")));
});

test("daily: every post published in the last 26 hours, and /insights once", async () => {
  process.env.INDEXNOW_KEY = KEY;
  assert.equal(RECENT_POSTS_HOURS, 26);
  let asked: [string, string] | null = null;
  const fetchPosts = async (since: string, now: string) => { asked = [since, now]; return [{ slug: "a" }, { slug: "b" }]; };
  const { sent, submit } = stubSubmit();
  assert.deepEqual(await indexNowRecentPosts({ fetchPosts, submit, now: NOW }), { submitted: 2 });
  assert.deepEqual(asked, ["2026-12-03T13:00:00.000Z", "2026-12-04T15:00:00.000Z"]);
  assert.deepEqual(sent[0].urls, [`${SITE}/insights/a`, `${SITE}/insights/b`, `${SITE}/insights`]);
});

test("daily: nothing to send, or Sanity down, never throws", async () => {
  process.env.INDEXNOW_KEY = KEY;
  const { sent, submit } = stubSubmit();
  assert.deepEqual(await indexNowRecentPosts({ fetchPosts: async () => [], submit, now: NOW }), { submitted: 0 });
  assert.deepEqual(await indexNowRecentPosts({ fetchPosts: async () => { throw new Error("down"); }, submit, now: NOW }), { submitted: 0 });
  assert.equal(sent.length, 0);
});

test("the daily run is scheduled once a day, about 9:30 in Toronto", () => {
  const crons = JSON.parse(readFileSync("vercel.json", "utf8")).crons;
  assert.deepEqual(crons, [{ path: "/api/cron/indexnow", schedule: "30 14 * * *" }], "14:30 UTC");
});
