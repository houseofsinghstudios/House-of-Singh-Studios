"use client";
// A client component: the homepage's (01) Selected work row. The header (the h2 from the server, the
// two arrows and "All work") over a track of cards that scrolls sideways under the visitor's hand
// only: arrows, a trackpad or Shift and the wheel, a mouse drag, a swipe, or Tab through the cards.
// Nothing moves it on its own; the one exception is the phone hint, once a session, which glides the
// cards and returns them (use-row-hint). The arrows need JavaScript (.needs-js); without it the track
// still scrolls natively and every card is a plain link.

import { useRef } from "react";
import { Link } from "next-view-transitions";
import { track } from "@/lib/analytics";
import { useMediaQuery, REDUCED_MOTION } from "@/lib/use-media-query";
import HomeWorkCard, { type HomeCardItem } from "./HomeWorkCard";
import { useRowScroll } from "./use-row-scroll";
import { useRowDrag } from "./use-row-drag";
import { useRowHint } from "./use-row-hint";
import "./selected-work.css";

// The arrow: 16 by 9, a 1px stroke in the current colour, pointing right (turned for "Previous"),
// sized to sit beside the 11px labels (owner review, 17 Dec 2026).
function Arrow() {
  return (
    <svg className="sw-arrow-icon" width="16" height="9" viewBox="0 0 16 9" fill="none" aria-hidden="true">
      <path d="M0 4.5h15M11 0.5l4 4-4 4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

interface Props {
  cards: HomeCardItem[];
  // "All work (08)".
  allWork: string;
  // The section's h2, "(01) Selected work", rendered by the server section.
  heading: React.ReactNode;
}

export default function HomeWorkRow({ cards, allWork, heading }: Props) {
  const reduced = useMediaQuery(REDUCED_MOTION);
  const rowRef = useRef<HTMLUListElement>(null);
  const { ends, step, reveal } = useRowScroll(rowRef, reduced);
  useRowDrag(rowRef, reduced);
  useRowHint(rowRef, reduced);

  const arrow = (direction: 1 | -1, name: string, disabled: boolean) => (
    <button
      type="button"
      className="sw-arrow"
      data-direction={direction > 0 ? "next" : "previous"}
      aria-disabled={disabled || undefined}
      onClick={() => step(direction)}
    >
      <Arrow />
      <span className="sr-only">{name}</span>
    </button>
  );

  return (
    <div className="sw-inner">
      <div className="sw-head">
        {heading}
        <div className="sw-controls">
          {/* Hidden (their space kept) when every card fits. */}
          <div className="sw-arrows needs-js" data-fits={ends.fits || undefined}>
            {arrow(-1, "Previous projects", ends.start)}
            {arrow(1, "Next projects", ends.end)}
          </div>
          {/* /work prefetches on sight on the homepage (owner decision): it adds no stylesheet here. */}
          <Link href="/work" className="editorial-label sw-all" data-cursor="link">
            {allWork}
          </Link>
        </div>
      </div>
      <ul className="sw-row" ref={rowRef} data-lenis-prevent-horizontal="">
        {cards.map((item, i) => (
          <HomeWorkCard
            key={item.slug}
            item={item}
            position={i + 1}
            onCardFocus={reveal}
            onCardClick={(project, position) => track("home_work_card_click", { project, position })}
          />
        ))}
      </ul>
    </div>
  );
}
