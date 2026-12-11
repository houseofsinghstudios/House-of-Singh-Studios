// Industry pages (/industries/<slug>, Search Growth Plan PR 4): one entry per page, keyed by slug, in
// the pattern of the service sub pages (src/data/service-subpages.ts). An industry exists only when its
// entry exists: no entry means a 404, and it is in no sitemap, llms.txt or link list. We write one only
// where we have done real client work in that market. Owner approved copy, used word for word. Add a
// page's slug to src/data/industry-index.ts and its date to src/lib/sitemap-dates.ts in the same commit
// (tests/industries.test.ts fails otherwise), and keep HUB.description naming every live industry.
// House style: sentence case, no dashes, no studio prices, real work only.
import type { ServiceId } from "@/lib/project-planner/types";
import { BUSINESS_TYPES, type BusinessTypeId } from "@/lib/work-index";
import { isStudioWork } from "@/lib/initiatives/types";

export type Industry = {
  // The short name in the path and link lists ("Coffee and tea").
  name: string;
  // The complete page title, studio name included, at most 60 characters.
  title: string;
  description: string;
  h1: string;
  // Two sentences, shown first under the H1.
  opening: string;
  // As ServicePageSection (src/data/service-pages.ts): a body, a list or both, and a line after the list.
  sections: { heading: string; body?: string; list?: string[]; after?: string }[];
  // Case study slugs, in order; only the ones Sanity has are shown.
  caseStudies: string[];
  // Service pages, pillars or sub pages, in order (/services/<pillar> or /services/<pillar>/<sub>).
  services: string[];
  // Insights article slugs, in order; only the published ones are shown.
  insights: string[];
  // The /work business type this market belongs to (BUSINESS_TYPES, src/lib/work-index.ts): it gives
  // the link at the foot of Related work, the invitation row links on /work and the homepage, and the
  // hub's groups.
  businessType: BusinessTypeId;
  // The words after "How we work with" in the invitation row ("coffee and tea brands").
  linkPhrase: string;
  // Insights article slugs whose Related work module lists this industry (owner approved, per page).
  linkedFrom: string[];
  faqs: { question: string; answer: string }[];
  // The planner's service for "Plan your project".
  plannerService: Exclude<ServiceId, "unsure">;
  // industry_<slug>, which the planner records as attribution.entryPlacement.
  placement: string;
};

export type Industries = Record<string, Industry>;

// The /industries hub. Its description names only the live industries.
export const HUB = {
  title: "Industries | House of Singh Studios",
  description:
    "Branding and packaging for the industries we know from client work: coffee and tea, restaurants and cafés, ice cream and gelato, clothing and apparel, jewellery, and beauty and cosmetics.",
  h1: "Industries we know from the inside",
  intro:
    "We write an industry page only where we have done real client work in it. Each one shows that work, what we have learned about how customers choose in that market, and the questions owners ask us most.",
};

export const INDUSTRIES: Industries = {
  "coffee-tea": {
    name: "Coffee and tea",
    title: "Coffee and Tea Branding | House of Singh Studios",
    description:
      "Branding, packaging and websites for coffee roasters and tea companies, built as one system. Work for Kave and Tairn and Co. Toronto design studio.",
    h1: "Branding and packaging for coffee and tea brands",
    opening:
      "House of Singh Studios builds brands for coffee roasters and tea companies in Toronto and across Canada: the identity, the packaging range, the product photography and the online store, designed as one system. Recent work includes the packaging system and website for Kave, a specialty coffee company, and the complete brand for Tairn and Co., a Toronto tea company, from the wordmark to the ecommerce site.",
    sections: [
      {
        heading: "Customers choose by origin and flavour",
        body: "In coffee and tea, the customer decides in a few seconds, and they decide on origin, roast or flavour before they think about the brand. Good packaging makes that choice easy: the same layout on every product, with one thing that changes and tells them which is which. For Kave, each origin owns a colour. For Tairn and Co., each flavour does, so a customer finds Darjeeling or Sencha from across the shop without reading a word.",
      },
      {
        heading: "A range that grows without a redesign",
        body: "Most coffee and tea brands add products every season: a new origin, a limited roast, a new blend. When the packaging is built as a system, a new product needs a new colour and new details, not a new design. The name, the type and the order of the information stay fixed, so the whole range keeps looking like one brand as it grows.",
      },
      {
        heading: "From the bag to the online store",
        body: "Customers meet a coffee or tea brand on the shelf, on the product page and in their kitchen. We design those moments together. The Kave website was designed alongside the packaging, with the four bags at the centre of the homepage. For Tairn and Co., the flavour colours run from the cartons through the photography to the product pages, which carry the same brewing details as the box.",
      },
      {
        heading: "What we design for coffee and tea brands",
        list: [
          "Brand identity and wordmark",
          "Packaging systems for bags, cartons, pouches and tins",
          "Origin and flavour colour systems that let the range grow",
          "Product photography planned around the product and the ritual",
          "Ecommerce website design for desktop and mobile",
          "Retail display and poster design",
        ],
        after: "Every piece follows the same rules, so the bag, the photograph and the product page read as one brand.",
      },
      {
        heading: "Labels carry more than the brand",
        body: "Coffee and tea packaging carries required details such as ingredients, net weight and, for many products, information in English and French, and origin claims like Product of Canada have rules behind them. We build that information into the layout from the start, so a new product never means squeezing text onto a finished design. Read [Made in Canada or Product of Canada?](/insights/made-in-canada-vs-product-of-canada-branding) and [the 2027 packaging deadlines](/insights/2027-packaging-deadlines-canada).",
      },
    ],
    caseStudies: ["kave", "tairn-and-co"],
    services: [
      "/services/brand-identity/packaging-design",
      "/services/visual-media/product-photography",
      "/services/digital-design",
      "/services/brand-identity",
    ],
    insights: ["packaging-design-cost-canada", "packaging-design-trends-2027", "2027-packaging-deadlines-canada"],
    businessType: "food-and-drink",
    linkPhrase: "coffee and tea brands",
    linkedFrom: [
      "packaging-design-cost-canada",
      "packaging-design-trends-2027",
      "2027-packaging-deadlines-canada",
      "made-in-canada-vs-product-of-canada-branding",
      "green-claims-packaging-canada-2026",
      "bill-96-packaging-signage-design-guide",
    ],
    faqs: [
      {
        question: "What makes coffee branding work on the shelf?",
        answer:
          "A layout the customer learns once. Keep the name, the type and the order of information fixed across the range, and let one element, usually colour, tell origins or roasts apart. A customer who has read one bag then knows where to look on the next, which is how the Kave range works.",
      },
      {
        question: "Can you design packaging for a range that will keep growing?",
        answer:
          "Yes, and that is the point of designing a system rather than single products. For Tairn and Co., a new flavour needs one new colour and its own details, not a new carton.",
      },
      {
        question: "How much does coffee or tea packaging design cost?",
        answer:
          "Packaging design in Canada typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. The first product costs the most because it sets the system; each one after it costs a fraction. See [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Should we design the website at the same time as the packaging?",
        answer:
          "If you sell online, yes. Designing both from the same rules means the product page looks like the bag the customer receives. Kave and Tairn and Co. both had their packaging and website designed together.",
      },
      {
        question: "Do you work with roasters and tea companies outside Toronto?",
        answer:
          "Yes. We work with coffee and tea brands across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "packaging",
    placement: "industry_coffee-tea",
  },
  "restaurants-cafes": {
    name: "Restaurants and cafés",
    title: "Restaurant and Café Branding | House of Singh Studios",
    description:
      "Branding for restaurants, cafés and bakeries: identity, menus and storefront graphics, built as one system. Work for Bruno Bakehouse and The Floreans.",
    h1: "Branding for restaurants, cafés and bakeries",
    opening:
      "House of Singh Studios builds brands for restaurants, cafés and bakeries in Toronto and across the GTA: the identity, the menu, the storefront and the signs, designed as one system. Recent work includes the complete brand for Bruno Bakehouse, an artisan bakery in Oakville, from its positioning to its window graphics, and the identity and menu for The Floreans, an Italian café and kitchen.",
    sections: [
      {
        heading: "The storefront is the first menu",
        body: "People decide whether to walk in before they read a word of the menu. The sign, the window and the view inside do that work. For Bruno Bakehouse, we enlarged parts of the illustrated emblem, the sun, the wheat and the oven, across the glass, and placed them to frame the view into the bakery instead of covering it, so the bread and the people inside stay part of the sign.",
      },
      {
        heading: "One identity, from the street to the table",
        body: "A restaurant brand is seen at every size: a sign across the street, a menu in the hand, a sticker on a box. The Floreans identity has two forms for that reason: a plaque shaped wordmark for the sign and the menu, and an F monogram for the smallest details. Bruno's emblem works the same way, with each of its parts drawn to stand on its own.",
      },
      {
        heading: "A menu people can read in seconds",
        body: "Most guests scan a menu quickly. Clear groups, a fixed order and enough space let them find what they want, and the brand carries through in the type and the details rather than decoration. The Bruno menu sorts bread, pastries, viennoiserie, coffee and seasonal items into one clear order, with illustrations from the same landscape as the logo. See [menu design](/services/brand-identity/menu-design).",
      },
      {
        heading: "A clear idea before the logo",
        body: "Bruno Bakehouse began with positioning: a bakery between the traditional artisan baker and the modern café, built around one line, Good Bread. Brighter Days. Every later decision, from the colours to the window, came from that idea, which is why the bakery reads as one place rather than a set of separate designs.",
      },
      {
        heading: "What we design for restaurants, cafés and bakeries",
        list: [
          "Brand strategy and positioning",
          "Logo, wordmark and monogram",
          "Colour, typography and illustration systems",
          "Menus and menu boards",
          "Storefront, window and signage graphics",
          "Large format and in store artwork",
          "Takeaway packaging, cups and bags",
        ],
        after: "Every piece follows the same rules, so the sign, the menu and the takeaway bag read as one place.",
      },
    ],
    caseStudies: ["bruno-bakehouse", "the-floreans"],
    services: [
      "/services/brand-identity/menu-design",
      "/services/brand-identity/logo-design",
      "/services/brand-identity",
      "/services/creative-strategy",
    ],
    insights: [
      "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
      "how-much-does-a-logo-cost-in-canada",
      "how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown",
    ],
    businessType: "food-and-drink",
    linkPhrase: "restaurants, cafés and bakeries",
    linkedFrom: [
      "how-much-does-a-logo-cost-in-canada",
      "logo-vs-brand-kit-vs-brand-identity",
      "what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough",
    ],
    faqs: [
      {
        question: "What does restaurant branding include?",
        answer:
          "The positioning and name if they are not settled, then the logo, colours and type, and every place a guest meets them: the sign, the window, the menu, the menu board and the takeaway packaging. Designing them together is what makes a small place feel established from the first visit.",
      },
      {
        question: "How much does restaurant branding cost?",
        answer:
          "In Toronto, as across Canada, most businesses pay $8,000 to $35,000 for a complete brand identity from an established studio, before HST. Freelancers typically charge $1,500 to $8,000, and larger agencies start around $25,000. Menus, signs and window graphics are often quoted on top of the identity. See [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown).",
      },
      {
        question: "Do you design signage and window graphics?",
        answer:
          "Yes. We design the artwork and prepare production files for your sign maker or printer, as we did for the Bruno Bakehouse windows and menu boards.",
      },
      {
        question: "Do you work with restaurants and cafés outside Toronto?",
        answer:
          "Yes. Bruno Bakehouse is in Oakville, and we work with restaurants, cafés and bakeries across the GTA and Canada, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_restaurants-cafes",
  },
  "ice-cream-gelato": {
    name: "Ice cream and gelato",
    title: "Ice Cream and Gelato Branding | House of Singh Studios",
    description:
      "Branding, packaging and signage for ice cream and gelato shops, built as one system. Work for Lenta Gelato. Toronto design studio.",
    h1: "Branding and packaging for ice cream and gelato brands",
    opening:
      "House of Singh Studios builds brands for ice cream and gelato businesses in Toronto and across Canada: the mark, the cups and pints, the menu board and the shop, designed as one system. Our recent work includes the complete brand for Lenta Gelato, a new gelato brand, from its snail mascot to its packaging, signage and staff apparel.",
    sections: [
      {
        heading: "Customers choose at the counter",
        body: "In an ice cream or gelato shop, the decision happens at the counter, in a few seconds, between the flavours in front of the customer. The menu board, the flavour labels and the cups do most of the selling. For Lenta Gelato, the flavour board uses the brand's cream and terracotta on every plaque, so the shop reads as one brand from the door to the spoon.",
      },
      {
        heading: "Packaging that works in the freezer and the hand",
        body: "A gelato brand rarely has one package. It has pints, cups in several sizes, takeaway tubs, cone jackets, lids, labels and bags. We design them as one system: the same marks and the same main colours on every piece, so a full freezer of pints reads as one brand, and a new flavour needs a new label, not a new design.",
      },
      {
        heading: "A name and a mark people remember",
        body: "A shop brand needs something customers can point at and talk about. Lenta is Italian for slow, and its mark turns that into a picture: a snail with a gelato swirl for a shell, holding a spoon. One idea like that carries from the hanging sign to the cone jacket to the staff apron.",
      },
      {
        heading: "What we design for ice cream and gelato brands",
        list: [
          "Logo and mascot",
          "Brand guidelines",
          "Packaging for pints, cups, tubs and cone jackets",
          "Flavour labels and menu boards",
          "Storefront signage and window lettering",
          "Takeaway bags and staff apparel",
        ],
        after: "Every piece follows the same rules, so the sign, the cup and the apron look like they came from the same shop.",
      },
      {
        heading: "Ready before opening day",
        body: "The brand is best finished before the shop opens, because the cups, signs and aprons all have to be ordered from it. For Lenta Gelato, we built the brand while the owners developed their flavours and the first store was under construction, so everything could be produced from one set of rules. Read [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
    ],
    caseStudies: ["lenta-gelato"],
    services: [
      "/services/brand-identity/packaging-design",
      "/services/brand-identity/logo-design",
      "/services/brand-identity/brand-guidelines",
      "/services/brand-identity",
    ],
    insights: ["packaging-design-cost-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-trends-2027"],
    businessType: "food-and-drink",
    linkPhrase: "ice cream and gelato brands",
    linkedFrom: ["packaging-design-cost-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-trends-2027"],
    faqs: [
      {
        question: "How do you brand an ice cream or gelato shop?",
        answer:
          "We start with what makes the shop different, such as how the ice cream is made or where it comes from, and turn it into one mark that works as small as a cup lid and as large as a sign. Then we set two or three colours and a system for flavour labels, so every new flavour fits. For Lenta Gelato, the idea was slowness: the name means slow in Italian, and the mascot is a snail.",
      },
      {
        question: "Do you design ice cream packaging?",
        answer:
          "Yes: pints, cups, takeaway tubs, cone jackets, lids, flavour labels and bags, designed as one system rather than one item at a time. Lenta Gelato's packaging covers all of these from the same marks and colours.",
      },
      {
        question: "How much does ice cream branding cost?",
        answer:
          "In Canada, a focused logo project with a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. Packaging design typically costs $300 to $2,500 per product with a freelancer and $2,500 to $15,000 with a boutique studio. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Should the brand be ready before the shop opens?",
        answer:
          "Yes. Signs, cups, menu boards and aprons all have to be ordered from the brand, often weeks ahead. Lenta Gelato's brand was finished before opening day, so everything could be produced from one set of rules.",
      },
      {
        question: "Do you work with ice cream and gelato businesses outside Toronto?",
        answer:
          "Yes. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_ice-cream-gelato",
  },
  jewellery: {
    name: "Jewellery",
    title: "Jewellery Branding and Packaging | House of Singh Studios",
    description:
      "Branding and packaging for jewellery brands: symbol, identity, boxes, pouches and gift wrap, designed as one system. Work for Trilokchand Jewellers.",
    h1: "Branding and packaging for jewellery brands",
    opening:
      "House of Singh Studios builds brands for jewellers and fine jewellery houses: the symbol and wordmark, the colour and type, and the boxes, pouches and gift wrap that carry each piece home, designed as one system. Recent work includes the complete identity and packaging for Trilokchand Jewellers, a contemporary Indian fine jewellery brand.",
    sections: [
      {
        heading: "Heritage through meaning, not ornament",
        body: "Many jewellers signal heritage with gold, red and dense pattern, which makes them look like every other store. Trilokchand Jewellers took a different route: its character comes from the name and what it means. The symbol joins three references from the name into one fluid mark, so the brand feels rooted without a single traditional motif.",
      },
      {
        heading: "The box is part of the piece",
        body: "A customer opens the box before they wear the piece, and often gives it as a gift. For Trilokchand, the identity turns tactile on the packaging: deep plum boxes with warm ivory interiors, velvet pouches with gold cord, a rope handled shopping bag, a card, a hanging tag and a ribbon that repeats the symbol. Gold is used as a precise accent rather than covering every surface, which is what keeps it feeling premium.",
      },
      {
        heading: "A mark that holds at the smallest size",
        body: "Jewellery brands live on small surfaces: a tag, a box lid, a pouch. A symbol has to hold its shape at a few millimetres and still carry the meaning of the name. The Trilokchand symbol is one continuous form with a single dot, so it reads in gold foil on a business card and as a quiet signature on a ribbon.",
      },
      {
        heading: "What we design for jewellery brands",
        list: [
          "Symbol, wordmark and monogram",
          "Colour and typography systems",
          "Jewellery boxes, pouches and inserts",
          "Shopping bags, gift wrap, ribbons and tags",
          "Business cards and care cards",
          "Product photography for the online store",
        ],
        after: "Every piece follows the same rules, so the box, the bag and the product photograph read as one house.",
      },
    ],
    caseStudies: ["trilokchand-jewellers"],
    services: [
      "/services/brand-identity/logo-design",
      "/services/brand-identity/packaging-design",
      "/services/brand-identity",
      "/services/visual-media/product-photography",
    ],
    insights: ["how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada", "brand-colour-meanings"],
    businessType: "fashion-and-jewellery",
    linkPhrase: "jewellery brands",
    linkedFrom: ["packaging-design-cost-canada", "packaging-design-trends-2027", "brand-colour-meanings"],
    faqs: [
      {
        question: "How do you make a jewellery brand feel premium?",
        answer:
          "Restraint. A narrow palette, one accent used precisely, generous space and a mark that does the work patterns usually do. Premium comes from consistency across the box, the bag and the tag more than from any single finish.",
      },
      {
        question: "Can you design packaging for our whole range?",
        answer:
          "Yes. A packaging system sets the colours, the materials and where the mark sits, then sizes it for rings, earrings, necklaces and gift sets, so every box belongs to the same house.",
      },
      {
        question: "How much does jewellery branding cost?",
        answer:
          "A complete brand identity from an established studio in Canada typically costs $8,000 to $35,000 before HST, and packaging is often quoted on top, by the number of pieces in the range. See [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Do you work with jewellers outside Toronto?",
        answer:
          "Yes. We work with jewellery brands across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_jewellery",
  },
  "clothing-apparel": {
    name: "Clothing and apparel",
    title: "Clothing and Streetwear Branding | House of Singh Studios",
    description:
      "Branding, labels, packaging and online stores for clothing and streetwear brands, built as one system. Work for KERMOK. Toronto design studio.",
    h1: "Branding, labels and packaging for clothing brands",
    opening:
      "House of Singh Studios builds brands for clothing and streetwear labels in Toronto, across Canada and in the United States: the wordmark, the labels and hang tags, the mailer box and the online store, designed as one system. Our recent work includes the complete identity for KERMOK, an independent streetwear label in Los Angeles, ahead of its first drop.",
    sections: [
      {
        heading: "The label carries the brand",
        body: "In clothing, the brand lives on the garment itself: the neck label, the hang tag, the print on the chest. For KERMOK, the woven neck label carries the wordmark in light letters on black, with the size on a lime green tab, so the brand is in every piece before anyone reads a word about it.",
      },
      {
        heading: "A clothing brand logo built for fabric and screens",
        body: "A clothing or streetwear logo has to hold up embroidered on a hoodie, printed on a tee, woven into a label and shown small on a phone. KERMOK's wordmark is custom lettering on a geometric structure, so it stays clear at every size and in every material.",
      },
      {
        heading: "The box is the first store",
        body: "For a brand that sells online, the box is the first thing a customer holds. KERMOK's mailer is black outside and lime green inside, with printed tissue, a hang tag and a card carrying the brand line, Outside of expectations.",
      },
      {
        heading: "What we design for clothing brands",
        list: [
          "Wordmark and monogram",
          "Brand specifications: colours, type and usage rules",
          "Woven labels, size tabs and hang tags",
          "Mailer boxes, tissue and inserts",
          "Online store: shop, product, bag and checkout pages",
          "Pop up and display concepts",
        ],
        after: "Every piece follows the same specifications, so a drop looks like one brand from the product page to the box at the door.",
      },
      {
        heading: "Ready before the first drop",
        body: "Labels, tags and boxes are ordered from suppliers weeks before a release, and the online store has to work on launch day. For KERMOK, we built the full system before the first drop, so every piece could be produced from one set of rules. Read [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
    ],
    caseStudies: ["kermok"],
    services: [
      "/services/brand-identity/logo-design",
      "/services/brand-identity/packaging-design",
      "/services/digital-design",
      "/services/brand-identity",
    ],
    insights: ["how-to-name-a-business-in-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada"],
    businessType: "fashion-and-jewellery",
    linkPhrase: "clothing and streetwear brands",
    linkedFrom: ["how-to-name-a-business-in-canada", "how-much-does-a-logo-cost-in-canada", "packaging-design-cost-canada"],
    faqs: [
      {
        question: "How do you brand a clothing or streetwear label?",
        answer:
          "We start with what the label stands for and turn it into one wordmark that works woven into a label, printed on a tee, embroidered on a hoodie and small on a phone. Then we set the colours and type as written specifications, so every drop follows the same rules. For KERMOK, the idea was controlled rebellion: bold custom lettering on a geometric structure.",
      },
      {
        question: "Do you design clothing labels and hang tags?",
        answer:
          "Yes: woven neck labels, size tabs, hang tags, mailer boxes, tissue and inserts, designed as one system rather than one item at a time. KERMOK's labels and packaging all come from the same wordmark and colours.",
      },
      {
        question: "How much does clothing brand design cost?",
        answer:
          "In Canada, a clothing brand logo from a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. Packaging design typically costs $300 to $2,500 per product with a freelancer and $2,500 to $15,000 with a boutique studio. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Can you design our online store as well?",
        answer:
          "Yes. We design the store's pages, from the shop and product pages to the bag and checkout, with the same type and structure as the labels. KERMOK's online store was designed alongside its identity, so the brand reads the same on a screen as on a garment.",
      },
      {
        question: "Do you work with clothing brands outside Toronto?",
        answer:
          "Yes. KERMOK is in Los Angeles. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_clothing-apparel",
  },
  "beauty-cosmetics": {
    name: "Beauty and cosmetics",
    title: "Beauty and Cosmetic Branding | House of Singh Studios",
    description:
      "Branding and packaging for beauty, skincare and fragrance brands: identity, cartons, bottles and campaign imagery as one system. Work for THREE.",
    h1: "Branding and packaging for beauty, skincare and fragrance brands",
    opening:
      "House of Singh Studios builds brands for beauty, skincare and fragrance companies: the idea, the identity, the cartons and bottles, and the campaign imagery, designed as one system. Recent work includes the complete brand for THREE, a fragrance house, from the idea behind its name to the bottle and the campaign.",
    sections: [
      {
        heading: "One idea carries the whole range",
        body: "THREE began with one observation: a fragrance is never experienced all at once, it unfolds in three movements, top, heart and base. That idea named the brand, put three vertical gold elements inside the wordmark and divided every carton into three fields. When one idea drives every decision, a beauty brand reads as one house rather than a collection of separate products.",
      },
      {
        heading: "Different products, the same packaging",
        body: "Beauty ranges grow by scent, shade or formula. The structure stays fixed and only colour and texture change, so THREE's Luminous, Ember and Mineral read as three distinct fragrances and clearly as one house. A skincare line works the same way: one layout for every product, with one element that tells a cleanser from a serum at a glance.",
      },
      {
        heading: "Premium without ornament",
        body: "Premium in beauty rarely comes from decoration. THREE uses black, warm ivory and a muted metallic gold, abstract textures instead of literal flowers, and one heavy glass bottle across the collection. Restraint is what lets the product and the campaign imagery carry the brand.",
      },
      {
        heading: "Labels carry the rules",
        body: "Cosmetics sold in Canada carry required details such as the ingredient list and net quantity, and most of that information in both English and French. We plan that space into the layout from the start, so a new product never means squeezing text onto a finished design. Read [what Bill 96 means for your packaging](/insights/bill-96-packaging-signage-design-guide).",
      },
      {
        heading: "What we design for beauty, skincare and fragrance brands",
        list: [
          "Brand concept and positioning",
          "Logo, wordmark and colour system",
          "Packaging systems for cartons, jars, tubes and bottles",
          "Bottle and container design direction",
          "Campaign and product imagery",
          "Brand guidelines",
        ],
        after: "Every piece follows the same rules, so the carton, the bottle and the campaign read as one brand.",
      },
    ],
    caseStudies: ["three"],
    services: [
      "/services/brand-identity/packaging-design",
      "/services/brand-identity",
      "/services/brand-identity/brand-guidelines",
      "/services/visual-media/product-photography",
    ],
    insights: ["packaging-design-cost-canada", "bill-96-packaging-signage-design-guide", "green-claims-packaging-canada-2026"],
    businessType: "beauty-and-fragrance",
    linkPhrase: "beauty, skincare and fragrance brands",
    linkedFrom: ["green-claims-packaging-canada-2026", "bill-96-packaging-signage-design-guide", "packaging-design-trends-2027"],
    faqs: [
      {
        question: "What makes skincare and cosmetic packaging work?",
        answer:
          "A layout the customer learns once. Keep the name, the type and the order of information fixed across the range, and let one element, usually colour or texture, tell products apart, with room planned for the required details.",
      },
      {
        question: "Can you design a beauty range that will keep growing?",
        answer: "Yes, that is the point of a system. For THREE, a new fragrance needs a new palette and texture, not a new identity.",
      },
      {
        question: "How much does cosmetic or skincare branding cost?",
        answer:
          "A complete brand identity from an established studio in Canada typically costs $8,000 to $35,000 before HST. Packaging design typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. See [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Do you work with beauty brands outside Toronto?",
        answer:
          "Yes. We work with beauty, skincare and fragrance brands across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "packaging",
    placement: "industry_beauty-cosmetics",
  },
};

const own = <T>(record: Record<string, T>, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;

export const industryPath = (slug: string) => `/industries/${slug}`;

// The entry for this address, or nothing (then the page is a 404).
export function industry(slug: string, data: Industries = INDUSTRIES): Industry | undefined {
  return own(data, slug);
}

// Every live industry, in the order written: the hub, the route's static params, the sitemap, llms.txt
// and the "By industry" lines.
export function allIndustries(data: Industries = INDUSTRIES): { slug: string; page: Industry; path: string }[] {
  return Object.entries(data).map(([slug, page]) => ({ slug, page, path: industryPath(slug) }));
}

// The live industries among these slugs, for a "By industry" line.
export function liveIndustries(slugs: readonly string[] = Object.keys(INDUSTRIES), data: Industries = INDUSTRIES) {
  return slugs.map((s) => ({ slug: s, page: industry(s, data) })).filter((x): x is { slug: string; page: Industry } => Boolean(x.page)).map(({ slug, page }) => ({ name: page.name, path: industryPath(slug) }));
}

// "All food and drink work" to /work?for=food-and-drink: from the business type, never stored.
export function industryWorkLink(page: Industry): { label: string; href: string } {
  const type = BUSINESS_TYPES.find((t) => t.id === page.businessType);
  return { label: `All ${(type?.label ?? "").toLowerCase()} work`, href: `/work?for=${page.businessType}` };
}

// What the /work and homepage islands receive: no copy, only the slug, the link words and the type.
export type IndustryLink = { slug: string; linkPhrase: string; businessType: BusinessTypeId };
export function industryLinks(data: Industries = INDUSTRIES): IndustryLink[] {
  return allIndustries(data).map(({ slug, page }) => ({ slug, linkPhrase: page.linkPhrase, businessType: page.businessType }));
}

// The industries whose page lists this case study (the case study's Industry row), and the ones that
// list this article (the article's Related industries row).
export function industriesForCaseStudy(caseStudy: string, data: Industries = INDUSTRIES) {
  return allIndustries(data).filter(({ page }) => page.caseStudies.includes(caseStudy)).map(({ slug, page, path }) => ({ slug, name: page.name, path }));
}
export function industriesForArticle(article: string, data: Industries = INDUSTRIES) {
  return allIndustries(data).filter(({ page }) => page.linkedFrom.includes(article)).map(({ slug, page, path }) => ({ slug, name: page.name, path }));
}

// An industry's own case studies that exist, in its order, client and Commons work only: its Related
// work, and the thumbnails and count in the industry rows. Never another page's projects, and never a
// Studio Associate piece (isStudioWork).
export function industryProjects<T extends { slug: string; projectType?: string | null }>(page: Industry, projects: T[]): T[] {
  return page.caseStudies
    .map((s) => projects.find((p) => p.slug === s))
    .filter((p): p is T => Boolean(p) && isStudioWork(p!.projectType) && (p!.projectType === "client" || p!.projectType === "commons"));
}

// The hub's groups: by business type, in BUSINESS_TYPES order, when any type holds INDUSTRY_GROUP_MIN
// or more live pages; otherwise one flat group without a heading.
export function industryGroups(groupMin: number, data: Industries = INDUSTRIES) {
  const all = allIndustries(data);
  const byType = BUSINESS_TYPES.map((t) => ({ id: t.id, label: t.label as string, items: all.filter((i) => i.page.businessType === t.id) })).filter((g) => g.items.length > 0);
  return byType.some((g) => g.items.length >= groupMin) ? byType : [{ id: null, label: null, items: all }];
}
