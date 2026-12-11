// The industry rows, shared by the (Industries) section on /services and the /industries hub: one row
// per live industry, a hairline above, the name (an h3 whose link stretches over the whole row, so a
// click anywhere opens the page while the link's name stays the industry's), its meta description,
// and on the right up to two thumbnails (decorative) and the case study count, both only when the
// market has case studies. Server rendered; the hover is CSS only (industry-rows.css). On the hub,
// rows may sit under group headings.
import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import { caseStudyCount, type IndustryRowGroup } from "@/lib/industry-rows";
import "./industry-rows.css";

export default function IndustryRows({ groups, size = "section" }: { groups: IndustryRowGroup[]; size?: "section" | "hub" }) {
  return (
    <div className={`ind-rows ind-rows--${size}`}>
      {groups.map((group) => (
        <div key={group.id ?? "all"} className="ind-group">
          {group.label && (
            <h2 className="ind-group-head">
              {group.label} <span className="ind-group-count">({String(group.rows.length).padStart(2, "0")})</span>
            </h2>
          )}
          <ul className="ind-list">
            {group.rows.map((row) => (
              <li key={row.slug} className="ind-row">
                <h3 className="ind-row-name">
                  <IntentLink href={row.path} className="ind-row-link">{row.name}</IntentLink>
                </h3>
                <p className="ind-row-desc">{row.description}</p>
                <div className="ind-row-meta">
                  {row.thumbs.length > 0 && (
                    <span className="ind-row-thumbs" aria-hidden="true">
                      {row.thumbs.map((src) => (
                        <Image key={src} src={src} alt="" width={48} height={36} sizes="48px" loading="lazy" className="ind-row-thumb" />
                      ))}
                    </span>
                  )}
                  {row.count > 0 && <span className="ind-row-count">{caseStudyCount(row.count)}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
