"use client";
// A client component: one card in the homepage's Selected work row. A mouse on it flips its images
// (useCardFlip, owned by HomeWorkRow, the /work Grid's hook unchanged), and its link reports the click.
// The image in a 3:4 frame with its number top left, then the name (the h3 link; the whole card is the
// link, its ::after) with the business type or type label on the right, and the one line under it.
// Only the first image loads with the page, lazily; the flip images mount once the card is armed and
// are decorative.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import type { CardFlip } from "@/components/work/index/WorkCard";
import type { WorkItem } from "@/components/work/index/types";

// About 74 percent of a phone's width at 1.35 cards, about 40 percent of a desktop at 2.5 cards.
export const HOME_CARD_SIZES = "(max-width: 1080px) 74vw, 40vw";

export interface HomeCardItem extends WorkItem {
  // Client work: the business type ("Food and drink"); anything else its type label (homeCardLabel).
  label: string;
}

const isMouse = (e: React.PointerEvent) => e.pointerType === "mouse" && window.matchMedia("(hover: hover) and (min-width: 1081px)").matches;

interface Props {
  item: HomeCardItem;
  position: number;
  flip: CardFlip;
  onEnter: (item: WorkItem) => void;
  onFocus: (item: WorkItem) => void;
  onLeave: () => void;
  onCycleEnd: () => void;
  onLoaded: (slug: string, image: number) => void;
  onCardFocus: (card: HTMLElement) => void;
  onCardClick: (slug: string, position: number) => void;
}

export default function HomeWorkCard({ item, position, flip, onEnter, onFocus, onLeave, onCycleEnd, onLoaded, onCardFocus, onCardClick }: Props) {
  const [first, ...more] = item.images;
  return (
    <li
      className="sw-card"
      data-active={flip.cycling || undefined}
      onPointerEnter={(e) => isMouse(e) && onEnter(item)}
      onPointerLeave={(e) => isMouse(e) && onLeave()}
    >
      <div className="sw-frame">
        {first && (
          <Image src={first.src} alt={first.alt} fill sizes={HOME_CARD_SIZES} loading="lazy" draggable={false} className="sw-img" style={{ objectFit: "cover", objectPosition: first.position }} />
        )}
        {flip.armed &&
          more.map((image, i) => (
            <Image
              key={image.src}
              src={image.src}
              alt=""
              aria-hidden="true"
              fill
              sizes={HOME_CARD_SIZES}
              loading="eager"
              draggable={false}
              className="sw-img sw-img-flip"
              data-on={flip.image === i + 1 || undefined}
              style={{ objectFit: "cover", objectPosition: image.position }}
              onLoad={(e) => {
                const img = e.currentTarget;
                const done = () => onLoaded(item.slug, i + 1);
                (img.decode ? img.decode() : Promise.resolve()).then(done, done);
              }}
            />
          ))}
        <span className="sw-num" aria-hidden="true">
          {String(position).padStart(2, "0")}
        </span>
        {flip.cycling && (
          <span className="sw-track-line" aria-hidden="true">
            <span key={flip.step} className="sw-fill" onAnimationEnd={(e) => e.target === e.currentTarget && onCycleEnd()} />
          </span>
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
              onFocus(item);
              const card = e.currentTarget.closest("li");
              if (card) onCardFocus(card);
            }}
            onBlur={onLeave}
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
