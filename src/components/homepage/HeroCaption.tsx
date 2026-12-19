"use client";
// A client component: the caption follows the image on show. Every project's caption is in the page,
// stacked in one grid cell (as tall as the tallest, so a change never moves anything), and the one on
// show is the one at the hero's index, the same index the image and the word read (heroFrame). No
// state or timer of its own: the old caption fades out over the first half of the image's crossfade
// and the new one fades in over the second half, so the name changes as the new image takes over
// (hero.css). A late image holds the index, so it holds the caption too. Reduced motion: at once.
//
// Desktop: the name, its line and "View project", stacked at the foot of the text column. Phones: the
// name and "View project" on one row under the image; the line is hidden. No Client or Exploration
// tag here, on purpose: the case study page carries it. Captions not on show are hidden and inert, so
// Tab and screen readers meet only the one on show.

import IntentLink from "@/components/IntentLink";
import { heroLinkTopic, VIEW_PROJECT, type HeroEntry } from "@/lib/homepage-hero";

interface Props {
  entries: HeroEntry[];
  index: number;
  onOpen: (slug: string) => void;
}

export default function HeroCaption({ entries, index, onOpen }: Props) {
  // The outer box enters once with the page; the stacked captions change with the image.
  return (
    <div className="hero-caption">
      <div className="hero-caption-stack">
        {entries.map((entry, i) => (
          <div key={entry.slug} className="hero-caption-body" data-visible={i === index} inert={i !== index}>
            <p className="hero-caption-name">{entry.heroName}</p>
            {entry.heroLine && <p className="hero-caption-line">{entry.heroLine}</p>}
            <IntentLink href={`/work/${entry.slug}`} className="hero-caption-link" onClick={() => onOpen(entry.slug)}>
              {VIEW_PROJECT}
              <span className="sr-only">{heroLinkTopic(entry.heroName)}</span>
            </IntentLink>
          </div>
        ))}
      </div>
    </div>
  );
}
