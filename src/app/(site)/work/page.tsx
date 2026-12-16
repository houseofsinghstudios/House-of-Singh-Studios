import type { Metadata } from "next";
import { Suspense } from "react";
import IntentLink from "@/components/IntentLink";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import Button from "@/components/ui/Button";
import NextPageLink from "@/components/layout/NextPageLink";
import WorkViews, { WorkViewsFromUrl } from "@/components/work/index/WorkViews";
import { toAssociateItems, toWorkItem } from "@/components/work/index/work-items";
import { getAssociatePieces } from "@/lib/sanity/associates";
import { industryLinks } from "@/data/industries";
import { getIndexProjects } from "@/lib/sanity/projects";
import { getBusinessTypes } from "@/lib/sanity/business-types";
import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { PAGE_DESCRIPTIONS } from "@/lib/page-descriptions";

export const revalidate = 60;

const WORK_VIEW_SCRIPT = `if(new URLSearchParams(location.search).get("view")==="index")document.documentElement.setAttribute("data-work-view","index")`;

export const metadata: Metadata = {
  title: { absolute: 'Brand Identity Portfolio, Toronto | House of Singh Studios' },
  description: PAGE_DESCRIPTIONS.work,
  // Every /work address (?for= and ?in= included) points here: the choices only reorder the list.
  alternates: { canonical: 'https://studios.houseofsingh.com/work' },
  openGraph: {
    ...WEBSITE_OG,
    title: 'Brand Identity Portfolio, Toronto | House of Singh Studios',
    description: 'Brand identities, visual narratives, and digital experiences. View our portfolio.',
    url: 'https://studios.houseofsingh.com/work',
    images: [DEFAULT_SHARE_IMAGE],
  },
};

export default async function WorkPage() {
  // The business types (Studio "Business types", the coded defaults without them), read once and
  // passed down: the projects' labels, the lists, the sentence and the status line all use them.
  const types = await getBusinessTypes();
  const [projects, pieces] = await Promise.all([getIndexProjects(types), getAssociatePieces(types)]);
  const items = projects.map(toWorkItem);
  // The Studio Associates tier after the index: its own list, never in the count, the matches or the
  // choices. Empty (and so nothing shown) while no associate piece is published.
  const associates = toAssociateItems(pieces, items.length);
  // The live industry pages for the invitation row's "(Your market)": slugs and link words, no copy.
  const industries = industryLinks();
  const count = String(items.length).padStart(2, "0");

  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://studios.houseofsingh.com' },
        { name: 'Work', url: 'https://studios.houseofsingh.com/work' },
      ]} />
      <section className="wi-page">
        <h1 className="sr-only">Work: brand identity, packaging, websites and photography by House of Singh Studios, Toronto</h1>
        {/* The choices live in the address (?for= and ?in=). Until the browser reads it, and in the
            page source, the whole list shows in the default order, every project an h3 link. */}
        {/* A link to the Index (?view=index): the fallback below is the Grid, so it is kept from showing
            before it paints (html[data-work-view], work-grid.css) and the Index takes its place in the
            browser, with nothing on screen moving. */}
        <script dangerouslySetInnerHTML={{ __html: WORK_VIEW_SCRIPT }} />
        <Suspense fallback={<WorkViews items={items} types={types} count={count} choice={{}} view="grid" industries={industries} associates={associates} fallback />}>
          <WorkViewsFromUrl items={items} types={types} count={count} industries={industries} associates={associates} />
        </Suspense>
      </section>

      <p className="wp-initiatives-note">
        Some projects are Explorations or Parallel concepts.{" "}
        <IntentLink href="/initiatives" className="underline underline-offset-4" data-cursor="link">About our initiatives.</IntentLink>
      </p>

      <NextPageLink current="/work" />

      <section
        className="css-reveal"
        style={{
          background: "var(--text-primary)",
          color: "var(--bg)",
          padding: "120px var(--page-px)",
          marginTop: "clamp(80px, 10vw, 140px)",
        }}
      >
        <div className="cta-centered">
          <p className="cta-label">(Next step)</p>
          <h2 className="cta-heading">Have a project in mind?</h2>
          <div className="cta-buttons">
            <Button href={DISCOVERY_CALL_URL} variant="primary-inverted" data-cursor="link" target="_blank" rel="noopener noreferrer">
              Book a discovery call
            </Button>
            <Button href="/start" variant="secondary-inverted" data-cursor="link">
              Plan your project
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
