"use client";
// A client component: "<Service name> in detail" to the service page, sending home_service_click. The
// row around it is rendered on the server (wwd-row-parts.tsx); this carries only the click. The
// service's topic follows the visible words as hidden text, so the link's name starts with what it
// shows (protected: moved here from the old Capabilities rows).

import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";
import { detailLinkText, serviceHref } from "@/lib/what-we-do";

export default function WwdDetailLink({ slug, name, topic }: { slug: string; name: string; topic: string }) {
  return (
    <IntentLink href={serviceHref(slug)} className="wwd-detail" data-cursor="link" onClick={() => track("home_service_click", { service: slug })}>
      {detailLinkText(name)}
      {topic && <span className="sr-only">: {topic}</span>}
    </IntentLink>
  );
}
