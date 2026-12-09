// An industry entry for the tests only (tests/industries.test.ts). Never copied into
// src/data/industries.ts.
import type { Industries } from "@/data/industries";

export const FIXTURE: Industries = {
  bakeries: {
    name: "Bakeries",
    title: "Bakery Branding | House of Singh Studios",
    description: "A test entry: branding for bakeries.",
    h1: "Branding for bakeries",
    opening: "A test opening for bakeries in Toronto. It names who, what, where and the proof.",
    sections: [{ heading: "A test section", body: "A test body." }],
    caseStudies: ["bruno-bakehouse"],
    services: ["/services/brand-identity/menu-design", "/services/brand-identity"],
    insights: [],
    work: { label: "All food and drink work", href: "/work?for=food-and-drink" },
    faqs: [{ question: "How long does a bakery brand take?", answer: "A test answer." }],
    plannerService: "identity",
    placement: "industry_bakeries",
  },
};

export const FIXTURE_INDEX: readonly string[] = ["bakeries"];
