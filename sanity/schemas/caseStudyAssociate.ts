import { defineArrayMember, defineField } from "sanity";
import { associateFieldHidden, associateFieldMessage, creditsFieldHidden } from "../../src/lib/initiatives/types";

// The case study's two Studio Associate fields, after Project type (sanity/schemas/caseStudy.ts). The
// rules are pure functions in src/lib/initiatives/types.ts so tests can read them. Nothing on the site
// reads either field yet: associate pieces stay dark, and how credits show is decided with their pages.
type Doc = { document?: { projectType?: unknown } };
const typeOf = (context: Doc) => context.document?.projectType;

export const associateField = defineField({
  name: "associate",
  title: "Studio Associate",
  type: "reference",
  to: [{ type: "associate" }],
  description: "Who made this piece. Shown only for Studio Associate pieces, and required then: their work is always credited to them.",
  hidden: ({ document }) => associateFieldHidden(document?.projectType),
  validation: (rule) => rule.custom((value, context) => associateFieldMessage(typeOf(context as Doc), value)),
});

export const creditsField = defineField({
  name: "credits",
  title: "Credits",
  type: "array",
  description:
    "Optional. Studio Associates who worked on this client or Commons project, with their role. The project stays studio work; a credit never changes how it counts.",
  hidden: ({ document }) => creditsFieldHidden(document?.projectType),
  of: [
    defineArrayMember({
      type: "object",
      name: "credit",
      fields: [
        defineField({
          name: "role",
          title: "Role",
          type: "string",
          description: "What they did on this project, in sentence case, for example Illustration.",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "associate",
          title: "Studio Associate",
          type: "reference",
          to: [{ type: "associate" }],
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: { title: "associate.name", subtitle: "role" },
      },
    }),
  ],
});
