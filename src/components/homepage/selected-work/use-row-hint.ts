"use client";
// A client hook: the one time hint on phones. At 1080px and below on a touch screen, the first time in
// a session the row is at least half on screen and untouched, its cards glide 64px left and back over
// 1.6s with the site easing (a CSS animation on transform, selected-work.css, so nothing is laid out
// again). Never on desktop, never with reduced motion, never once the visitor has touched the row.
// The session is remembered in sessionStorage, read and written inside try/catch.

import { useEffect } from "react";

export const HINT_KEY = "hos-work-hint";

function seen(): boolean {
  try {
    return window.sessionStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function remember() {
  try {
    window.sessionStorage.setItem(HINT_KEY, "1");
  } catch {
    // Storage blocked: the hint may play again on the next visit to the page, never twice on this one.
  }
}

export function useRowHint(rowRef: React.RefObject<HTMLUListElement | null>, reduced: boolean) {
  useEffect(() => {
    const row = rowRef.current;
    if (!row || reduced || seen()) return;
    if (!window.matchMedia("(max-width: 1080px) and (hover: none) and (pointer: coarse)").matches) return;
    let touched = false;
    const onTouch = () => {
      touched = true;
      delete row.dataset.hint;
      remember();
    };
    const ended = (e: AnimationEvent) => {
      if (e.animationName === "sw-hint") delete row.dataset.hint;
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        if (touched || row.scrollLeft > 1) return;
        remember();
        row.dataset.hint = "";
      },
      { threshold: 0.5 },
    );
    row.addEventListener("touchstart", onTouch, { passive: true });
    row.addEventListener("animationend", ended);
    watch.observe(row);
    return () => {
      watch.disconnect();
      row.removeEventListener("touchstart", onTouch);
      row.removeEventListener("animationend", ended);
    };
  }, [rowRef, reduced]);
}
