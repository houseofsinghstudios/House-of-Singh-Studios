"use client";
// A client component: the website mockup block's frames and their pause. It holds the one shared
// pause (the button, and a tap on touch) and reads reduced motion: with reduced motion nothing scrolls
// on its own and there is no button (the frames still scroll by hand). The button follows the homepage
// hero's (WCAG 2.2.2): its name says what it will do, "Pause the scrolling" or "Play the scrolling",
// with no aria-pressed. Each frame carries one; the CSS shows the one in the frame on screen: the
// desktop frame's above 1080px, the phone frame's at 1080px and below (where only the phone frame shows).
// With two pages or more the desktop frame takes its tabs (WebsitePagesFrame); with one, it is as before.

import { useCallback, useEffect, useState } from "react";
import type { BlockImage } from "@/data/projectDetails";
import { pauseLabel } from "@/lib/website-scroll";
import { hasTabs, websitePages } from "@/lib/website-pages";
import WebsiteFrame from "./WebsiteFrame";
import WebsitePagesFrame from "./WebsitePagesFrame";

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

interface Props {
  desktop: BlockImage;
  // The main page's tab name, and the more pages, when the block has them.
  desktopName?: string;
  pages?: { name: string; image: BlockImage }[];
  phone?: BlockImage;
  site?: string;
}

export default function WebsiteFrames({ desktop, desktopName, pages, phone, site }: Props) {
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
  const all = websitePages(desktop, desktopName, pages);
  const tabs = hasTabs(all);
  return (
    <div className="cs-web-frames" data-phone={phone ? "" : undefined} data-tabs={tabs ? "" : undefined}>
      {tabs ? (
        <WebsitePagesFrame pages={all} sizes={SIZES.desktop} {...shared}>
          {pause("desktop")}
        </WebsitePagesFrame>
      ) : (
        <WebsiteFrame kind="desktop" image={desktop} sizes={SIZES.desktop} {...shared}>
          {pause("desktop")}
        </WebsiteFrame>
      )}
      {phone && (
        <WebsiteFrame kind="phone" image={phone} sizes={SIZES.phone} {...shared}>
          {pause("phone")}
        </WebsiteFrame>
      )}
    </div>
  );
}
