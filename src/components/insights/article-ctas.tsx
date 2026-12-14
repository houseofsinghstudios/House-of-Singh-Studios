// The calls to action an Insights article shows, chosen by its slug on the server: a cost article
// (src/data/cost-articles.ts) gets the quote strip before its second h2 and the quote call to action
// at its end; every other article gets Brand Pulse at its end and nothing in its text.
import type { ReactNode } from "react";
import BrandPulseArticleCta from "@/components/brand-pulse/BrandPulseArticleCta";
import CostQuoteCta from "./CostQuoteCta";
import { costArticleServices } from "@/data/cost-articles";

export default function articleCtas(slug: string): { end: ReactNode; mid?: ReactNode } {
  const services = costArticleServices(slug);
  if (!services) return { end: <BrandPulseArticleCta /> };
  return {
    end: <CostQuoteCta variant="end" services={services} />,
    mid: <CostQuoteCta variant="mid" services={services} />,
  };
}
