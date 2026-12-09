"use client";
// A client component: the index rows tell the image window what the visitor is pointing at or has
// focused (WorkIndex owns that state). Matches first; then "Other work" and the rest, dimmed in
// colour (never opacity). Nothing is ever hidden.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import type { IndustryLink } from "@/data/industries";
import type { WorkItem } from "./types";
import { ASSOCIATES_HREF, TIER } from "@/lib/associates";
import "@/components/associates/associates.css";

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

function Row({ item, dim, strip, onRowEnter, onRowFocus, onImageEnter, onImageLeave }: RowProps) {
  return (
    <li className="wi-row" data-dim={dim || undefined} data-slug={item.slug} onPointerEnter={() => onRowEnter(item)} onFocus={() => onRowFocus(item)}>
      <span className="wi-num" aria-hidden="true">
        {String(item.number).padStart(2, "0")}
      </span>
      {/* The one view transition name per project on this page, so the case study title morphs. */}
      <h3 className="wi-name" style={{ viewTransitionName: `project-${item.slug}` }}>
        <IntentLink href={`/work/${item.slug}`} className="wi-name-link">
          {item.title}
        </IntentLink>
      </h3>
      {strip && <Strip item={item} onImageEnter={onImageEnter} onImageLeave={onImageLeave} />}
      <p className="wi-meta">
        <span>{item.meta}</span>
        {/* The year on /work only; the homepage rows keep just the type label, in the same place. */}
        {((strip && item.year) || item.typeLabel) && (
          <span className="wi-year">
            {strip && item.year}
            {item.typeLabel && <span className="editorial-label wi-type">{item.typeLabel}</span>}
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
}

// "From Studio Associates": an h2 in the "Other work" style, the line, "Who they are", then the rows,
// dimmed with the rest while a choice is made, since they are never a match.
function Tier({ rows }: { rows: React.ReactNode }) {
  return (
    <div className="wi-assoc">
      <h2 className="editorial-label wi-other">{TIER.heading}</h2>
      <p className="wi-assoc-line">{TIER.line}</p>
      <p className="wi-assoc-link">
        <IntentLink href={ASSOCIATES_HREF} className="as-link" data-cursor="link">
          <span className="as-link-text">{TIER.link}</span>
        </IntentLink>
      </p>
      <ul className="wi-rows">{rows}</ul>
    </div>
  );
}

// "(Your market)": the industry pages for the chosen business type, under the invitation's question.
function Market({ market, from }: { market: IndustryLink[]; from: "work" | "home" }) {
  if (market.length === 0) return null;
  return (
    <div className="wi-market">
      <p className="editorial-label wi-market-label">(Your market)</p>
      <ul className="wi-market-links">
        {market.map((m) => (
          <li key={m.slug}>
            <IntentLink href={`/industries/${m.slug}`} className="wi-market-link" data-cursor="link" onClick={() => track("industry_link_click", { industry: m.slug, from })}>
              <span className="wi-market-text">How we work with {m.linkPhrase}</span>
            </IntentLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function WorkRows({ matches, rest, hasChoice, question, listRef, onListLeave, home, market = [], associates = [], ...handlers }: Props) {
  const noMatch = hasChoice && matches.length === 0;
  const row = (item: WorkItem, dim: boolean) => <Row key={item.slug} item={item} dim={dim} strip={!home} {...handlers} />;
  return (
    <div className="wi-list" ref={listRef} onPointerLeave={onListLeave}>
      {noMatch && <p className="wi-empty">Nothing for that combination yet.</p>}
      {matches.length > 0 && <ul className="wi-rows">{matches.map((item) => row(item, false))}</ul>}
      {matches.length > 0 && question && (
        <div className="wi-invite">
          <div className="wi-invite-main">
            <p className="wi-invite-question">{question}</p>
            <Market market={market} from={home ? "home" : "work"} />
          </div>
          <IntentLink href="/start" className="wi-invite-link" data-cursor="link">
            Plan your project
          </IntentLink>
        </div>
      )}
      {hasChoice && rest.length > 0 && (home ? <p className="editorial-label wi-other">More from the studio</p> : <h2 className="editorial-label wi-other">Other work</h2>)}
      <ul className="wi-rows">{rest.map((item) => row(item, hasChoice))}</ul>
      {!home && associates.length > 0 && <Tier rows={associates.map((item) => row(item, hasChoice))} />}
    </div>
  );
}
