// Industry entries for the tests only (tests/industries.test.ts, tests/industries-in-context.test.ts):
// three pages, two in one business type (food and drink) and one in another, built on real case
// studies. Never copied into src/data/industries.ts.
import type { Industries } from "@/data/industries";

const base = {
  sections: [{ heading: "A test section", body: "A test body." }],
  insights: [],
  linkedFrom: [],
  faqs: [{ question: "How long does a test page take?", answer: "A test answer." }],
};

export const FIXTURE: Industries = {
  bakeries: {
    ...base,
    name: "Bakeries",
    title: "Bakery Branding | House of Singh Studios",
    description: "A test entry: branding for bakeries.",
    h1: "Branding for bakeries",
    opening: "A test opening for bakeries in Toronto. It names who, what, where and the proof.",
    caseStudies: ["bruno-bakehouse", "the-floreans"],
    services: ["/services/brand-identity/menu-design", "/services/brand-identity"],
    businessType: "food-and-drink",
    linkPhrase: "bakeries and cafés",
    plannerService: "identity",
    placement: "industry_bakeries",
  },
  "coffee-roasters": {
    ...base,
    name: "Coffee roasters",
    title: "Coffee Roaster Branding | House of Singh Studios",
    description: "A test entry: branding for coffee roasters.",
    h1: "Branding for coffee roasters",
    opening: "A test opening for coffee roasters. It names who, what, where and the proof.",
    caseStudies: ["kave", "tairn-and-co"],
    services: ["/services/brand-identity/packaging-design"],
    businessType: "food-and-drink",
    linkPhrase: "coffee roasters",
    plannerService: "packaging",
    placement: "industry_coffee-roasters",
  },
  jewellers: {
    ...base,
    name: "Jewellers",
    title: "Jewellery Branding | House of Singh Studios",
    description: "A test entry: branding for jewellers.",
    h1: "Branding for jewellers",
    opening: "A test opening for jewellers. It names who, what, where and the proof.",
    caseStudies: ["trilokchand-jewellers"],
    services: ["/services/brand-identity"],
    businessType: "fashion-and-jewellery",
    linkPhrase: "jewellers",
    plannerService: "identity",
    placement: "industry_jewellers",
  },
};

export const FIXTURE_INDEX: readonly string[] = ["bakeries", "coffee-roasters", "jewellers"];
