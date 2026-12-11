"use client";
// A client hook: the website mockup frame's motion and input (the rules in src/lib/website-scroll.ts).
// The auto scroll runs once a frame (requestAnimationFrame), only while the frame is on screen and
// the tab is visible. The page always comes first: once the page runs, the viewport is not a native
// scroller (overflow hidden, website-block.css), so a swipe always scrolls the page, and the wheel and
// keys move the mockup only through the handlers below: the wheel once the visitor has engaged (the
// pointer rested 600ms with no page scroll, or a click), the keys while the frame has focus.

import { useEffect, useRef } from "react";
import { initialScroll, keyPixels, release, step, take, wheelGoesTo, wheelPixels, WEBSITE_SCROLL, type ScrollState } from "@/lib/website-scroll";
import { turnProgress, WEBSITE_PAGES } from "@/lib/website-pages";

type StateRef = { current: ScrollState };

// A block with several pages (WebsitePagesFrame): the page on show, whether its mockup has loaded,
// and what to do when its turn ends and as it goes. Absent for one page, which loops as before.
export interface PageTurn {
  index: number;
  ready: { current: boolean };
  onAdvance: () => void;
  onProgress: (share: number) => void;
}
type TurnRef = { current: PageTurn | undefined };

// Starts and stops the loop with the frame's visibility; returns the cleanup.
function runWhileShown(el: HTMLElement, state: StateRef, turnRef: TurnRef): () => void {
  let raf = 0;
  let last = 0;
  let inView = false;
  const shown = () => inView && document.visibilityState === "visible";
  const loop = (now: number) => {
    // A long gap (a background tab, a slow frame) never jumps the page: at most 100ms a step.
    const dt = last ? Math.min(100, now - last) : 0;
    last = now;
    const max = el.scrollHeight - el.clientHeight;
    const turn = turnRef.current;
    const next = step(state.current, dt, el.scrollTop, max, turn && { pages: true, ready: turn.ready.current, shortHold: WEBSITE_PAGES.shortHold });
    const driving = !next.held && !next.paused && next.resumeIn === 0;
    if (driving && Math.abs(next.pos - el.scrollTop) >= 0.5) el.scrollTop = next.pos;
    state.current = next;
    if (turn) {
      turn.onProgress(turnProgress(next, max, turn.ready.current));
      // The page's turn is over: the frame shows the next page, and the change of page resets this
      // state to its top (below). Until then it holds where it is, so nothing jumps.
      if (next.phase === "next") {
        state.current = { ...next, phase: "top", phaseTime: 0 };
        turn.onAdvance();
      }
    }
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

// A new page starts at its top.
function toTop(el: HTMLElement | null) {
  if (el) el.scrollTop = 0;
}

type Listeners = [EventTarget, string, EventListener, AddEventListenerOptions?][];
const listen = (list: Listeners) => {
  for (const [target, type, fn, options] of list) target.addEventListener(type, fn, options);
  return () => {
    for (const [target, type, fn] of list) target.removeEventListener(type, fn);
  };
};

// A mouse or pen over the frame stops the auto scroll at once and, after resting 600ms with no page
// scroll (or on a click), engages the frame. Leaving ends it, and the auto scroll resumes after the
// wait. Focus does the same as a hover. On touch, a tap pauses or plays (never on the pause button).
function watchHands(frame: HTMLElement, state: StateRef, onTap: { current?: () => void }) {
  let engaged = false;
  let timer = 0;
  let lastPointer = "";
  const arm = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      engaged = true;
    }, WEBSITE_SCROLL.engageAfter);
  };
  // The page scrolled while the pointer rested: the 600ms start again.
  const onPageScroll = () => timer && arm();
  const mouse = (e: Event) => (e as PointerEvent).pointerType !== "touch";
  const off = listen([
    [frame, "pointerenter", (e) => { if (mouse(e)) { state.current = take(state.current); arm(); } }],
    [frame, "pointerleave", (e) => { if (mouse(e)) { window.clearTimeout(timer); timer = 0; engaged = false; state.current = release(state.current); } }],
    [frame, "pointerdown", (e) => { lastPointer = (e as PointerEvent).pointerType; if (mouse(e)) { window.clearTimeout(timer); timer = 0; engaged = true; } }],
    [frame, "click", (e) => { if (lastPointer === "touch" && !(e.target as Element).closest(".cs-web-pause")) onTap.current?.(); }],
    [frame, "focusin", () => { state.current = take(state.current); }],
    [frame, "focusout", (e) => { if (!frame.contains((e as FocusEvent).relatedTarget as Node | null)) state.current = release(state.current); }],
    [window, "scroll", onPageScroll, { passive: true }],
  ]);
  return {
    engaged: () => engaged,
    stop: () => {
      window.clearTimeout(timer);
      off();
    },
  };
}

// The wheel moves the mockup only once engaged, and passes on to the page at either end; the keys move
// it while it has focus. Lenis is told to leave an event alone only when the mockup takes it.
function watchScrollInput(el: HTMLElement, engaged: () => boolean): () => void {
  const move = (delta: number) => {
    el.scrollTop = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + delta));
  };
  const onWheel = (e: Event) => {
    const w = e as WheelEvent;
    const delta = wheelPixels(w.deltaY, w.deltaMode, el.clientHeight);
    if (wheelGoesTo(engaged(), el.scrollTop, el.scrollHeight - el.clientHeight, delta) === "frame") {
      el.setAttribute("data-lenis-prevent", "");
      w.preventDefault();
      move(delta);
    } else {
      el.removeAttribute("data-lenis-prevent");
    }
  };
  const onKey = (e: Event) => {
    const k = e as KeyboardEvent;
    if (k.target !== el) return;
    const max = el.scrollHeight - el.clientHeight;
    const delta = keyPixels(k.key, k.shiftKey, el.clientHeight, max, el.scrollTop);
    if (delta === null || wheelGoesTo(true, el.scrollTop, max, delta) === "page") return;
    k.preventDefault();
    move(delta);
  };
  return listen([
    [el, "wheel", onWheel, { passive: false }],
    [el, "keydown", onKey],
  ]);
}

// `hands` is the frame (the pointer and focus area); `scroller` its viewport.
export function useWebsiteScroll(
  hands: React.RefObject<HTMLElement | null>,
  scroller: React.RefObject<HTMLElement | null>,
  { paused, enabled, onTap, turn }: { paused: boolean; enabled: boolean; onTap?: () => void; turn?: PageTurn },
) {
  const state = useRef<ScrollState>(initialScroll());
  const tap = useRef(onTap);
  const turnRef = useRef(turn);
  useEffect(() => {
    tap.current = onTap;
  }, [onTap]);
  useEffect(() => {
    turnRef.current = turn;
  }, [turn]);
  // A new page shows at its top and starts its turn; the visitor's hold and the pause carry over.
  const page = turn?.index;
  useEffect(() => {
    if (page === undefined) return;
    const { held, paused: stopped, resumeIn } = state.current;
    state.current = { ...initialScroll(), held, paused: stopped, resumeIn };
    toTop(scroller.current);
  }, [page, scroller]);
  useEffect(() => {
    state.current = { ...state.current, paused };
  }, [paused]);
  useEffect(() => {
    const frame = hands.current;
    const el = scroller.current;
    if (!frame || !el) return;
    // Scrolling by hand works with or without motion; the auto scroll only with it.
    const watched = watchHands(frame, state, tap);
    const stopInput = watchScrollInput(el, watched.engaged);
    const stopLoop = enabled ? runWhileShown(el, state, turnRef) : () => {};
    return () => {
      stopLoop();
      stopInput();
      watched.stop();
    };
  }, [hands, scroller, enabled]);
}
