"use client";
// A client hook: the Selected work row's own scrolling, all of it started by the visitor (the row
// never moves on its own). Whether the row sits at its start or end (the arrows' disabled state) or
// fits whole (no arrows); the arrows' one card step; a focused card brought fully into view; Shift
// with a vertical wheel scrolling the row; and home_work_scroll, once per method per page load.

import { useCallback, useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { arrowTarget } from "@/lib/home-work-row";

// The room the row keeps on its left for a focused card's outline (selected-work.css, scroll-padding-left).
const ROOM = 8;

export type ScrollMethod = "arrow" | "drag" | "swipe" | "wheel";

const reported = new Set<ScrollMethod>();
export function reportScroll(method: ScrollMethod) {
  if (reported.has(method)) return;
  reported.add(method);
  track("home_work_scroll", { method });
}

export interface RowEnds {
  start: boolean;
  end: boolean;
  fits: boolean;
}

// Each card's start in the row's scroll position (past the 8px of room on its left): where the arrows land.
function cardStarts(row: HTMLElement): number[] {
  const r = row.getBoundingClientRect();
  return Array.from(row.children, (c) => row.scrollLeft + c.getBoundingClientRect().left - r.left - ROOM);
}

// One card and the gap after it: the drag's snap unit.
export function cardStep(row: HTMLElement): number {
  const [a, b] = row.children as HTMLCollectionOf<HTMLElement>;
  if (!a) return row.clientWidth;
  return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth;
}

function readEnds(row: HTMLElement): RowEnds {
  const max = row.scrollWidth - row.clientWidth;
  return { start: row.scrollLeft <= 1, end: row.scrollLeft >= max - 1, fits: max <= 1 };
}

const same = (a: RowEnds, b: RowEnds) => a.start === b.start && a.end === b.end && a.fits === b.fits;

export function useRowScroll(rowRef: React.RefObject<HTMLUListElement | null>, reduced: boolean) {
  // The server's guess: at the start, more to the right.
  const [ends, setEnds] = useState<RowEnds>({ start: true, end: false, fits: false });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const update = () => setEnds((prev) => {
      const next = readEnds(row);
      return same(prev, next) ? prev : next;
    });
    update();
    // A finger on the row, then the row scrolls: a swipe.
    let touched = false;
    const onTouch = () => { touched = true; };
    const onScroll = () => {
      update();
      if (touched) reportScroll("swipe");
      touched = false;
    };
    // A horizontal wheel or trackpad gesture scrolls the row natively (Lenis leaves it alone:
    // data-lenis-prevent-horizontal). Shift with a vertical wheel scrolls the row too.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return reportScroll("wheel");
      if (!e.shiftKey || e.deltaY === 0) return;
      e.preventDefault();
      e.stopPropagation();
      row.scrollBy({ left: e.deltaY });
      reportScroll("wheel");
    };
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", onScroll, { passive: true });
    row.addEventListener("touchstart", onTouch, { passive: true });
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", onScroll);
      row.removeEventListener("touchstart", onTouch);
      row.removeEventListener("wheel", onWheel);
    };
  }, [rowRef]);

  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";

  // An arrow: onto the next or previous card's start (arrowTarget), wherever a trackpad left the row.
  // Nothing at an end.
  const step = useCallback((direction: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    const target = arrowTarget(row.scrollLeft, cardStarts(row), row.scrollWidth - row.clientWidth, direction);
    if (target === null) return;
    row.scrollTo({ left: target, behavior });
    reportScroll("arrow");
  }, [rowRef, behavior]);

  // A card that keyboard focus reached: brought fully into view, its start at the row's start (past
  // the 8px of room the row keeps on its left). Checked a frame later, once the browser has scrolled
  // the focused name into view itself, so the two never fight.
  const reveal = useCallback((card: HTMLElement) => {
    const row = rowRef.current;
    if (!row) return;
    requestAnimationFrame(() => {
      const r = row.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      if (c.left >= r.left - 1 && c.right <= r.right + 1) return;
      row.scrollTo({ left: row.scrollLeft + c.left - r.left - ROOM, behavior });
    });
  }, [rowRef, behavior]);

  return { ends, step, reveal };
}
