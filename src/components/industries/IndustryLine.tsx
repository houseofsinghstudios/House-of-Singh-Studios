// "By industry: Coffee and tea": a quiet line of links to the live industry pages, on /services (under
// the service blocks) and after the sections of the service sub pages that name an industry. Only
// industries that exist (src/data/industries.ts); nothing without them. The links take the service
// block sub links' style and tap areas (.svc-sub-link, globals.css).
import IntentLink from "@/components/IntentLink";
import { liveIndustries } from "@/data/industries";

export default function IndustryLine({ slugs }: { slugs?: readonly string[] }) {
  const links = liveIndustries(slugs);
  if (links.length === 0) return null;
  return (
    <p className="ind-line css-reveal">
      <span className="ind-line-label">By industry:</span>
      {links.map((l) => (
        <IntentLink key={l.path} href={l.path} className="svc-sub-link">{l.name}</IntentLink>
      ))}
    </p>
  );
}
