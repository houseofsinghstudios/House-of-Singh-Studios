"use client";
// A client component: one word of the desktop keyword field, and the lighting it reads. The field's
// thirty terms are rendered on the server (WhatWeDoSection) and handed to WwdField as finished
// elements, so lighting a row or pointing at a word never rebuilds them: each term reads the light
// (FieldLight: which service's words stay Obsidian, which take the marker band) and the field's
// handlers (FieldHandlers, a stable object) from context, so a change of light redraws only the terms'
// own li, never the links inside them.

import { createContext, useContext } from "react";
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { caseStudyHref, type WwdTerm, type WwdWork } from "@/lib/what-we-do";

// The lit service (its words stay Obsidian, the rest turn Accessible Ash) and the banded one (the row
// pointed at or focused: its words also take the marker band, 12ms apart in reading order).
export const FieldLight = createContext<{ lit: string | null; band: string | null }>({ lit: null, band: null });

export interface FieldHandlersValue {
  enter: (e: React.PointerEvent, term: WwdTerm) => void;
  leave: (e: React.PointerEvent) => void;
  onWord: (service: string | null) => void;
}

const noop = () => {};
export const FieldHandlers = createContext<FieldHandlersValue>({ enter: noop, leave: noop, onWord: noop });

// A term's li and its slash; the word comes in as children.
export function FieldTerm({ service, order, children }: { service: string; order: number; children: React.ReactNode }) {
  const { lit, band: banded } = useContext(FieldLight);
  const dim = lit !== null && service !== lit;
  const band = banded !== null && service === banded;
  return (
    <li className="wwd-term" data-dim={dim || undefined} data-band={band || undefined} style={{ "--i": order } as React.CSSProperties}>
      <span className="wwd-sep" aria-hidden="true">/</span>
      {children}
    </li>
  );
}

// The word. A word with work links to its case study. Its text sits on an inner span, which carries the
// row's marker band, so it never fights the link's underline or its own hover band.
export function FieldWord({ term: t, work: w }: { term: WwdTerm; work: WwdWork | undefined }) {
  const { enter, leave, onWord } = useContext(FieldHandlers);
  return w ? (
    <IntentLink
      href={caseStudyHref(w.slug)}
      className="wwd-word wwd-word--work"
      data-cursor="link"
      onPointerEnter={(e) => enter(e, t)}
      onPointerLeave={leave}
      onFocus={() => onWord(t.service)}
      onBlur={() => onWord(null)}
      onClick={() => track("home_wwd_word_click", { discipline: t.name, has_work: true, layout: "desktop" })}
    >
      <span className="wwd-ink">{t.name}</span>
    </IntentLink>
  ) : (
    <span className="wwd-word" onPointerEnter={(e) => enter(e, t)} onPointerLeave={leave}>
      <span className="wwd-ink">{t.name}</span>
    </span>
  );
}
