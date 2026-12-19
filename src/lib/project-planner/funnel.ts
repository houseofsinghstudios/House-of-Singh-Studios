// The Project Planner's funnel in Google Analytics: how far visitors get, question by question. Each
// builder returns the event's name, the key trackOnce (src/lib/analytics.ts) counts it under and its
// parameters; ProjectPlanner sends them. Google Analytics only: nothing here goes to n8n.
//
// Anonymous by design: numbers, the five step ids, how the planner opened, the entry placement and the
// main service id. Never a name, an email, a company, a note or any other free text.
// Guard: tests/planner-funnel.test.ts.

import { isAllowed, trackOnce, type EventParams } from "@/lib/analytics";
import { ANALYTICS_CONSENT_EVENT } from "@/lib/constants/consent";
import type { ServiceId, StepId } from "./types";

export type FunnelStep = StepId;

export interface FunnelEvent {
  event: string;
  // trackOnce's id: a page load for planner_view, a brief (and a step) for the rest, so going Back and
  // forward never counts twice and Start again counts a new run.
  key: string;
  params: EventParams;
}

// How the planner opened: question 1, or question 2 when services came with the link; "home_sheet" when
// it runs in the homepage (04) Start sheet (since 19 Dec 2026, set by SheetPlanner, never by openedOn).
// "intro" stays in the type so older Google Analytics data still reads; it no longer occurs since Dec
// 2026, when every entry began to open on question 1.
export type OpenedOn = "intro" | "step_1" | "step_2" | "home_sheet";
export function openedOn(screen: "intro" | "step", stepIndex: number): Exclude<OpenedOn, "home_sheet"> {
  if (screen === "intro") return "intro";
  return stepIndex >= 1 ? "step_2" : "step_1";
}

// Once per page load: where the visit came from, how many services were chosen before arriving, and
// where the planner opened.
export function plannerView(loadId: string, entryPlacement: string, preselected: number, opened: OpenedOn): FunnelEvent {
  return { event: "planner_view", key: loadId, params: { entry_placement: entryPlacement, preselected_count: preselected, opened_on: opened } };
}

// A question on screen: its place in this run (1 based), its id and how many questions this run has
// (5, or 4 when the visitor is unsure and Priorities is skipped).
export function stepView(briefId: string, steps: readonly FunnelStep[], index: number): FunnelEvent {
  const step = steps[index];
  return { event: "planner_step_view", key: `${briefId}:${step}`, params: { step_number: index + 1, step_id: step, total_steps: steps.length } };
}

// Continue past a question.
export function stepAnswer(briefId: string, steps: readonly FunnelStep[], index: number): FunnelEvent {
  const step = steps[index];
  return { event: "planner_step_answer", key: `${briefId}:${step}`, params: { step_number: index + 1, step_id: step } };
}

// The finished brief, the first time it shows, with the main service's id.
export function briefView(briefId: string, primary: ServiceId): FunnelEvent {
  return { event: "planner_brief_view", key: briefId, params: { primary_service: primary } };
}

// "Choose a time for your call", with the main service's id.
export function callClick(briefId: string, primary: ServiceId): FunnelEvent {
  return { event: "planner_call_click", key: briefId, params: { primary_service: primary } };
}

// "Rather talk now? Book a discovery call" under a question: which question the visitor left from.
// Once per brief and question.
export function skipToCall(briefId: string, step: FunnelStep): FunnelEvent {
  return { event: "planner_skip_to_call", key: `${briefId}:${step}`, params: { step_id: step } };
}

// The send form opens ("Send my brief").
export function sendOpen(briefId: string): FunnelEvent {
  return { event: "planner_send_open", key: briefId, params: {} };
}

const WAIT_STEP_MS = 250;
const WAIT_MAX_MS = 10_000;
const QUEUE_MAX = 20;

// The sender. planner_view and a begin link's first question fire as the page mounts, before the
// tracker has read the visitor's consent (an asynchronous region check), and trackOnce sends nothing
// until analytics are allowed. So an event that comes too early waits here, and the queue goes, in
// order, once they are allowed: checked every 250ms for 10s after the page loads, and again whenever
// the visitor changes their consent. Without consent nothing is ever sent. trackOnce still counts
// each event once.
export function funnelSender(send: typeof trackOnce = trackOnce, allowed: () => boolean = isAllowed) {
  const queue: FunnelEvent[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;
  let listening = false;
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = undefined;
  };
  const flush = () => {
    if (!allowed()) return;
    stop();
    for (const e of queue.splice(0)) send(e.event, e.key, e.params);
  };
  const wait = () => {
    if (!listening && typeof window !== "undefined" && window.addEventListener) {
      // After the tracker's own listener has opened (or closed) the gate.
      window.addEventListener(ANALYTICS_CONSENT_EVENT, () => setTimeout(flush));
      listening = true;
    }
    if (timer) return;
    const started = Date.now();
    timer = setInterval(() => {
      flush();
      if (Date.now() - started >= WAIT_MAX_MS) stop();
    }, WAIT_STEP_MS);
  };
  return (e: FunnelEvent) => {
    if (!queue.length && allowed()) {
      send(e.event, e.key, e.params);
      return;
    }
    if (queue.length >= QUEUE_MAX) queue.shift();
    queue.push(e);
    wait();
  };
}
