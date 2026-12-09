// The case study's meta rows (Client, Industry or Designed by, Service, Year, Timeline, Credits). A row
// with links (the Industry row: the industry pages that list this case study, src/data/industries.ts)
// shows each as a link; a row with its own content (Designed by, Credits) shows that.
import { Fragment, type ReactNode } from "react";
import IndustryMetaLink from "@/components/industries/IndustryMetaLink";

export interface MetaItem {
  label: string;
  value: string;
  links?: { slug: string; name: string; href: string }[];
  node?: ReactNode;
}

export default function OverviewMeta({ items }: { items: MetaItem[] }) {
  return (
    <div className="cs-meta-list">
      {items.map((item, i) => (
        <div key={i} className="cs-meta-item">
          <span className="cs-meta-label">{item.label}</span>
          <span className="cs-meta-value">
            {item.node ??
              (item.links
                ? item.links.map((l, j) => (
                    <Fragment key={l.slug}>
                      {j > 0 && ", "}
                      <IndustryMetaLink slug={l.slug} href={l.href} name={l.name} />
                    </Fragment>
                  ))
                : item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
