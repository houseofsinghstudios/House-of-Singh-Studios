"use client";
// A client hook: which market the homepage's (02) Your market shows. It opens on the default (coffee and
// tea). After mount, before the section scrolls into view, the market this visit last looked at
// (sessionStorage "hos-market", src/lib/home-market.ts) takes its place; on phones only while the
// section is still below the fold, because there it opens an accordion row. The visitor's pick, or the
// session's, goes to (04) Start's Market row (setHomeMarket); the untouched default never does.
// home_market_view once, when the section is first half in view; home_market_pick on every pick.

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { setHomeMarket } from "@/lib/home-choice";
import { sessionMarket } from "@/lib/home-market";

const PHONE = "(max-width: 1080px)";

type Source = "default" | "session";

// Half of the section, or half of the window when the section is taller than it, is on screen.
function halfInView(entry: IntersectionObserverEntry): boolean {
  const room = Math.min(entry.boundingClientRect.height, window.innerHeight);
  return entry.isIntersecting && entry.intersectionRect.height >= room * 0.5;
}

export function useYourMarket(markets: readonly { slug: string; name: string }[], first: string) {
  const [chosen, setChosen] = useState(first);
  const rootRef = useRef<HTMLDivElement>(null);
  const source = useRef<Source>("default");
  const current = useRef(first);
  const nameOf = useCallback((slug: string) => markets.find((m) => m.slug === slug)?.name, [markets]);

  // The session's market, read once after mount.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const slug = sessionMarket(markets.map((m) => m.slug));
      const root = rootRef.current;
      if (!slug || !root) return;
      if (window.matchMedia(PHONE).matches && root.getBoundingClientRect().top < window.innerHeight) return;
      source.current = "session";
      current.current = slug;
      setChosen(slug);
      setHomeMarket(nameOf(slug));
    });
    return () => cancelAnimationFrame(frame);
  }, [markets, nameOf]);

  // home_market_view, once.
  useEffect(() => {
    const root = rootRef.current?.closest("section");
    if (!root) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some(halfInView)) return;
        watch.disconnect();
        track("home_market_view", { market: current.current, source: source.current });
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    );
    watch.observe(root);
    return () => watch.disconnect();
  }, []);

  // Start's Market row empties when the homepage is left.
  useEffect(() => () => setHomeMarket(undefined), []);

  const pick = useCallback((slug: string) => {
    current.current = slug;
    setChosen(slug);
    setHomeMarket(nameOf(slug));
    track("home_market_pick", { market: slug });
  }, [nameOf]);

  return { chosen, pick, rootRef };
}
