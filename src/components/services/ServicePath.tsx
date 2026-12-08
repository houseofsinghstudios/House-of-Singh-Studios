// The path at the top of a pillar or sub page: "Services / Brand identity / Rebranding", in the
// label style, every part a link except the page itself. Written in sentence case (capitals come
// from CSS), so screen readers say the names naturally. Its parts come from servicePath(), which also
// builds the page's BreadcrumbList, so the two always match (src/lib/service-path.ts).
import IntentLink from "@/components/IntentLink";
import type { PathPart } from "@/lib/service-path";

export default function ServicePath({ parts }: { parts: PathPart[] }) {
  return (
    <nav aria-label="Breadcrumb" className="svc-path css-reveal">
      <ol>
        {parts.map((part, i) => (
          <li key={part.path}>
            {i > 0 && <span className="svc-path-sep" aria-hidden="true">/</span>}
            {part.current ? (
              <span className="svc-path-current" aria-current="page">{part.name}</span>
            ) : (
              <IntentLink href={part.path} className="svc-path-link">{part.name}</IntentLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
