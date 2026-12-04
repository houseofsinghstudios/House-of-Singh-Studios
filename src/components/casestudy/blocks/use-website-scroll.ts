"use client";
// A client hook: the website mockup frame's auto scroll (src/lib/website-scroll.ts), driven once a
// frame with requestAnimationFrame, only while the frame is on screen and the tab is visible. A
// pointer, a touch or keyboard focus hands control to the visitor; letting go resumes after the wait,
// from wherever they left it. The frame is a real scroll container, so this only sets its scrollTop.

import { useEffect, useRef } from "react";
import { initialScroll, release, step, take, type ScrollState } from "@/lib/website-scroll";

// Starts and stops the loop with the frame's visibility; returns the cleanup.
function runWhileShown(el: HTMLElement, state: { current: ScrollState }): () => void {
  let raf = 0;
  let last = 0;
  let inView = false;
  const shown = () => inView && document.visibilityState === "visible";
  const loop = (now: number) => {
    // A long gap (a background tab, a slow frame) never jumps the page: at most 100ms a step.
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    const next = step(state.current, dt, el.scrollTop, el.scrollHeight - el.clientHeight);
    const driving = !next.held && !next.paused && next.resumeIn === 0;
    if (driving && Math.abs(next.pos - el.scrollTop) >= 0.5) el.scrollTop = next.pos;
    state.current = next;
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (raf || !shown()) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (shown()) start();
    else stop();
  });
  observer.observe(el);
  const onVisibility = () => (shown() ? start() : stop());
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    stop();
    observer.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

// The hand over: a mouse or pen over the frame, a finger on it, or focus inside it.
function listenForHands(el: HTMLElement, state: { current: ScrollState }): () => void {
  const grab = () => {
    state.current = take(state.current);
  };
  const letGo = () => {
    state.current = release(state.current);
  };
  // Touch is handled by the touch events below, so a finger never counts twice.
  const mouse = (e: Event) => (e as PointerEvent).pointerType !== "touch";
  const events: [string, EventListener][] = [
    ["pointerenter", (e) => mouse(e) && grab()],
    ["pointerleave", (e) => mouse(e) && letGo()],
    ["touchstart", grab],
    ["touchend", letGo],
    ["touchcancel", letGo],
    ["focusin", grab],
    ["focusout", (e) => !el.contains((e as FocusEvent).relatedTarget as Node | null) && letGo()],
  ];
  for (const [type, fn] of events) el.addEventListener(type, fn, { passive: true });
  return () => {
    for (const [type, fn] of events) el.removeEventListener(type, fn);
  };
}

// `hands` is the frame (the pointer, touch and focus area); `scroller` its scrolling viewport.
export function useWebsiteScroll(
  hands: React.RefObject<HTMLElement | null>,
  scroller: React.RefObject<HTMLElement | null>,
  { paused, enabled }: { paused: boolean; enabled: boolean },
) {
  const state = useRef<ScrollState>(initialScroll());
  useEffect(() => {
    state.current = { ...state.current, paused };
  }, [paused]);
  useEffect(() => {
    const frame = hands.current;
    const el = scroller.current;
    if (!enabled || !frame || !el) return;
    const stopLoop = runWhileShown(el, state);
    const stopHands = listenForHands(frame, state);
    return () => {
      stopLoop();
      stopHands();
    };
  }, [hands, scroller, enabled]);
}
