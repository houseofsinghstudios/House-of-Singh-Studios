"use client";
// A client component: the desktop frame of a website block with two pages or more, with a tab per
// page above it (WebsiteTabs). One page shows at a time. A page's turn is the usual auto scroll (a hold
// at the top, down at 40px a second, a hold at the bottom; a page shorter than the viewport holds 5s),
// then a 0.6s crossfade to the next page at its top, and after the last, back to the first. Choosing a
// tab shows that page at its top and starts its turn. Engaging with the frame pauses the turn as it
// pauses the auto scroll; the shared Pause stops both. Reduced motion: no auto scroll, no page changes
// on their own, no crossfade; tabs switch at once. Rules in src/lib/website-pages.ts.

import Image, { getImageProps } from "next/image";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import type { BlockImage } from "@/data/projectDetails";
import { barText, nextPage, regionLabel, type WebsitePage } from "@/lib/website-pages";
import { useWebsiteScroll, type PageTurn } from "./use-website-scroll";
import { placeThumb, useProgress } from "./WebsiteFrame";
import WebsiteTabs from "./WebsiteTabs";

interface Props {
  pages: WebsitePage<BlockImage>[];
  site?: string;
  sizes: string;
  paused: boolean;
  enabled: boolean;
  onTap?: () => void;
  // The pause button (WebsiteFrames).
  children?: React.ReactNode;
}

// Fetches a page's mockup before its turn, at the size the frame will ask for, so the next page is
// ready when it fades in. Only the page on show and the next one load; the others wait their turn.
function prefetch(image: BlockImage, sizes: string) {
  const { props } = getImageProps({ src: image.src, alt: "", width: image.width, height: image.height, sizes });
  const img = new window.Image();
  img.sizes = props.sizes ?? sizes;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
}

export default function WebsitePagesFrame({ pages, site, sizes, paused, enabled, onTap, children }: Props) {
  const id = useId();
  const viewId = `${id}-view`;
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const ready = useRef(false);
  const [active, setActive] = useState(0);
  // The page fading out over the new one, at the place it was left (only with motion allowed).
  const [leaving, setLeaving] = useState<{ index: number; offset: number } | null>(null);

  const select = useCallback(
    (index: number) => {
      if (index === active) return;
      if (enabled) setLeaving({ index: active, offset: scroller.current?.scrollTop ?? 0 });
      ready.current = false;
      setActive(index);
    },
    [active, enabled],
  );

  const turn = useMemo<PageTurn>(
    () => ({
      index: active,
      ready,
      onAdvance: () => select(nextPage(active, pages.length)),
      onProgress: (share) => {
        if (line.current) line.current.style.transform = `scaleX(${share})`;
      },
    }),
    [active, pages.length, select],
  );
  useWebsiteScroll(frame, scroller, { paused, enabled, onTap, turn });
  useProgress(scroller, thumb);

  const page = pages[active];
  const onLoad = () => {
    ready.current = true;
    placeThumb(scroller.current, thumb.current);
    prefetch(pages[nextPage(active, pages.length)].image, sizes);
  };

  return (
    <div className="cs-web-desktop">
      <WebsiteTabs id={id} names={pages.map((p) => p.name)} active={active} controls={viewId} onSelect={select} lineRef={line} moving={enabled} />
      <div ref={frame} className="cs-web-frame cs-web-frame--desktop">
        <div className="cs-web-bar">
          <span className="cs-web-site">{barText(site, page.name)}</span>
        </div>
        <div className="cs-web-view">
          {/* The viewport the tabs control; the wheel and keys as in a frame with one page. */}
          <div ref={scroller} id={viewId} className="cs-web-scroll" tabIndex={0} role="region" aria-label={regionLabel("desktop", page.name)}>
            <Image key={active} src={page.image.src} alt={page.image.alt} width={page.image.width} height={page.image.height} sizes={sizes} className="cs-web-img" onLoad={onLoad} />
          </div>
          {leaving && (
            <div key={`${leaving.index}-${active}`} className="cs-web-leaving" aria-hidden="true" onAnimationEnd={() => setLeaving(null)}>
              <Image
                src={pages[leaving.index].image.src}
                alt=""
                width={pages[leaving.index].image.width}
                height={pages[leaving.index].image.height}
                sizes={sizes}
                className="cs-web-img"
                style={{ transform: `translateY(${-leaving.offset}px)` }}
              />
            </div>
          )}
          <span className="cs-web-track needs-js" aria-hidden="true">
            <span ref={thumb} className="cs-web-thumb" />
          </span>
          {children}
        </div>
      </div>
    </div>
  );
}
