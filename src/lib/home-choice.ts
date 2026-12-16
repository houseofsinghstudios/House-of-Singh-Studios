// The business type chosen in the homepage (01) Selected work, shared with (04) Start, which shows its
// label on the call brief. Page state only: it lives in memory for this visit to the homepage, never in
// the address or in storage. Selected work sets it (and clears it when it leaves the page); Start reads
// it. The label travels with the id, because the business types come from Studio and only Selected
// work has the list. Two strings, so each snapshot is stable for useSyncExternalStore.
import { useSyncExternalStore } from "react";
import type { BusinessTypeId } from "@/lib/work-index";

let sector: BusinessTypeId | undefined;
let label: string | undefined;
const listeners = new Set<() => void>();

export function setHomeSector(next: BusinessTypeId | undefined, nextLabel?: string) {
  const nextName = next ? nextLabel : undefined;
  if (next === sector && nextName === label) return;
  sector = next;
  label = nextName;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

// The chosen business type's label ("Food and drink"), for the call brief's "Business" row. Nothing is
// chosen on the server, so the first render always matches.
export function useHomeBusinessLabel(): string | undefined {
  return useSyncExternalStore(subscribe, () => label, () => undefined);
}
