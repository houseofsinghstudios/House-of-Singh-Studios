"use client";
// A client component: /work (the Grid and the Index). The visitor finishes the sentence "Work for [your
// kind of business] in [every discipline]" and both views reorder under it: matching projects first,
// everything else after, the Studio Associates tier last. The choices and the view live in the address
// (?for=, ?in= and ?view=index; the Grid, the default, is never written), so a chosen view can be
// shared. The lists, the order and the status line stay put when the view changes.

import { useId, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { track } from "@/lib/analytics";
import {
  BUYER_DISCIPLINES,
  invitationQuestion,
  marketFor,
  parseWorkParams,
  parseWorkView,
  rankProjects,
  sentenceWords,
  statusText,
  workHref,
  type BusinessType,
  type IndexChoice,
  type WorkView,
} from "@/lib/work-index";
import WorkSentence from "./WorkSentence";
import WorkChoicePanel, { type ChoiceOption } from "./WorkChoicePanel";
import WorkViewSwitch from "./WorkViewSwitch";
import WorkGrid from "./WorkGrid";
import WorkIndex from "./WorkIndex";
import { businessOptions, option, useLists } from "./index-shared";
import type { WorkItem } from "./types";
import type { IndustryLink } from "@/data/industries";
import "./work-index.css";
import "./work-grid.css";

function disciplineOptions(items: readonly WorkItem[], choice: IndexChoice, onChoose: (next: IndexChoice) => void): ChoiceOption[] {
  const other = { sector: choice.sector };
  return [
    option(items, "all", "Every discipline", other, !choice.discipline, onChoose),
    ...BUYER_DISCIPLINES.map((d) => option(items, d.id, d.label, { ...other, discipline: d.id }, choice.discipline === d.id, onChoose)),
  ];
}

interface Props {
  items: WorkItem[];
  // The business types (getBusinessTypes, read once on the server).
  types: BusinessType[];
  // "Work (10)": studio work only, counted on the server.
  count: string;
  choice: IndexChoice;
  view: WorkView;
  // The live industry pages, slugs and link words only (industryLinks, from the server).
  industries?: IndustryLink[];
  // The Studio Associates tier (toAssociateItems): last in both views, never ranked, counted or offered.
  associates?: WorkItem[];
  // The Suspense fallback (the server's Grid), which a ?view=index link keeps from showing.
  fallback?: boolean;
}

export default function WorkViews({ items, types, count, choice, view, industries = [], associates = [], fallback }: Props) {
  const router = useRouter();
  const lists = useLists();
  const id = useId();
  const ids = { business: `${id}business`, discipline: `${id}discipline` };

  const hasChoice = Boolean(choice.sector || choice.discipline);
  const { matches, rest } = useMemo(() => rankProjects(items, choice), [items, choice]);
  const question = invitationQuestion(choice, types);
  const market = marketFor(industries, choice.sector);

  // A new choice keeps the view; a new view keeps the choice.
  const choose = (next: IndexChoice) => {
    router.replace(workHref(next, view), { scroll: false });
    lists.close();
  };
  const switchTo = (next: WorkView) => {
    track("work_view_switch", { view: next });
    router.replace(workHref(choice, next), { scroll: false });
  };
  const onProjectClick = (slug: string) => track("work_project_click", { project: slug, view });

  return (
    <div className="wi-island" data-view={view} data-fallback={fallback || undefined}>
      <div className="wi-top">
        <p className="editorial-label wi-count">Work ({count})</p>
        <WorkViewSwitch view={view} onChange={switchTo} />
      </div>
      <WorkSentence words={sentenceWords(choice, types)} open={lists.open} onToggle={lists.toggle} refs={lists.refs} ids={ids} />
      <WorkChoicePanel id={ids.business} open={lists.open === "business"} label="Your kind of business" options={businessOptions(items, types, choice, choose)} withOther onClose={lists.close} />
      <WorkChoicePanel id={ids.discipline} open={lists.open === "discipline"} label="Discipline" options={disciplineOptions(items, choice, choose)} onClose={lists.close} />
      <p className="sr-only" aria-live="polite">
        {statusText(choice, types, matches.length, rest.length)}
      </p>
      {view === "index" ? (
        <WorkIndex matches={matches} rest={rest} associates={associates} hasChoice={hasChoice} question={question} market={market} choiceKey={workHref(choice)} onProjectClick={onProjectClick} />
      ) : (
        <WorkGrid matches={matches} rest={rest} associates={associates} hasChoice={hasChoice} question={question} market={market} onProjectClick={onProjectClick} />
      )}
    </div>
  );
}

// The views as the address asks for them. Reading the address makes this part render in the browser
// only, so the page around it stays static; until then the Suspense fallback shows the Grid in the
// default order (and, with ?view=index, the inline script in page.tsx keeps that Grid from showing).
export function WorkViewsFromUrl(props: Omit<Props, "choice" | "view" | "fallback">) {
  const params = useSearchParams();
  const query = params.toString();
  const { choice, view } = useMemo(() => {
    const p = new URLSearchParams(query);
    return { choice: parseWorkParams(p, props.types), view: parseWorkView(p) };
  }, [query, props.types]);
  return <WorkViews {...props} choice={choice} view={view} />;
}
