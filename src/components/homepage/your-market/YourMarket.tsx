"use client";
// A client component: the homepage's (02) Your market, the markets and their panels. One choice drives
// both layouts: the list and panel above 1080px (MarketDesk) and the accordion at 1080px and below
// (MarketAccordion); CSS shows one of them. The choice, the session's market and the analytics live in
// useYourMarket.

import type { MarketGroup } from "@/lib/your-market";
import MarketDesk from "./MarketDesk";
import MarketAccordion from "./MarketAccordion";
import type { MarketView } from "./YourMarketPanel";
import { useYourMarket } from "./use-your-market";
import "@/components/associates/associates.css";

interface Props {
  markets: MarketView[];
  groups: MarketGroup[];
  // The market it opens on (defaultMarket: coffee and tea).
  first: string;
}

export default function YourMarket({ markets, groups, first }: Props) {
  const { chosen, pick, rootRef } = useYourMarket(markets, first);
  return (
    <div className="ym-body" ref={rootRef}>
      <MarketDesk markets={markets} groups={groups} chosen={chosen} onPick={pick} />
      <MarketAccordion markets={markets} groups={groups} chosen={chosen} onPick={pick} />
    </div>
  );
}
