import { defineField, defineType } from "sanity";
import { truncate } from "./shared";

// A website design shown as full length page mockups scrolling inside a browser frame. The mockups
// come from our own design files, never from the client's live site. Their images stay on this page:
// they never become the work index strip or window, the homepage hero, a What we do preview or a card.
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
    select: { site: "site", caption: "caption", alt: "desktop.alt", media: "desktop" },
    prepare: ({ site, caption, alt, media }) => ({
      title: "Website mockup",
      subtitle: truncate(site || caption || alt),
      media,
    }),
  },
});
