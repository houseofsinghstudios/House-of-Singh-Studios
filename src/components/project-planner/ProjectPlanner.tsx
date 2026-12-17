"use client";
// The Project Planner flow: five questions (four when unsure), then the brief. Every entry opens on
// question 1, or on question 2 when services came with the link; there is no intro screen (Dec 2026).
// Client component: it holds the draft in memory only (never stored in the browser), recomputes the
// brief as answers change and sends the four events. The brief comes from the same rule based
// engine the server uses. No AI is involved, and nothing is sent until the visitor starts: the started
// event goes with the first answer or Continue, or on load for a ?begin=1 link, as when the intro's button
// started a brief.
// Google Analytics also sees the funnel (src/lib/project-planner/funnel.ts): the planner's view, each
// question shown and answered, the brief, the call click and the send form, once per brief through
// trackOnce, anonymous, and never to n8n.
// The first screen paints at once, with no fade, so the page's largest text (the LCP) is drawn with
// the first paint; data-moved on the root, set on the first screen change, lets every later screen
// fade in as before (site audit S-11, planner.css).

import { useEffect, useMemo, useRef, useState } from "react";
import { buildBrief, validateAnswers, withNeeds, withPrimary, type Draft } from "@/lib/project-planner/engine";
import { bookingUrl } from "@/lib/project-planner/links";
import { parsePlacement, plannerOpening } from "@/lib/project-planner/start-links";
import { briefView, callClick, funnelSender, openedOn, plannerView, sendOpen, skipToCall, stepAnswer, stepView } from "@/lib/project-planner/funnel";
import { FLOW, INTRO } from "@/lib/project-planner/content";
import type { ActionId, Optional, ServiceId } from "@/lib/project-planner/types";
import PlannerStep, { type StepKey } from "./PlannerStep";
import PlannerBrief, { type CaseStudyLink } from "./PlannerBrief";
import PlannerSendForm from "./PlannerSendForm";
import { sendEvent, startSession, type Contact, type Heard, type Session } from "./events";
import { leadParams, submissionId, trackOnce } from "@/lib/analytics";
import { sessionStore } from "@/lib/campaign";
import { readLeadSource } from "@/lib/lead-source";
import "./planner.css";

interface Props {
  related: CaseStudyLink[];
  // ?service=: up to three services, preselected in order; the first is the main focus.
  initialServices: ServiceId[];
  // ?begin=1: the link itself started the brief, so the started event goes on load.
  begin?: boolean;
}

type Screen = "step" | "brief";

// A funnel event to Google Analytics, once for its key (trackOnce); one that comes before the
// tracker has read the visitor's consent waits until it has (funnelSender).
const sendFunnel = funnelSender();

const stepsFor = (d: Draft): StepKey[] => ["needs", "start", "goal", ...(d.needs.includes("unsure") ? [] : (["priorities"] as StepKey[])), "timing"];

function scrollToTop(el: HTMLElement | null) {
  if (!el || el.getBoundingClientRect().top >= 0) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -96, immediate: true });
  else el.scrollIntoView({ block: "start" });
}

export default function ProjectPlanner({ related, initialServices, begin = false }: Props) {
  const [opening] = useState(() => plannerOpening(initialServices));
  const [screen, setScreen] = useState<Screen>(opening.screen);
  const [stepIndex, setStepIndex] = useState(opening.stepIndex);
  const [draft, setDraft] = useState<Draft>(opening.draft);
  const [optional, setOptional] = useState<Optional>({});
  const [editing, setEditing] = useState(false);
  // Set on the first screen change and kept: from then on each new screen fades in (planner.css).
  const [moved, setMoved] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [briefId, setBriefId] = useState("");
  const session = useRef<Session | null>(null);
  // Whether this brief's started event has gone (once per brief).
  const startSent = useRef(false);
  const viewedFor = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // This page load's id for planner_view: once per load, even when React runs the effect twice.
  const loadId = useRef("");

  const steps = stepsFor(draft);
  const valid = useMemo(() => validateAnswers(draft), [draft]);
  const answers = valid.ok ? valid.answers : null;
  const brief = useMemo(() => (answers ? buildBrief(answers) : null), [answers]);

  function go(next: Screen, index = stepIndex) {
    setMoved(true);
    setScreen(next);
    setStepIndex(index);
    requestAnimationFrame(() => scrollToTop(rootRef.current));
  }

  // The started event, once per brief: on load for a ?begin=1 link, otherwise with the first answer or
  // Continue, the tap that replaced the intro's button. So n8n gets no row for a visit that only looks.
  function sendStarted() {
    if (startSent.current || !session.current) return;
    startSent.current = true;
    void sendEvent(session.current, { event: "started" });
  }

  // The brief's id exists from the first screen, so the funnel can count each question shown.
  useEffect(() => {
    if (session.current) return;
    session.current = startSession();
    if (begin) sendStarted();
  }, [begin]);

  // planner_view: where the visit came from, the services chosen before arriving, where it opened.
  useEffect(() => {
    loadId.current ||= submissionId();
    const placement = parsePlacement(new URLSearchParams(window.location.search).get("from"));
    sendFunnel(plannerView(loadId.current, placement, initialServices.length, openedOn(opening.screen, opening.stepIndex)));
  }, [initialServices, opening]);

  // planner_step_view: each question as it shows, once per brief (declared after the session effect,
  // so the session exists by now).
  const stepKey = steps.join(",");
  useEffect(() => {
    const s = session.current;
    if (screen !== "step" || !s) return;
    sendFunnel(stepView(s.briefId, stepKey.split(",") as StepKey[], stepIndex));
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
    const firstMissing = steps.findIndex((s, i) => i > stepIndex && !isAnswered(s, draft));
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
  }, [screen]);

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
    session.current = startSession();
    startSent.current = false;
    viewedFor.current = null;
    go("step", 0);
  }

  // An answer on any question counts as starting the brief.
  function answer(update: (d: Draft) => Draft) {
    sendStarted();
    setDraft(update);
  }

  return (
    <div ref={rootRef} className="pp-root" data-moved={moved ? "" : undefined}>
      {/* The page's one h1, visually hidden: the words the intro screen showed until Dec 2026. */}
      <h1 className="sr-only">{INTRO.heading}</h1>
      <div key={screen === "step" ? `s${stepIndex}` : screen} className="pp-screen">
        {screen === "step" && (
          <PlannerStep
            step={steps[stepIndex]}
            index={stepIndex}
            total={steps.length}
            draft={draft}
            onNeeds={(needs) => answer((d) => withNeeds(d, needs))}
            onPrimary={(p) => answer((d) => withPrimary(d, p))}
            onChange={(patch) => answer((d) => ({ ...d, ...patch }))}
            onContinue={continueFrom}
            onBack={stepIndex === 0 ? undefined : () => go("step", stepIndex - 1)}
            onTalk={onTalk}
            isLast={stepIndex === steps.length - 1}
          />
        )}
        {screen === "brief" && brief && answers && (
          <>
            <PlannerBrief
              brief={brief}
              optional={optional}
              related={related}
              bookingHref={bookingUrl(briefId, brief, answers)}
              onEditStep={(step) => { setEditing(true); go("step", step - 1); }}
              onOptional={(patch) => setOptional((o) => ({ ...o, ...patch }))}
              onAction={onAction}
              onEdit={() => { setEditing(true); go("step", 0); }}
              onPrint={() => window.print()}
              onStartAgain={startAgain}
              announcement={announcement}
            />
            {showSend && <PlannerSendForm onSend={onSend} />}
          </>
        )}
      </div>
    </div>
  );
}

function isAnswered(step: StepKey, d: Draft): boolean {
  if (step === "needs") return d.needs.length > 0;
  if (step === "priorities") return (d.priorities ?? []).length > 0;
  return Boolean(d[step]);
}
