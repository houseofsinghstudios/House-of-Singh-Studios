// The (01) Overview meta rows of a case study. Studio work: Client, then Industry when an industry page
// lists the case study, Service, Year, Timeline, and Credits on a client or Commons project with
// credits. An associate piece: Client, then "Designed by" (the associate, linked to the About block),
// and never an Industry row. Server rendered.
import IntentLink from "@/components/IntentLink";
import type { ProjectDetail } from "@/data/projectDetails";
import { industriesForCaseStudy } from "@/data/industries";
import { ASSOCIATES_HREF, ASSOCIATE_TITLE, creditRows, showsCredits, type ShownAssociate } from "@/lib/associates";
import type { MetaItem } from "./OverviewMeta";
import "@/components/associates/associates.css";

function AssociateLink({ name }: { name: string }) {
  return (
    <IntentLink href={ASSOCIATES_HREF} className="cs-meta-link" data-cursor="link">
      {name}
    </IntentLink>
  );
}

export function caseMetaItems(project: ProjectDetail, associates: readonly ShownAssociate[]): MetaItem[] {
  const piece = project.projectType === "associate" ? project.associate : undefined;
  const industries = piece ? [] : industriesForCaseStudy(project.slug);
  const credits = showsCredits(project.projectType) ? creditRows(project.credits, associates.map((a) => a.slug)) : [];
  const items: MetaItem[] = [
    { label: "Client", value: project.name },
    ...(piece ? [{ label: "Designed by", value: piece.name, node: <AssociateLink name={piece.name} /> }] : []),
    ...(industries.length ? [{ label: "Industry", value: industries.map((i) => i.name).join(", "), links: industries.map((i) => ({ slug: i.slug, name: i.name, href: i.path })) }] : []),
    { label: "Service", value: project.category },
    { label: "Year", value: project.year },
  ];
  if (project.timeline) items.push({ label: "Timeline", value: project.timeline });
  if (credits.length) {
    items.push({
      label: "Credits",
      value: credits.map((c) => `${c.role}: ${c.name}, ${ASSOCIATE_TITLE}`).join("; "),
      node: credits.map((c, i) => (
        <span key={i} className="cs-credit">
          {c.role}: {c.linked ? <AssociateLink name={c.name} /> : c.name}, {ASSOCIATE_TITLE}
        </span>
      )),
    });
  }
  return items;
}
