// A sub page entry for the tests only (tests/service-subpages.test.ts). Never copied into
// src/data/service-subpages.ts: the real copy comes in its own PR.
import type { ServiceSubpages } from "@/data/service-subpages";

export const FIXTURE: ServiceSubpages = {
  "brand-identity": {
    rebranding: {
      name: "Rebranding",
      title: "Rebranding Toronto | House of Singh Studios",
      description: "A test entry: rebranding for Toronto businesses that have outgrown the brand they started with.",
      h1: "Rebranding in Toronto",
      opening: "A test opening for established Toronto businesses. It names who, what, where and the proof.",
      sections: [{ heading: "When a rebrand is the right call", body: "A test section body." }],
      caseStudies: ["bruno-bakehouse"],
      insights: [],
      faqs: [{ question: "How long does a rebrand take?", answer: "A test answer." }],
      plannerService: "identity",
      placement: "sub_rebranding",
    },
  },
};

export const FIXTURE_INDEX: Record<string, readonly string[]> = { "brand-identity": ["rebranding"] };
