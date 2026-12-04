"use client";
// A client component: the website mockup block's frames and their one pause button. It holds the
// shared pause and reads reduced motion: with reduced motion nothing scrolls on its own and there is
// no button (the frames still scroll by hand). The button follows the homepage hero's (WCAG 2.2.2):
// its name says what it will do, "Pause the scrolling" or "Play the scrolling", with no aria-pressed.

import { useEffect, useState } from "react";
import type { BlockImage } from "@/data/projectDetails";
import { pauseLabel } from "@/lib/website-scroll";
import WebsiteFrame from "./WebsiteFrame";

// Mirrors website-block.css: the desktop frame on 8 of 12 columns, the phone frame on 3, above
// 1080px; one column below (the phone frame at most 300px wide).
const SIZES = {
  desktop: "(max-width: 1080px) 100vw, 56vw",
  phone: "(max-width: 1080px) 300px, 21vw",
};

function useReducedMotion(): boolean | null {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return reduced;
}

export default function WebsiteFrames({ desktop, phone, site }: { desktop: BlockImage; phone?: BlockImage; site?: string }) {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  // Only once the page runs in the browser, and only with motion allowed.
  const moving = reduced === false;
  return (
    <div className="cs-web-frames" data-phone={phone ? "" : undefined}>
      <WebsiteFrame kind="desktop" image={desktop} site={site} sizes={SIZES.desktop} paused={paused} enabled={moving}>
        {moving && (
          <button type="button" className="cs-web-pause needs-js" aria-label={pauseLabel(paused)} onClick={() => setPaused((p) => !p)}>
            <span className={paused ? "cs-web-pause-play" : "cs-web-pause-bars"} aria-hidden="true" />
          </button>
        )}
      </WebsiteFrame>
      {phone && <WebsiteFrame kind="phone" image={phone} site={site} sizes={SIZES.phone} paused={paused} enabled={moving} />}
    </div>
  );
}
