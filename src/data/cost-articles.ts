// The Insights cost articles (Dec 2026): each slug with the Project Planner services its "Get a quote"
// links preselect, in order (the first is the main focus). An article listed here shows the quote strip
// before its second h2 and the quote call to action at its end, in place of Brand Pulse; every other
// article keeps Brand Pulse. Copy: COST_QUOTE, used word for word by CostQuoteCta. No prices: the
// articles give market ranges, and the studio's own number comes after the call, in a written quote.
import type { ServiceId } from "@/lib/project-planner/types";
import { DISCOVERY_CALL_MINUTES } from "@/lib/constants/booking";

export const COST_ARTICLES: Readonly<Record<string, readonly ServiceId[]>> = {
  "branding-agency-pricing-toronto": ["identity"],
  "how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown": ["identity"],
  "full-cost-of-rebranding-in-canada": ["identity", "strategy"],
  "how-much-does-a-logo-cost-in-canada": ["identity"],
  "brand-identity-small-business-budget": ["identity"],
  "packaging-design-cost-canada": ["packaging"],
  "how-much-does-a-website-cost-in-canada": ["website"],
  "brand-photography-toronto-cost": ["photo"],
  "corporate-video-production-toronto-cost": ["video"],
  "what-is-brand-strategy-and-what-does-it-cost": ["strategy"],
};

// The services for a cost article, or null for any other slug (own keys only).
export function costArticleServices(slug: string): readonly ServiceId[] | null {
  return Object.hasOwn(COST_ARTICLES, slug) ? COST_ARTICLES[slug] : null;
}

export const COST_QUOTE = {
  mid: {
    label: "(Your project)",
    line: "Ranges show the market. Your scope sets your number.",
    button: "Get a quote",
  },
  end: {
    label: "(Next step)",
    heading: "Get a quote for your project.",
    text: `Tell us what you need in two minutes. We reply within one business day, scope it with you on a ${DISCOVERY_CALL_MINUTES} minute call, then send a written quote.`,
    button: "Get a quote",
    talkLead: "Prefer to talk first?",
    talkLink: "Book a discovery call",
  },
} as const;
