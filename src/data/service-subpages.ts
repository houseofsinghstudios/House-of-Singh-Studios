// Service sub pages (/services/<pillar>/<sub>, Search Growth Plan): one entry per page, keyed by the
// pillar's slug and then the sub page's slug. A sub page exists only when its entry exists: no entry
// means a 404, and it is in no sitemap, llms.txt or link list. The copy is owner approved and used
// word for word (PR 2, Dec 2026: logo design and packaging design; PR 3: menu design, brand guidelines and product photography; 11 Dec 2026: graphic design and ecommerce website design). Add a page's slug to src/data/service-subpage-index.ts and its date to
// src/lib/sitemap-dates.ts in the same commit (tests/service-subpages.test.ts fails otherwise).
// House style as on the pillars: sentence case, no dashes, no studio prices, real work only.
import type { ServiceId } from "@/lib/project-planner/types";

export type ServiceSubpage = {
  // The short name in the path at the top and in the link lists ("Rebranding").
  name: string;
  // The complete page title, studio name included, at most 60 characters.
  title: string;
  description: string;
  h1: string;
  // Two sentences, shown first under the H1: who, what, where, proof.
  opening: string;
  // As ServicePageSection (src/data/service-pages.ts): a body, a list, or both, and a line after the list.
  sections: { heading: string; body?: string; list?: string[]; after?: string }[];
  // Case study slugs, in order; only the ones Sanity has are shown.
  caseStudies: string[];
  // Insights article slugs, in order; only the published ones are shown.
  insights: string[];
  faqs: { question: string; answer: string }[];
  // The planner's service for "Plan your project".
  plannerService: Exclude<ServiceId, "unsure">;
  // sub_<sub slug>, which the planner records as attribution.entryPlacement.
  placement: string;
  // Industry page slugs (src/data/industries.ts) for a "By industry" line after the sections; only the
  // ones that exist show.
  industries?: string[];
};

export type ServiceSubpages = Record<string, Record<string, ServiceSubpage>>;

export const SERVICE_SUBPAGES: ServiceSubpages = {
  "brand-identity": {
    "logo-design": {
      name: "Logo design",
      title: "Logo Design Toronto | House of Singh Studios",
      description:
        "Logo design in Toronto from a brand identity studio: a primary mark, versions for every size, colour rules and files you own. 110+ brand projects.",
      h1: "Logo design in Toronto: a mark built to work everywhere",
      opening:
        "House of Singh Studios designs logos for Toronto and GTA businesses: a primary mark with the versions, colours and spacing rules that make it work on a sign, a box, a phone screen and a business card. Every logo comes from a studio with over 110 brand projects across 15 industries, and you own every final file.",
      sections: [
        {
          heading: "A logo, a brand kit or a full identity",
          body: "A logo on its own suits a business testing an idea or opening its first location. Once customers meet you in several places, on packaging, a website and signage, the logo needs type, colour and layout rules around it, which is a brand kit or a full identity. On the first call we tell you which one your business needs, including when the answer is only a logo. Read [logo vs brand kit vs brand identity](/insights/logo-vs-brand-kit-vs-brand-identity).",
        },
        {
          heading: "What you receive",
          list: [
            "A primary logo, designed for your business and its market",
            "Simplified versions for small sizes, such as social profiles, website icons and stamps",
            "Colour, black and reversed versions",
            "Colour values for print and screen",
            "Clear space and minimum size rules",
            "Final files for print and screen, with the font names and their licence details",
            "A short usage guide for your team and suppliers",
          ],
          after: "You own every final file.",
        },
        {
          heading: "From the first call to the final files",
          list: [
            "A 30 minute discovery call about the business, its customers and every place the logo will appear",
            "A written brief, agreed with you before any drawing starts",
            "First concepts within two weeks of the brief being agreed",
            "Two revision rounds, included",
            "Final files and the usage guide, with one senior contact throughout",
          ],
        },
        {
          heading: "Marks we have designed",
          body: "For [Trilokchand Jewellers](/work/trilokchand-jewellers), a symbol and wordmark rooted in the meaning of the name. For [Bruno Bakehouse](/work/bruno-bakehouse) in Oakville, an illustrated identity and wordmark for a neighbourhood bakery. For [The Floreans](/work/the-floreans), a logo drawn from the architecture and lettering of Florence. For [THREE](/work/three), a logo and wordmark for a fragrance house built on the three layers of scent.",
        },
      ],
      caseStudies: ["trilokchand-jewellers", "bruno-bakehouse", "the-floreans", "three"],
      insights: [
        "how-much-does-a-logo-cost-in-canada",
        "logo-vs-brand-kit-vs-brand-identity",
        "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
      ],
      faqs: [
        {
          question: "How much does a logo cost in Canada?",
          answer:
            "Most small businesses in Canada pay about $300 to $2,500 for an original professional logo, and agencies start around $2,500. The difference is what comes with the mark: versions for every size, colour rules, final files and written ownership. See our guide to [logo design cost in Canada](/insights/how-much-does-a-logo-cost-in-canada).",
        },
        {
          question: "How long does logo design take?",
          answer:
            "First concepts arrive within two weeks of the brief being agreed. Two revision rounds are included, and the total time depends mostly on how quickly feedback and decisions come back.",
        },
        {
          question: "Do we own the logo?",
          answer:
            "Yes. You own every final file we deliver, and the usage guide lists the fonts and their licences so nothing is left unclear.",
        },
        {
          question: "Can you redesign our existing logo?",
          answer:
            "Yes. If customers already recognise your logo, a refinement can keep what they know and fix what fails at small sizes or in one colour. If the business itself has changed, a new mark may be the better call; our guide to [rebrand or refresh](/insights/rebrand-or-refresh-how-established-businesses-should-decide) walks through the decision.",
        },
      ],
      plannerService: "identity",
      placement: "sub_logo-design",
      industries: ["restaurants-cafes", "jewellery", "beauty-cosmetics", "ice-cream-gelato", "clothing-apparel"],
    },
    "packaging-design": {
      name: "Packaging design",
      title: "Packaging Design Toronto | House of Singh Studios",
      description:
        "Packaging design for Toronto product brands: one system for every SKU, seen through to print. Work for Kave, Tairn and Co. and THREE.",
      h1: "Packaging design for Toronto product brands",
      opening:
        "House of Singh Studios designs packaging systems for Toronto and Canadian product brands, from the first SKU to the full range: boxes, bags, pouches, tins, bottles and labels built on one set of rules. Recent work includes coffee bags for Kave, cartons, pouches and tins for Tairn and Co., and the packaging and bottle for THREE.",
      sections: [
        {
          heading: "One set of rules for every product",
          body: "The first product sets the system: where the name sits, the order of the product information and what changes from one SKU to the next. Every product after it follows the same rules, so the range reads as one brand on the shelf and each new SKU takes a fraction of the time. For Kave we designed one bag layout for four coffees and gave each origin its own colour. See [the Kave case study](/work/kave).",
        },
        {
          heading: "Labelling rules are part of the brief",
          body: "Most prepackaged products sold in Canada carry their mandatory information in English and French, and claims such as Product of Canada or recyclable have rules behind them. We plan for everything the packaging must carry before the design starts, so nothing is squeezed in at the end. Confirm the legal requirements for your product with the regulator or your advisor. Read [Made in Canada or Product of Canada?](/insights/made-in-canada-vs-product-of-canada-branding), [what green claims Canadian brands can still make](/insights/green-claims-packaging-canada-2026) and [the 2027 packaging deadlines](/insights/2027-packaging-deadlines-canada).",
        },
        {
          heading: "What you receive",
          list: [
            "The packaging system: layout, hierarchy and the rules every SKU follows",
            "A colour system across the range",
            "Artwork for each product",
            "Coordination with your printer through to the finished product",
            "Final files and a short guide for adding future products",
          ],
          after: "You own every final file.",
        },
        {
          heading: "Packaging we have designed",
          body: "Coffee bags for Kave, with one layout and a colour for each origin. Cartons, pouches and tins for [Tairn and Co.](/work/tairn-and-co), a Toronto tea company, built on a flavour colour system. The packaging and bottle for [THREE](/work/three), a fragrance house. Jewellery boxes, pouches, shopping bags and gift wrap for [Trilokchand Jewellers](/work/trilokchand-jewellers).",
        },
      ],
      caseStudies: ["kave", "tairn-and-co", "three", "trilokchand-jewellers"],
      insights: ["packaging-design-cost-canada", "2027-packaging-deadlines-canada", "made-in-canada-vs-product-of-canada-branding"],
      faqs: [
        {
          question: "How much does packaging design cost in Canada?",
          answer:
            "Packaging design in Canada typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. The first SKU costs the most because it sets the system, and each one after it costs a fraction. See our guide to [packaging design cost in Canada](/insights/packaging-design-cost-canada).",
        },
        {
          question: "Should the brand identity come before the packaging?",
          answer:
            "Usually, yes. With the identity in place, packaging is faster and every product looks like the same company. Tairn and Co. came to us for packaging, and we started with the identity so every box, image and page came from one system.",
        },
        {
          question: "Can you work with our printer?",
          answer: "Yes. We coordinate with your printer through to the finished product, so what arrives matches what you approved.",
        },
      ],
      plannerService: "packaging",
      placement: "sub_packaging-design",
      industries: ["coffee-tea", "jewellery", "beauty-cosmetics", "ice-cream-gelato", "clothing-apparel"],
    },
    "menu-design": {
      name: "Menu design",
      title: "Menu Design Toronto | House of Singh Studios",
      description:
        "Menu design for Toronto restaurants, cafés and bakeries: menus, menu boards and table cards built from your brand. Work for The Floreans and Bruno Bakehouse.",
      h1: "Menu design for Toronto restaurants, cafés and bakeries",
      opening:
        "House of Singh Studios designs menus for restaurants, cafés and bakeries across Toronto and the GTA: printed menus, menu boards and table cards that are easy to order from and built on the same system as the rest of the brand. Recent work includes the menu for The Floreans, an Italian café and kitchen, and the menu system and menu board for Bruno Bakehouse in Oakville.",
      sections: [
        {
          heading: "The part of the brand customers read longest",
          body: "Customers often spend longer with your menu than with your sign or your website. When the menu carries the same type, colour and voice as the rest of the brand, the meal feels like part of one place. When it does not, even a strong identity looks unfinished at the table.",
        },
        {
          heading: "Easy to order from",
          body: "Good menu design is mostly order: clear sections, prices that line up, item names that stand out from their descriptions, and enough space that nothing feels crowded. For [Bruno Bakehouse](/work/bruno-bakehouse) we organized bread, pastries, coffee and seasonal items into a clear hierarchy, with illustrations drawn from the bakery's emblem tying the menu to the room.",
        },
        {
          heading: "What you receive",
          list: [
            "A menu layout and hierarchy, designed from your brand",
            "Printed menus, table cards and menu boards, as your space needs",
            "A structure for seasonal and changing items, so updates never need a redesign",
            "Coordination with your printer through to the finished menus",
            "Final files for print and screen",
          ],
          after: "You own every final file.",
        },
        {
          heading: "Menus we have designed",
          body: "For [The Floreans](/work/the-floreans), an emerald menu that carries the café's Florence inspired lettering, with clear groupings for coffee, breakfast, pasta and dessert. For Bruno Bakehouse, a menu system, table menus and a menu board that extend the bakery's landscape illustration without competing with the information.",
        },
      ],
      caseStudies: ["the-floreans", "bruno-bakehouse"],
      insights: ["what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough", "brand-guidelines-what-to-include"],
      faqs: [
        {
          question: "Can you design a menu without redoing our whole brand?",
          answer:
            "Yes. We design the menu from your existing logo, colours and type. If the brand itself is holding the menu back, we will say so on the first call, and you decide.",
        },
        {
          question: "How do we keep the menu current when prices and items change?",
          answer:
            "We design the layout to take changes, with room for seasonal items and a set structure for prices, so an update is a quick edit rather than a new design.",
        },
        {
          question: "Do you design menu boards and window graphics as well?",
          answer:
            "Yes. For Bruno Bakehouse the menu board and the storefront windows came from the same illustration system as the menu, so the whole room reads as one brand.",
        },
        {
          question: "How long does menu design take?",
          answer: "First concepts arrive within two weeks of the brief being agreed, and two revision rounds are included.",
        },
      ],
      plannerService: "identity",
      placement: "sub_menu-design",
      industries: ["restaurants-cafes"],
    },
    "brand-guidelines": {
      name: "Brand guidelines",
      title: "Brand Guidelines Design Toronto | House of Singh Studios",
      description:
        "Brand guidelines your team will actually use: logo, colour, type, imagery and voice with real examples, written for the people who apply them every week.",
      h1: "Brand guidelines your team will actually use",
      opening:
        "House of Singh Studios writes and designs brand guidelines for Toronto and GTA businesses: the rules for your logo, colour, type, imagery and voice, shown on real examples and written for the staff and suppliers who use them every week. Every identity we deliver comes with guidelines, and we also write them for brands that already exist and have never had them.",
      sections: [
        {
          heading: "Why guidelines get ignored",
          body: "Most guidelines fail for three reasons: they describe the launch instead of daily work, the files they mention are hard to find, and nobody owns them. We write for the questions your team asks every week, such as which logo goes on a dark photo or how to set a price on a poster, and we show the answer rather than describe it. Read [what brand guidelines should include](/insights/brand-guidelines-what-to-include).",
        },
        {
          heading: "What you receive",
          list: [
            "The brand foundation: what the brand stands for and who it speaks to",
            "Logo use, with clear space, minimum sizes and what to avoid",
            "Colour values for print and screen",
            "Typography, and how to set headings, body text and prices",
            "Photography and imagery direction",
            "Tone of voice, with examples",
            "Accessibility: contrast and readable sizes",
            "Real applications, from signage to social posts",
            "Where to find the approved files",
          ],
          after: "You own the guidelines and every file they refer to.",
        },
        {
          heading: "Sized for the business",
          body: "For most growing businesses, 20 to 40 pages is enough. The test is simple: a new employee should find the answer to a common question in under a minute. Larger teams add sections for sub brands, templates and approvals.",
        },
        {
          heading: "Guidelines in our work",
          body: "We delivered brand guidelines with the identities for [The Floreans](/work/the-floreans) and [THREE](/work/three). For TEDxToronto, the identity system was applied across 14 touchpoints by more than 40 team members.",
        },
      ],
      caseStudies: ["three", "the-floreans"],
      insights: [
        "brand-guidelines-what-to-include",
        "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
        "logo-vs-brand-kit-vs-brand-identity",
      ],
      faqs: [
        {
          question: "Is there a brand guidelines template we can start from?",
          answer:
            "Our guide to [what brand guidelines should include](/insights/brand-guidelines-what-to-include) has a simple template you can use today. A template gives you the headings; the work is in deciding the rules for your brand and showing them on real examples, which is what we do.",
        },
        {
          question: "How long should brand guidelines be?",
          answer:
            "For most growing businesses, 20 to 40 pages. Longer is not better: if a common answer takes more than a minute to find, the guidelines are too long or badly organized.",
        },
        {
          question: "Can you write guidelines for the brand we already have?",
          answer:
            "Yes. We document the brand you have, tighten anything inconsistent and write the rules down, without redesigning what customers already recognise.",
        },
        {
          question: "Who should own the guidelines once they are done?",
          answer:
            "One named person on your team, usually in marketing or operations, who keeps the files current and answers questions. Guidelines without an owner start to drift.",
        },
      ],
      plannerService: "identity",
      placement: "sub_brand-guidelines",
      industries: ["restaurants-cafes", "beauty-cosmetics"],
    },
    "graphic-design": {
      name: "Graphic design",
      title: "Graphic Designer Toronto | House of Singh Studios",
      description:
        "Graphic design in Toronto from an RGD led studio: print, packaging, signage, presentations and social templates that follow your brand. 110+ brand projects.",
      h1: "Graphic design in Toronto, led by an RGD designer",
      opening:
        "House of Singh Studios is a Toronto graphic design studio led by Maninder Singh, a member of RGD (Registered Graphic Designers of Canada), with over 110 brand projects across 15 industries. We design the print, packaging, signage, presentations and digital pieces a business needs, all from one set of brand rules.",
      sections: [
        {
          heading: "One designer who knows your brand",
          body: "Most businesses hire a different freelancer for each job, so the brochure, the sign and the social posts drift apart. Working with one graphic design studio that holds your brand rules keeps every piece consistent, and saves the time of briefing someone new each time.",
        },
        {
          heading: "What we design",
          list: [
            "Brochures, catalogues and sales sheets",
            "Packaging and labels",
            "Signage, window graphics and displays",
            "Presentation and proposal templates",
            "Social media templates",
            "Menus, posters and event materials",
            "Business cards, stationery and email signatures",
          ],
          after: "Every piece follows your brand guidelines, or we write them first.",
        },
        {
          heading: "Work you can see",
          body: "Our graphic design runs through every case study: the packaging and gift wrap for [Trilokchand Jewellers](/work/trilokchand-jewellers), the menus and window graphics for [Bruno Bakehouse](/work/bruno-bakehouse), the menu and details for [The Floreans](/work/the-floreans) and the cartons and campaign for [THREE](/work/three).",
        },
        {
          heading: "Why RGD matters",
          body: "RGD is the professional association for graphic designers in Canada, and its members agree to its Code of Ethics. In practice that means honest proposals, work that is ours to sell you, and final files you own, with every font and image properly licensed.",
        },
      ],
      caseStudies: ["trilokchand-jewellers", "bruno-bakehouse", "the-floreans", "three"],
      insights: [
        "logo-vs-brand-kit-vs-brand-identity",
        "brand-guidelines-what-to-include",
        "how-much-does-a-logo-cost-in-canada",
      ],
      faqs: [
        {
          question: "Do you take on single graphic design projects?",
          answer:
            "Yes, when the brand rules already exist or we write them first. A single brochure or sign designed without rules is the start of an inconsistent brand.",
        },
        {
          question: "How much does graphic design cost in Toronto?",
          answer:
            "It depends on the piece and the volume. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada) and [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) for market ranges.",
        },
        {
          question: "Do I own the files?",
          answer:
            "Yes. You own every final file, with the font names and their licence details.",
        },
        {
          question: "Do you work with businesses outside Toronto?",
          answer:
            "Yes. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
        },
      ],
      plannerService: "identity",
      placement: "sub_graphic-design",
    },
  },
  "visual-media": {
    "product-photography": {
      name: "Product photography",
      title: "Product Photography Toronto | House of Singh Studios",
      description:
        "Product photography in Toronto for online stores, packaging launches and catalogues: clean shots, styled scenes and details, planned from your brand.",
      h1: "Product photography in Toronto, planned from your brand",
      opening:
        "House of Singh Studios photographs products for Toronto and GTA brands: clean shots for online stores and marketplaces, styled scenes for your website and social, and detail images that answer what buyers ask. Every shoot is planned from your brand and packaging, as it was for Tairn and Co., a Toronto tea company, so the photographs, the box and the website read as one brand.",
      sections: [
        {
          heading: "Planned before the camera comes out",
          body: "Every shoot starts with a shot list: each image planned against where it will be used, from the product page to the packaging launch to social. For [Tairn and Co.](/work/tairn-and-co) we art directed the set around what is inside the box, the wet leaf, the weigh out and the pour, so the store launched with a complete image library.",
        },
        {
          heading: "What you receive",
          list: [
            "A shot list agreed with you before the shoot",
            "Clean shots on white for online stores and marketplaces",
            "Styled scenes for your website, social and advertising",
            "Detail and scale images that answer buyers' questions",
            "Edited, colour corrected final images in the sizes you need",
            "Usage rights set out in writing before the shoot",
          ],
        },
        {
          heading: "On location across the GTA",
          body: "We shoot on location anywhere in the GTA and plan the backgrounds, props and light around your brand rather than a generic look, so every product in the range is photographed the same way.",
        },
      ],
      caseStudies: ["tairn-and-co"],
      insights: ["brand-photography-toronto-cost", "brand-guidelines-what-to-include"],
      faqs: [
        {
          question: "How much does product photography cost in Toronto?",
          answer:
            "Published North American guides put commercial photography at around $500 to $2,000 for a half day and $1,000 to $3,500 for a full day, and usage rights are often priced separately. The number of products, setups and edited images drives the cost. See [what brand photography costs in Toronto](/insights/brand-photography-toronto-cost).",
        },
        {
          question: "Do you shoot on white for online stores and marketplaces?",
          answer:
            "Yes. Clean shots on white, consistent in light and angle across the whole range, alongside styled images for your own site and social.",
        },
        {
          question: "Who owns the photographs?",
          answer:
            "Usage rights are agreed in writing before the shoot and cover every place you plan to use the images, so there are no surprises later.",
        },
        {
          question: "Can you photograph products for a packaging launch?",
          answer:
            "Yes, and it works best when the photography is planned with the packaging, as it was for Tairn and Co., so the box, the product page and the launch posts look like one brand.",
        },
      ],
      plannerService: "photo",
      placement: "sub_product-photography",
      industries: ["coffee-tea"],
    },
  },
  "digital-design": {
    "ecommerce-website-design": {
      name: "Ecommerce website design",
      title: "Ecommerce Website Design Toronto | House of Singh Studios",
      description:
        "Ecommerce website design in Toronto: online stores designed with your brand and packaging, from the home page to checkout. Work for Kave and KERMOK.",
      h1: "Ecommerce website design in Toronto, built with your brand",
      opening:
        "House of Singh Studios designs online stores for product brands in Toronto, across Canada and in the United States: the home page, the shop, the product pages, the bag and the checkout. Each store is designed with the brand and the packaging, so the product page looks like the box that arrives at the door.",
      sections: [
        {
          heading: "Why a store designed with the brand sells better",
          body: "Most online stores start from a theme, so the shop looks like every other one on the platform and the product photographs do all the work. A store designed with the brand gives customers the same feeling on the product page as on the shelf or in the unboxing, and that consistency is what earns the second order.",
        },
        {
          heading: "Pages built around how people buy",
          list: [
            "A home page that sells the current range or the latest drop",
            "Shop pages that let customers filter by what they care about",
            "Product pages that answer fabric, size, origin or ingredients before the question is asked",
            "A bag and checkout that feel like the brand to the last click",
            "Mobile first layouts, because most shoppers buy on a phone",
          ],
        },
        {
          heading: "Stores we have designed",
          body: "For [Kave](/work/kave), a specialty coffee company, the website was designed alongside the packaging, with the bags at the centre of the home page. For [Tairn and Co.](/work/tairn-and-co), a Toronto tea company, the flavour colours run from the cartons to the product pages, which carry the same brewing details as the box. For [KERMOK](/work/kermok), a streetwear label in Los Angeles, we designed the shop, product, bag and checkout pages for its first drop.",
        },
        {
          heading: "Photography that matches the store",
          body: "Product pages live on their photographs. We plan product photography with the store design, so every image has the same light, angle and crop, and the range reads as one collection. See [product photography](/services/visual-media/product-photography).",
        },
      ],
      caseStudies: ["kave", "tairn-and-co", "kermok"],
      insights: [
        "how-much-does-a-website-cost-in-canada",
        "website-or-brand-first",
        "packaging-design-cost-canada",
      ],
      faqs: [
        {
          question: "What does ecommerce website design include?",
          answer:
            "The structure of the store and the design of every page type: home, shop, product, bag and checkout, on desktop and mobile, along with the rules for product photographs. We design them with the brand, so the store and the packaging read as one.",
        },
        {
          question: "How much does an ecommerce website cost in Canada?",
          answer:
            "It depends on the number of page types, products and integrations. See [what a website costs in Canada](/insights/how-much-does-a-website-cost-in-canada) for market ranges.",
        },
        {
          question: "Can you design the store at the same time as the packaging?",
          answer:
            "Yes, and it is the best time to do it. Kave and Tairn and Co. both had their packaging and website designed together.",
        },
        {
          question: "Do you work with brands outside Toronto?",
          answer:
            "Yes. KERMOK is in Los Angeles. We work with brands across Canada and the United States, on calls and shared files, with one senior contact throughout.",
        },
      ],
      plannerService: "website",
      placement: "sub_ecommerce-website-design",
      industries: ["coffee-tea", "clothing-apparel"],
    },
  },
};

const own = <T>(record: Record<string, T> | undefined, key: string): T | undefined =>
  record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

export function subpagePath(pillar: string, sub: string): string {
  return `/services/${pillar}/${sub}`;
}

// The entry for this address, or nothing (then the page is a 404).
export function serviceSubpage(pillar: string, sub: string, data: ServiceSubpages = SERVICE_SUBPAGES): ServiceSubpage | undefined {
  return own(own(data, pillar), sub);
}

// A pillar's sub pages, in the order written.
export function subpagesOf(pillar: string, data: ServiceSubpages = SERVICE_SUBPAGES): { slug: string; page: ServiceSubpage; path: string }[] {
  return Object.entries(own(data, pillar) ?? {}).map(([slug, page]) => ({ slug, page, path: subpagePath(pillar, slug) }));
}

// Every sub page, for the route's static params, the sitemap and llms.txt.
export function allSubpages(data: ServiceSubpages = SERVICE_SUBPAGES): { pillar: string; slug: string; page: ServiceSubpage; path: string }[] {
  return Object.keys(data).flatMap((pillar) => subpagesOf(pillar, data).map((s) => ({ pillar, ...s })));
}
