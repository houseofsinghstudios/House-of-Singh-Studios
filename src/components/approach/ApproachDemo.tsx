// The sameness demo ("(Same brief, same answer)"), rendered only while APPROACH_DEMO_LIVE is true
// (ApproachPage). Left, about 7 of 12 columns: the six AI outputs (StackDemo, the one client part).
// Right, about 5: Kave, the studio's answer to the same kind of brief. Under both, the study note.
// A server component.

import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import StackDemo from "./StackDemo";
import { DEMO } from "@/lib/approach";
import { APPROACH_DEMO_IMAGES } from "@/data/approach-demo";

export interface KaveImage {
  src: string;
  alt: string;
}

export default function ApproachDemo({ kave }: { kave: KaveImage | null }) {
  return (
    <section className="ap-section ap-demo" aria-labelledby="ap-demo-heading">
      <p className="editorial-label ap-label css-reveal">{DEMO.label}</p>
      <h2 id="ap-demo-heading" className="svcd-process-heading ap-demo-heading css-reveal">{DEMO.heading}</h2>
      <p className="ap-demo-line css-reveal">{DEMO.line}</p>
      <div className="ap-demo-grid">
        <div className="ap-demo-left css-reveal">
          <StackDemo images={APPROACH_DEMO_IMAGES} caption={DEMO.caption} button={DEMO.stack} />
        </div>
        <div className="ap-demo-right css-reveal" style={{ transitionDelay: "80ms" }}>
          <h3 className="ap-demo-kave">{DEMO.kaveHeading}</h3>
          <p className="ap-demo-kave-text">{DEMO.kaveBody}</p>
          {/* Kave's featured image from Sanity (through the image loader, capped at 2400); none when
              the read fails. */}
          {kave && (
            <div className="ap-demo-kave-frame">
              <Image src={kave.src} alt={kave.alt} fill sizes="(max-width: 1080px) 100vw, 38vw" loading="lazy" className="ap-demo-kave-img" />
            </div>
          )}
          <IntentLink href={`/work/${DEMO.kaveSlug}`} className="ap-link" data-cursor="link">
            <span className="ap-link-text">{DEMO.kaveLink}</span>
          </IntentLink>
        </div>
      </div>
      <p className="ap-small ap-demo-note css-reveal">
        {DEMO.note.before}
        <a href={DEMO.note.href} target="_blank" rel="noopener noreferrer" className="ap-inline-link" data-cursor="link">
          {DEMO.note.link}
        </a>
        {DEMO.note.after}
      </p>
    </section>
  );
}
