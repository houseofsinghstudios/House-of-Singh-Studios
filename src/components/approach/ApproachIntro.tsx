// The Approach page's opening: the text hero (as /services), The shift (the first of the page's two
// dark sections, heading left and body right, 55/45) and A pattern we see (the Initiatives editorial
// split). Server components.

import { HERO, PATTERN, SHIFT } from "@/lib/approach";
import "@/components/initiatives/numbered-section.css";

export function ApproachHero() {
  return (
    <section className="ap-hero">
      <p className="editorial-label svc-hero-stagger">{HERO.label}</p>
      {/* The heading and the intro paint at once: they enter by moving only; the label keeps its fade. */}
      <h1 className="ap-hero-heading" data-hero-heading>{HERO.heading}</h1>
      <p className="ap-hero-intro" data-hero-sub>{HERO.intro}</p>
    </section>
  );
}

export function ApproachShift() {
  return (
    <section className="ap-shift css-reveal" aria-labelledby="ap-shift-heading">
      <p className="ap-shift-label">{SHIFT.label}</p>
      <div className="ap-shift-grid">
        <h2 id="ap-shift-heading" className="ap-shift-heading">{SHIFT.heading}</h2>
        <div className="ap-shift-body">
          {SHIFT.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ApproachPattern() {
  return (
    <section className="init-section init-split ap-pattern" aria-labelledby="ap-pattern-heading">
      <div className="init-split-head">
        <p className="editorial-label ap-label css-reveal">{PATTERN.label}</p>
        <h2 id="ap-pattern-heading" className="svcd-process-heading css-reveal" style={{ transitionDelay: "80ms" }}>
          {PATTERN.heading}
        </h2>
      </div>
      <div className="init-split-body ap-prose reveal-stagger-parent">
        {PATTERN.body.map((p) => (
          <p key={p} className="scroll-reveal-up">{p}</p>
        ))}
      </div>
    </section>
  );
}
