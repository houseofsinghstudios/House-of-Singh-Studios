"use client";
// A client component: the website mockup block's frames and their pause. It holds the one shared
// pause (the button, and a tap on touch) and reads reduced motion: with reduced motion nothing scrolls
// on its own and there is no button (the frames still scroll by hand). The button follows the homepage
// hero's (WCAG 2.2.2): its name says what it will do, "Pause the scrolling" or "Play the scrolling",
// with no aria-pressed. Each frame carries one; the CSS shows the one in the frame on screen: the
// desktop frame's above 1080px, the phone frame's at 1080px and below (where only the phone frame shows).

import { useCallback, useEffect, useState } from "react";
import type { BlockImage } from "@/data/projectDetails";
import { pauseLabel } from "@/lib/website-scroll";
import WebsiteFrame from "./WebsiteFrame";

// Mirrors website-block.css: the desktop frame on 8 of 12 columns, the phone frame on 3, above
// 1080px; at 1080px and below only the phone frame (at most 300px wide), or the desktop frame alone.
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
  const toggle = useCallback(() => setPaused((p) => !p), []);
  const pause = (kind: "desktop" | "phone") =>
    moving && (
      <button type="button" className={`cs-web-pause cs-web-pause--${kind} needs-js`} aria-label={pauseLabel(paused)} onClick={toggle}>
        <span className={paused ? "cs-web-pause-play" : "cs-web-pause-bars"} aria-hidden="true" />
      </button>
    );
  const shared = { site, paused, enabled: moving, onTap: moving ? toggle : undefined };
  return (
    <div className="cs-web-frames" data-phone={phone ? "" : undefined}>
      <WebsiteFrame kind="desktop" image={desktop} sizes={SIZES.desktop} {...shared}>
        {pause("desktop")}
      </WebsiteFrame>
      {phone && (
        <WebsiteFrame kind="phone" image={phone} sizes={SIZES.phone} {...shared}>
          {pause("phone")}
        </WebsiteFrame>
      )}
    </div>
  );
}
