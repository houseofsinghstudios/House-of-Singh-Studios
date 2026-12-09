"use client";
// A client component: the /work Grid, the default view (and the page without JavaScript). The same
// order as the Index: the matches first, then the invitation row, then "Other work" (names in
// Accessible Ash, images at 45 percent, both full while hovered) and the rest, then the Studio
// Associates tier. Nothing is ever hidden. Two columns above 768px, one at 768px and below.

import { useMemo } from "react";
import { useMediaQuery, REDUCED_MOTION } from "@/lib/use-media-query";
import WorkCard, { type CardFlip } from "./WorkCard";
import { Invite, Tier } from "./WorkInvite";
import { useCardFlip } from "./use-card-flip";
import type { WorkItem } from "./types";
import type { IndustryLink } from "@/data/industries";
import "./work-grid.css";

interface Props {
  matches: WorkItem[];
  rest: WorkItem[];
  associates: WorkItem[];
  hasChoice: boolean;
  question: string | null;
  market: IndustryLink[];
  onProjectClick?: (slug: string) => void;
}

export default function WorkGrid({ matches, rest, associates, hasChoice, question, market, onProjectClick }: Props) {
  const reduced = useMediaQuery(REDUCED_MOTION);
  const all = useMemo(() => [...matches, ...rest, ...associates], [matches, rest, associates]);
  const flip = useCardFlip(all, reduced);
  // The first two cards in the page's order form the first row: they load eagerly, the very first first.
  const position = new Map(all.map((p, i) => [p.slug, i]));

  const card = (item: WorkItem, dim: boolean) => {
    const at = position.get(item.slug) ?? 99;
    const state: CardFlip = {
      image: flip.slug === item.slug ? flip.image : 0,
      step: flip.step,
      cycling: flip.cycling && flip.slug === item.slug,
      armed: flip.armed.has(item.slug),
    };
    return (
      <WorkCard
        key={item.slug}
        item={item}
        dim={dim}
        loading={at === 0 ? "first" : at < 2 ? "eager" : "lazy"}
        flip={state}
        onEnter={flip.enter}
        onFocus={flip.focus}
        onLeave={flip.leave}
        onCycleEnd={flip.onCycleEnd}
        onLoaded={flip.onLoaded}
        onProjectClick={onProjectClick}
      />
    );
  };

  const noMatch = hasChoice && matches.length === 0;
  return (
    <div className="wg">
      {noMatch && <p className="wi-empty">Nothing for that combination yet.</p>}
      {matches.length > 0 && <ul className="wg-grid">{matches.map((item) => card(item, false))}</ul>}
      {matches.length > 0 && question && <Invite question={question} market={market} from="work" />}
      {hasChoice && rest.length > 0 && <h2 className="editorial-label wi-other">Other work</h2>}
      <ul className="wg-grid">{rest.map((item) => card(item, hasChoice))}</ul>
      {associates.length > 0 && (
        <Tier>
          <ul className="wg-grid">{associates.map((item) => card(item, hasChoice))}</ul>
        </Tier>
      )}
    </div>
  );
}
