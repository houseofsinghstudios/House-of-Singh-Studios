// The service pages' Phase 1 copy (HoS Service Pages Fix Brief, version 2, approved 3 December 2026):
// the opening paragraph under the hero line, the proof strip, the added sections, the added questions,
// the case studies that lead the Related work row, the testimonial, and where "Plan your project"
// opens the planner. Everything else on a service page lives in src/data/services.ts. Links in copy are
// written as [visible text](/path), as in the questions' answers (InlineLinks). No studio prices, no
// dashes. Guard: tests/service-pages.test.ts.
// The planner's own ids and placements, written out here so this file (which the Sanity services
// mirror imports through services.ts) does not pull the planner in. tests/service-pages.test.ts checks
// them against SERVICE_IDS and ENTRY_PLACEMENTS.
type PlannerService = "identity" | "website" | "photo" | "video" | "strategy";
type ServicePlacement = "service_brand_identity" | "service_digital_design" | "service_visual_media" | "service_creative_strategy";
import { STUDIO_PROJECTS, STUDIO_INDUSTRIES, STUDIO_PROOF_LINE } from "@/lib/constants/studio-proof";
import { isStudioWork } from "@/lib/initiatives/types";

export type ServicePageSection = {
  // The small editorial label, in brackets, sentence case.
  label: string;
  heading: string;
  body?: string;
  list?: string[];
  after?: string;
};

export type ServicePageCopy = {
  opening: string;
  proof: string[];
  sections: ServicePageSection[];
  // Added at the end of the page's questions, after the existing ones (src/data/services.ts).
  faqs: { question: string; answer: string }[];
  // These case studies lead Related work, in this order; the rest follow, client work first.
  leadCaseStudies: string[];
  // A Sanity testimonial id, shown as the full quote with name and role. None on visual media.
  testimonialId?: string;
  plan: { services: PlannerService[]; from: ServicePlacement };
};

// Four statements, so the strip keeps its four columns (two by two on phones).
const STUDIO_STRIP = [`${STUDIO_PROOF_LINE}.`, "TEDxToronto identity system.", "Led by an RGD member.", "Clients in Canada and the US."];

const POST = {
  identityCost: "/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown",
  logoCost: "/insights/how-much-does-a-logo-cost-in-canada",
  rebrandCost: "/insights/full-cost-of-rebranding-in-canada",
  rollout: "/insights/rebrand-rollout-checklist",
  studioVsAgency: "/insights/design-studio-vs-agency-vs-freelancer-vs-canva",
  logoVsIdentity: "/insights/logo-vs-brand-kit-vs-brand-identity",
  websiteCost: "/insights/how-much-does-a-website-cost-in-canada",
  domainChange: "/insights/change-business-name-or-domain-without-losing-seo",
  videoCost: "/insights/corporate-video-production-toronto-cost",
  strategyCost: "/insights/what-is-brand-strategy-and-what-does-it-cost",
};

export const SERVICE_PAGES: Record<string, ServicePageCopy> = {
  "brand-identity": {
    opening: `House of Singh Studios is a Toronto design studio for brand identity design and rebranding. We build complete identity systems, from strategy and logo to typography, colour, guidelines and packaging, for businesses across the GTA that have outgrown their brand. Over ${STUDIO_PROJECTS.replace("+", "")} brand projects across ${STUDIO_INDUSTRIES} industries, including the TEDxToronto identity system, for clients in Canada and the United States.`,
    proof: STUDIO_STRIP,
    sections: [
      {
        label: "(Logo design)",
        heading: "Logo design in Toronto, built as part of a system",
        body: `A logo on its own is enough when a business is testing an idea and needs a mark for its first season. Once customers meet you in more than one place, the logo has to work with type, colour and layout, or every new piece looks different. A proper logo project includes the primary mark, simple versions for small sizes, colour and black versions, and rules for space and size. See what [a logo costs in Canada](${POST.logoCost}). See [logo design](/services/brand-identity/logo-design).`,
      },
      {
        label: "(Rebranding)",
        heading: "Rebranding a business in the GTA",
        body: `A refresh keeps what customers already recognise and tightens the system around it. A rebrand changes the name, the mark or the position, because the business itself has changed. Either way, it pays off only when the rollout is planned: signage, packaging, the website and every template change in a set order, so customers never meet two brands at once. Read [the full cost of rebranding](${POST.rebrandCost}) and the [rollout checklist](${POST.rollout}).`,
      },
    ],
    faqs: [
      {
        question: "How long does a brand identity project take?",
        answer: `A founding identity usually takes four to six weeks, and a complete identity system for a business that is rebranding eight to twelve. Strategy comes first, and first concepts follow within two weeks of it being agreed. See the timelines by scope in [what brand identity design costs](${POST.identityCost}).`,
      },
      {
        question: "Is House of Singh Studios a branding agency?",
        answer: `We are a design studio, not an agency: you work directly with the people doing the work, not an account team. See [how studios, agencies and freelancers compare](${POST.studioVsAgency}).`,
      },
      {
        question: "Can you design just a logo?",
        answer: `Yes, when a logo is what the business needs. Every logo comes with the versions, colours and spacing rules that make it work everywhere, and we will tell you if a fuller identity would serve you better. See [logo vs brand kit vs brand identity](${POST.logoVsIdentity}).`,
      },
      {
        question: "Do you work with businesses outside Toronto?",
        answer: "Yes: across the GTA in person, and with clients across Canada and in the United States on a call, with the same process and one senior contact throughout.",
      },
    ],
    leadCaseStudies: [],
    // Yanina, People and Culture, TEDxToronto (owner approved, permission confirmed, 3 Dec 2026).
    testimonialId: "6335912c-23e6-47b8-b292-4e8ab883a40f",
    plan: { services: ["identity"], from: "service_brand_identity" },
  },

  "digital-design": {
    opening: "House of Singh Studios designs and redesigns websites for Toronto and GTA businesses whose site no longer brings in enquiries. We plan the structure, the path to contact and every page around your brand, so the site works for customers, is built to be found in Google and AI search, and is easy for your team to update.",
    proof: ["Christmas Carnival website, from structure to launch.", "Tairn and Co. ecommerce website.", `${STUDIO_PROJECTS} brand projects, led by an RGD member.`, "Clients in Canada and the US."],
    sections: [
      {
        label: "(Website redesign)",
        heading: "Website redesign: when it pays",
        body: `A redesign is due when the site no longer matches the business: enquiries slow while traffic holds, the team avoids updating it, pages load slowly on phones, or the brand has moved on and the website has not. In the Canadian market, a redesign that rethinks structure and content costs about the same as a new site; our [website cost guide](${POST.websiteCost}) sets out the ranges. Rankings hold when every old address points to its new page, titles and content carry over, and the launch is checked page by page, as our guide to [changing a domain without losing SEO](${POST.domainChange}) explains.`,
      },
      {
        label: "(Accessibility)",
        heading: "Accessible websites for Ontario businesses",
        body: "Ontario's accessibility law, the AODA, requires many organizations to make their websites usable for people with disabilities, following the WCAG standard. We design accessibility in from the start: readable contrast, clear headings, text alternatives for images, forms that work with a keyboard and screen readers, and pages that hold up when text is enlarged.",
      },
    ],
    faqs: [
      {
        question: "Do you work with businesses in Mississauga and Brampton?",
        answer: "Yes. We design websites for businesses across Mississauga, Brampton and the rest of the GTA, and meet in person or on a call.",
      },
      {
        question: "Is my website required to meet Ontario accessibility rules?",
        answer: "Ontario's accessibility rules require private businesses with 50 or more employees in Ontario, and the public sector, to make their websites meet the WCAG 2.0 AA standard. Smaller businesses benefit from the same practices. This is general information, not legal advice: confirm your obligations with the Ontario government's AODA guidance or a lawyer.",
      },
      {
        question: "Will a redesign hurt my Google rankings?",
        answer: `Not if the move is planned: rankings hold when every old address redirects to its new page, titles and content carry over, and the new site is checked page by page. They drop when pages disappear without redirects. Our guide to [changing a domain without losing SEO](${POST.domainChange}) walks through the steps.`,
      },
    ],
    leadCaseStudies: ["christmas-carnival", "tairn-and-co"],
    // Lovejot, Director, Planning and Logistics (owner approved, permission confirmed, 3 Dec 2026).
    testimonialId: "0481180b-fa49-4bdb-b4cd-25bcc773cc81",
    plan: { services: ["website"], from: "service_digital_design" },
  },

  "visual-media": {
    opening: "House of Singh Studios produces brand photography, corporate headshots, product photography and video for Toronto and GTA businesses. Every shoot starts from your brand, so images and films look like one company across your website, social and sales materials. We shoot on location anywhere in the GTA, with usage rights set out before the shoot.",
    proof: STUDIO_STRIP,
    sections: [
      {
        label: "(Headshots)",
        heading: "Corporate headshots and team photos in Toronto",
        body: "We photograph headshots and team portraits at your office or on location anywhere in the GTA, lit and framed to match your brand. A whole team can be photographed in one visit against a consistent background, and new hires added later in the same style. Usage rights for your website, social and press are agreed before the shoot.",
      },
      {
        label: "(Product photography)",
        heading: "Product photography for Toronto brands",
        body: "Product photography for online stores, packaging launches and wholesale catalogues: clean shots on white for marketplaces, styled scenes for your website and social, and detail images that answer the questions buyers ask, all planned from your brand and packaging. See [product photography](/services/visual-media/product-photography).",
      },
      {
        label: "(Video)",
        heading: "Corporate and brand video production",
        body: `Brand films, short social videos, interviews and event coverage, planned from a written brief and shot by a crew sized to the job. We handle concept, script, shoot and edit, and deliver the cuts, formats and captions each channel needs. For a sense of the market, read what [corporate video production costs in Toronto](${POST.videoCost}).`,
      },
    ],
    faqs: [
      // "How much do corporate headshots cost in Toronto?" waits for the headshots post.
      {
        question: "Can you photograph our whole team in one day?",
        answer: "Yes, in most cases: we set up at your office, photograph each person against a consistent background and light, and can add group shots.",
      },
      {
        question: "Do you shoot product photography for online stores?",
        answer: "Yes: products on white for marketplaces and online stores, and styled scenes for your website and social, cropped for the platforms you sell on.",
      },
    ],
    // Client work first, then the exploration with its label (the default order puts client work first).
    leadCaseStudies: [],
    plan: { services: ["photo", "video"], from: "service_visual_media" },
  },

  "creative-strategy": {
    opening: "House of Singh Studios runs brand strategy and positioning work for Toronto and GTA businesses at a turning point: growth, a new market or a rebrand. Through an audit, workshops and a written strategy, we decide what your brand stands for and who it is for, so every design and marketing decision after it is clear.",
    proof: STUDIO_STRIP,
    sections: [
      {
        label: "(What you receive)",
        heading: "What you receive",
        list: ["A written brand strategy", "A positioning statement", "Audience profiles", "Messaging and key messages", "Brand voice guidelines"],
        after: "Not ready for a call? Start with the free [Brand Pulse check](/brand-pulse): seven questions, about a minute.",
      },
    ],
    faqs: [
      {
        question: "How much does brand strategy cost in Toronto?",
        answer: `In Toronto, brand strategy is usually bought as the first phase of an identity project, and a positioning workshop with a written strategy can account for around a quarter of the identity fee. Deeper work for a repositioning or several brands costs more. Read [what brand strategy is and what it costs](${POST.strategyCost}).`,
      },
      {
        question: "Do we need strategy before a rebrand?",
        answer: "In most cases, yes. A rebrand changes how the business is seen, and strategy decides what it should be seen as. A focused strategy can take as little as one to two weeks.",
      },
    ],
    leadCaseStudies: ["bruno-bakehouse"],
    // Keval, CPA and Controller, Ferrari (owner approved, permission confirmed, 3 Dec 2026).
    testimonialId: "91a99820-bf50-4643-91a0-41808b27f156",
    plan: { services: ["strategy"], from: "service_creative_strategy" },
  },
};

export function servicePageCopy(slug: string): ServicePageCopy | undefined {
  return Object.hasOwn(SERVICE_PAGES, slug) ? SERVICE_PAGES[slug] : undefined;
}

// Related work's order: the page's lead case studies first, in the order given, then the rest with
// client and Commons work before explorations and Parallel projects (each keeps its label on the card),
// otherwise as Sanity returns them (newest first). Studio work only: a Studio Associate piece never shows.
export function orderServiceProjects<T extends { slug: string; projectType?: string | null }>(slug: string, projects: T[]): T[] {
  const lead = servicePageCopy(slug)?.leadCaseStudies ?? [];
  const rank = (p: T) => {
    const i = lead.indexOf(p.slug);
    if (i >= 0) return i;
    return lead.length + (p.projectType === "client" || p.projectType === "commons" ? 0 : 1);
  };
  return projects
    .filter((p) => isStudioWork(p.projectType))
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(({ p }) => p);
}
