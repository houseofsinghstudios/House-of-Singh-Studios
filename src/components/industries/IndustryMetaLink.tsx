"use client";
// A client component only to send industry_link_click { industry, from: "case_study" }: the case
// study's "Industry" row is rendered on the server (OverviewMeta), and this is its link.
import IntentLink from "@/components/IntentLink";
import { track } from "@/lib/analytics";

export default function IndustryMetaLink({ slug, href, name }: { slug: string; href: string; name: string }) {
  return (
    <IntentLink href={href} className="cs-meta-link" onClick={() => track("industry_link_click", { industry: slug, from: "case_study" })}>
      {name}
    </IntentLink>
  );
}
