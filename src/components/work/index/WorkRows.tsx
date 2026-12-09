"use client";
// A client component: the index rows tell the image window what the visitor is pointing at or has
// focused (WorkIndex owns that state). Matches first; then "Other work" and the rest, dimmed in
// colour (never opacity). Nothing is ever hidden. The invitation row and the Studio Associates tier's
// head are shared with the Grid (WorkInvite).

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import type { IndustryLink } from "@/data/industries";
import type { WorkItem } from "./types";
import { Invite, Tier } from "./WorkInvite";

interface RowHandlers {
  onRowEnter: (item: WorkItem) => void;
  onRowFocus: (item: WorkItem) => void;
  onImageEnter: (item: WorkItem, image: number) => void;
  onImageLeave: () => void;
}

interface RowProps extends RowHandlers {
  item: WorkItem;
  dim: boolean;
  // /work only: the homepage rows are the name and the meta line, with no strip (owner decision, Dec 2026).
  strip: boolean;
  onProjectClick?: (slug: string) => void;
}

// The strip (/work): up to six images, 24px tall at their true proportions. Decorative: the name is the link.
function Strip({ item, onImageEnter, onImageLeave }: Pick<RowProps, "item" | "onImageEnter" | "onImageLeave">) {
  return (
    <div className="wi-strip" aria-hidden="true">
      {item.images.slice(0, 6).map((image, i) => (
        <span key={image.src} className="wi-strip-item" onPointerEnter={() => onImageEnter(item, i)} onPointerLeave={onImageLeave}>
          <Image src={image.src} alt="" width={image.width} height={image.height} sizes="60px" loading="lazy" className="wi-strip-img" />
        </span>
      ))}
    </div>
  );
}

function Row({ item, dim, strip, onProjectClick, onRowEnter, onRowFocus, onImageEnter, onImageLeave }: RowProps) {
  return (
    <li className="wi-row" data-dim={dim || undefined} data-slug={item.slug} onPointerEnter={() => onRowEnter(item)} onFocus={() => onRowFocus(item)}>
      <span className="wi-num" aria-hidden="true">
        {String(item.number).padStart(2, "0")}
      </span>
      {/* The one view transition name per project on this page, so the case study title morphs. */}
      <h3 className="wi-name" style={{ viewTransitionName: `project-${item.slug}` }}>
        <IntentLink href={`/work/${item.slug}`} className="wi-name-link" onClick={onProjectClick ? () => onProjectClick(item.slug) : undefined}>
          {item.title}
        </IntentLink>
      </h3>
      {strip && <Strip item={item} onImageEnter={onImageEnter} onImageLeave={onImageLeave} />}
      <p className="wi-meta">
        <span>{item.meta}</span>
        {/* No year on any row (since Dec 2026): only the type label for non client work, on the right. */}
        {item.typeLabel && (
          <span className="wi-year">
            <span className="editorial-label wi-type">{item.typeLabel}</span>
          </span>
        )}
      </p>
    </li>
  );
}

interface Props extends RowHandlers {
  matches: WorkItem[];
  rest: WorkItem[];
  hasChoice: boolean;
  question: string | null;
  listRef: React.RefObject<HTMLDivElement | null>;
  onListLeave: () => void;
  // The homepage: rows without the strip (so none of its images load), and "More from the studio" as a
  // small label (the section's sentence is its h2) where /work has the h2 "Other work".
  home?: boolean;
  // The live industry pages for the chosen business type (none without one, or for a discipline only):
  // "(Your market)" and a "How we work with <linkPhrase>" link each, under the question.
  market?: IndustryLink[];
  // /work only: the Studio Associates tier, after everything else (none on the homepage).
  associates?: WorkItem[];
  // /work only: work_project_click { project, view: "index" } (never from the homepage rows).
  onProjectClick?: (slug: string) => void;
}

export default function WorkRows({ matches, rest, hasChoice, question, listRef, onListLeave, home, market = [], associates = [], onProjectClick, ...handlers }: Props) {
  const noMatch = hasChoice && matches.length === 0;
  const row = (item: WorkItem, dim: boolean) => <Row key={item.slug} item={item} dim={dim} strip={!home} onProjectClick={onProjectClick} {...handlers} />;
  return (
    <div className="wi-list" ref={listRef} onPointerLeave={onListLeave}>
      {noMatch && <p className="wi-empty">Nothing for that combination yet.</p>}
      {matches.length > 0 && <ul className="wi-rows">{matches.map((item) => row(item, false))}</ul>}
      {matches.length > 0 && question && <Invite question={question} market={market} from={home ? "home" : "work"} />}
      {hasChoice && rest.length > 0 && (home ? <p className="editorial-label wi-other">More from the studio</p> : <h2 className="editorial-label wi-other">Other work</h2>)}
      <ul className="wi-rows">{rest.map((item) => row(item, hasChoice))}</ul>
      {/* Dimmed with the rest while a choice is made, since they are never a match. */}
      {!home && associates.length > 0 && (
        <Tier>
          <ul className="wi-rows">{associates.map((item) => row(item, hasChoice))}</ul>
        </Tier>
      )}
    </div>
  );
}
