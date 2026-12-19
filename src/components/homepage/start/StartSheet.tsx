"use client";
// A client component: the call brief in the homepage (04) Start. It holds the chosen services (up to
// three, as in the planner), reads the market picked in (02) Your market (page state, never the
// address; shown only when the visitor or the session chose it, never for the untouched default), writes the started date in Toronto time after mount (so the server HTML never differs), and
// plays the entrance once: the sheet wipes open from the top, then its hairlines draw from the left.
//
// Since 19 Dec 2026 (owner decision) the sheet runs the whole Project Planner in place. The planner
// (SheetPlanner) is not in the first load: it comes by dynamic import on the first chip tap, the first
// focus inside the sheet or the press. With question 01 answered, "Plan your project" mounts it on
// question 02 instead of leaving the page; without JavaScript it stays a plain link to /start (planHref),
// and if the planner cannot load, the press goes there too.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type MouseEvent } from "react";
import { useInBrowser } from "@/lib/use-in-browser";
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { useHomeMarket } from "@/lib/home-choice";
import { CHIP_SERVICES, FIRST_QUESTION, START_COPY, chipAnnouncement, chipLabel, countText, laterQuestions, planHref, progressText, startedText, toggleChip } from "@/lib/home-start";
import { FLOW } from "@/lib/project-planner/content";
import type { ServiceId } from "@/lib/project-planner/types";
import type { CaseStudyLink } from "@/components/project-planner/PlannerBrief";
import type { SheetPlannerProps } from "./SheetPlanner";

// Values that exist only in the browser: the server (and hydration) sees the second snapshot, the browser
// the first, so nothing mismatches.
const noSubscribe = () => () => {};
const useStarted = () => useSyncExternalStore(noSubscribe, () => startedText(new Date()), () => "");

// The entrance is armed only in the browser (without JavaScript the sheet simply shows) and plays once,
// when the sheet first comes into view. The observer watches the unclipped wrapper: a sheet clipped to
// nothing never counts as intersecting.
function useEntrance() {
  const ref = useRef<HTMLDivElement>(null);
  const armed = useInBrowser();
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, armed, entered };
}

// The hairline order for the draw: each line waits 80ms more than the one above it.
const at = (i: number) => ({ "--i": i }) as React.CSSProperties;

function QuestionOne({ selected, onChoose, line }: { selected: ServiceId[]; onChoose: (id: ServiceId) => void; line: number }) {
  return (
    <div className="hs-q hs-line" style={at(line)}>
      <p className="hs-q-num">01</p>
      <p id="hs-q1" className="hs-q-text">{FIRST_QUESTION.text}</p>
      <p className="hs-q-help needs-js">{FIRST_QUESTION.help}</p>
      <div className="hs-chips needs-js" role="group" aria-labelledby="hs-q1">
        {CHIP_SERVICES.map((id) => (
          <button key={id} type="button" className="hs-chip" aria-pressed={selected.includes(id)} onClick={() => onChoose(id)}>
            {chipLabel(id)}
          </button>
        ))}
      </div>
    </div>
  );
}

// The later questions as labels (four, or three when the visitor is unsure, as in the planner), then the
// call. 02 turns Obsidian once question 01 has an answer.
function LaterRows({ selected, line }: { selected: ServiceId[]; line: number }) {
  const later = laterQuestions(selected);
  return (
    <>
      <ol className="hs-later">
        {later.map((q, i) => (
          <li key={q.title} className="hs-row hs-line" style={at(line + i)} data-next={(i === 0 && selected.length > 0) || undefined}>
            <span className="hs-row-label">{q.number}</span>
            <span>{q.title}</span>
          </li>
        ))}
      </ol>
      <p className="hs-row hs-line" style={at(line + later.length)}>
        <span className="hs-row-label">{START_COPY.then}</span>
        <span>{START_COPY.thenText}</span>
      </p>
    </>
  );
}

type Planner = ComponentType<SheetPlannerProps>;

// The planner island, fetched once, on the first sign of intent.
function usePlannerLoader() {
  const promise = useRef<Promise<Planner> | null>(null);
  const [Planner, setPlanner] = useState<Planner | null>(null);
  const load = useCallback(() => {
    promise.current ??= import("./SheetPlanner").then((m) => {
      setPlanner(() => m.default);
      return m.default;
    });
    promise.current.catch(() => (promise.current = null));
    return promise.current;
  }, []);
  return { Planner, load };
}

const modified = (e: MouseEvent) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

export default function StartSheet({ related }: { related: CaseStudyLink[] }) {
  const [selected, setSelected] = useState<ServiceId[]>([]);
  const [live, setLive] = useState("");
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState("");
  const [message, setMessage] = useState("");
  const started = useStarted();
  const market = useHomeMarket();
  const { ref, armed, entered } = useEntrance();
  const { Planner, load } = usePlannerLoader();
  const first = market ? 1 : 0;

  const choose = (id: ServiceId) => {
    void load().catch(() => undefined);
    const next = toggleChip(selected, id);
    if (next.length === selected.length && next.every((s, i) => s === selected[i])) return;
    setSelected(next);
    setMessage("");
    setLive(chipAnnouncement(selected, next));
    track("home_start_chip", { service: id, selected: next.includes(id) });
  };

  // The press is the visitor's first deliberate step: it starts the brief in the sheet.
  const plan = (e: MouseEvent<HTMLAnchorElement>) => {
    track("home_start_plan_click", { services_count: selected.length });
    if (modified(e)) return;
    e.preventDefault();
    if (selected.length === 0) return setMessage(FLOW.required);
    const href = planHref(selected);
    load().then(() => setRunning(true), () => window.location.assign(href));
  };

  const onCount = useCallback((answered: number, total: number) => setCount(progressText(answered, total)), []);
  // "Start again": back to question 01 and its chips; the next press starts a new brief.
  const startAgain = () => {
    setRunning(false);
    setSelected([]);
    setLive("");
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(".hs-chip")?.focus());
  };

  return (
    <div className="hs-sheet-wrap" ref={ref} onFocus={() => void load().catch(() => undefined)}>
      <div className="hs-sheet" data-armed={armed || undefined} data-in={entered || undefined} data-running={running || undefined}>
        <div className="hs-sheet-head">
          <p className="hs-sheet-title">{START_COPY.sheetTitle}</p>
          <p className="hs-count">{running && count ? count : countText(selected)}</p>
        </div>
        <p className="hs-started">{started || "\u00a0"}</p>
        {market && (
          <p className="hs-row hs-line" style={at(0)}>
            <span className="hs-row-label">{START_COPY.market}</span>
            <span>{market}</span>
          </p>
        )}
        {running && Planner ? (
          <Planner initialNeeds={selected} related={related} onCount={onCount} onStartAgain={startAgain} />
        ) : (
          <>
            <QuestionOne selected={selected} onChoose={choose} line={first} />
            <LaterRows selected={selected} line={first + 1} />
            <IntentLink href={planHref(selected)} className="btn-primary hs-plan" data-cursor="link" onClick={plan}>
              {START_COPY.button}
            </IntentLink>
            <p className="hs-message" role="status" aria-live="polite">{message}</p>
            <p className="hs-note">{START_COPY.line}</p>
            <p className="sr-only" aria-live="polite">{live}</p>
          </>
        )}
      </div>
    </div>
  );
}
