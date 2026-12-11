"use client";
// A client component: the tab row above a website frame with several pages (WebsitePagesFrame). A
// tablist named "Website pages"; each tab a real button with role tab, aria-selected and
// aria-controls on the frame's viewport, and a roving tabindex: the arrow keys move between tabs and
// show their page, Home and End go to the first and the last. The active tab carries a 2px line the
// frame fills over the page's turn (its ref). It carries .needs-js: without JavaScript the frame shows
// the main page only. At 1080px and below the row scrolls sideways when it does not fit.

import { useEffect, useRef } from "react";
import { tabKeyTarget, tabNumber } from "@/lib/website-pages";

interface Props {
  id: string;
  names: string[];
  active: number;
  // The viewport's id (aria-controls).
  controls: string;
  onSelect: (index: number) => void;
  // The active tab's line, filled by the frame; static (full) when nothing moves on its own.
  lineRef: React.RefObject<HTMLSpanElement | null>;
  moving: boolean;
}

export default function WebsiteTabs({ id, names, active, controls, onSelect, lineRef, moving }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep the active tab in view when the row scrolls sideways: sideways only, never the page.
  useEffect(() => {
    const el = row.current;
    const tab = tabs.current[active];
    if (!el || !tab || el.scrollWidth <= el.clientWidth) return;
    const left = tab.offsetLeft - el.offsetLeft;
    if (left < el.scrollLeft || left + tab.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollLeft = Math.max(0, left - 24);
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const from = tabs.current.indexOf(e.target as HTMLButtonElement);
    if (from < 0) return;
    const to = tabKeyTarget(e.key, from, names.length);
    if (to === null) return;
    e.preventDefault();
    onSelect(to);
    tabs.current[to]?.focus();
  };

  return (
    <div ref={row} role="tablist" aria-label="Website pages" className="cs-web-tabs needs-js" onKeyDown={onKeyDown}>
      {names.map((name, i) => (
        <button
          key={name + i}
          ref={(el) => {
            tabs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`${id}-tab-${i}`}
          aria-selected={i === active}
          aria-controls={controls}
          tabIndex={i === active ? 0 : -1}
          className="cs-web-tab"
          onClick={() => onSelect(i)}
        >
          {tabNumber(i)} {name}
          {i === active && (
            // Keyed by the page, so each turn's line starts empty.
            <span key={active} ref={lineRef} className="cs-web-tab-line" data-static={moving ? undefined : ""} aria-hidden="true" />
          )}
        </button>
      ))}
    </div>
  );
}
