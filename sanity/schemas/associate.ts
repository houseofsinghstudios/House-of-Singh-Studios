import { defineField, defineType } from "sanity";

// A Studio Associate: an invited designer in our network, credited by name on their own pieces. Never
// called a partner (Partners is the client referral programme at /partners) and never presented as
// staff. Their pieces are case studies with the project type "associate" and never count as the
// studio's proof (isStudioWork, src/lib/initiatives/types.ts). Nothing on the site reads this type yet:
// associate pieces stay dark until their pages ship.
export default defineType({
  name: "associate",
  title: "Studio Associate",
  type: "document",
  description:
    "Shown publicly on the website. The dataset is public: never store email, phone, rates, payment details, agreement terms or private notes here. Those live in Airtable.",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "The associate's name as they want it credited.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: "Made from the name. Unique: no two associates share one. Changing it after their page ships breaks links.",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "specialty",
      title: "Specialty",
      type: "string",
      description: "What they are known for, in sentence case, for example Illustration or Type design.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "oneLine",
      title: "One line",
      type: "string",
      description: "What they do best, in one sentence of at most 120 characters.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      description: "Position in lists. Lower numbers come first.",
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "showOnWebsite",
      title: "Show on website",
      type: "boolean",
      description: "Switch off to hide this associate without deleting them.",
      initialValue: true,
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "name", subtitle: "specialty" },
  },
});
