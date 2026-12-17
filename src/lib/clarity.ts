// Microsoft Clarity follows analytics consent the way Google Analytics does: nothing is loaded or sent
// until consent is granted. Granted: the official queue stub, the consent signal, then the tag, once
// per page. Withdrawn: Clarity is stopped (src/lib/consent.ts has already sent the denied signal and
// removed its cookies). Granted again on the same page: it starts again. Unit tested without a browser.
//
// The studio's own browsers (since 16 Dec 2026): when the analytics helper marks the browser internal
// (?hos_internal=1, kept in localStorage "hos-internal"), Clarity is told so with a custom tag,
// traffic_type "internal", once it runs, so its dashboards can filter the studio's visits out as GA4
// does. Consent gating is unchanged: nothing is set before consent is granted.

import type { ConsentState } from "@/lib/consent";
import { INTERNAL_KEY, INTERNAL_PARAM, flagFromSearch } from "@/lib/analytics";

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
export type ClarityWindow = { clarity?: ClarityFn; __hosClarity?: "running" | "stopped"; __hosClarityInternal?: boolean };

// Whether this browser is the studio's own: this address's ?hos_internal decides if present, else what
// the analytics helper stored. Read only: the helper (GoogleAnalytics) keeps the stored flag.
export function isInternalBrowser(search: string, store: Pick<Storage, "getItem"> | null): boolean {
  let stored = false;
  try {
    stored = store?.getItem(INTERNAL_KEY) === "1";
  } catch {
    // Storage blocked: only the parameter counts.
  }
  return flagFromSearch(search, INTERNAL_PARAM, stored);
}

// traffic_type "internal", once per page, while Clarity runs. The queue stub keeps the call until the
// tag has loaded.
function tagInternal(w: ClarityWindow, internal: boolean) {
  if (!internal || w.__hosClarityInternal || w.__hosClarity !== "running") return;
  w.clarity?.("set", "traffic_type", "internal");
  w.__hosClarityInternal = true;
}

export function followClarity(state: ConsentState, w: ClarityWindow, loadTag: () => void, internal = false) {
  if (state !== "granted") {
    if (w.__hosClarity === "running") {
      w.clarity?.("stop");
      w.__hosClarity = "stopped";
    }
    return;
  }
  if (w.__hosClarity === "running") return tagInternal(w, internal);
  if (w.__hosClarity === "stopped") {
    w.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    w.clarity?.("start");
    w.__hosClarity = "running";
    return tagInternal(w, internal);
  }
  // The official snippet's queue stub: calls made before the tag loads are kept and replayed.
  w.clarity =
    w.clarity ||
    (function (...args: unknown[]) {
      (w.clarity!.q = w.clarity!.q || []).push(args);
    } as ClarityFn);
  w.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  loadTag();
  w.__hosClarity = "running";
  tagInternal(w, internal);
}
