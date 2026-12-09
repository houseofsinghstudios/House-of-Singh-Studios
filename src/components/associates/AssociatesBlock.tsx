"use client";
// A client component: the Studio Associates block on /about ((06) Collaborators, under the network
// cards, anchor #associates). Rows in the site's row language, each a whole row link to the associate's
// newest piece. With a mouse above 1080px, the row takes the Cloudy White ground and a decorative 300 by
// 220 preview of the piece follows the pointer, placed by the What we do rule (placePreview) so it never
// covers the row's words; images load only after the pointer first enters the block, never priority.
// Without JavaScript the rows and links still work; phones get no preview. Rendered only when
// showAssociates is true (the page decides).
import Image from "next/image";
import { useRef, useState } from "react";
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { placePreview } from "@/lib/what-we-do";
import { ABOUT, type ShownAssociate } from "@/lib/associates";
import "./associates.css";

const PREVIEW_MEDIA = "(hover: hover) and (min-width: 1081px)";
const wantsPreview = (e: React.PointerEvent) => e.pointerType === "mouse" && window.matchMedia(PREVIEW_MEDIA).matches;

// Puts the preview beside the pointer, above or below the row's words, under the header's edge.
function move(el: HTMLDivElement | null, words: Element | null, pointer: { x: number; y: number }) {
  if (!el || !words) return;
  const root = document.documentElement;
  const edge = parseFloat(getComputedStyle(root).getPropertyValue("--header-edge")) || 0;
  const place = placePreview(pointer, words.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, { width: root.clientWidth, top: edge });
  el.style.setProperty("--x", `${place.left}px`);
  el.style.setProperty("--y", `${place.top}px`);
}

function Row({ a, n, onEnter, onMove, onLeave }: { a: ShownAssociate; n: number; onEnter: (e: React.PointerEvent, a: ShownAssociate) => void; onMove: (e: React.PointerEvent) => void; onLeave: () => void }) {
  return (
    <li className="as-row row-bleed" onPointerEnter={(e) => onEnter(e, a)} onPointerMove={onMove} onPointerLeave={onLeave}>
      <span className="as-row-num editorial-label">{String(n).padStart(2, "0")}</span>
      <div className="as-row-words">
        <h3 className="as-row-name">{a.name}</h3>
        {a.specialty && <p className="as-row-spec editorial-label">{a.specialty}</p>}
        {a.oneLine && <p className="as-row-line">{a.oneLine}</p>}
      </div>
      {/* The whole row is this link (its ::after), visible words first, then who and what, unseen. */}
      <IntentLink href={`/work/${a.piece.slug}`} className="as-row-see" data-cursor="link" onClick={() => track("associate_row_click", { associate: a.slug })}>
        {ABOUT.rowLink}
        <span className="sr-only">
          : {a.piece.title}, by {a.name}
        </span>
      </IntentLink>
    </li>
  );
}

export default function AssociatesBlock({ associates }: { associates: ShownAssociate[] }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<Element | null>(null);
  const [armed, setArmed] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  const onEnter = (e: React.PointerEvent, a: ShownAssociate) => {
    if (!wantsPreview(e) || !a.piece.preview) return;
    setArmed(true);
    wordsRef.current = (e.currentTarget as HTMLElement).querySelector(".as-row-words");
    move(previewRef.current, wordsRef.current, { x: e.clientX, y: e.clientY });
    setCurrent(a.slug);
  };
  const onMove = (e: React.PointerEvent) => {
    if (current) move(previewRef.current, wordsRef.current, { x: e.clientX, y: e.clientY });
  };
  const onLeave = () => setCurrent(null);

  return (
    <div id="associates" className="as-block" onPointerEnter={(e) => wantsPreview(e) && setArmed(true)}>
      <p className="editorial-label as-block-label">{ABOUT.label}</p>
      <p className="as-block-line">{ABOUT.line}</p>
      <ol className="as-rows">
        {associates.map((a, i) => (
          <Row key={a.slug} a={a} n={i + 1} onEnter={onEnter} onMove={onMove} onLeave={onLeave} />
        ))}
      </ol>
      <div className="as-preview" ref={previewRef} aria-hidden="true" data-show={current ? true : undefined}>
        <div className="as-preview-frame">
          {armed &&
            associates.map((a) =>
              a.piece.preview ? (
                <Image
                  key={a.slug}
                  src={a.piece.preview.src}
                  alt=""
                  fill
                  sizes="300px"
                  className="as-preview-img"
                  data-on={current === a.slug ? true : undefined}
                  style={{ objectFit: "cover", objectPosition: a.piece.preview.position }}
                />
              ) : null
            )}
        </div>
      </div>
    </div>
  );
}
