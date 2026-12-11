// The website mockup block's auto scroll, as pure steps the frame's island drives once a frame
// (requestAnimationFrame). The frame is a real scroll container: the auto scroll only moves its
// scrollTop, so auto and manual scrolling share one position and never jump.
//
// The loop: scroll down at a slow reading pace, hold at the bottom, glide back to the top, hold, and
// again. A mouse over the frame or keyboard focus stops it at once; when they leave, the auto scroll
// waits, then resumes from wherever they left it. Paused, it stays put until played.
//
// The page always comes first: a wheel over the frame scrolls the page until the visitor engages with
// the frame (the pointer rests on it for 600ms with no page scroll, or a click); only then does the
// wheel scroll the mockup, and at its top or bottom it passes on to the page again. On touch the
// mockup only scrolls on its own: a swipe always scrolls the page, and a tap pauses or plays.
// Guard: tests/website-block.test.ts.

export const WEBSITE_SCROLL = {
  // CSS px a second: a steady reading pace.
  speed: 40,
  holdBottom: 2000,
  holdTop: 2000,
  // The glide back to the top, eased with the site's curve.
  glide: 1200,
  // After the visitor lets go.
  resumeAfter: 1500,
  // How long the pointer rests on the frame, with no page scroll, before the wheel scrolls the mockup.
  engageAfter: 600,
} as const;

// "short" and "next" only for a block with several pages (src/lib/website-pages.ts): "short" holds a
// page shorter than the viewport, "next" asks the frame to turn to the next page.
export type ScrollPhase = "down" | "bottom" | "up" | "top" | "short" | "next";

// A block with several pages: after the hold at the bottom the frame turns to the next page instead of
// gliding back; a loaded page shorter than the viewport holds shortHold, then turns.
export interface TurnOptions {
  pages: boolean;
  // The page's mockup has loaded, so a page with nothing to scroll is short, not still loading.
  ready: boolean;
  shortHold: number;
}

export interface ScrollState {
  phase: ScrollPhase;
  // Time spent in a hold or the glide, in ms.
  phaseTime: number;
  // Where the glide back started.
  glideFrom: number;
  // The scroll position the auto scroll owns (fractional; the browser rounds scrollTop).
  pos: number;
  // The visitor has control: a pointer over the frame, a finger on it, or focus inside it.
  held: boolean;
  // Ms left before the auto scroll takes over again after the visitor let go; 0 when not waiting.
  resumeIn: number;
  paused: boolean;
}

export const initialScroll = (): ScrollState => ({ phase: "top", phaseTime: 0, glideFrom: 0, pos: 0, held: false, resumeIn: 0, paused: false });

// The pause button's name says what pressing it will do (as the homepage hero's).
export const pauseLabel = (paused: boolean) => (paused ? "Play the scrolling" : "Pause the scrolling");

// Whether the auto scroll may run at all: motion allowed, the frame on screen, the tab visible.
export const mayRun = (o: { reducedMotion: boolean; inView: boolean; visible: boolean }) => !o.reducedMotion && o.inView && o.visible;

// A pointer enters, a touch starts or focus arrives: the visitor takes over at once.
export const take = (s: ScrollState): ScrollState => ({ ...s, held: true, resumeIn: 0 });

// The pointer leaves, the touch ends or focus moves away: the auto scroll waits, then resumes.
export const release = (s: ScrollState): ScrollState => (s.held ? { ...s, held: false, resumeIn: WEBSITE_SCROLL.resumeAfter } : s);

export const togglePause = (s: ScrollState): ScrollState => ({ ...s, paused: !s.paused });

// cubic-bezier(0.23, 1, 0.32, 1), the site's easing, for the glide back to the top.
export function siteEase(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = [0.23, 1, 0.32, 1];
  const bez = (u: number, a: number, b: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u ** 2 * (1 - u) + u ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, x1, x2) < t) lo = mid;
    else hi = mid;
  }
  return bez((lo + hi) / 2, y1, y2);
}

// One frame. `top` is the frame's scrollTop as the browser has it now, `max` how far it can scroll,
// `dt` the ms since the last frame. Returns the new state; its `pos` is where scrollTop goes.
export function step(s: ScrollState, dt: number, top: number, max: number, turn?: TurnOptions): ScrollState {
  // The visitor's own scrolling is the truth while they hold it, and while paused.
  if (s.held || s.paused) return { ...s, pos: top };
  if (s.resumeIn > 0) {
    const resumeIn = Math.max(0, s.resumeIn - dt);
    if (resumeIn > 0) return { ...s, resumeIn, pos: top };
    // Resume from where the visitor left it: at the bottom, hold there; anywhere else, read on.
    const atEnd = max > 0 && top >= max - 1;
    return { ...s, resumeIn: 0, pos: top, phase: atEnd ? "bottom" : "down", phaseTime: 0 };
  }
  // A page waiting for the frame to turn stays put.
  if (s.phase === "next") return s;
  if (max <= 0) {
    // A loaded page shorter than the viewport, in a block with several pages: hold, then turn.
    if (turn?.pages && turn.ready) {
      const phaseTime = (s.phase === "short" ? s.phaseTime : 0) + dt;
      return phaseTime >= turn.shortHold ? { ...s, pos: 0, phase: "next", phaseTime: 0 } : { ...s, pos: 0, phase: "short", phaseTime };
    }
    // Nothing to scroll yet (the mockup still loading): wait at the top.
    return { ...s, pos: 0 };
  }
  const T = WEBSITE_SCROLL;
  switch (s.phase) {
    case "down": {
      const pos = Math.min(max, s.pos + (T.speed * dt) / 1000);
      return pos >= max ? { ...s, pos: max, phase: "bottom", phaseTime: 0 } : { ...s, pos };
    }
    case "bottom": {
      const phaseTime = s.phaseTime + dt;
      if (phaseTime < T.holdBottom) return { ...s, phaseTime };
      // Several pages: on to the next page; one page: glide back to the top.
      return turn?.pages ? { ...s, phase: "next", phaseTime: 0 } : { ...s, phase: "up", phaseTime: 0, glideFrom: s.pos };
    }
    case "up": {
      const phaseTime = s.phaseTime + dt;
      const t = Math.min(1, phaseTime / T.glide);
      const pos = s.glideFrom * (1 - siteEase(t));
      return t >= 1 ? { ...s, pos: 0, phase: "top", phaseTime: 0 } : { ...s, pos, phaseTime };
    }
    case "top": {
      const phaseTime = s.phaseTime + dt;
      return phaseTime >= T.holdTop ? { ...s, phase: "down", phaseTime: 0 } : { ...s, phaseTime };
    }
    // The viewport grew taller than a short page's: read it as a page from its top.
    case "short":
      return { ...s, phase: "top", phaseTime: 0 };
  }
}

// Where a wheel turn goes: into the mockup only once the visitor has engaged with the frame and the
// mockup can still move that way; otherwise to the page, so the frame never traps the scroll.
export function wheelGoesTo(engaged: boolean, top: number, max: number, delta: number): "frame" | "page" {
  if (!engaged || max <= 0 || delta === 0) return "page";
  if (delta > 0) return top < max - 0.5 ? "frame" : "page";
  return top > 0.5 ? "frame" : "page";
}

// A wheel event's vertical distance in CSS px, whatever unit the device reports it in.
export function wheelPixels(deltaY: number, deltaMode: number, viewHeight: number): number {
  if (deltaMode === 1) return deltaY * 16;
  if (deltaMode === 2) return deltaY * viewHeight;
  return deltaY;
}

// The arrow, page and Home and End keys on a focused frame: how far each moves the mockup (null for
// any other key, which is left to the browser).
export function keyPixels(key: string, shift: boolean, viewHeight: number, max: number, top: number): number | null {
  const page = Math.round(viewHeight * 0.9);
  switch (key) {
    case "ArrowDown":
      return 40;
    case "ArrowUp":
      return -40;
    case "PageDown":
      return page;
    case "PageUp":
      return -page;
    case " ":
      return shift ? -page : page;
    case "Home":
      return -top;
    case "End":
      return max - top;
    default:
      return null;
  }
}
