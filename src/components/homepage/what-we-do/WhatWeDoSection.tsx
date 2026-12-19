// (03) What we do: the four services and their thirty disciplines, approved on the canvas (desktop
// WWDSideBySide, phone WWDPhoneM1). A server component: the label, the heading and the intro line are in
// the page source as they are; the keyword field and the service rows (WhatWeDo) are a client island,
// server rendered too, so every word, row and panel is in the HTML. Its fixed content (the thirty
// field terms, each row's label, desktop panel and detail link) is rendered here and handed to the
// island as finished elements; the island keeps only the light, the preview, the open row and the
// phone word cards.
//
// Every word comes from src/data/services.ts; every count is derived from it, so the heading stays
// true when a discipline is added. The real work behind a discipline comes from the Studio "What we
// do" fieldset (getWhatWeDoWork); without it, the word is plain text.
import EditorialLabel from "@/components/ui/EditorialLabel";
import { services } from "@/data/services";
import { serviceTopic } from "@/lib/service-names";
import { interleave, wwdHeading, type WwdService, type WwdWork } from "@/lib/what-we-do";
import WhatWeDo from "./WhatWeDo";
import { FieldTerm, FieldWord } from "./field-term";
import { rowSlot } from "./wwd-row-parts";
import "./wwd.css";

// Only what the section shows, so the browser gets no other service copy.
function wwdServices(): WwdService[] {
  return services.map((s) => ({
    slug: s.slug,
    number: s.number,
    name: s.name,
    tagline: s.tagline,
    description: s.description,
    disciplines: s.deliverables.map((d) => ({ name: d.name, description: d.description })),
  }));
}

export default function WhatWeDoSection({ work }: { work: Record<string, WwdWork> }) {
  const list = wwdServices();
  const slots = Object.fromEntries(list.map((s) => [s.slug, rowSlot(s, serviceTopic(s.slug) ?? "")]));
  const field = interleave(list).map((t) => (
    <FieldTerm key={t.name} service={t.service} order={t.order}>
      <FieldWord term={t} work={work[t.name]} />
    </FieldTerm>
  ));
  return (
    <section className="wwd" aria-labelledby="wwd-heading">
      <div className="wwd-head">
        <EditorialLabel number="03" text="What we do" className="wwd-label" />
        <div className="wwd-intro">
          <h2 id="wwd-heading" className="wwd-heading">{wwdHeading(list)}</h2>
          <p className="wwd-line wwd-line--desktop">
            Everything we make is built to work as one system, from the strategy to the last business card.
          </p>
          <p className="wwd-line wwd-line--phone">Everything we make is built to work as one system.</p>
        </div>
      </div>
      <WhatWeDo services={list} work={work} field={field} slots={slots} />
    </section>
  );
}
