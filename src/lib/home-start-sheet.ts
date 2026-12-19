// The homepage (04) Start sheet while it runs the Project Planner (since 19 Dec 2026): its rows and its
// count, pure so they are tested without React. Every word comes from the planner (the questions' short
// names in TOLD_QUESTIONS, the answers in the brief's own words through draftAnswerLabel), never
// retyped. Read only by SheetPlanner, the island that loads when the visitor starts, so none of it is
// in the homepage's first load.
import { TOLD_QUESTIONS } from "@/lib/project-planner/content";
import { draftAnswerLabel, isStepAnswered, plannerSteps, type Draft } from "@/lib/project-planner/engine";
import type { StepId } from "@/lib/project-planner/types";
import { answeredLine } from "@/lib/home-start";

export interface SheetRow {
  step: StepId;
  // "01" to "05" (to "04" when the visitor is unsure, Priorities skipped).
  number: string;
  // The planner's short name for the question: "Services", "Starting point".
  title: string;
  // The answer in the brief's words, or null while the question has none.
  answer: string | null;
}

export function sheetRows(draft: Draft): SheetRow[] {
  return plannerSteps(draft).map((step, i) => ({
    step,
    number: String(i + 1).padStart(2, "0"),
    title: TOLD_QUESTIONS[step],
    answer: draftAnswerLabel(step, draft),
  }));
}

// How many questions have an answer, and how many this path has (5, or 4 when unsure).
export function sheetProgress(draft: Draft): { answered: number; total: number } {
  const steps = plannerSteps(draft);
  return { answered: steps.filter((s) => isStepAnswered(s, draft)).length, total: steps.length };
}

// The live line after each step change: "2 of 5 answered."
export function progressAnnouncement(draft: Draft): string {
  const { answered, total } = sheetProgress(draft);
  return answeredLine(answered, total);
}
