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
