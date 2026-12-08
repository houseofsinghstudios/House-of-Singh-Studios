import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IntentLink from "@/components/IntentLink";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import NextPageLink from "@/components/layout/NextPageLink";
import { DEFAULT_SHARE_IMAGE, WEBSITE_OG } from "@/lib/seo";
import { SITE } from "@/lib/service-path";
import { HUB, allIndustries } from "@/data/industries";
import "@/components/services/service-detail.css";

// The industries hub: the H1, the intro and one row per live industry (src/data/industries.ts), in the
// deliverable row style of the "More in" lists. Static, refreshed every minute like the service pages.
export const revalidate = 60;

const URL = `${SITE}/industries`;

export const metadata: Metadata = {
  title: { absolute: HUB.title },
  description: HUB.description,
  alternates: { canonical: URL },
  openGraph: { ...WEBSITE_OG, title: HUB.title, description: HUB.description, url: URL, images: [DEFAULT_SHARE_IMAGE] },
};

export default function IndustriesPage() {
  const industries = allIndustries();
  // Without a live industry there is no hub (and none in the sitemap or llms.txt).
  if (industries.length === 0) notFound();
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Home", url: SITE }, { name: "Industries", url: URL }]} />
      <section style={{ padding: "var(--hero-pt) var(--page-px) clamp(48px, 6vw, 80px)" }}>
        <p className="editorial-label css-reveal" style={{ margin: "0 0 16px" }}>(Industries)</p>
        <h1 className="svcd-headline css-reveal" style={{ transitionDelay: "60ms" }}>{HUB.h1}</h1>
        <p className="svcd-hero-body css-reveal" style={{ transitionDelay: "120ms" }}>{HUB.intro}</p>
      </section>
      <section className="svcd-extra" aria-label="Industries" style={{ padding: "clamp(48px, 8vw, 96px) var(--page-px)" }}>
        <ul className="svcd-more-list css-reveal" style={{ maxWidth: 880 }}>
          {industries.map(({ slug, page, path }, i) => (
            <li key={slug} className="svc-del-row">
              <span className="svc-del-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="svc-del-content">
                <IntentLink href={path} className="svc-del-name svcd-more-link">{page.name}</IntentLink>
                <p className="svc-del-desc">{page.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <NextPageLink current="/industries" />
    </>
  );
}
