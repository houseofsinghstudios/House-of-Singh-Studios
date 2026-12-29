"use client";
// The Project Planner's one flow, shared by /start (ProjectPlanner) and the homepage (04) Start sheet
// (SheetPlanner, since 19 Dec 2026): the draft, the questions in order, the brief, the brief id, the four
// n8n events and the Google Analytics funnel. A client hook: it holds the draft in memory only (never
// stored in the browser) and recomputes the brief as answers change, from the same rule based engine
// the server uses. Each layout only draws it.
//
// The started event, once per brief: on mount when a press by the visitor mounted the flow (begin: the
// sheet's "Plan your project"), otherwise with the first answer or Continue. A page load never counts
// (/start passes begin false), so a visit that only looks, a bot included, adds no row to Project Briefs.

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { buildBrief, plannerSteps, isStepAnswered, validateAnswers, withNeeds, withPrimary, type Draft } from "@/lib/project-planner/engine";
import { bookingUrl } from "@/lib/project-planner/links";
import { parsePlacement, type EntryPlacement } from "@/lib/project-planner/start-links";
import { briefView, callClick, funnelSender, openedOn, plannerView, sendOpen, skipToCall, stepAnswer, stepView, type OpenedOn } from "@/lib/project-planner/funnel";
import { FLOW } from "@/lib/project-planner/content";
import type { ActionId, Optional, ServiceId, StepId } from "@/lib/project-planner/types";
import { sendEvent, startSession, type Contact, type Heard, type Session } from "./events";
import { leadParams, submissionId, trackOnce } from "@/lib/analytics";
import { sessionStore } from "@/lib/campaign";
import { readLeadSource } from "@/lib/lead-source";

export type Screen = "step" | "brief";

export interface FlowConfig {
  opening: { screen: "step"; stepIndex: number; draft: Draft };
  // The services chosen before the planner opened (?service= or the sheet's chips).
  preselected: number;
  // A press by the visitor mounted the flow, so the started event goes on mount. Never for a page load.
  begin: boolean;
  // Where the brief began; without it, read from ?from= (parsePlacement).
  placement?: EntryPlacement;
  // How the planner opened, for planner_view; without it, from the opening (openedOn).
  opened?: OpenedOn;
  // planner_view counts once per page load under this id; without it, one per mount.
  loadId?: string;
  // The layout's root element, owned by the layout (a ref never travels inside the returned object).
  rootRef: RefObject<HTMLDivElement | null>;
  // After every screen change: bring the new question or the brief into view.
  reveal: (root: HTMLElement | null) => void;
}

// A funnel event to Google Analytics, once for its key (trackOnce); one that comes before the
// tracker has read the visitor's consent waits until it has (funnelSender).
const sendFunnel = funnelSender();

export function usePlannerFlow({ opening, preselected, begin, placement, opened, loadId: givenLoadId, rootRef, reveal }: FlowConfig) {
  const [screen, setScreen] = useState<Screen>(opening.screen);
  const [stepIndex, setStepIndex] = useState(opening.stepIndex);
  const [draft, setDraft] = useState<Draft>(opening.draft);
  const [optional, setOptional] = useState<Optional>({});
  const [editing, setEditing] = useState(false);
  // Set on the first screen change and kept: from then on each new screen fades in.
  const [moved, setMoved] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [briefId, setBriefId] = useState("");
  const session = useRef<Session | null>(null);
  // Whether this brief's started event has gone (once per brief).
  const startSent = useRef(false);
  const viewedFor = useRef<string | null>(null);
  // This page load's id for planner_view: once per load, even when React runs the effect twice.
  const loadId = useRef(givenLoadId ?? "");

  const steps = plannerSteps(draft);
  const valid = useMemo(() => validateAnswers(draft), [draft]);
  const answers = valid.ok ? valid.answers : null;
  const brief = useMemo(() => (answers ? buildBrief(answers) : null), [answers]);
  const bookingHref = brief && answers ? bookingUrl(briefId, brief, answers) : "";

  function go(next: Screen, index = stepIndex) {
    setMoved(true);
    setScreen(next);
    setStepIndex(index);
    requestAnimationFrame(() => reveal(rootRef.current));
  }

  function sendStarted() {
    if (startSent.current || !session.current) return;
    startSent.current = true;
    void sendEvent(session.current, { event: "started" });
  }

  // The brief's id exists from the first screen, so the funnel can count each question shown.
  useEffect(() => {
    if (session.current) return;
    session.current = startSession(placement);
    if (begin) sendStarted();
  }, [begin, placement]);

  // planner_view: where the visit came from, the services chosen before the planner opened, where it opened.
  useEffect(() => {
    loadId.current ||= submissionId();
    const from = placement ?? parsePlacement(new URLSearchParams(window.location.search).get("from"));
    sendFunnel(plannerView(loadId.current, from, preselected, opened ?? openedOn(opening.screen, opening.stepIndex)));
  }, [placement, preselected, opened, opening]);

  // planner_step_view: each question as it shows, once per brief (declared after the session effect,
  // so the session exists by now).
  const stepKey = steps.join(",");
  useEffect(() => {
    const s = session.current;
    if (screen !== "step" || !s) return;
    sendFunnel(stepView(s.briefId, stepKey.split(",") as StepId[], stepIndex));
  }, [screen, stepIndex, stepKey]);

  function showBrief() {
    if (session.current) setBriefId(session.current.briefId);
    go("brief");
  }

  function announce() {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(FLOW.updated));
  }

  function continueFrom() {
    sendStarted();
    if (session.current) sendFunnel(stepAnswer(session.current.briefId, steps, stepIndex));
    const firstMissing = steps.findIndex((s, i) => i > stepIndex && !isStepAnswered(s, draft));
    if (editing && answers && firstMissing === -1) {
      setEditing(false);
      showBrief();
      announce();
    } else if (stepIndex === steps.length - 1) {
      if (answers) showBrief();
    } else {
      go("step", stepIndex + 1);
    }
  }

  // The first time the finished brief appears for this brief id, record it (no contact details).
  useEffect(() => {
    const s = session.current;
    if (screen !== "brief" || !answers || !s || viewedFor.current === s.briefId) return;
    viewedFor.current = s.briefId;
    void sendEvent(s, { event: "viewed", answers });
    sendFunnel(briefView(s.briefId, answers.primary));
  }, [screen, answers]);

  useEffect(() => {
    if (screen === "brief") rootRef.current?.querySelector<HTMLElement>(".pp-headline")?.focus({ preventScroll: true });
  }, [screen, rootRef]);

  function onAction(action: ActionId) {
    if (action === "book") {
      if (session.current) void sendEvent(session.current, { event: "call_clicked" });
      if (session.current && answers) sendFunnel(callClick(session.current.briefId, answers.primary));
      return;
    }
    if (session.current) sendFunnel(sendOpen(session.current.briefId));
    setShowSend(true);
    requestAnimationFrame(() => document.getElementById("pp-send-heading")?.focus());
  }

  // "Rather talk now? Book a discovery call" under a question (the site wide discovery_call_click
  // goes on its own). Nothing to n8n: no brief exists yet.
  function onTalk() {
    if (session.current) sendFunnel(skipToCall(session.current.briefId, steps[stepIndex]));
  }

  async function onSend(contact: Contact, honeypot: string, heard: Heard): Promise<boolean> {
    if (!session.current || !answers) return false;
    // The brief goes with where this session began (session only).
    const ok = await sendEvent(session.current, { event: "sent", answers, optional, contact, honeypot, ...heard, leadSource: readLeadSource(sessionStore()) });
    // Only once the server has accepted the brief, and never for the bot trap. No contact details.
    // Once per brief: sending the same brief again is never a second lead.
    if (ok && !honeypot) trackOnce("generate_lead", session.current.briefId, leadParams("project_planner", answers.primary, session.current.attribution.referralCode));
    return ok;
  }

  // A new brief: a new id, back to question 1; its started event goes with its first answer.
  function startAgain() {
    setDraft({ needs: [] });
    setOptional({});
    setShowSend(false);
    setEditing(false);
    session.current = startSession(placement);
    startSent.current = false;
    viewedFor.current = null;
    go("step", 0);
  }

  // An answer on any question counts as starting the brief.
  function answer(update: (d: Draft) => Draft) {
    sendStarted();
    setDraft(update);
  }
  const onNeeds = (needs: ServiceId[]) => answer((d) => withNeeds(d, needs));
  const onPrimary = (p: ServiceId) => answer((d) => withPrimary(d, p));
  const onChange = (patch: Partial<Draft>) => answer((d) => ({ ...d, ...patch }));
  const back = stepIndex === 0 ? undefined : () => go("step", stepIndex - 1);
  // Editing from the brief: back to a question; Continue returns to the brief once all are answered.
  const editStep = (index: number) => {
    setEditing(true);
    go("step", index);
  };

  return {
    screen, stepIndex, steps, draft, answers, brief, bookingHref, optional, showSend, moved, announcement,
    onNeeds, onPrimary, onChange, continueFrom, back, onTalk, onAction, onSend, startAgain, editStep,
    onOptional: (patch: Optional) => setOptional((o) => ({ ...o, ...patch })),
  };
}

export type PlannerFlow = ReturnType<typeof usePlannerFlow>;
