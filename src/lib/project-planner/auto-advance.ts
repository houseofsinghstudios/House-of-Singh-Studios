// The Project Planner's single answer questions, which move on by themselves 300ms after an answer is
// tapped or clicked (PlannerStep). Never on the arrow keys or Space. Guard: tests/planner-friction.test.ts.
import type { FunnelStep } from "./funnel";

export const AUTO_ADVANCE: readonly FunnelStep[] = ["start", "goal", "timing"];
export const AUTO_ADVANCE_MS = 300;
