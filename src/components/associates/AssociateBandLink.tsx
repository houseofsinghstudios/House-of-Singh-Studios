"use client";
// A client component only to send associate_band_click when the band's link is followed.
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { ASSOCIATES_HREF, BAND } from "@/lib/associates";

export default function AssociateBandLink({ associate }: { associate: string }) {
  return (
    <IntentLink href={ASSOCIATES_HREF} className="as-link" data-cursor="link" onClick={() => track("associate_band_click", { associate })}>
      <span className="as-link-text">{BAND.link}</span>
    </IntentLink>
  );
}
