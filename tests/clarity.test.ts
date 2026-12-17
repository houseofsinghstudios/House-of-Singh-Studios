// Microsoft Clarity follows analytics consent: nothing without it, stops when it is withdrawn, starts
// again when it is given back. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { followClarity, isInternalBrowser, type ClarityWindow } from "@/lib/clarity";
import { readFileSync } from "node:fs";

function setup() {
  const w: ClarityWindow = {};
  let tags = 0;
  const load = () => { tags++; };
  const queued = () => (w.clarity?.q ?? []).map((c) => c[0]);
  return { w, load, tags: () => tags, queued };
}

test("without consent (a stricter region before any choice) nothing is loaded or queued", () => {
  const t = setup();
  followClarity("denied", t.w, t.load);
  assert.equal(t.tags(), 0);
  assert.equal(t.w.clarity, undefined, "no stub, so nothing can be queued or sent");
});

test("with consent: the stub, the granted signal, then the tag, once per page", () => {
  const t = setup();
  followClarity("granted", t.w, t.load);
  followClarity("granted", t.w, t.load);
  assert.equal(t.tags(), 1);
  assert.deepEqual(t.w.clarity!.q![0], ["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }]);
});

test("turning analytics off stops Clarity; on again starts it, without loading the tag twice", () => {
  const t = setup();
  followClarity("granted", t.w, t.load);
  followClarity("denied", t.w, t.load);
  followClarity("denied", t.w, t.load);
  followClarity("granted", t.w, t.load);
  assert.deepEqual(t.queued(), ["consentv2", "stop", "consentv2", "start"]);
  assert.equal(t.tags(), 1);
});

test("consent given later on the page, after a stricter region default: Clarity starts then", () => {
  const t = setup();
  followClarity("denied", t.w, t.load);
  assert.equal(t.tags(), 0);
  followClarity("granted", t.w, t.load);
  assert.equal(t.tags(), 1);
  assert.deepEqual(t.queued(), ["consentv2"]);
});

// The studio's own browsers (16 Dec 2026): tagged traffic_type "internal" once Clarity runs, never before
// consent, once per page.
test("an internal browser: traffic_type internal once Clarity runs, nothing without consent", () => {
  const t = setup();
  followClarity("denied", t.w, t.load, true);
  assert.equal(t.w.clarity, undefined, "nothing before consent");
  followClarity("granted", t.w, t.load, true);
  followClarity("granted", t.w, t.load, true);
  assert.deepEqual(t.w.clarity!.q, [["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }], ["set", "traffic_type", "internal"]]);
  // Stopped and started again on the same page: not set a second time.
  followClarity("denied", t.w, t.load, true);
  followClarity("granted", t.w, t.load, true);
  assert.equal(t.w.clarity!.q!.filter((c) => c[0] === "set").length, 1);
});

test("a visitor's browser: no custom tag", () => {
  const t = setup();
  followClarity("granted", t.w, t.load);
  followClarity("granted", t.w, t.load, false);
  assert.deepEqual(t.queued(), ["consentv2"]);
});

test("internal comes from the analytics helper's flag: the address decides, else the stored hos-internal", () => {
  const store = (v: string | null) => ({ getItem: (k: string) => (k === "hos-internal" ? v : null) });
  assert.equal(isInternalBrowser("", store("1")), true);
  assert.equal(isInternalBrowser("", store(null)), false);
  assert.equal(isInternalBrowser("?hos_internal=1", store(null)), true);
  assert.equal(isInternalBrowser("?hos_internal=0", store("1")), false);
  assert.equal(isInternalBrowser("", { getItem: () => { throw new Error("blocked"); } }), false);
  assert.equal(isInternalBrowser("", null), false);
  const component = readFileSync("src/components/MicrosoftClarity.tsx", "utf8");
  assert.match(component, /const internal = isInternalBrowser\(window\.location\.search, localStore\(\)\);/);
  assert.match(component, /followClarity\(state, w, loadTag, internal\)/);
});
