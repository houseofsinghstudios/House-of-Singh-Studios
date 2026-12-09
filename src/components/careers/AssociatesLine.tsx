// The Apply intro's Studio Associates sentence, after "We review every application.", with "Studio
// Associates" linked to the About block. The page renders it only when the About block renders
// (showAssociates, src/lib/associates.ts). No client code of its own.
import IntentLink from "@/components/IntentLink";
import { ASSOCIATES_HREF, CAREERS } from "@/lib/associates";
import "@/components/associates/associates.css";

export default function AssociatesLine() {
  return (
    <p className="careers-associates">
      {CAREERS.before}
      <IntentLink href={ASSOCIATES_HREF} className="careers-associates-link" data-cursor="link">
        {CAREERS.link}
      </IntentLink>
      {CAREERS.after}
    </p>
  );
}
