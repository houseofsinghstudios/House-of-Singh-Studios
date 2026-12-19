"use client";
// A client component: Your market above 1080px. The markets in their groups on the left, each a button
// (aria-pressed, aria-controls) once the page runs in the browser and a plain link to its industry page
// before (and without JavaScript); the panel on the right. Every market's panel sits in one grid cell,
// so the cell is always as tall as the tallest and a pick never moves the page: the others are hidden
// (visibility) and inert, never removed, and the chosen one fades in over 0.3s. The panels themselves
// are rendered on the server (YourMarketPanel); this places them.

import IntentLink from "@/components/IntentLink";
import { useInBrowser } from "@/lib/use-in-browser";
import type { MarketGroup } from "@/lib/your-market";
import type { MarketSlot } from "./YourMarket";

const panelId = (slug: string) => `ym-d-${slug}`;

interface Props {
  markets: MarketSlot[];
  groups: MarketGroup[];
  chosen: string;
  onPick: (slug: string) => void;
}

export default function MarketDesk({ markets, groups, chosen, onPick }: Props) {
  const inBrowser = useInBrowser();
  const name = (slug: string) => markets.find((m) => m.slug === slug)?.name ?? slug;
  return (
    <div className="ym-desk">
      <div className="ym-list">
        {groups.map((g) => (
          <div key={g.id} className="ym-group">
            {g.label && (
              <p className="editorial-label ym-group-label">
                {g.label} <span className="ym-group-count">({g.count})</span>
              </p>
            )}
            <ul className="ym-markets">
              {g.slugs.map((slug) => (
                <li key={slug}>
                  {inBrowser ? (
                    <button type="button" className="ym-market" aria-pressed={slug === chosen} aria-controls={panelId(slug)} data-on={slug === chosen || undefined} onClick={() => onPick(slug)}>
                      {name(slug)}
                    </button>
                  ) : (
                    <IntentLink href={`/industries/${slug}`} className="ym-market" data-on={slug === chosen || undefined}>
                      {name(slug)}
                    </IntentLink>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="ym-panels">
        {markets.map((m) => (
          <div key={m.slug} id={panelId(m.slug)} className="ym-panel" data-on={m.slug === chosen || undefined} inert={inBrowser && m.slug !== chosen ? true : undefined}>
            {m.desk}
          </div>
        ))}
      </div>
    </div>
  );
}
