// The homepage's (01) Selected work row: its pure rules, tested without a browser.

// The mouse drag starts after this many pixels, so a click with a slight wobble still opens a project.
export const DRAG_THRESHOLD = 6;

// Where a released drag settles: the nearest card, a third of a card towards the drag's direction
// (direction above 0: on towards the end; below 0: back towards the start), within the row.
export function settleLeft(left: number, step: number, max: number, direction: number): number {
  if (step <= 0) return Math.min(Math.max(left, 0), max);
  const index = Math.round(left / step + Math.sign(direction) * 0.3);
  return Math.min(Math.max(index * step, 0), max);
}

// Where an arrow takes the row (owner review, 17 Dec 2026): always onto a card's start, even after a
// free trackpad scroll left it halfway through a card. Next: the first card start past the current
// position (or the row's end, when the last cards cannot scroll to their start); Previous: the last
// card start before it. null at either end: the arrow does nothing. starts: each card's start in the
// row's scroll position, in order; max: the furthest the row scrolls. 1px of tolerance for rounding.
const EDGE = 1;
export function arrowTarget(left: number, starts: readonly number[], max: number, direction: 1 | -1): number | null {
  if (direction > 0) {
    if (left >= max - EDGE) return null;
    const next = starts.find((s) => s > left + EDGE);
    return next === undefined ? max : Math.min(next, max);
  }
  if (left <= EDGE) return null;
  const before = starts.filter((s) => s < left - EDGE);
  return before.length ? Math.max(0, before[before.length - 1]) : 0;
}
