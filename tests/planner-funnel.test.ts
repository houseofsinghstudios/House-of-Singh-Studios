// The Project Planner funnel in Google Analytics (src/lib/project-planner/funnel.ts): which event
// fires when, once per brief (trackOnce), with anonymous parameters only, and nothing new to n8n.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { briefView, callClick, funnelSender, openedOn, plannerView, sendOpen, skipToCall, stepAnswer, stepView, type FunnelEvent, type FunnelStep } from "@/lib/project-planner/funnel";
import { setAllowed, trackOnce } from "@/lib/analytics";
import { ENTRY_PLACEMENTS } from "@/lib/project-planner/start-links";
import { SERVICE_IDS } from "@/lib/project-planner/types";

// A stand in gtag that records every event.
const sent: { event: string; params: Record<string, unknown> }[] = [];
Object.assign(globalThis, {
  window: { gtag: (kind: string, event: string, params: Record<string, unknown>) => kind === "event" && sent.push({ event, params }), location: { hostname: "studios.houseofsingh.com" } },
  document: { set cookie(_: string) {} },
});
const memoryStore = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const code = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const FIVE: FunnelStep[] = ["needs", "start", "goal", "priorities", "timing"];
const UNSURE: FunnelStep[] = ["needs", "start", "goal", "timing"];

test("planner_view: where the visit came from, services chosen before arriving, where it opened", () => {
  assert.equal(openedOn("intro", 0), "intro");
  assert.equal(openedOn("step", 0), "step_1", "?begin=1");
  assert.equal(openedOn("step", 1), "step_2", "?begin=1 with services chosen");
  assert.deepEqual(plannerView("load-1", "home_start", 2, "step_2"), {
    event: "planner_view",
    key: "load-1",
    params: { entry_placement: "home_start", preselected_count: 2, opened_on: "step_2" },
  });
});

test("step view and answer: the question's place in this run, its id and the run's length", () => {
  assert.deepEqual(stepView("b1", FIVE, 0), { event: "planner_step_view", key: "b1:needs", params: { step_number: 1, step_id: "needs", total_steps: 5 } });
  assert.deepEqual(stepView("b1", FIVE, 4).params, { step_number: 5, step_id: "timing", total_steps: 5 });
  // Unsure skips Priorities: Timing is step 4 of 4.
  assert.deepEqual(stepView("b1", UNSURE, 3).params, { step_number: 4, step_id: "timing", total_steps: 4 });
  assert.deepEqual(stepAnswer("b1", FIVE, 2), { event: "planner_step_answer", key: "b1:goal", params: { step_number: 3, step_id: "goal" } });
});

test("brief view, call click and send open: once per brief; the first two carry the main service id", () => {
  assert.deepEqual(briefView("b1", "identity"), { event: "planner_brief_view", key: "b1", params: { primary_service: "identity" } });
  assert.deepEqual(callClick("b1", "website"), { event: "planner_call_click", key: "b1", params: { primary_service: "website" } });
  assert.deepEqual(sendOpen("b1"), { event: "planner_send_open", key: "b1", params: {} });
});

test("skip to call: which question the visitor left from, once per brief and question", () => {
  assert.deepEqual(skipToCall("b1", "goal"), { event: "planner_skip_to_call", key: "b1:goal", params: { step_id: "goal" } });
});

test("anonymous only: every parameter is on the allow list, with fixed values", () => {
  const ALLOWED: Record<string, (v: unknown) => boolean> = {
    entry_placement: (v) => v === "direct" || (ENTRY_PLACEMENTS as readonly string[]).includes(v as string),
    preselected_count: (v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 3,
    opened_on: (v) => ["intro", "step_1", "step_2"].includes(v as string),
    step_number: (v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5,
    step_id: (v) => (FIVE as string[]).includes(v as string),
    total_steps: (v) => v === 4 || v === 5,
    primary_service: (v) => (SERVICE_IDS as readonly string[]).includes(v as string),
  };
  const events: FunnelEvent[] = [
    ...ENTRY_PLACEMENTS.map((p) => plannerView("l", p, 1, "intro")),
    plannerView("l", "direct", 0, "step_1"),
    ...FIVE.map((_, i) => stepView("b", FIVE, i)),
    ...UNSURE.map((_, i) => stepAnswer("b", UNSURE, i)),
    ...SERVICE_IDS.flatMap((id) => [briefView("b", id), callClick("b", id)]),
    sendOpen("b"),
    ...FIVE.map((step) => skipToCall("b", step)),
  ];
  for (const e of events) {
    assert.match(e.event, /^planner_(view|step_view|step_answer|brief_view|call_click|send_open|skip_to_call)$/);
    for (const [key, value] of Object.entries(e.params)) {
      assert.ok(ALLOWED[key], `${e.event}: ${key} is not on the allow list`);
      assert.ok(ALLOWED[key](value), `${e.event}: ${key}=${String(value)} is not a fixed value`);
    }
  }
  // The planner never hands the funnel anything from the send form or the optional questions.
  const planner = code("src/components/project-planner/use-planner-flow.ts");
  for (const call of planner.match(/sendFunnel\([^;]*\);/g) ?? []) assert.doesNotMatch(call, /contact|optional|heard|email|name|note|company/i, call);
});

test("once per brief: Back and forward count each question once; Start again counts a new run", () => {
  setAllowed(true);
  sent.length = 0;
  const store = memoryStore();
  const send = (e: FunnelEvent) => trackOnce(e.event, e.key, e.params, store);
  // Question 1, on to 2, Back to 1, forward to 2 again.
  send(stepView("brief-a", FIVE, 0));
  send(stepAnswer("brief-a", FIVE, 0));
  send(stepView("brief-a", FIVE, 1));
  send(stepView("brief-a", FIVE, 0));
  send(stepAnswer("brief-a", FIVE, 0));
  send(stepView("brief-a", FIVE, 1));
  send(briefView("brief-a", "identity"));
  send(briefView("brief-a", "identity"));
  assert.deepEqual(sent.map((s) => s.event), ["planner_step_view", "planner_step_answer", "planner_step_view", "planner_brief_view"]);
  // Start again: a new brief id, a new run.
  send(stepView("brief-b", FIVE, 0));
  assert.equal(sent.at(-1)?.event, "planner_step_view");
  assert.equal(sent.length, 5);
  // Without consent nothing is sent and nothing is marked as sent.
  setAllowed(false);
  assert.equal(send(stepView("brief-c", FIVE, 0)), false);
  setAllowed(true);
  assert.equal(send(stepView("brief-c", FIVE, 0)), true);
});

test("before consent is read: early events wait, then go in order, once each; never without consent", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "Date"] });
  let open = false;
  const store = memoryStore();
  const log: string[] = [];
  const send = funnelSender((event, id, params) => {
    const ok = trackOnce(event, id, params, store);
    if (ok) log.push(`${event}:${id}`);
    return ok;
  }, () => open);
  setAllowed(true);
  // The page mounts (React runs the effects twice in development): nothing goes yet.
  send(plannerView("load-9", "home_start", 2, "step_2"));
  send(plannerView("load-9", "home_start", 2, "step_2"));
  send(stepView("brief-9", FIVE, 1));
  t.mock.timers.tick(1000);
  assert.deepEqual(log, []);
  // The tracker reads consent: the queue goes in order, each once; later events go straight away.
  open = true;
  t.mock.timers.tick(250);
  send(stepAnswer("brief-9", FIVE, 1));
  assert.deepEqual(log, ["planner_view:load-9", "planner_step_view:brief-9:start", "planner_step_answer:brief-9:start"]);
  // Without consent nothing is sent, and the wait stops after ten seconds.
  open = false;
  const tried: string[] = [];
  const quiet = funnelSender((event, id, params) => (tried.push(event), trackOnce(event, id, params, memoryStore())), () => open);
  quiet(plannerView("load-10", "direct", 0, "intro"));
  t.mock.timers.tick(10_250);
  open = true;
  t.mock.timers.tick(1000);
  assert.deepEqual(tried, [], "the wait has ended; a consent change would send it");
});

test("wiring: each event in its place; the lead and the four n8n events unchanged; nothing new to n8n", () => {
  const planner = code("src/components/project-planner/use-planner-flow.ts");
  assert.match(planner, /const from = placement \?\? parsePlacement\(new URLSearchParams\(window\.location\.search\)\.get\("from"\)\);\s*sendFunnel\(plannerView\(loadId\.current, from, preselected, opened \?\? openedOn\(opening\.screen, opening\.stepIndex\)\)\);/);
  assert.match(planner, /if \(screen !== "step" \|\| !s\) return;\s*sendFunnel\(stepView\(/);
  // The brief's started event first (the first Continue counts as starting it), then the step event.
  assert.match(planner, /function continueFrom\(\) \{\s*sendStarted\(\);\s*if \(session\.current\) sendFunnel\(stepAnswer\(/);
  assert.match(planner, /void sendEvent\(s, \{ event: "viewed", answers \}\);\s*sendFunnel\(briefView\(s\.briefId, answers\.primary\)\);/);
  assert.match(planner, /sendFunnel\(callClick\(session\.current\.briefId, answers\.primary\)\)/);
  assert.match(planner, /sendFunnel\(sendOpen\(session\.current\.briefId\)\);\s*setShowSend\(true\);/);
  // The session exists before the first step view: the session effect comes first.
  assert.ok(planner.indexOf("if (begin) sendStarted();\n  }, [begin, placement]);") < planner.indexOf("sendFunnel(stepView("));
  // Protected: generate_lead and the n8n events are as they were.
  assert.match(planner, /trackOnce\("generate_lead", session\.current\.briefId, leadParams\("project_planner", answers\.primary, session\.current\.attribution\.referralCode\)\)/);
  assert.deepEqual((planner.match(/sendEvent\([^,]+, \{ event: "(\w+)"/g) ?? []).map((m) => m.match(/"(\w+)"/)![1]), ["started", "viewed", "call_clicked", "sent"]);
  // The funnel only builds events: no network, no n8n.
  const funnel = code("src/lib/project-planner/funnel.ts");
  assert.doesNotMatch(funnel, /fetch|sendEvent|n8n|api\//);
});
