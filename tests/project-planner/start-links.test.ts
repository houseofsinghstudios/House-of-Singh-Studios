// Links into the Project Planner (?service=, ?from=). Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTRY_PLACEMENTS, parsePlacement, parseService, plannerOpening, startHref } from "@/lib/project-planner/start-links";
import { buildPayload, parseEvent } from "@/lib/project-planner/events-server";
import { SERVICE_IDS } from "@/lib/project-planner/types";

test("service: a single known code still works, anything else is no preselection", () => {
  for (const s of SERVICE_IDS) assert.deepEqual(parseService(s), [s]);
  for (const bad of [undefined, null, "", "Website", "web", "identity ", "print", 3]) assert.deepEqual(parseService(bad), [], String(bad));
  assert.deepEqual(parseService(["video", "photo"]), ["video"], "the first of repeated parameters");
});

test("service: up to three known codes, comma separated, in order; unknown and repeated ones ignored", () => {
  assert.deepEqual(parseService("identity,website"), ["identity", "website"]);
  assert.deepEqual(parseService("website,identity,photo"), ["website", "identity", "photo"]);
  assert.deepEqual(parseService("identity,website,photo,video"), ["identity", "website", "photo"], "three at most");
  assert.deepEqual(parseService("identity,print,web,website"), ["identity", "website"], "unknown ids ignored");
  assert.deepEqual(parseService("identity,identity,website"), ["identity", "website"], "repeats ignored");
  assert.deepEqual(parseService("unsure"), ["unsure"], "unsure alone");
  assert.deepEqual(parseService("unsure,website"), ["website"], "unsure never sits beside a named service");
  assert.deepEqual(parseService(",,"), []);
});

test("opening: every entry opens on question 01, or on question 02 when services came with it; never an intro", () => {
  assert.deepEqual(plannerOpening(["identity", "website"]), { screen: "step", stepIndex: 1, draft: { needs: ["identity", "website"], primary: "identity" } });
  assert.deepEqual(plannerOpening([]), { screen: "step", stepIndex: 0, draft: { needs: [] } }, "no services: question 01");
  assert.deepEqual(plannerOpening(["video"]), { screen: "step", stepIndex: 1, draft: { needs: ["video"], primary: "video" } }, "one service: question 02 too");
  // Every kind of ?service=. An older link's ?begin=1 is not read, so it opens in the same place.
  for (const service of [undefined, "", "identity", "identity,website", "website,photo,video,strategy", "unsure", "unsure,website", "nope"]) {
    const services = parseService(service);
    const open = plannerOpening(services);
    assert.equal(open.screen, "step", String(service));
    assert.equal(open.stepIndex, services.length ? 1 : 0, String(service));
  }
  // As the homepage (04) Start sends it: /start?service=identity,website opens on question 02.
  const open = plannerOpening(parseService("identity,website"));
  assert.equal(open.stepIndex, 1);
  assert.equal(open.draft.primary, "identity");
});

test("placement: every name on the list is known, anything else is direct, the retired homepage band included", () => {
  for (const p of ENTRY_PLACEMENTS) assert.equal(parsePlacement(p), p);
  for (const bad of [undefined, "", "home", "home_band_chip", "home_band_button", "Home_Start", "evil", ["x"]]) assert.equal(parsePlacement(bad), "direct", String(bad));
  assert.equal(startHref("contact"), "/start?from=contact");
});

test("the n8n payload records a known placement as entryPlacement, and a retired one as direct", () => {
  for (const [sent, recorded] of [["home_start", "home_start"], ["home_band_chip", "direct"], ["home_band_button", "direct"]]) {
    const attribution = { source: "", medium: "", campaign: "", landingPage: "/start", entryPlacement: sent, referrer: "https://studios.houseofsingh.com/" };
    const e = parseEvent({ event: "started", briefId: "3f1c2b6e-8a4d-4c1e-9b7a-2d5e6f708192", attribution });
    assert.ok(typeof e !== "string");
    const p = buildPayload(e, "2026-10-21T12:00:00.000Z") as { attribution: { entryPlacement: string } };
    assert.equal(p.attribution.entryPlacement, recorded, sent);
  }
});
