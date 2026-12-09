// The six images in the Approach page's sameness demo: what an AI image tool returned for one brief,
// "A logo for a specialty coffee brand.", unedited. Files go in /public/approach/ (square, at most
// 1200px wide and 300 KB each: the site's image loader passes /public files through unchanged, so they
// are served as they are). Shown only while APPROACH_DEMO_LIVE is true (src/lib/constants/features.ts),
// and tests/approach.test.ts checks every file is there before it can be.

export interface DemoImage {
  // A path under /public, starting with /approach/.
  src: string;
  alt: string;
}

export const APPROACH_DEMO_IMAGES: readonly DemoImage[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `/approach/ai-output-${n}.png`,
  alt: `AI output ${n} of 6 for the brief "A logo for a specialty coffee brand", unedited.`,
}));
