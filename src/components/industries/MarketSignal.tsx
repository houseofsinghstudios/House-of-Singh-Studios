"use client";
// A client component: it writes to sessionStorage, which only exists in the browser. On an industry page,
// and on a case study that exactly one industry lists, it remembers the market for the homepage's
// (02) Your market, which then opens on it later in the same visit (src/lib/home-market.ts). Renders
// nothing.
import { useEffect } from "react";
import { rememberMarket } from "@/lib/home-market";

export default function MarketSignal({ slug }: { slug: string }) {
  useEffect(() => rememberMarket(slug), [slug]);
  return null;
}
