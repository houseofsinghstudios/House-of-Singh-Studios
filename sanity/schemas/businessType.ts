import { defineField, defineType } from "sanity";
import {
  BUSINESS_TYPE_LIMITS,
  businessTypeNameError,
  businessTypeSlugError,
  businessTypeSlugLocked,
  pluralWordsError,
  questionError,
  shortWordsError,
} from "../../src/lib/work-index";

// A business type for "Work for [your kind of business]" on /work and the homepage's Selected work
// (since Dec 2026). Case studies point at one through their "Business type" field. Doc ids are fixed by
// convention so they can be created by hand: businessType-<slug>, for example businessType-food-and-drink
// (a dash, never a dot: Sanity treats an id with a dot as private, and the site reads without a token).
// A type with no studio work is hidden from the lists, so a new one appears once a project uses it. The
// coded defaults (BUSINESS_TYPE_DEFAULTS, src/lib/work-index.ts) stand in while none is published.
export default defineType({
  name: "businessType",
  title: "Business type",
  type: "document",
  description: "A kind of business visitors can choose on /work and the homepage. Shown only once a published project uses it.",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: `The label in the lists, in sentence case, at most ${BUSINESS_TYPE_LIMITS.name} characters. For example Food and drink.`,
      validation: (rule) => rule.required().custom(businessTypeNameError),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "Made from the name. Used in the address (/work?for=food-and-drink) and stored on projects. Unique. Create the document with the id businessType-<slug> and the slug then locks. Do not change the slug once a project uses this type: shared links and the projects that use it depend on it.",
      options: { source: "name", maxLength: 48 },
      readOnly: ({ document }) => businessTypeSlugLocked(document as Parameters<typeof businessTypeSlugLocked>[0]),
      validation: (rule) => rule.required().custom((slug, context) => businessTypeSlugError(slug, context.document)),
    }),
    defineField({
      name: "shortWords",
      title: "Short words",
      type: "string",
      description: `Shown in the sentence 'Work for ___'. Keep it ${BUSINESS_TYPE_LIMITS.shortWords} characters or fewer so it fits on a phone.`,
      validation: (rule) => rule.required().custom(shortWordsError),
    }),
    defineField({
      name: "pluralWords",
      title: "Plural words",
      type: "string",
      description: `The full words in the status line, at most ${BUSINESS_TYPE_LIMITS.pluralWords} characters. For example food and drink brands.`,
      validation: (rule) => rule.required().custom(pluralWordsError),
    }),
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      description: `The invitation under the matching projects on /work, at most ${BUSINESS_TYPE_LIMITS.question} characters, ending with a question mark. For example Building a food or drink brand?`,
      validation: (rule) => rule.required().custom(questionError),
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      description: "Position in the lists. Lower numbers come first.",
      validation: (rule) => rule.required().integer(),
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
    select: { title: "name", subtitle: "shortWords" },
  },
});
