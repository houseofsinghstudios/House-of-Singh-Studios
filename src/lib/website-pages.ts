// The website mockup block's pages (Dec 2026, approved on the canvas "Website preview module",
// artboard A, Tabs): one block can show several pages of a website in one browser frame, with a tab
// per page. The main desktop page comes first (named by "Main page name", or "Home"), then each of
// the "More pages", in order. One page shows at a time; with one page the block is as before, with
// no tabs. Pure: Studio (sanity/schemas/blocks/blockWebsite.ts), the frame and the tests read it.
// Guard: tests/website-block.test.ts.

import { WEBSITE_SCROLL, type ScrollState } from "./website-scroll";

// "More pages" holds 1 to 7 pages, so a block shows at most 8.
export const MORE_PAGES_MAX = 7;
// A page name in the tab and the top bar ("Shop", "Product page").
export const PAGE_NAME_MAX = 24;
// The main page's name when "Main page name" is empty.
export const DEFAULT_PAGE_NAME = "Home";

export const WEBSITE_PAGES = {
  // A page shorter than the viewport holds this long before the next.
  shortHold: 5000,
  // The crossfade from one page to the next, in ms (website-block.css).
  crossfade: 600,
} as const;

// What is wrong with a page name, or null. Sentence case: a capital only at the start (a name that
// needs one later is allowed by Studio as a warning).
export function pageNameProblem(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return "Name the page, for example Shop or Product page.";
  const name = value.trim();
  if (name.length > PAGE_NAME_MAX) return `At most ${PAGE_NAME_MAX} characters.`;
  return null;
}
export const isSentenceCase = (name: string) => !/[A-Z]/.test(name.trim().slice(1));

export interface WebsitePage<I> {
  name: string;
  image: I;
}

// The block's pages in order: the main desktop page, then the more pages.
export function websitePages<I>(desktop: I, desktopName: string | undefined, more: readonly WebsitePage<I>[] = []): WebsitePage<I>[] {
  return [{ name: desktopName?.trim() || DEFAULT_PAGE_NAME, image: desktop }, ...more];
}

// Tabs show only from two pages.
export const hasTabs = (pages: readonly unknown[]) => pages.length >= 2;

// "01", "02": the number before the page name in its tab.
export const tabNumber = (index: number) => String(index + 1).padStart(2, "0");

// The frame's top bar: the site, then " / " and the page name in lower case; without a site, the
// page name alone. With one page, the site only, as before.
export function barText(site: string | undefined, pageName: string | undefined): string {
  if (!pageName) return site ?? "";
  const page = pageName.toLowerCase();
  return site ? `${site} / ${page}` : page;
}

// The viewport region's name: "Website design, desktop", and with tabs the page after it.
export const regionLabel = (kind: "desktop" | "phone", pageName?: string) =>
  pageName ? `Website design, ${kind}, ${pageName}` : `Website design, ${kind}`;

// Arrow keys move between tabs (wrapping), Home and End go to the first and last; null for other keys.
export function tabKeyTarget(key: string, index: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return (index + 1) % count;
    case "ArrowLeft":
    case "ArrowUp":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

// How long one page's turn lasts, in ms: the hold at the top, the read down at the scroll speed, the
// hold at the bottom; a page shorter than the viewport holds 5s.
export function turnLength(max: number): number {
  if (max <= 0) return WEBSITE_PAGES.shortHold;
  const T = WEBSITE_SCROLL;
  return T.holdTop + (max / T.speed) * 1000 + T.holdBottom;
}

// The next page after the last is the first.
export const nextPage = (index: number, count: number) => (index + 1) % count;

// How far through its turn the page is, 0 to 1, for the active tab's line: it fills over the same
// turn the page takes (linear), and stands still while the visitor holds the frame or it is paused.
export function turnProgress(s: ScrollState, max: number, ready: boolean): number {
  if (s.phase === "next") return 1;
  if (max <= 0) return ready && s.phase === "short" ? Math.min(1, s.phaseTime / WEBSITE_PAGES.shortHold) : 0;
  const T = WEBSITE_SCROLL;
  const read = (max / T.speed) * 1000;
  const at =
    s.phase === "top" ? s.phaseTime
    : s.phase === "down" ? T.holdTop + (s.pos / T.speed) * 1000
    : s.phase === "bottom" ? T.holdTop + read + s.phaseTime
    : 0;
  return Math.max(0, Math.min(1, at / turnLength(max)));
}
