"use client";
// A client component: one browser frame of the website mockup block. Its viewport moves by the auto
// scroll and, once the visitor engages, by the wheel or the keys (use-website-scroll.ts); a swipe
// always scrolls the page. The thin line on the right shows how far through the page it is.

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { BlockImage } from "@/data/projectDetails";
import { useWebsiteScroll } from "./use-website-scroll";

interface Props {
  kind: "desktop" | "phone";
  image: BlockImage;
  // Plain text in the top bar (never a link), or nothing.
  site?: string;
  sizes: string;
  paused: boolean;
  enabled: boolean;
  // A tap on touch pauses or plays (only with motion allowed).
  onTap?: () => void;
  // The pause button (WebsiteFrames).
  children?: React.ReactNode;
}

// The position line: its thumb is as long as the share of the page in view, and sits where the view is.
// Shared with the frame with several pages (WebsitePagesFrame).
export function placeThumb(el: HTMLElement | null, bar: HTMLElement | null) {
  if (!el || !bar) return;
  const share = el.scrollHeight > 0 ? Math.min(1, el.clientHeight / el.scrollHeight) : 1;
  const max = el.scrollHeight - el.clientHeight;
  const at = max > 0 ? el.scrollTop / max : 0;
  bar.style.height = `${share * 100}%`;
  bar.style.transform = `translateY(${at * (1 / share - 1) * 100}%)`;
}

// Keeps the thumb in step with scrolling (by hand or auto) and with the viewport's size.
export function useProgress(scroller: React.RefObject<HTMLDivElement | null>, thumb: React.RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => placeThumb(el, thumb.current);
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, [scroller, thumb]);
}

export default function WebsiteFrame({ kind, image, site, sizes, paused, enabled, onTap, children }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  useWebsiteScroll(frame, scroller, { paused, enabled, onTap });
  useProgress(scroller, thumb);
  return (
    <div ref={frame} className={`cs-web-frame cs-web-frame--${kind}`}>
      <div className="cs-web-bar">{site && <span className="cs-web-site">{site}</span>}</div>
      <div className="cs-web-view">
        {/* A region the keyboard can focus and scroll with the arrow keys. The wheel scrolls it only once
            the visitor engages; until then, and always on touch, the page scrolls (use-website-scroll.ts). */}
        <div ref={scroller} className="cs-web-scroll" tabIndex={0} role="region" aria-label={`Website design, ${kind}`}>
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className="cs-web-img" onLoad={() => placeThumb(scroller.current, thumb.current)} />
        </div>
        <span className="cs-web-track needs-js" aria-hidden="true">
          <span ref={thumb} className="cs-web-thumb" />
        </span>
        {children}
      </div>
    </div>
  );
}
