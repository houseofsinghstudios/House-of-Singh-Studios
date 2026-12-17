// The market chosen in the homepage (02) Your market, shared with (04) Start, which shows its name on
// the call brief's "Market" row (since 16 Dec 2026; it carried the business type chosen in (01)
// Selected work before). Set only when the visitor picked a market or the session chose one (an
// industry page or a single market case study seen earlier in the visit), never for the untouched
// default, so the row never claims a choice nobody made. Page state only: in memory for this visit to
// the homepage, never in the address. Your market sets it and clears it when it leaves the page; Start
// reads it. One string, so each snapshot is stable for useSyncExternalStore.
import { useSyncExternalStore } from "react";

let market: string | undefined;
const listeners = new Set<() => void>();

// The market's name ("Coffee and tea"), or undefined to clear it.
export function setHomeMarket(name: string | undefined) {
  if (name === market) return;
  market = name;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

// Nothing is chosen on the server, so the first render always matches.
export function useHomeMarket(): string | undefined {
  return useSyncExternalStore(subscribe, () => market, () => undefined);
}
