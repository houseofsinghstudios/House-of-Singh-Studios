// The homepage (02) Your market: which market it opens on. Coffee and tea by default. An industry page,
// or a case study listed by exactly one industry, writes its market's slug to sessionStorage
// ("hos-market", the most recent wins; nothing for a case study several industries list), and the
// homepage opens on it later in the same visit. Nothing else decides it: never the hero, the referrer or
// the visitor's location. Every read and write sits inside try/catch, so blocked storage means the default.

export const MARKET_KEY = "hos-market";
export const DEFAULT_MARKET = "coffee-tea";

type Store = Pick<Storage, "getItem" | "setItem">;

function sessionStore(): Store | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

// The market this visit last looked at, if it is a live one.
export function sessionMarket(live: readonly string[], store: Store | null = sessionStore()): string | null {
  try {
    const slug = store?.getItem(MARKET_KEY) ?? null;
    return slug && live.includes(slug) ? slug : null;
  } catch {
    return null;
  }
}

export function rememberMarket(slug: string, store: Store | null = sessionStore()) {
  try {
    store?.setItem(MARKET_KEY, slug);
  } catch {
    // Storage blocked or full: the homepage opens on the default.
  }
}

// The market a case study signals: its one industry, or none when several (or no) industries list it.
export function caseStudyMarket(industries: readonly { slug: string }[]): string | null {
  return industries.length === 1 ? industries[0].slug : null;
}
