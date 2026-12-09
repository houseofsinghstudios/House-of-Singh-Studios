"use client";
// A client hook: which Grid card is flipping, and through which of its images (/work, the Grid view).
// One card at a time, as the Index window. A mouse on a card flips its images in order every 700ms,
// looping, as hard cuts; leaving returns to the first image at once. Keyboard focus plays one round,
// then holds on the first image. Touch screens and reduced motion never flip. A flip waits for the next
// image to have loaded and decoded, so a frame is never blank; the images after the first mount only
// once the pointer (or focus) has first entered that card (armed), so none loads with the page.

import { useCallback, useRef, useState } from "react";
import type { WorkItem } from "./types";

type Mode = "idle" | "hover" | "focus" | "held";
interface FlipState {
  slug: string | null;
  image: number;
  mode: Mode;
  // Bumped for every image shown, so the progress line starts again.
  step: number;
}

const IDLE: FlipState = { slug: null, image: 0, mode: "idle", step: 0 };

export function useCardFlip(items: readonly WorkItem[], reduced: boolean) {
  const [state, setState] = useState<FlipState>(IDLE);
  const [armed, setArmed] = useState<ReadonlySet<string>>(() => new Set());
  // Which flip images have loaded and decoded, per card; and whether a flip is waiting on one.
  const loaded = useRef(new Map<string, Set<number>>());
  const waiting = useRef(false);

  const count = (slug: string | null) => items.find((p) => p.slug === slug)?.images.length ?? 0;
  const arm = useCallback((slug: string) => setArmed((a) => (a.has(slug) ? a : new Set(a).add(slug))), []);

  const advance = useCallback(() => {
    waiting.current = false;
    setState((s) => {
      const n = items.find((p) => p.slug === s.slug)?.images.length ?? 0;
      if (n < 2 || (s.mode !== "hover" && s.mode !== "focus")) return s;
      const image = (s.image + 1) % n;
      // Keyboard focus plays one round and stops back on the first image.
      const mode = s.mode === "focus" && image === 0 ? "held" : s.mode;
      return { ...s, image, mode, step: s.step + 1 };
    });
  }, [items]);

  const enter = useCallback((item: WorkItem) => {
    arm(item.slug);
    setState((s) => ({ slug: item.slug, image: 0, mode: "hover", step: s.step + 1 }));
  }, [arm]);
  const focus = useCallback((item: WorkItem) => {
    arm(item.slug);
    setState((s) => ({ slug: item.slug, image: 0, mode: "focus", step: s.step + 1 }));
  }, [arm]);
  const leave = useCallback(() => {
    waiting.current = false;
    setState((s) => ({ ...IDLE, step: s.step + 1 }));
  }, []);

  // The next image's turn has come: show it if it is ready, else wait for it (onLoaded).
  const nextImage = (state.image + 1) % Math.max(1, count(state.slug));
  const onCycleEnd = useCallback(() => {
    const slug = state.slug;
    if (!slug) return;
    if (nextImage === 0 || loaded.current.get(slug)?.has(nextImage)) advance();
    else waiting.current = true;
  }, [state.slug, nextImage, advance]);
  const onLoaded = useCallback((slug: string, image: number) => {
    const set = loaded.current.get(slug) ?? new Set<number>();
    set.add(image);
    loaded.current.set(slug, set);
    if (waiting.current && slug === state.slug && image === nextImage) advance();
  }, [state.slug, nextImage, advance]);

  const cycling = !reduced && state.slug !== null && count(state.slug) > 1 && (state.mode === "hover" || state.mode === "focus");
  return { slug: state.slug, image: state.image, step: state.step, cycling, armed, enter, focus, leave, onCycleEnd, onLoaded };
}
