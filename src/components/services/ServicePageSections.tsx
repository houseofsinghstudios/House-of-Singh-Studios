// The service page's added sections (logo design, rebranding, redesign, headshots and the like), each
// in the "Why it matters" layout: the label on the left, the heading and text on the right, a 1px rule
// above. Links in the copy render through InlineLinks. Copy: src/data/service-pages.ts, and the sub
// pages' sections (src/data/service-subpages.ts), which have no label: the left column stays empty.
import InlineLinks from "@/components/InlineLinks";
import type { ServicePageSection } from "@/data/service-pages";

type Section = Omit<ServicePageSection, "label"> & { label?: string };

export default function ServicePageSections({ sections }: { sections: Section[] }) {
  return sections.map((s) => (
    <section key={s.heading} className="svcd-extra" style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
      <div className="svcd-impact-grid">
        <div className="svcd-impact-left css-reveal">
          {s.label && (
            <p className="editorial-label" style={{ margin: "0 0 32px" }}>
              {s.label}
            </p>
          )}
        </div>
        <div className="svcd-impact-right css-reveal" style={{ transitionDelay: "120ms" }}>
          <h2 className="svcd-impact-heading">{s.heading}</h2>
          {s.body && (
            <p className="svcd-impact-body">
              <InlineLinks text={s.body} />
            </p>
          )}
          {s.list && (
            <ul className="svcd-extra-list">
              {s.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {s.after && (
            <p className="svcd-impact-body svcd-extra-after">
              <InlineLinks text={s.after} />
            </p>
          )}
        </div>
      </div>
    </section>
  ));
}
