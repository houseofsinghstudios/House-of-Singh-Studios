"use client";
// A client hook: a mouse drags the Selected work row. A move of more than 6px starts the drag (the
// row loses its snap while it follows the pointer); on release it settles on the nearest card, leaning
// the way it was dragged, and the click that ends the drag is swallowed, so a drag never opens a
// project. Links and images are never dragged out. Touch keeps the browser's own swipe.

import { useEffect } from "react";
import { DRAG_THRESHOLD, settleLeft } from "@/lib/home-work-row";
import { cardStep, reportScroll } from "./use-row-scroll";

export function useRowDrag(rowRef: React.RefObject<HTMLUListElement | null>, reduced: boolean) {
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    let start: { x: number; left: number; id: number } | null = null;
    let dragging = false;
    let swallow = false;

    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      start = { x: e.clientX, left: row.scrollLeft, id: e.pointerId };
      dragging = false;
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      if (!dragging) {
        if (Math.abs(dx) <= DRAG_THRESHOLD) return;
        dragging = true;
        row.setPointerCapture(e.pointerId);
        row.dataset.dragging = "";
      }
      row.scrollLeft = start.left - dx;
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      start = null;
      if (!dragging) return;
      dragging = false;
      swallow = true;
      // The click that follows this release (same task) is swallowed; then clicks work again.
      setTimeout(() => { swallow = false; }, 0);
      const left = settleLeft(row.scrollLeft, cardStep(row), row.scrollWidth - row.clientWidth, -dx);
      row.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
      // The snap comes back once the row has settled (scrollend, or after 700ms at the latest).
      const done = () => { delete row.dataset.dragging; };
      row.addEventListener("scrollend", done, { once: true });
      setTimeout(done, reduced ? 0 : 700);
      reportScroll("drag");
    };
    const click = (e: MouseEvent) => {
      if (!swallow) return;
      e.preventDefault();
      e.stopPropagation();
      swallow = false;
    };
    const dragStart = (e: DragEvent) => e.preventDefault();

    row.addEventListener("pointerdown", down);
    row.addEventListener("pointermove", move);
    row.addEventListener("pointerup", up);
    row.addEventListener("pointercancel", up);
    row.addEventListener("click", click, true);
    row.addEventListener("dragstart", dragStart);
    return () => {
      row.removeEventListener("pointerdown", down);
      row.removeEventListener("pointermove", move);
      row.removeEventListener("pointerup", up);
      row.removeEventListener("pointercancel", up);
      row.removeEventListener("click", click, true);
      row.removeEventListener("dragstart", dragStart);
    };
  }, [rowRef, reduced]);
}
