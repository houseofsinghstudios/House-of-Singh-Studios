import { defineArrayMember, defineField, defineType } from "sanity";
import { truncate } from "./shared";
import { DEFAULT_PAGE_NAME, isSentenceCase, MORE_PAGES_MAX, PAGE_NAME_MAX, pageNameProblem } from "../../../src/lib/website-pages";

// A website design shown as full length page mockups scrolling inside a browser frame. The mockups
// come from our own design files, never from the client's live site. Their images stay on this page:
// they never become the work index strip or window, the homepage hero, a What we do preview or a card.
// With "More pages", one frame shows several pages of the site, with a tab per page
// (src/lib/website-pages.ts).
export default defineType({
  name: "blockWebsite",
  title: "Website mockup",
  type: "object",
  fields: [
    defineField({
      name: "desktop",
      title: "Desktop mockup",
      type: "blockImage",
      description:
        "The full length desktop page, from our own design files: the Figma frame at 1440 wide, exported at 2x as PNG. Never a screenshot of the client's live site.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "desktopName",
      title: "Main page name",
      type: "string",
      description: `Optional. The desktop mockup's name in its tab when the block has more pages, for example Home. Empty reads as ${DEFAULT_PAGE_NAME}.`,
      validation: (rule) => [
        rule.max(PAGE_NAME_MAX),
        rule.custom((value: string | undefined) => (!value || isSentenceCase(value) ? true : "Use sentence case, for example Product page.")).warning(),
      ],
    }),
    defineField({
      name: "pages",
      title: "More pages",
      type: "array",
      description:
        "Optional. Other pages of the same website, shown as tabs in one browser frame after the main page. Full length desktop pages from our own design files, never screenshots of the client's live site.",
      of: [
        defineArrayMember({
          name: "websitePage",
          title: "Page",
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Page name",
              type: "string",
              description: `Shown in the tab and the frame's top bar, at most ${PAGE_NAME_MAX} characters, in sentence case, for example Shop or Product page.`,
              validation: (rule) => [
                rule.required().custom((value: string | undefined) => pageNameProblem(value) ?? true),
                rule.custom((value: string | undefined) => (!value || isSentenceCase(value) ? true : "Use sentence case, for example Product page.")).warning(),
              ],
            }),
            defineField({
              name: "image",
              title: "Page mockup",
              type: "blockImage",
              description: "The full length desktop page, from our own design files: the Figma frame at 1440 wide, exported at 2x as PNG. Never a screenshot of the client's live site.",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "name", media: "image" },
          },
        }),
      ],
      validation: (rule) => rule.min(1).max(MORE_PAGES_MAX),
    }),
    defineField({
      name: "phone",
      title: "Phone mockup",
      type: "blockImage",
      description: "Optional. The same page on a phone: the Figma frame at 390 wide, exported at 3x as PNG. Shown beside the desktop frame.",
    }),
    defineField({
      name: "site",
      title: "Site address",
      type: "string",
      description: "Optional. Shown in the frame's top bar as plain text, not a link, for example kave.com.",
      validation: (rule) =>
        rule.custom((value: string | undefined) =>
          value && /^https?:\/\//i.test(value.trim()) ? "Write the address without http:// or https://, for example kave.com." : true,
        ).warning(),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      description: "Optional. Shown under the frames, for example Homepage design. Never describe the mockup as the live site.",
    }),
  ],
  preview: {
    select: { site: "site", caption: "caption", alt: "desktop.alt", media: "desktop", pages: "pages" },
    prepare: ({ site, caption, alt, media, pages }) => {
      // The main page plus the more pages.
      const count = 1 + (Array.isArray(pages) ? pages.length : 0);
      const about = site || caption || alt;
      return {
        title: "Website mockup",
        subtitle: truncate(count > 1 ? [`${count} pages`, about].filter(Boolean).join(", ") : about),
        media,
      };
    },
  },
});
