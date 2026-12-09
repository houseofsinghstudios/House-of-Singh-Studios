// The Approach page (/approach): every word on it, kept out of the components so the house style
// guards read them in one place (tests/approach.test.ts). Owner approved copy, Dec 2026, word for word.
// Pure: no React.

import { countWord } from "@/lib/what-we-do";
import { QUESTION_ORDER } from "@/lib/brand-pulse/types";

export const APPROACH_TITLE = "Approach";

export const HERO = {
  label: "(Approach)",
  heading: "Anyone can make a logo now. Knowing which one is right for your business is the work.",
  intro:
    "Technology has made design faster to produce. It has not made it easier to get right. We start with your business, make every design decision ourselves, and build one system that holds wherever your brand appears.",
};

export const SHIFT = {
  label: "(The shift)",
  heading: "When everyone uses the same tools, everyone starts to look the same.",
  body: [
    "AI design tools are useful, and we use some of them ourselves. But they learn from what already exists, so they are very good at the average and poor at the specific.",
    "For a first logo on a first day, a tool is often enough. A growing business needs more from its brand: to earn trust before a word is read, to stand apart from the business across the street, and to hold together on every sign, package and screen.",
    "That is a set of decisions about your business. Decisions are where a studio earns its fee.",
  ],
};

export const PATTERN = {
  label: "(A pattern we see)",
  body: [
    "It usually starts with a logo made in an afternoon. A free tool, a few prompts, something that looks fine on a phone screen.",
    "Then the business grows. The mark has to work on a storefront, a cup, a menu and a delivery bag. It blurs when it is small and looks thin when it is large. A competitor down the street has something that looks almost the same, because it came from the same tools. The team starts patching: a new colour here, a different font there.",
    "By the time they call us, they are not paying for a logo. They are paying to undo years of patches.",
    "We start where the tool cannot: the business itself. Who buys, why they choose you, where you are heading. Then one system, drawn by a person, built to hold from the sign to the sticker.",
  ],
};

export const DEMO = {
  label: "(Same brief, same answer)",
  heading: "We gave an AI image tool the same brief six times.",
  line: '"A logo for a specialty coffee brand." This is what came back.',
  caption: "AI output, unedited",
  stack: "Stack them",
  kaveHeading: "Kave: one question first.",
  kaveBody:
    "In specialty coffee, the origin is a large part of what a customer chooses. So we built Kave's system around it: one layout for every coffee, and one colour for every origin.",
  kaveLink: "See the Kave case study",
  kaveSlug: "kave",
  // The note under both columns: the words before the link, the link, the words after it.
  note: {
    before: "This is not a flaw in one tool. In a study published in ",
    link: "Science Advances",
    after: ", writers given AI ideas produced stories that were each rated better, and all more alike.",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11244532",
  },
};

export const STUDIO_ROWS = {
  label: "(What a studio does)",
  heading: "Four things a tool cannot do for you.",
  rows: [
    {
      name: "Understand your business",
      text: "We learn your business before we design for it: who buys, who you compete with, where you are heading. The strategy is agreed with you first.",
    },
    {
      name: "Make the decisions",
      text: "Every mark is drawn by a person, and every choice has a reason you can hear: why this shape, this colour, this name.",
    },
    {
      name: "Build one system",
      text: "One set of rules that holds on the sign, the package, the website and the business card, written down so your team can use it after we finish.",
    },
    {
      name: "Answer for the work",
      text: "One senior contact from the first call to the final file. A person reviews everything before it reaches you.",
    },
  ],
};

export const TECH = {
  label: "(Where technology fits)",
  heading: "Where technology fits.",
  line: "Yes, we use AI tools. This is exactly where, and where we never do.",
  helpsHeading: "Where it helps",
  helps: [
    { name: "Research and competitor scans.", text: "We read a market faster, so more of the time goes to thinking about yours." },
    { name: "Moodboards and early references.", text: "We gather more starting points before we choose one." },
    {
      name: "Mockup scenes.",
      text: "We show a design in place, on a shelf or a street, before anything is produced. Some presentation scenes in our case studies are made this way. The designs in them are always ours.",
    },
    { name: "Writing help and admin.", text: "Drafts, summaries and notes, always edited by us." },
  ],
  neverHeading: "Where it never goes",
  never: [
    "Drawing your logo, mark or identity.",
    "Deciding what is right for your business.",
    "Anything that reaches you before a person has reviewed it.",
  ],
  commitments: "Our two commitments. Every mark is drawn by a person. A person reviews everything before it reaches you.",
  // The last line: the words before the link and the link (to DISCOVERY_CALL_URL).
  teamBefore: "If your own team wants to put these tools to work, we can help with that too. ",
  teamLink: "Ask us on a discovery call",
  teamAfter: ".",
};

export const BUYERS = {
  label: "(What buyers think)",
  stats: [
    {
      value: 78,
      text: "Of consumers would rather see ads made by people, even if AI could make better ones.",
      source: "Canva, State of Marketing and AI 2026",
      link: "https://thenextweb.com/news/canva-ai-marketing-consumer-trust-gap-report",
    },
    {
      value: 55,
      text: "Of consumers think less of a brand once they can tell AI made its creative.",
      source: "Clutch, 2026",
      link: "https://clutch.co/resources/human-centered-branding",
    },
    {
      value: 87,
      text: "Of Canadian and US consumers assume brand content is at least partly AI made. Work that is clearly crafted is what stands out.",
      source: "Cashew, 2026",
      link: "https://www.prnewswire.com/news-releases/consumers-assume-brand-content-is-ai-generated-new-cashew-research-reveals-what-builds-trust-instead-302843128.html",
    },
  ],
};

// Keval, CPA and Controller, Ferrari (Sanity, owner approved; also on /services/creative-strategy).
export const TESTIMONIAL_ID = "91a99820-bf50-4643-91a0-41808b27f156";

// "Seven" is the Brand Pulse question count, written as a word, as the Brand Pulse guide does.
export const TRY = {
  label: "(Try it)",
  line: `Not sure what your brand needs yet? Answer ${countWord(QUESTION_ORDER.length).toLowerCase()} questions about your business and see where it stands. One minute, free.`,
};

export const CTA = {
  label: "(Next step)",
  heading: "Start with your business, not a prompt.",
  planHref: "/start?from=approach",
};
