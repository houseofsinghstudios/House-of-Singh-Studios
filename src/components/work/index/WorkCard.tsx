"use client";
// A client component: one card in the /work Grid. The image in a fixed frame (16:9, 4:3 at 768px and
// below), then the name as the h3 link (the whole card is the link, its ::after) with the type label of
// non client work on the right, always shown, and the one line under it. A mouse on the card flips its
// images (useCardFlip, owned by WorkGrid); only the first image loads with the page, and it alone has
// alt text: the flip images are decorative and mount only once the card is armed.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import type { WorkItem } from "./types";

// The columns: one at 768px and below, two (about 45 percent each) above.
export const GRID_SIZES = "(max-width: 768px) 100vw, 45vw";

const isMouse = (e: React.PointerEvent) => e.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches;

export interface CardFlip {
  image: number;
  step: number;
  cycling: boolean;
  armed: boolean;
}

interface Props {
  item: WorkItem;
  dim: boolean;
  // The first row loads eagerly; the very first image is fetched first (the page's likely largest paint).
  loading: "first" | "eager" | "lazy";
  flip: CardFlip;
  onEnter: (item: WorkItem) => void;
  onFocus: (item: WorkItem) => void;
  onLeave: () => void;
  onCycleEnd: () => void;
  onLoaded: (slug: string, image: number) => void;
  onProjectClick?: (slug: string) => void;
}

export default function WorkCard({ item, dim, loading, flip, onEnter, onFocus, onLeave, onCycleEnd, onLoaded, onProjectClick }: Props) {
  const [first, ...more] = item.images;
  // The type label for non client work, in the Index window's words: "Studio exploration", "Parallel",
  // "Commons" or "Studio Associate".
  const label = item.typeLabel ? item.kind : null;
  return (
    <li
      className="wg-card"
      data-dim={dim || undefined}
      data-active={flip.cycling || undefined}
      onPointerEnter={(e) => isMouse(e) && onEnter(item)}
      onPointerLeave={(e) => isMouse(e) && onLeave()}
    >
      <div className="wg-frame">
        {first && (
          <Image
            src={first.src}
            alt={first.alt}
            fill
            sizes={GRID_SIZES}
            preload={loading === "first"}
            fetchPriority={loading === "first" ? "high" : "auto"}
            loading={loading === "lazy" ? "lazy" : "eager"}
            className="wg-img"
            style={{ objectFit: "cover", objectPosition: first.position }}
          />
        )}
        {flip.armed &&
          more.map((image, i) => (
            <Image
              key={image.src}
              src={image.src}
              alt=""
              aria-hidden="true"
              fill
              sizes={GRID_SIZES}
              loading="eager"
              className="wg-img wg-img-flip"
              data-on={flip.image === i + 1 || undefined}
              style={{ objectFit: "cover", objectPosition: image.position }}
              onLoad={(e) => {
                const img = e.currentTarget;
                const done = () => onLoaded(item.slug, i + 1);
                (img.decode ? img.decode() : Promise.resolve()).then(done, done);
              }}
            />
          ))}
        {flip.cycling && (
          <span className="wg-track" aria-hidden="true">
            <span key={flip.step} className="wg-fill" onAnimationEnd={(e) => e.target === e.currentTarget && onCycleEnd()} />
          </span>
        )}
      </div>
      <div className="wg-head">
        {/* The project's one view transition name on this page (only one view renders at a time). */}
        <h3 className="wg-name" style={{ viewTransitionName: `project-${item.slug}` }}>
          <IntentLink
            href={`/work/${item.slug}`}
            className="wg-link"
            data-cursor="view"
            onFocus={() => onFocus(item)}
            onBlur={onLeave}
            onClick={onProjectClick ? () => onProjectClick(item.slug) : undefined}
          >
            {item.title}
          </IntentLink>
        </h3>
        {label && <span className="editorial-label wg-type">{label}</span>}
      </div>
      {item.gridLine && <p className="wg-line">{item.gridLine}</p>}
    </li>
  );
}
