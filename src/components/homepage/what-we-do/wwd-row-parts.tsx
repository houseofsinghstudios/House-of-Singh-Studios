// The fixed parts of a What we do row, rendered on the server and handed to the client island
// (WwdRows) as finished elements, so opening a row, lighting it or the redraw after hydration never
// rebuilds them: the row's label (number, name, count and the plus) and its desktop panel (tagline,
// description and the detail link).

import { countLabel, type WwdService } from "@/lib/what-we-do";
import WwdDetailLink from "./wwd-detail-link";

// What WwdRows places for one service.
export interface WwdRowSlot {
  label: React.ReactNode;
  desktop: React.ReactNode;
  detail: React.ReactNode;
}

function RowLabel({ service }: { service: WwdService }) {
  return (
    <>
      <span className="wwd-num">{service.number}</span>
      <span className="wwd-name">{service.name}</span>
      <span className="wwd-count">
        {countLabel(service.disciplines.length)}
        <span className="sr-only"> disciplines</span>
        <span className="wwd-plus" aria-hidden="true" />
      </span>
    </>
  );
}

function DesktopPanel({ service, detail }: { service: WwdService; detail: React.ReactNode }) {
  return (
    <div className="wwd-panel-desktop">
      <p className="wwd-tagline">{service.tagline}</p>
      <p className="wwd-desc">{service.description}</p>
      {detail}
    </div>
  );
}

// One service's slot. The detail link is one element, placed in the desktop panel and again in the
// phone layout (CSS shows one).
export function rowSlot(service: WwdService, topic: string): WwdRowSlot {
  const detail = <WwdDetailLink slug={service.slug} name={service.name} topic={topic} />;
  return { label: <RowLabel service={service} />, desktop: <DesktopPanel service={service} detail={detail} />, detail };
}
