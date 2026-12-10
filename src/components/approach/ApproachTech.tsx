// Where technology fits: where the studio uses AI tools and where it never does, 55/45, then the two
// commitments in a block of their own and the discovery call line. A server component; the discovery call link is a plain
// anchor (an outside page, new tab), counted by the site wide discovery_call_click listener.

import { TECH } from "@/lib/approach";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";

export default function ApproachTech() {
  return (
    <section className="ap-section" aria-labelledby="ap-tech-heading">
      <p className="editorial-label ap-label css-reveal">{TECH.label}</p>
      <h2 id="ap-tech-heading" className="svcd-process-heading ap-tech-heading css-reveal">{TECH.heading}</h2>
      <p className="ap-tech-line css-reveal">{TECH.line}</p>
      <div className="ap-tech-grid">
        <div className="css-reveal">
          <h3 className="ap-tech-col-heading">{TECH.helpsHeading}</h3>
          <ul className="ap-tech-list">
            {TECH.helps.map((item) => (
              <li key={item.name}>
                <span className="ap-tech-name">{item.name}</span> {item.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="css-reveal" style={{ transitionDelay: "80ms" }}>
          <h3 className="ap-tech-col-heading">{TECH.neverHeading}</h3>
          <ul className="ap-tech-list">
            {TECH.never.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ap-commitments css-reveal">
        <p className="editorial-label ap-label">{TECH.commitments.label}</p>
        {TECH.commitments.lines.map((line) => (
          <p key={line} className="ap-commitment">{line}</p>
        ))}
      </div>
      <p className="ap-small css-reveal">
        {TECH.teamBefore}
        <a href={DISCOVERY_CALL_URL} target="_blank" rel="noopener noreferrer" className="ap-inline-link" data-cursor="link">
          {TECH.teamLink}
        </a>
        {TECH.teamAfter}
      </p>
    </section>
  );
}
