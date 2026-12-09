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
import { createPortal } from "react-dom";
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
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [armed, setArmed] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  const onEnter = (e: React.PointerEvent, a: ShownAssociate) => {
    if (!wantsPreview(e) || !a.piece.preview) return;
    setArmed(true);
    wordsRef.current = (e.currentTarget as HTMLElement).querySelector(".as-row-words");
    pointer.current = { x: e.clientX, y: e.clientY };
    move(previewRef.current, wordsRef.current, pointer.current);
    setCurrent(a.slug);
  };
  const onMove = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY };
    if (current) move(previewRef.current, wordsRef.current, pointer.current);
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
      {/* The preview is fixed to the viewport, so it lives on document.body: the About section reveals
          with a transform, and a transformed ancestor would turn position: fixed into positioning inside
          it. Mounted once armed (the pointer's first entry), so nothing renders before then. */}
      {armed &&
        createPortal(
          <div
            className="as-preview"
            // Placed as soon as it mounts, so the first hover shows it beside the pointer at once.
            ref={(el) => {
              previewRef.current = el;
              if (el && pointer.current) move(el, wordsRef.current, pointer.current);
            }}
            aria-hidden="true" data-show={current ? true : undefined}>
            <div className="as-preview-frame">
              {associates.map((a) =>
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
          </div>,
          document.body
        )}
    </div>
  );
}
