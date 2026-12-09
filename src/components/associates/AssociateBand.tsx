// The band on an associate piece, after the work and before "Planning something similar?": a hairline
// above, on Silver Mist (never dark), the label, the approved paragraph, "How we work with specialists"
// and, only when other shown associates exist, "Also in the network: ..." (alsoInNetwork). Server rendered.
import AssociateBandLink from "./AssociateBandLink";
import { BAND, alsoInNetwork, type ShownAssociate } from "@/lib/associates";
import "./associates.css";

export default function AssociateBand({ associate, associates }: { associate: string; associates: ShownAssociate[] }) {
  const also = alsoInNetwork(associates, associate);
  return (
    <section className="as-band css-reveal" aria-labelledby="associate-band-label">
      <div className="as-band-inner">
        <p id="associate-band-label" className="editorial-label as-band-label">
          {BAND.label}
        </p>
        <p className="as-band-text">{BAND.text}</p>
        <p className="as-band-link">
          <AssociateBandLink associate={associate} />
        </p>
        {also && <p className="as-note">{also}</p>}
      </div>
    </section>
  );
}
