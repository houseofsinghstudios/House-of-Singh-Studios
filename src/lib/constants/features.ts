// Features built but not yet live. Each flag keeps its section in the code, switched off, so turning it
// on is one change here (and a note in CLAUDE.md).

// The Studio Guide teaser ("(Studio Guide) Have a question about working with us? Our AI powered
// Studio Guide can answer questions about services and process."), kept on the Approach page, which
// replaced the AI Lab page in Dec 2026. Hidden until the guide launches: a "coming soon" with no date or
// action (owner decision, 23 Nov 2026). Set to true when it is live, and drop "Coming soon." from the
// teaser.
export const STUDIO_GUIDE_LIVE = false;

// The sameness demo on the Approach page ("(Same brief, same answer)": six AI outputs for one brief,
// src/data/approach-demo.ts, beside Kave). Off until the six images are in /public/approach/; with it
// false the section does not render at all. tests/approach.test.ts fails if it is turned on while any
// listed file is missing or too large.
export const APPROACH_DEMO_LIVE = false;
