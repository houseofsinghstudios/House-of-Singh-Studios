// "(More in brand identity)": the links between a pillar and its sub pages, unnumbered, in the
// "Why it matters" layout with the deliverable rows. On a pillar page it lists the pillar's sub
// pages; on a sub page, the pillar first and then the other sub pages; on an industry page, as
// "(Related services)", the services that page names. Renders nothing without links.
import IntentLink from "@/components/IntentLink";

export type MoreLink = { name: string; path: string; line: string };

// label: the bracketed label, written in sentence case by the caller ("(More in brand identity)").
export default function ServiceMoreLinks({ label, links }: { label: string; links: MoreLink[] }) {
  if (links.length === 0) return null;
  return (
    <section className="svcd-extra" aria-labelledby="more-label" style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
      <div className="svcd-impact-grid">
        <div className="svcd-impact-left css-reveal">
          <p id="more-label" className="editorial-label" style={{ margin: "0 0 32px" }}>
            {label}
          </p>
        </div>
        <ul className="svcd-more-list svcd-impact-right css-reveal" style={{ transitionDelay: "120ms" }}>
          {links.map((link, i) => (
            <li key={link.path} className="svc-del-row">
              <span className="svc-del-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="svc-del-content">
                <IntentLink href={link.path} className="svc-del-name svcd-more-link">{link.name}</IntentLink>
                <p className="svc-del-desc">{link.line}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
