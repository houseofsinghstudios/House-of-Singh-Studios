"use client";
// A client component: "Stack them" moves the six AI outputs from their 3 by 2 grid into one frame at
// about 20 percent opacity each, so the shapes they share show through each other, and back (0.8s, the
// site easing; at once with reduced motion, approach.css). The button keeps its name and reports its
// state with aria-pressed. It carries .needs-js: without JavaScript the grid simply shows. Each tile
// moves by transform only, so nothing around it shifts. Analytics: approach_stack_toggle { state }.

import { useState } from "react";
import Image from "next/image";
import { track } from "@/lib/analytics";
import type { DemoImage } from "@/data/approach-demo";

interface Props {
  images: readonly DemoImage[];
  caption: string;
  button: string;
}

export default function StackDemo({ images, caption, button }: Props) {
  const [stacked, setStacked] = useState(false);
  const toggle = () => {
    const next = !stacked;
    setStacked(next);
    track("approach_stack_toggle", { state: next ? "stacked" : "grid" });
  };
  return (
    <>
      <ul className="ap-tiles" data-stacked={stacked ? "true" : undefined}>
        {images.map((image, i) => (
          <li key={image.src} className="ap-tile" style={{ "--c": i % 3, "--r": Math.floor(i / 3) } as React.CSSProperties}>
            <div className="ap-tile-frame">
              {/* Served as they are (the loader passes /public files through), so unoptimized: no srcset of
                  identical addresses. */}
              <Image src={image.src} alt={image.alt} fill unoptimized loading="lazy" className="ap-tile-img" />
            </div>
            <p className="editorial-label ap-tile-caption">{caption}</p>
          </li>
        ))}
      </ul>
      <button type="button" className="ap-stack-btn needs-js" aria-pressed={stacked} onClick={toggle} data-cursor="link">
        {button}
      </button>
    </>
  );
}
