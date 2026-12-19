"use client";
// A client component: the Project Planner run inside the homepage (04) Start sheet (owner decision, 19 Dec
// 2026), so the visitor never leaves the homepage to finish. It is the planner's one flow
// (usePlannerFlow: the same questions, rules, brief id, n8n events and funnel as /start) in the sheet's
// own layout: every question is a row; the active one opens in its row (PlannerStep, "sheet"), an
// answered one collapses to one line that reopens it, and after the last the brief (PlannerBrief,
// "sheet") and the send form (PlannerSendForm) follow. Nothing is retyped.
//
// StartSheet loads it by dynamic import (the first chip tap, the first focus in the sheet or the press)
// and mounts it when "Plan your project" is pressed with question 01 answered: that press is the
// visitor's first deliberate step, so the started event goes on mount (begin), and the planner's own
// Continue from question 01 runs once, so the funnel reads as on /start (question 01 shown and answered,
// then question 02).

import { useEffect, useRef, useState } from "react";
import { plannerOpening } from "@/lib/project-planner/start-links";
import { BRIEF } from "@/lib/project-planner/content";
import { submissionId } from "@/lib/analytics";
import { HOME_START_PLACEMENT, START_COPY } from "@/lib/home-start";
import { progressAnnouncement, sheetProgress, sheetRows, type SheetRow } from "@/lib/home-start-sheet";
import type { ServiceId } from "@/lib/project-planner/types";
import PlannerStep from "@/components/project-planner/PlannerStep";
import PlannerBrief, { type CaseStudyLink } from "@/components/project-planner/PlannerBrief";
import PlannerSendForm from "@/components/project-planner/PlannerSendForm";
import { usePlannerFlow, type PlannerFlow } from "@/components/project-planner/use-planner-flow";
import "@/components/project-planner/planner.css";
import "./sheet-planner.css";

export interface SheetPlannerProps {
  initialNeeds: ServiceId[];
  related: CaseStudyLink[];
  onCount: (answered: number, total: number) => void;
  // "Start again": the sheet goes back to question 01 and its chips; the next press is a new brief.
  onStartAgain: () => void;
}

// planner_view counts once per page load, however often the sheet starts again.
let sheetLoadId = "";

type Lenis = { scrollTo: (to: number, o: object) => void };

// Just enough scroll to show the question that opened (or the brief's top), under the header when it
// shows; at once with reduced motion. The sheet's top edge never moves: it only grows downwards.
function revealInSheet(root: HTMLElement | null) {
  const target = root?.querySelector<HTMLElement>(".hs-active, .pp-brief");
  if (!target) return;
  const r = target.getBoundingClientRect();
  const top = Math.max(0, document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0) + 16;
  const bottom = window.innerHeight - 16;
  const delta = r.top < top ? r.top - top : r.bottom > bottom ? Math.min(r.bottom - bottom, r.top - top) : 0;
  if (!delta) return;
  const immediate = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const to = window.scrollY + delta;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(to, { immediate, duration: 0.6 });
  else window.scrollTo({ top: to, behavior: immediate ? "auto" : "smooth" });
}

// An answered question: one line in the brief's style, a button that reopens it. Its name reads
// "Edit Starting point: New business" (the number is decoration).
function AnsweredRow({ row, onEdit }: { row: SheetRow; onEdit: () => void }) {
  return (
    <li className="hs-line">
      <button type="button" className="hs-answer" onClick={onEdit}>
        <span className="sr-only">{BRIEF.editAnswer} </span>
        <span className="hs-row-label" aria-hidden="true">{row.number}</span>
        <span className="hs-answer-q">{row.title}</span>
        <span className="sr-only">: </span>
        <span className="hs-answer-a">{row.answer}</span>
      </button>
    </li>
  );
}

function ActiveRow({ row, index, flow }: { row: SheetRow; index: number; flow: PlannerFlow }) {
  return (
    <li className="hs-line hs-active">
      <p className="hs-q-num">{row.number}</p>
      <PlannerStep
        variant="sheet"
        step={row.step}
        index={index}
        total={flow.steps.length}
        draft={flow.draft}
        onNeeds={flow.onNeeds}
        onPrimary={flow.onPrimary}
        onChange={flow.onChange}
        onContinue={flow.continueFrom}
        onBack={flow.back}
        onTalk={flow.onTalk}
        isLast={index === flow.steps.length - 1}
      />
    </li>
  );
}

function Rows({ flow }: { flow: PlannerFlow }) {
  const onStep = flow.screen === "step";
  return (
    <ol className="hs-later">
      {sheetRows(flow.draft).map((row, i) => {
        // Question 01 stays a collapsed row until the planner has moved on from it (no flash of it
        // open when the press mounts the flow).
        if (onStep && i === flow.stepIndex && flow.moved) return <ActiveRow key={row.step} row={row} index={i} flow={flow} />;
        if (row.answer) return <AnsweredRow key={row.step} row={row} onEdit={() => flow.editStep(i)} />;
        return (
          <li key={row.step} className="hs-row hs-line" data-next={(onStep && i === flow.stepIndex + 1) || undefined}>
            <span className="hs-row-label">{row.number}</span>
            <span>{row.title}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function SheetPlanner({ initialNeeds, related, onCount, onStartAgain }: SheetPlannerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [opening] = useState(() => ({ ...plannerOpening(initialNeeds), stepIndex: 0 }));
  const [loadId] = useState(() => (sheetLoadId ||= submissionId()));
  const flow = usePlannerFlow({ opening, preselected: initialNeeds.length, begin: true, placement: HOME_START_PLACEMENT, opened: "home_sheet", loadId, rootRef, reveal: revealInSheet });
  const { screen, brief, answers, draft, stepIndex } = flow;
  // The live line says the count once per step change (not on every answer): the stored change is
  // compared during render, React's pattern for state that follows a prop.
  const at = `${screen}:${stepIndex}:${flow.moved}`;
  const [shown, setShown] = useState({ at: "", live: "" });
  if (shown.at !== at) setShown({ at, live: flow.moved ? progressAnnouncement(draft) : "" });

  // Question 01 was answered with the chips and "Plan your project" pressed: the planner's own Continue
  // from question 01, once.
  const kicked = useRef(false);
  const continueFrom = useRef(flow.continueFrom);
  useEffect(() => {
    if (kicked.current) return;
    kicked.current = true;
    continueFrom.current();
  }, []);

  // The head's count follows the answers.
  useEffect(() => {
    const { answered, total } = sheetProgress(draft);
    onCount(answered, total);
  }, [draft, onCount]);

  return (
    <div ref={rootRef} className="hs-planner" data-moved={flow.moved || undefined}>
      <Rows flow={flow} />
      {screen === "step" && (
        <p className="hs-row hs-line">
          <span className="hs-row-label">{START_COPY.then}</span>
          <span>{START_COPY.thenText}</span>
        </p>
      )}
      {screen === "brief" && brief && answers && (
        <div className="hs-brief">
          <PlannerBrief
            variant="sheet"
            brief={brief}
            optional={flow.optional}
            related={related}
            bookingHref={flow.bookingHref}
            onEditStep={(step) => flow.editStep(step - 1)}
            onOptional={flow.onOptional}
            onAction={flow.onAction}
            onEdit={() => flow.editStep(0)}
            onPrint={() => undefined}
            onStartAgain={onStartAgain}
            announcement={flow.announcement}
          />
          {flow.showSend && <PlannerSendForm onSend={flow.onSend} />}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{shown.live}</p>
    </div>
  );
}
