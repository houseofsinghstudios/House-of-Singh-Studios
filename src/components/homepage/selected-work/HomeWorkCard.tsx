"use client";
// A client component: one card in the homepage's Selected work row; its link reports the click and
// brings a focused card into view. The image in a 3:4 frame, then the name (the h3 link; the whole card
// is the link, its ::after) with the business type or type label on the right, and the one line under
// it. Only the first image, lazily; no flip on the homepage (owner review, 17 Dec 2026): a pointer or
// keyboard focus scales the image to 1.03 and turns the name Gunmetal, by CSS alone.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import type { WorkItem } from "@/components/work/index/types";

// About 74 percent of a phone's width at 1.35 cards, about 40 percent of a desktop at 2.5 cards.
export const HOME_CARD_SIZES = "(max-width: 1080px) 74vw, 40vw";

export interface HomeCardItem extends WorkItem {
  // Client work: the business type ("Food and drink"); anything else its type label (homeCardLabel).
  label: string;
}

interface Props {
  item: HomeCardItem;
  position: number;
  onCardFocus: (card: HTMLElement) => void;
  onCardClick: (slug: string, position: number) => void;
}

export default function HomeWorkCard({ item, position, onCardFocus, onCardClick }: Props) {
  const first = item.images[0];
  return (
    <li className="sw-card">
      <div className="sw-frame">
        {first && (
          <Image src={first.src} alt={first.alt} fill sizes={HOME_CARD_SIZES} loading="lazy" draggable={false} className="sw-img" style={{ objectFit: "cover", objectPosition: first.position }} />
        )}
      </div>
      <div className="sw-card-head">
        {/* The project's one view transition name on this page (the hero names none). */}
        <h3 className="sw-name" style={{ viewTransitionName: `project-${item.slug}` }}>
          <IntentLink
            href={`/work/${item.slug}`}
            className="sw-link"
            data-cursor="view"
            draggable={false}
            onFocus={(e) => {
              const card = e.currentTarget.closest("li");
              if (card) onCardFocus(card);
            }}
            onClick={() => onCardClick(item.slug, position)}
          >
            {item.title}
          </IntentLink>
        </h3>
        {item.label && <span className="editorial-label sw-label">{item.label}</span>}
      </div>
      {item.gridLine && <p className="sw-line">{item.gridLine}</p>}
    </li>
  );
}
