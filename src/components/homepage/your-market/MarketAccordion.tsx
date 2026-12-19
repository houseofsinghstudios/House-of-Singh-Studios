"use client";
// A client component: Your market at 1080px and below, an accordion in the same groups. Each row is an
// h3 holding a button (aria-expanded, aria-controls) with the name and a 12px plus that turns into a
// minus; one row open at a time, the chosen market first. Before the page runs in the browser (and
// without JavaScript) each row is a plain link to its industry page and the default market's panel
// shows open under its row. A panel opens by its grid rows (0fr to 1fr over 0.6s). Opening a row never
// moves it under the finger: a row open above it closes at once, and the page scrolls by exactly the
// height it lost, so the tapped row stays where it was. The panels themselves are rendered on the
// server (YourMarketPanel); this places them.

import { useLayoutEffect, useRef, useState } from "react";
import IntentLink from "@/components/IntentLink";
import { useInBrowser } from "@/lib/use-in-browser";
import type { MarketGroup } from "@/lib/your-market";
import type { MarketSlot } from "./YourMarket";

const panelId = (slug: string) => `ym-m-${slug}`;

type Lenis = { scrollTo: (target: number, options: { immediate: boolean; force: boolean }) => void };

// The page by delta pixels, through Lenis when it runs (it would otherwise undo a plain scroll).
function scrollPageBy(delta: number) {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(window.scrollY + delta, { immediate: true, force: true });
  else window.scrollBy(0, delta);
}

interface Props {
  markets: MarketSlot[];
  groups: MarketGroup[];
  chosen: string;
  onPick: (slug: string) => void;
}

export default function MarketAccordion({ markets, groups, chosen, onPick }: Props) {
  const inBrowser = useInBrowser();
  // The chosen row's panel is open unless the visitor closed it.
  const [closed, setClosed] = useState(false);
  // The panel closing at once (a row open above the tapped one), and the tapped row's place before.
  const [instant, setInstant] = useState<string | null>(null);
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);
  const order = groups.flatMap((g) => g.slugs);
  const open = closed ? null : chosen;

  useLayoutEffect(() => {
    const at = anchor.current;
    anchor.current = null;
    if (at) {
      const delta = at.el.getBoundingClientRect().top - at.top;
      if (Math.abs(delta) >= 1) scrollPageBy(delta);
    }
    if (!instant) return;
    const frame = requestAnimationFrame(() => setInstant(null));
    return () => cancelAnimationFrame(frame);
  }, [open, instant]);

  const tap = (slug: string, el: HTMLElement) => {
    if (slug === open) return setClosed(true);
    anchor.current = { el, top: el.getBoundingClientRect().top };
    if (open && order.indexOf(open) < order.indexOf(slug)) setInstant(open);
    setClosed(false);
    if (slug !== chosen) onPick(slug);
  };

  return (
    <div className="ym-phone">
      {groups.map((g) => (
        <div key={g.id} className="ym-acc-group">
          {g.label && (
            <p className="editorial-label ym-group-label">
              {g.label} <span className="ym-group-count">({g.count})</span>
            </p>
          )}
          <ul className="ym-acc">
            {g.slugs.map((slug) => {
              const m = markets.find((x) => x.slug === slug);
              if (!m) return null;
              const isOpen = slug === open;
              return (
                <li key={slug} className="ym-acc-item">
                  <h3 className="ym-acc-heading">
                    {inBrowser ? (
                      <button type="button" className="ym-acc-row" aria-expanded={isOpen} aria-controls={panelId(slug)} onClick={(e) => tap(slug, e.currentTarget)}>
                        <span className="ym-acc-name">{m.name}</span>
                        <span className="ym-plus" aria-hidden="true" />
                      </button>
                    ) : (
                      <IntentLink href={`/industries/${slug}`} className="ym-acc-row">
                        <span className="ym-acc-name">{m.name}</span>
                      </IntentLink>
                    )}
                  </h3>
                  <div id={panelId(slug)} className="ym-acc-panel" data-open={isOpen || undefined} data-instant={instant === slug || undefined} inert={inBrowser && !isOpen ? true : undefined}>
                    <div className="ym-acc-inner">
                      {m.phone}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
