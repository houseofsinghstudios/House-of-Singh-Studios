"use client";
// The Project Planner on /start: five questions (four when unsure), then the brief. Every entry opens on
// question 1, or on question 2 when services came with the link; there is no intro screen (Dec 2026).
// Client component: it draws the planner's one flow (usePlannerFlow, shared with the homepage (04) Start
// sheet since 19 Dec 2026), which holds the draft in memory only, recomputes the brief and sends the four
// events and the Google Analytics funnel. No AI is involved, and nothing is sent until the visitor
// starts: the started event goes with the first answer or Continue, or on load for a ?begin=1 link.
// The first screen paints at once, with no fade, so the page's largest text (the LCP) is drawn with
// the first paint; data-moved on the root, set on the first screen change, lets every later screen
// fade in as before (site audit S-11, planner.css).

import { useRef, useState } from "react";
import { plannerOpening } from "@/lib/project-planner/start-links";
import { INTRO } from "@/lib/project-planner/content";
import type { ServiceId } from "@/lib/project-planner/types";
import PlannerStep from "./PlannerStep";
import PlannerBrief, { type CaseStudyLink } from "./PlannerBrief";
import PlannerSendForm from "./PlannerSendForm";
import { usePlannerFlow } from "./use-planner-flow";
import "./planner.css";

interface Props {
  related: CaseStudyLink[];
  // ?service=: up to three services, preselected in order; the first is the main focus.
  initialServices: ServiceId[];
  // ?begin=1: the link itself started the brief, so the started event goes on load.
  begin?: boolean;
}

// After a screen change, back to the planner's top when it has scrolled above the window.
function scrollToTop(el: HTMLElement | null) {
  if (!el || el.getBoundingClientRect().top >= 0) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -96, immediate: true });
  else el.scrollIntoView({ block: "start" });
}

export default function ProjectPlanner({ related, initialServices, begin = false }: Props) {
  const [opening] = useState(() => plannerOpening(initialServices));
  const rootRef = useRef<HTMLDivElement>(null);
  const flow = usePlannerFlow({ opening, preselected: initialServices.length, begin, rootRef, reveal: scrollToTop });
  const { screen, stepIndex, steps, brief, answers } = flow;

  return (
    <div ref={rootRef} className="pp-root" data-moved={flow.moved ? "" : undefined}>
      {/* The page's one h1, visually hidden: the words the intro screen showed until Dec 2026. */}
      <h1 className="sr-only">{INTRO.heading}</h1>
      <div key={screen === "step" ? `s${stepIndex}` : screen} className="pp-screen">
        {screen === "step" && (
          <PlannerStep
            step={steps[stepIndex]}
            index={stepIndex}
            total={steps.length}
            draft={flow.draft}
            onNeeds={flow.onNeeds}
            onPrimary={flow.onPrimary}
            onChange={flow.onChange}
            onContinue={flow.continueFrom}
            onBack={flow.back}
            onTalk={flow.onTalk}
            isLast={stepIndex === steps.length - 1}
          />
        )}
        {screen === "brief" && brief && answers && (
          <>
            <PlannerBrief
              brief={brief}
              optional={flow.optional}
              related={related}
              bookingHref={flow.bookingHref}
              onEditStep={(step) => flow.editStep(step - 1)}
              onOptional={flow.onOptional}
              onAction={flow.onAction}
              onEdit={() => flow.editStep(0)}
              onPrint={() => window.print()}
              onStartAgain={flow.startAgain}
              announcement={flow.announcement}
            />
            {flow.showSend && <PlannerSendForm onSend={flow.onSend} />}
          </>
        )}
      </div>
    </div>
  );
}
