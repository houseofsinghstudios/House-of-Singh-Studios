// The routes around IndexNow: the Sanity webhook hands the published document to after() only once the
// site is refreshed and the signature is valid, and still answers 200 if that fails; the daily cron runs
// only with Vercel's CRON_SECRET. next/cache and next/server's after() are stand ins (the tests run as
// CommonJS, so the routes are required after the stand ins are in place). Run with: npm run test
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";
import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";

function stand(name: string, exports: Record<string, unknown>) {
  const file = require.resolve(name);
  const mod = new Module(file);
  Object.assign(mod, { filename: file, loaded: true, exports: { __esModule: true, ...exports } });
  require.cache[file] = mod;
}
const scheduled: Array<() => unknown> = [];
let afterThrows = false;
stand("next/cache", { revalidatePath: () => {} });
stand("next/server", {
  after: (task: () => unknown) => {
    if (afterThrows) throw new Error("after() outside a request");
    scheduled.push(task);
  },
});
/* eslint-disable @typescript-eslint/no-require-imports */
const { POST }: typeof import("@/app/api/revalidate/route") = require("@/app/api/revalidate/route");
const { GET }: typeof import("@/app/api/cron/indexnow/route") = require("@/app/api/cron/indexnow/route");
const { client }: typeof import("@/lib/sanity/client") = require("@/lib/sanity/client");
/* eslint-enable @typescript-eslint/no-require-imports */

const SECRET = "test-secret";
const BODY = JSON.stringify({ _type: "post" });
function webhook(headers: Record<string, string> = {}, secret = SECRET) {
  const t = Date.now();
  const signature = createHmac("sha256", secret).update(`${t}.${BODY}`).digest("base64url");
  return new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "content-type": "application/json", "sanity-webhook-signature": `t=${t},v1=${signature}`, ...headers },
    body: BODY,
  }) as unknown as NextRequest;
}

const quiet = { log: console.log, warn: console.warn, error: console.error };
beforeEach(() => {
  process.env.SANITY_REVALIDATE_SECRET = SECRET;
  scheduled.length = 0;
  afterThrows = false;
  console.log = console.warn = console.error = () => {};
});
afterEach(() => {
  delete process.env.SANITY_REVALIDATE_SECRET;
  delete process.env.CRON_SECRET;
  Object.assign(console, quiet);
});

test("a valid publish with a document id hands IndexNow to after(), and still answers 200", async () => {
  const res = await POST(webhook({ "sanity-document-id": "abc", "sanity-operation": "update" }));
  assert.equal(res.status, 200);
  assert.equal(scheduled.length, 1);
});

test("no document id (the old deliveries, the existing tests): nothing scheduled", async () => {
  const res = await POST(webhook());
  assert.equal(res.status, 200);
  assert.equal(scheduled.length, 0);
});

test("a refused signature never reaches IndexNow", async () => {
  const res = await POST(webhook({ "sanity-document-id": "abc", "sanity-operation": "update" }, "another-secret"));
  assert.equal(res.status, 401);
  assert.equal(scheduled.length, 0);
});

test("if after() itself fails, the webhook still answers 200", async () => {
  afterThrows = true;
  const res = await POST(webhook({ "sanity-document-id": "abc", "sanity-operation": "update" }));
  assert.equal(res.status, 200);
});

const cron = (authorization?: string) =>
  new Request("http://localhost/api/cron/indexnow", { headers: authorization ? { authorization } : {} });

test("the daily run refuses without CRON_SECRET, or with a wrong one", async () => {
  assert.equal((await GET(cron("Bearer anything"))).status, 401, "no CRON_SECRET set");
  process.env.CRON_SECRET = "cron-secret";
  assert.equal((await GET(cron())).status, 401, "no header");
  assert.equal((await GET(cron("Bearer wrong"))).status, 401);
  assert.equal((await GET(cron("cron-secret"))).status, 401, "not a Bearer header");
});

test("with Vercel's CRON_SECRET it runs and answers 200, even when Sanity fails", async () => {
  process.env.CRON_SECRET = "cron-secret";
  const realWithConfig = client.withConfig;
  try {
    client.withConfig = (() => ({ fetch: async () => { throw new Error("Sanity down"); } })) as unknown as typeof client.withConfig;
    const res = await GET(cron("Bearer cron-secret"));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, windowHours: 26, submitted: 0 });
  } finally {
    client.withConfig = realWithConfig;
  }
});
