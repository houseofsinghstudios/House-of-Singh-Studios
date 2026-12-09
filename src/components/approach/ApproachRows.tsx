// What a studio does: four numbered rows in the site's row style (About's process steps: the
// .about-process-step layout, the .row-bleed hover ground and the staggered reveal in globals.css).
// A server component.

import { STUDIO_ROWS } from "@/lib/approach";

export default function ApproachRows() {
  return (
    <section className="ap-section" aria-labelledby="ap-rows-heading">
      <p className="editorial-label ap-label css-reveal">{STUDIO_ROWS.label}</p>
      <h2 id="ap-rows-heading" className="svcd-process-heading css-reveal">{STUDIO_ROWS.heading}</h2>
      <ol className="ap-rows reveal-stagger-parent">
        {STUDIO_ROWS.rows.map((row, i) => (
          <li key={row.name} className="about-process-step row-bleed scroll-reveal-up">
            <div>
              <span className="ap-row-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="ap-row-name">{row.name}</h3>
            </div>
            <p className="ap-row-text">{row.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
