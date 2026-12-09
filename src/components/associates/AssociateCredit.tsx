// The credit line under an associate piece's summary: "Designed by <name>, Studio Associate." Real
// text, the name linked to the About block (never to an outside site). Server rendered.
import IntentLink from "@/components/IntentLink";
import { ASSOCIATES_HREF, ASSOCIATE_TITLE } from "@/lib/associates";
import "./associates.css";

export default function AssociateCredit({ name }: { name: string }) {
  return (
    <p className="as-credit">
      Designed by{" "}
      <IntentLink href={ASSOCIATES_HREF} className="as-credit-name" data-cursor="link">
        {name}
      </IntentLink>
      , {ASSOCIATE_TITLE}.
    </p>
  );
}
