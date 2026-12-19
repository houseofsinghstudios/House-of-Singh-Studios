// The six images in the Approach page's sameness demo: what an AI image tool returned for one brief,
// "A logo for a specialty coffee brand.", unedited. Files go in /public/approach/ (square, at most
// 1200px wide and 300 KB each: the site's image loader passes /public files through unchanged, so they
// are served as they are). Since 18 Dec 2026 they are WebP at 600px square, twice the largest tile
// (about 290px wide at 1080px), resized and re-encoded only: about 170 KB together, from 630 KB of
// 1024px JPEGs. Shown only while APPROACH_DEMO_LIVE is true (src/lib/constants/features.ts),
// and tests/approach.test.ts checks every file is there before it can be.

export interface DemoImage {
  // A path under /public, starting with /approach/.
  src: string;
  alt: string;
}

// Made on 9 December 2026 from that exact brief, six times, with one image tool, and not edited. The
// tool returned transparent backgrounds, which were flattened onto white; nothing else was changed.
const ALTS = [
  "a coffee logo named Coffee Mesa: a coffee branch, a flower and mountains under an arch.",
  "a coffee logo named Altura: coffee leaves and cherries over mountains under an arch.",
  "a coffee logo named Highland: mountains above coffee leaves, cherries and a flower under an arch.",
  "a coffee logo named Summit: mountains and fields in a circle, with a sprig of coffee cherries.",
  "a coffee logo named Highland Roast: coffee leaves and cherries over mountains and fields in a circle.",
  "a coffee logo named Summit Bean: mountains above coffee leaves, cherries and a flower under an arch.",
] as const;

export const APPROACH_DEMO_IMAGES: readonly DemoImage[] = ALTS.map((alt, i) => ({
  src: `/approach/ai-output-${i + 1}.webp`,
  alt: `AI output ${i + 1} of 6, unedited: ${alt}`,
}));
