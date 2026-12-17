// Industry pages (/industries/<slug>, Search Growth Plan PR 4): one entry per page, keyed by slug, in
// the pattern of the service sub pages (src/data/service-subpages.ts). An industry exists only when its
// entry exists: no entry means a 404, and it is in no sitemap, llms.txt or link list. Since 11 Dec 2026
// (owner decision) a page may exist before we have client work in that market: it then has no case
// studies, no /work business type and a hub group of its own, and nothing on it claims or shows a
// client in that market. Owner approved copy, used word for word. Add a
// page's slug to src/data/industry-index.ts and its date to src/lib/sitemap-dates.ts in the same commit
// (tests/industries.test.ts fails otherwise), and keep HUB.description naming every live industry
// (by a short word where needed: HUB_WORDS in tests/industries.test.ts).
// House style: sentence case, no dashes, no studio prices, real work only.
import type { ServiceId } from "@/lib/project-planner/types";
import { BUSINESS_TYPE_DEFAULTS, type BusinessType, type BusinessTypeId } from "@/lib/work-index";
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
  // The /work business type this market belongs to, one of the coded defaults (BUSINESS_TYPE_DEFAULTS,
  // src/lib/work-index.ts; guarded in tests/business-types.test.ts, so a coded page never points at a
  // type that exists only in Studio). It gives
  // the link at the foot of Related work, the invitation row links on /work and the homepage, and the
  // hub's groups. A market without client work has none, and a hubGroup instead.
  businessType?: BusinessTypeId;
  // Only without a business type: the hub heading it is listed under, after the business type groups
  // ("Professional services"). It never reaches /work or the homepage.
  hubGroup?: string;
  // The words after "How we work with" in the invitation row ("coffee and tea brands").
  linkPhrase: string;
  // Insights article slugs whose Related work module lists this industry (owner approved, per page).
  // A market without client work names only its own Insights guide (owner decision, 17 Dec 2026).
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
    "Branding, packaging and websites for coffee and tea, restaurants, gelato, apparel, jewellery, beauty, dental clinics, law firms and trades in Toronto.",
  h1: "Branding by industry",
  intro:
    "Each page shows how customers choose in that market, the rules that shape its branding, the questions owners ask us most, and our work in that market where we have it.",
};

export const INDUSTRIES: Industries = {
  "coffee-tea": {
    name: "Coffee and tea",
    title: "Coffee and Tea Branding | House of Singh Studios",
    description:
      "Coffee branding and tea branding for roasters and tea companies: logo, bags, cartons and online store, designed as one system. Toronto design studio.",
    h1: "Coffee and tea branding for roasters and tea companies",
    opening:
      "You have the beans or the blends, and now they have to stand out on a shelf full of good coffee and tea. House of Singh Studios designs coffee and tea branding as one system, from the logo and the packaging range to the product photography and the online store, for roasters and tea companies in Toronto, across Canada and in the United States.",
    sections: [
      {
        heading: "Why so many coffee bags look the same",
        body: "Kraft paper, a mountain line drawing and an origin stamp: specialty coffee and tea packaging has a uniform, and the more brands wear it, the less any of them is remembered. Customers choose on origin, roast or flavour in a few seconds, then come back for the brand that made that choice easy and felt like theirs. Coffee branding that earns the reorder gives you a clear point of view and a layout customers learn once.",
      },
      {
        heading: "A coffee logo that works on a bag, a cup and a screen",
        body: "A coffee or tea logo appears on a valve bag, a stamp on a kraft carton, a takeaway cup, a website and a wholesale invoice, often printed in one colour. We design a wordmark for the front of the pack and a simpler mark for stamps, stickers and the smallest spots, so the brand reads the same everywhere it is printed.",
      },
      {
        heading: "Coffee packaging and tea packaging built as a range",
        body: "Coffee and tea brands add products every season: a new origin, a limited roast, a new blend. We design the packaging as a system: the name, the type and the order of information stay fixed, and one element tells products apart. For [Kave](/work/kave), a specialty coffee company, each origin owns a colour. For [Tairn and Co.](/work/tairn-and-co), a Toronto tea company, each flavour does, so a customer finds Darjeeling or Sencha from across the shop, and a new product needs a new colour, not a new design.",
      },
      {
        heading: "Labels carry more than the brand",
        body: "Coffee and tea packaging carries required details such as ingredients, net weight and, for many products, information in English and French, and origin claims like Product of Canada have rules behind them. We build that information into the layout from the start, so a new product never means squeezing text onto a finished design. Read [Made in Canada or Product of Canada?](/insights/made-in-canada-vs-product-of-canada-branding) and [the 2027 packaging deadlines](/insights/2027-packaging-deadlines-canada).",
      },
      {
        heading: "From the bag to the online store",
        body: "Customers meet a coffee or tea brand on the shelf, on the product page and in their kitchen, and subscriptions and wholesale orders run through the website. We design those moments together. The Kave website was designed alongside the packaging, with the four bags at the centre of the homepage, and the Tairn and Co. product pages carry the same brewing details as the box.",
      },
      {
        heading: "What we design for coffee and tea brands",
        list: [
          "Coffee and tea logos and wordmarks",
          "Coffee bags, tea cartons, pouches and tins",
          "Origin and flavour colour systems that let the range grow",
          "Bilingual label layouts",
          "Product photography planned around the product and the ritual",
          "Ecommerce website design for desktop and mobile",
          "Café cups, retail display and wholesale sheets",
        ],
        after: "One system, so the bag, the photograph and the product page read as one brand.",
      },
      {
        heading: "Launching a roastery, or outgrowing your first bag",
        body: "If you are launching, the brand needs to be finished before you order bags, labels and cartons, which printers often need weeks ahead, and minimums make a mistake expensive. If you already sell at markets or through a few cafés and want specialty and grocery buyers to take you seriously, tea and coffee branding is often the step that changes how buyers see you. Either way, you work with one senior contact from the first call to the final files.",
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
        question: "What does coffee branding include?",
        answer:
          "The point of view behind the brand, then the logo, colours and type, the packaging range, the product photography and the online store. We design them as one system, so a new origin or blend is added without starting over.",
      },
      {
        question: "What makes coffee packaging work on the shelf?",
        answer:
          "A layout the customer learns once. Keep the name, the type and the order of information fixed across the range, and let one element, usually colour, tell origins or roasts apart. A customer who has read one bag then knows where to look on the next, which is how the Kave range works.",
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
      "Restaurant, café and bakery branding: logo, menus, storefront, signage and takeaway packaging, designed as one system. Toronto design studio.",
    h1: "Restaurant, café and bakery branding, from the logo to the menu",
    opening:
      "You have the food, the space and a name, and opening day is closer than the sign maker's lead time. House of Singh Studios designs restaurant, café and bakery branding as one system, from the logo and the menu to the storefront and the takeaway bag, in Toronto, across the GTA and beyond.",
    sections: [
      {
        heading: "Why so many new cafés look the same",
        body: "White tile, a line drawn logo and a neon sign: new restaurants and cafés borrow from the same handful of looks, so they blur together on the street and on Google Maps. Guests remember a place with one clear idea, a name and a mark that are its own, and details that feel considered from the door to the bill. That is what turns a first visit into a regular.",
      },
      {
        heading: "A restaurant logo that works from the sign to the cup",
        body: "A restaurant or café logo is seen across the street on a sign, in the hand on a menu, stamped on a cup and as a small square on delivery apps and Google Maps. We design a main mark and a simpler form for the smallest spots. [The Floreans](/work/the-floreans), an Italian café and kitchen, has a plaque shaped wordmark for the sign and the menu and an F monogram for the smallest details.",
      },
      {
        heading: "A bakery logo built on one idea",
        body: "[Bruno Bakehouse](/work/bruno-bakehouse), an artisan bakery in Oakville, began with positioning: a bakery between the traditional artisan baker and the modern café, built around one line, Good Bread. Brighter Days. Its illustrated emblem, the sun, the wheat and the oven, came from that idea, and each part was drawn to stand on its own, from a sticker on a box to the window graphics that frame the view into the bakery.",
      },
      {
        heading: "A menu people can read in seconds",
        body: "Most guests scan a menu quickly. Clear groups, a fixed order and enough space let them find what they want, and the brand carries through in the type and the details rather than decoration. Plan for growth early: in Ontario, food service chains with 20 or more locations must show the calories for each item on menus and menu boards, in the same font and size as the item's name or price. See [menu design](/services/brand-identity/menu-design) and [Ontario's menu labelling rules](https://www.ontario.ca/page/calories-menus-information-businesses).",
      },
      {
        heading: "What we design for restaurants, cafés and bakeries",
        list: [
          "Brand strategy and positioning",
          "Restaurant, café and bakery logos, wordmarks and monograms",
          "Colour, typography and illustration systems",
          "Menus and menu boards",
          "Storefront, window and signage graphics",
          "Takeaway packaging, cups, boxes and bags",
          "Food photography for menus and delivery apps",
        ],
        after: "One system, so the sign, the menu and the takeaway bag read as one place.",
      },
      {
        heading: "Opening, or refreshing a busy place",
        body: "If you are opening, the brand needs to be finished before you order the sign, the menus, the cups and the bags, and sign fabrication and permits can take weeks. If you already have a busy place and the look no longer matches the food, a rebrand can be rolled out in stages so the doors never close. Either way, you work with one senior contact from the first call to the final files.",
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
        question: "How do you design a restaurant or café logo?",
        answer:
          "We start with the idea behind the place, then design a main mark for the sign and a simpler form for cups, stickers and app icons, tested in one colour and at small sizes. The Floreans has a plaque shaped wordmark and an F monogram for exactly that reason.",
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
      "Ice cream branding for shops and gelato brands: logo, pint and cup packaging, flavour boards and signage, designed as one system. Toronto design studio.",
    h1: "Ice cream branding and packaging for shops and gelato brands",
    opening:
      "You have the recipes, maybe a location, and a few weeks before the cups and signs have to be ordered. House of Singh Studios designs ice cream and gelato branding as one system, from the logo and the pints to the flavour board and the storefront, for shops and brands in Toronto, across Canada and in the United States.",
    sections: [
      {
        heading: "Why so many ice cream shops look the same",
        body: "Pastel colours, a cartoon cone and a script logo: most ice cream branding starts from the same handful of ideas, so a new shop disappears among every other one on the street and on delivery apps. Customers remember one clear idea about your shop, such as how the ice cream is made, where it comes from or why it tastes different, turned into a mark and a voice that are yours. That is what gets the line out the door and the cup into the photo.",
      },
      {
        heading: "An ice cream logo that works from the lid to the sign",
        body: "An ice cream logo has to work on a cup lid a few centimetres wide, a cone jacket, a hanging sign and a profile picture, often in one colour. We design a main mark for the sign and a simpler version for the smallest spots. For [Lenta Gelato](/work/lenta-gelato), whose name is Italian for slow, the mark is a snail with a gelato swirl for a shell, holding a spoon: one idea customers can point at, from the sign to the staff apron.",
      },
      {
        heading: "Ice cream packaging that sells in the freezer",
        body: "A shop rarely has one package. It has pints, cups in several sizes, takeaway tubs, cone jackets, lids, flavour labels and bags, and a pint in a grocery freezer gets a second or two of attention. We design them as one system: the same layout and main colours on every piece, with one element that tells flavours apart, so a new flavour needs a new label, not a new design.",
      },
      {
        heading: "Ice cream or frozen dessert: the words on the pint",
        body: "The words on the pint have rules behind them. In Canada, a product sold as ice cream has to meet a federal compositional standard that includes a minimum milk fat content, generally 10 percent, and a product that does not meet it is sold under another name, such as frozen dessert. Labels also carry the common name, the net quantity and the ingredient list in English and French. We plan that information into the layout from the start, so the front of the pint stays clean. The [CFIA's dairy labelling guide](https://inspection.canada.ca/en/food-labels/labelling/industry/dairy) has the details.",
      },
      {
        heading: "What we design for ice cream and gelato brands",
        list: [
          "Ice cream logo, mascot and wordmark",
          "Brand guidelines: colours, type and usage rules",
          "Packaging for pints, cups, tubs and cone jackets",
          "Flavour labels and menu boards",
          "Storefront signage and window lettering",
          "Takeaway bags and staff apparel",
          "Product photography for menus and delivery apps",
        ],
        after: "One system, so the sign, the pint and the apron look like they came from the same shop.",
      },
      {
        heading: "Opening a shop, or taking your pints to grocery",
        body: "If you are opening, the brand needs to be finished before you order cups, signs and aprons, which suppliers often need weeks ahead. For Lenta Gelato, we built the brand while the owners developed their flavours and the first store was under construction. If you already have a shop and want your pints in grocery stores, the packaging has to hold its own in a freezer door next to national brands, and that is often when an ice cream brand needs its next step. Either way, you work with one senior contact from the first call to the final files. Read [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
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
        question: "What does ice cream branding include?",
        answer:
          "The idea behind the shop, then the logo, colours and type, and every place a customer meets them: the sign, the flavour board, the cups and pints, the cone jackets and the bags. We design them as one system, so every new flavour and every new location fits.",
      },
      {
        question: "How do you design an ice cream logo?",
        answer:
          "We start with what makes the shop different and turn it into one mark that works as small as a cup lid and as large as a sign, often in one colour. For Lenta Gelato, the idea was slowness: the name means slow in Italian, and the mascot is a snail.",
      },
      {
        question: "How much does ice cream branding cost?",
        answer:
          "In Canada, a focused logo project with a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. Packaging design typically costs $300 to $2,500 per product with a freelancer and $2,500 to $15,000 with a boutique studio. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Can we call our product ice cream?",
        answer:
          "In Canada, only if it meets the federal standard for ice cream, which includes a minimum milk fat content, generally 10 percent. A product that does not meet it is sold under another name, such as frozen dessert. Confirm your recipe against the standard with your producer before the packaging is printed; the [CFIA's dairy labelling guide](https://inspection.canada.ca/en/food-labels/labelling/industry/dairy) is the place to start.",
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
      "Jewellery branding for jewellers and fine jewellery brands: logo, symbol, boxes, pouches and gift wrap, designed as one system. Toronto design studio.",
    h1: "Jewellery branding, logos and packaging for jewellers",
    opening:
      "You have the pieces, the craft and customers who already trust you, and the brand needs to look as considered as the work. House of Singh Studios designs jewellery branding as one system, from the logo and symbol to the boxes, pouches and gift wrap, for jewellers and fine jewellery brands in Toronto, across Canada and in the United States.",
    sections: [
      {
        heading: "Why so many jewellers look the same",
        body: "Gold foil, a serif wordmark and a crown or diamond icon: jewellery branding falls back on the same signals of luxury, so jewellers end up looking like every other store at the mall and on Instagram. Customers buy jewellery for meaning, for a wedding, a birthday or a family, and they remember the house whose brand carries one. [Trilokchand Jewellers](/work/trilokchand-jewellers), a contemporary Indian fine jewellery brand, found its character in its name: the symbol joins three references from the name into one fluid mark, rooted without a single traditional motif.",
      },
      {
        heading: "A jewellery logo that holds at a few millimetres",
        body: "Jewellery brands live on small surfaces: a stamp inside a band, a tag, a box lid, a pouch. A symbol has to hold its shape at a few millimetres and still be recognized. The Trilokchand symbol is one continuous form with a single dot, so it reads in gold foil on a business card and as a quiet signature on a ribbon.",
      },
      {
        heading: "Your trademark goes on the metal",
        body: "Marking jewellery is optional in Canada, but if you stamp a quality mark such as 14K or 925 on a piece, it must also carry a Canadian trademark that is registered or applied for, and you should be able to show that to an inspector. That makes the mark you stamp part of your brand, and worth designing and filing early. The [Competition Bureau's precious metals guide](https://competition-bureau.canada.ca/labelling/guide-precious-metals-marking-act-and-regulations) has the full rules.",
      },
      {
        heading: "Jewellery packaging: the box is part of the piece",
        body: "A customer opens the box before they wear the piece, and often gives it as a gift. For Trilokchand, the identity turns tactile on the packaging: deep plum boxes with warm ivory interiors, velvet pouches with gold cord, a rope handled shopping bag, a card, a hanging tag and a ribbon that repeats the symbol. Gold is used as a precise accent rather than covering every surface, which is what keeps it feeling premium.",
      },
      {
        heading: "What we design for jewellery brands",
        list: [
          "Jewellery logo, symbol and monogram",
          "Stamp versions of the mark for the metal",
          "Colour and typography systems",
          "Jewellery boxes, pouches and inserts",
          "Shopping bags, gift wrap, ribbons and tags",
          "Business cards, care cards and certificates",
          "Product photography for the online store",
        ],
        after: "Every piece follows the same rules, so the box, the bag and the product photograph read as one house.",
      },
      {
        heading: "Opening a store, or modernizing a family name",
        body: "If you are launching, the brand and packaging need to be finished before the first box order, which suppliers often need weeks ahead. If you carry a name built over years and a look that no longer matches the pieces, a new identity can keep what customers trust, the name and its meaning, and change everything around it. Either way, you work with one senior contact from the first call to the final files.",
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
        question: "What does jewellery branding include?",
        answer:
          "The name and its meaning, then the logo or symbol, colours and type, the mark you stamp on the metal, and every place a customer meets the brand: the box, the pouch, the bag, the tag and the online store. We design them as one system, so every new collection belongs to the same house.",
      },
      {
        question: "How do you make a jewellery brand feel premium?",
        answer:
          "Restraint. A narrow palette, one accent used precisely, generous space and a mark that does the work patterns usually do. Premium comes from consistency across the box, the bag and the tag more than from any single finish.",
      },
      {
        question: "How much does jewellery branding cost?",
        answer:
          "A complete brand identity from an established studio in Canada typically costs $8,000 to $35,000 before HST, and packaging is often quoted on top, by the number of pieces in the range. See [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Does a jewellery stamp need a trademark in Canada?",
        answer:
          "If you apply a quality mark such as 14K or sterling, yes: the piece must also carry a Canadian trademark that is registered or applied for, with exceptions for some pieces hallmarked or marked abroad. Marking is optional, but once you mark, the rules apply. See the [Competition Bureau's precious metals guide](https://competition-bureau.canada.ca/labelling/guide-precious-metals-marking-act-and-regulations).",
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
      "Clothing branding for streetwear and apparel labels: logo, labels, hang tags, packaging and online store, built as one system. Toronto design studio.",
    h1: "Clothing branding for streetwear and apparel labels",
    opening:
      "You have the product, the samples and a name. As your clothing brand designer, House of Singh Studios turns that into a brand people remember, with the logo, labels, hang tags, packaging and online store designed as one system for streetwear and apparel labels in Toronto, across Canada and in the United States.",
    sections: [
      {
        heading: "Why so many new clothing brands look the same",
        body: "Most new labels start from the same blank tees, the same print on demand mockups and a logo from the same free maker, so the feed looks like everyone else's and the price has nothing to stand on. Clothing branding is the part nobody can copy: a clear point of view, a mark that is yours, and the small details that make a piece feel considered when it arrives. That is what earns the follow, the first order and the second one.",
      },
      {
        heading: "A clothing brand logo that works on the garment",
        body: "A clothing or streetwear logo lives in hard places: embroidered on a cap, screen printed across a chest, woven into a small neck label and shown as a profile picture. Fine lines fill in and thin type breaks up in thread, so we design the logo for fabric first, with a wordmark for the big moments and a monogram for sleeves, tags and the smallest spots. For [KERMOK](/work/kermok), a Los Angeles streetwear label, that meant custom lettering on a geometric structure and a K monogram that holds up at any size.",
      },
      {
        heading: "Clothing labels and hang tags, right the first time",
        body: "Labels and tags are ordered in minimums, so a mistake is expensive. In Canada, the fibre content on a clothing label has to appear in English and French, the label must name your business with its mailing address or a CA identification number, and shirts and pants need a permanent label that stays readable through 10 cleanings. We design the brand label, size tab, hang tag and fibre content label together, so the rules sit inside the design instead of being sewn on as an afterthought.",
      },
      {
        heading: "Packaging and the online store",
        body: "When you sell online, the box is your store and the unboxing is your advertising, because customers post it. We design mailers, tissue, stickers and insert cards from the same system, and the online store around how drops work: a home page that sells the current drop, product pages that explain fabric and fit, and a checkout that feels like the brand to the last click.",
      },
      {
        heading: "What we design for clothing and streetwear brands",
        list: [
          "Logo, wordmark and monogram",
          "Brand guidelines: colours, type and usage rules",
          "Woven labels, size tabs and hang tags",
          "Bilingual fibre content labels",
          "Mailer boxes, tissue, stickers and insert cards",
          "Online store: home, shop, product, bag and checkout pages",
          "Lookbook and product photography",
        ],
        after: "One system, so every drop looks like the same brand from the first post to the box at the door.",
      },
      {
        heading: "Launching your first drop, or growing past it",
        body: "If you are launching, the brand needs to be finished before you order labels, tags and boxes, which suppliers often need weeks ahead of a release. If you already sell on Instagram or your own store and want stores and bigger customers to take you seriously, clothing line branding is often the step that changes how people see you. Either way, you work with one senior contact from the first call to the final files. Read [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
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
        question: "What does clothing branding include?",
        answer:
          "A complete clothing brand usually includes the logo, a wordmark and monogram, colours and type, brand guidelines, clothing labels and hang tags, packaging and the online store. We design them as one system, so a new drop or a new product is added without starting over.",
      },
      {
        question: "How much does clothing branding cost?",
        answer:
          "In Canada, a clothing brand logo from a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. Packaging design typically costs $300 to $2,500 per product with a freelancer and $2,500 to $15,000 with a boutique studio. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "What does a clothing label have to show in Canada?",
        answer:
          "The fibre content, with the generic name and percentage of each fibre making up 5 percent or more, in English and French, and your business's name and mailing address or a CA identification number. Shirts, pants and similar garments need a permanent label that stays readable through 10 cleanings. The [Competition Bureau's textile labelling guide](https://competition-bureau.canada.ca/en/labelling/textile-labelling/labelling-textile-requirements-nutshell) has the full rules.",
      },
      {
        question: "When does a clothing brand need to be ready before a launch?",
        answer:
          "Before you place your first label, tag and packaging orders, which suppliers often need weeks ahead of a release. The logo and guidelines come first, then labels and packaging, then the online store, so everything is produced from one set of rules. KERMOK's full system was designed before its first drop.",
      },
      {
        question: "Do you work with streetwear and clothing brands outside Toronto?",
        answer:
          "Yes. KERMOK is in Los Angeles. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_clothing-apparel",
  },
  "beauty-cosmetics": {
    name: "Beauty and cosmetics",
    title: "Cosmetic and Skincare Branding | House of Singh Studios",
    description:
      "Cosmetic and skincare branding for beauty and fragrance brands: identity, cartons, bottles, labels and campaign imagery as one system. Toronto studio.",
    h1: "Cosmetic and skincare branding for beauty and fragrance brands",
    opening:
      "You have the formula, the samples and a clear idea of who it is for, and now it has to stand out in a category where everyone looks clean, calm and minimal. House of Singh Studios designs cosmetic and skincare branding as one system, from the idea and the identity to the cartons, bottles, labels and campaign imagery, for beauty and fragrance brands in Toronto, across Canada and in the United States.",
    sections: [
      {
        heading: "Why so many skincare brands look the same",
        body: "Soft neutrals, a thin sans serif and a white bottle: beauty branding has a uniform, and the more brands wear it, the harder it is for a customer to remember which serum they liked. What sets a cosmetic brand apart is one idea that drives every decision. [THREE](/work/three), a fragrance house, began with one: a fragrance unfolds in three movements, top, heart and base. That idea named the brand, put three vertical gold elements inside the wordmark and divided every carton into three fields.",
      },
      {
        heading: "Cosmetic packaging that grows with the range",
        body: "Beauty ranges grow by scent, shade or formula. Keep the structure fixed and let only colour and texture change, and a cleanser, a serum and a cream read as different products and clearly as one brand. THREE's Luminous, Ember and Mineral work this way: three distinct fragrances, one house.",
      },
      {
        heading: "Premium without ornament",
        body: "Premium in beauty rarely comes from decoration. THREE uses black, warm ivory and a muted metallic gold, abstract textures instead of literal flowers, and one heavy glass bottle across the collection. Restraint is what lets the product and the campaign imagery carry the brand.",
      },
      {
        heading: "Labels carry the rules, and they changed this year",
        body: "Cosmetics sold in Canada list their ingredients by their INCI names and carry the other required information in English and French. Since April 12, 2026, labels must also name certain fragrance allergens instead of grouping them under fragrance or parfum, when they are present above 0.001 percent in leave on products or 0.01 percent in rinse off products. The list grows from 24 allergens to 81 for new products from August 1, 2026, and for every product by August 1, 2028. We plan that space into the layout from the start. See [Health Canada's labelling guidance](https://www.canada.ca/en/health-canada/services/cosmetics/cosmetic-advertising-labelling-ingredients.html) and [what Bill 96 means for your packaging](/insights/bill-96-packaging-signage-design-guide).",
      },
      {
        heading: "What we design for beauty, skincare and fragrance brands",
        list: [
          "Brand concept and positioning",
          "Cosmetic and skincare logos, wordmarks and colour systems",
          "Packaging systems for cartons, jars, tubes and bottles",
          "Bottle and container design direction",
          "Bilingual label layouts with room for ingredients and allergens",
          "Campaign and product imagery",
          "Brand guidelines",
        ],
        after: "Every piece follows the same rules, so the carton, the bottle and the campaign read as one brand.",
      },
      {
        heading: "Launching a line, or taking it to retail",
        body: "If you are launching, the brand and labels need to be final before the first print and filling run, and minimums make a mistake expensive. If you sell online and want retailers and spas to take you seriously, consistent packaging and photography across the range is often what changes how buyers see you. Either way, you work with one senior contact from the first call to the final files.",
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
        question: "What does cosmetic branding include?",
        answer:
          "The idea and positioning, then the logo, colours and type, the packaging system, the labels, the product photography and the campaign imagery. We design them as one system, so a new product or shade is added without starting over.",
      },
      {
        question: "What makes skincare and cosmetic packaging work?",
        answer:
          "A layout the customer learns once. Keep the name, the type and the order of information fixed across the range, and let one element, usually colour or texture, tell products apart, with room planned for the required details.",
      },
      {
        question: "How much does cosmetic or skincare branding cost?",
        answer:
          "A complete brand identity from an established studio in Canada typically costs $8,000 to $35,000 before HST. Packaging design typically costs $300 to $2,500 per product with a freelancer, $2,500 to $15,000 with a boutique studio and $15,000 or more with an agency. See [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) and [what packaging design costs in Canada](/insights/packaging-design-cost-canada).",
      },
      {
        question: "Do cosmetic labels in Canada have to list fragrance allergens?",
        answer:
          "Yes, since April 12, 2026, above set concentrations: 0.001 percent in leave on products and 0.01 percent in rinse off products. The required list grows from 24 allergens to 81 for new products from August 1, 2026, and for every product by August 1, 2028. [Health Canada's labelling guidance](https://www.canada.ca/en/health-canada/services/cosmetics/cosmetic-advertising-labelling-ingredients.html) has the full rules.",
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
  "dental-clinics": {
    name: "Dental clinics",
    title: "Dental Branding and Logo Design | House of Singh Studios",
    description:
      "Dental branding for clinics and practices: logo, signage, website and patient materials, designed as one system and within the RCDSO advertising rules.",
    h1: "Dental branding, logos and websites for dental clinics",
    opening:
      "Patients choose a dentist in seconds, from a sign, a search result or a website, and most clinics look the same at that moment. House of Singh Studios designs dental branding as one system, from the logo and the signage to the website and the patient materials, for clinics in Toronto, across the GTA and beyond.",
    sections: [
      {
        heading: "Why so many dental clinics look the same",
        body: "A tooth icon, a blue and white palette and a stock smile: most dental branding starts from the same handful of ideas, so clinics blur together on Google Maps and on the street. Patients remember a practice that feels like a place, with a name, a mark and a tone that belong to it. That is what turns a search result into a booked appointment and a first visit into a family that stays.",
      },
      {
        heading: "A dental logo that works from the sign to the appointment card",
        body: "A dental logo appears on a street sign, a glass door, scrubs, an appointment card, a website and a small square on Google Maps. We design a main mark for the sign and a simpler version for the smallest spots, tested in one colour, so the practice reads the same everywhere a patient meets it.",
      },
      {
        heading: "Branding inside the RCDSO advertising rules",
        body: "Dentists in Ontario advertise under rules set by the Royal College of Dental Surgeons of Ontario. They exclude testimonials, superlatives such as state of the art, claims of superiority and statements that create an expectation of favourable results, and they require a clear statement of whether you are a general dentist or a specialist when an ad names a treatment area. A brand that cannot lean on reviews or big claims has to earn trust through clarity: a calm identity, plain language and a website that answers questions. The [RCDSO advertising guidelines](https://rcdso.org/standards-guidelines-resources/standards-guidelines-advisories/advertising-guidelines) have the full rules.",
      },
      {
        heading: "Dental clinic website design that books appointments",
        body: "Most new patients meet a clinic on its website before they call. We design dental clinic websites around the questions patients actually ask: where you are, which insurance you accept, what a first visit involves and how to book. Clear pages, real photographs of your clinic and team, and a booking path that works on a phone do more than any slogan.",
      },
      {
        heading: "What we design for dental clinics",
        list: [
          "Dental logo, wordmark and icon",
          "Brand guidelines: colours, type and usage rules",
          "Exterior signage, door and window graphics",
          "Dental clinic website design",
          "Appointment cards, forms and patient information",
          "Photography of the clinic and the team",
          "Uniform and reception details",
        ],
        after: "One system, so the sign, the website and the appointment card read as one practice.",
      },
      {
        heading: "Opening a clinic, or refreshing a practice you bought",
        body: "If you are opening, the brand needs to be finished before you order the sign, the forms and the website, which suppliers often need weeks ahead. If you bought an existing practice and the name or look no longer fits, a rebrand can keep the patients who trust the clinic while the brand changes around them. Either way, you work with one senior contact from the first call to the final files.",
      },
    ],
    caseStudies: ["oradelle-dentistry"],
    services: [
      "/services/brand-identity",
      "/services/brand-identity/logo-design",
      "/services/digital-design",
      "/services/visual-media",
    ],
    insights: [
      "dental-clinic-branding-ontario-2027",
      "how-much-does-a-logo-cost-in-canada",
      "how-much-does-a-website-cost-in-canada",
    ],
    businessType: "health-and-wellness",
    linkPhrase: "dental clinics",
    linkedFrom: ["dental-clinic-branding-ontario-2027"],
    faqs: [
      {
        question: "What does dental branding include?",
        answer:
          "The name and positioning if they are not settled, then the logo, colours and type, and every place a patient meets them: the sign, the website, the appointment card, the forms and the reception. We design them as one system, so a second location or a new service fits without starting over.",
      },
      {
        question: "How much does a dental logo cost?",
        answer:
          "In Canada, a focused logo project with a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada).",
      },
      {
        question: "Can a dental clinic use patient reviews in its branding?",
        answer:
          "Not in its advertising in Ontario. The RCDSO advertising guidelines exclude testimonials and any statement that can only be verified by a person's feelings, along with superlatives and claims of superiority. Your brand, website and photography have to build trust on their own. Read the [RCDSO advertising guidelines](https://rcdso.org/standards-guidelines-resources/standards-guidelines-advisories/advertising-guidelines).",
      },
      {
        question: "Do you design dental clinic websites?",
        answer:
          "Yes. We design the website with the identity, around the questions patients ask before they book, with real photographs of the clinic and team.",
      },
      {
        question: "Do you work with dental clinics outside Toronto?",
        answer:
          "Yes. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_dental-clinics",
  },
  "law-firms": {
    name: "Law firms",
    title: "Law Firm Branding and Logo Design | House of Singh Studios",
    description:
      "Law firm branding for Ontario practices: logo, letterhead, website and signage, designed as one system and within the Law Society's marketing rules.",
    h1: "Law firm branding, logos and websites",
    opening:
      "Clients often choose a lawyer under stress, and they judge the firm by how clear and steady it looks before they read a word. House of Singh Studios designs law firm branding as one system, from the logo and the letterhead to the website and the office signage, for firms in Toronto, across Ontario and beyond.",
    sections: [
      {
        heading: "Why so many law firms look the same",
        body: "Scales of justice, a column, navy and gold: most law firm branding reaches for the same symbols, so firms look interchangeable on a search page and in a referral email. Clients remember a firm with a clear idea of who it serves and how it works, shown in a name, a mark and a tone that are its own.",
      },
      {
        heading: "A law firm logo built for letterhead and screens",
        body: "A law firm logo lives on letterhead, business cards, court documents, a website, an email signature and a sign in the lobby. It has to look steady in black on a printed page and stay clear at small sizes on a phone. We design a main mark and a wordmark that hold up in every one of those places.",
      },
      {
        heading: "Branding inside the Law Society's marketing rules",
        body: "In Ontario, the Law Society's Rules of Professional Conduct treat firm names, letterhead, business cards and logos as marketing. Marketing must be demonstrably true, accurate and verifiable, and must not mislead, and a lawyer may not advertise as a specialist without certification by the Law Society. We write and design within those rules from the start, so every claim on the website and every line under the logo can be backed up.",
      },
      {
        heading: "Law firm website design that earns the call",
        body: "Most clients check a firm's website before they call, even after a referral. We design law firm websites around what a worried client needs: the areas you practise, who they will work with, what happens at the first meeting and how to reach you. Plain language and real photographs of your team build more confidence than stock images of handshakes.",
      },
      {
        heading: "What we design for law firms",
        list: [
          "Law firm logo and wordmark",
          "Brand guidelines: colours, type and usage rules",
          "Letterhead, business cards and document templates",
          "Law firm website design",
          "Office and lobby signage",
          "Lawyer portraits and team photography",
          "Email signatures and presentation templates",
        ],
        after: "One system, so the letterhead, the website and the lobby read as one firm.",
      },
      {
        heading: "Starting a firm, or rebranding after a change",
        body: "If you are opening a firm, the brand needs to be ready before the letterhead, the website and the sign are ordered. If partners have joined or left, or the firm has outgrown its name, a rebrand can carry the reputation forward while the identity changes. Either way, you work with one senior contact from the first call to the final files.",
      },
    ],
    caseStudies: [],
    services: [
      "/services/brand-identity",
      "/services/brand-identity/logo-design",
      "/services/digital-design",
      "/services/creative-strategy",
    ],
    insights: [
      "law-firm-branding-ontario-2027",
      "how-much-does-a-logo-cost-in-canada",
      "how-much-does-a-website-cost-in-canada",
    ],
    hubGroup: "Professional services",
    linkPhrase: "law firms",
    linkedFrom: ["law-firm-branding-ontario-2027"],
    faqs: [
      {
        question: "What does law firm branding include?",
        answer:
          "The name and positioning if they need work, then the logo, colours and type, and every place a client meets the firm: the letterhead, the website, the email signature, the documents and the office. We design them as one system, so a new partner or a new practice area fits without starting over.",
      },
      {
        question: "How much does a law firm logo cost?",
        answer:
          "In Canada, a focused logo project with a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada).",
      },
      {
        question: "Does the Law Society regulate a law firm's logo?",
        answer:
          "In Ontario, the Rules of Professional Conduct define marketing to include firm names, letterhead, business cards and logos, so they must be demonstrably true, accurate and verifiable and must not mislead. A lawyer may advertise as a specialist only when certified by the Law Society. Check the rules in [chapter 4 of the Rules of Professional Conduct](https://lso.ca/about-lso/legislation-rules/rules-of-professional-conduct/chapter-4) before you approve any wording.",
      },
      {
        question: "Do you design law firm websites?",
        answer:
          "Yes. We design the website with the identity, around the questions clients ask before they call, with real photographs of the team.",
      },
      {
        question: "Do you work with law firms outside Toronto?",
        answer:
          "Yes. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_law-firms",
  },
  "construction-trades": {
    name: "Construction and trades",
    title: "Construction and Trades Branding | House of Singh Studios",
    description:
      "Branding for construction companies and trades: logo, truck graphics, signage, website and quotes, designed as one system. Toronto design studio.",
    h1: "Branding and logos for construction companies and trades",
    opening:
      "Your trucks, site signs and quotes are seen by more people than any ad you run, and they decide whether a homeowner or a general contractor calls you back. House of Singh Studios designs branding for construction companies and trades as one system, from the logo and the truck graphics to the website and the quote template, in Toronto, across the GTA and beyond.",
    sections: [
      {
        heading: "Why so many contractors look the same",
        body: "A house outline, a hammer or a wrench, and a bold red or orange: most construction company logos come from the same template, so a truck on the highway is forgotten before the next exit. Clients hire the company that looks organized and reliable before the first call, and the brand is the first proof of that.",
      },
      {
        heading: "A construction logo that works on a truck, a sign and a hard hat",
        body: "A construction company logo has to work on the side of a truck at highway speed, on a site sign, on a hard hat sticker, on a quote and as a small icon online. Fine detail disappears at those distances and sizes, so we design a strong main mark and a simpler version that holds up in one colour and from across the street.",
      },
      {
        heading: "Truck graphics and the Toronto licence rule",
        body: "In Toronto, a licensed building renovator's vehicles must carry the words Toronto Licence No. and the licence number on both sides, in letters at least 10 centimetres high and legible from six metres, and the same inscription has to appear on invoices, stationery and advertising. We plan that line into the truck graphics, the quotes and the invoices from the start, so it looks designed rather than added. The [City of Toronto building renovator page](https://www.toronto.ca/services-payments/permits-licences-bylaws/building-renovators/) explains the licence.",
      },
      {
        heading: "Construction company website design that wins bids",
        body: "Homeowners and general contractors check your website before they invite you to quote. We design construction company websites around what they look for: the work you do, the areas you serve, photographs of finished projects, your licences and insurance, and a simple way to request a quote on a phone.",
      },
      {
        heading: "What we design for construction companies and trades",
        list: [
          "Construction company logo and wordmark",
          "Brand guidelines: colours, type and usage rules",
          "Truck and van graphics",
          "Site signs and hoardings",
          "Construction company website design",
          "Quote, invoice and proposal templates",
          "Uniforms, hard hat decals and safety gear details",
          "Project photography",
        ],
        after: "One system, so the truck, the site sign and the quote read as one company.",
      },
      {
        heading: "Starting out, or growing past word of mouth",
        body: "If you are starting a company, the brand needs to be ready before the trucks are wrapped and the signs are printed. If you have grown on referrals and now bid on larger contracts, a brand that looks as organized as your work is often what gets you onto the shortlist. Either way, you work with one senior contact from the first call to the final files.",
      },
    ],
    caseStudies: [],
    services: [
      "/services/brand-identity/logo-design",
      "/services/brand-identity",
      "/services/digital-design",
      "/services/brand-identity/brand-guidelines",
    ],
    insights: [
      "construction-trades-branding-ontario",
      "how-much-does-a-logo-cost-in-canada",
      "how-much-does-a-website-cost-in-canada",
    ],
    hubGroup: "Construction and trades",
    linkPhrase: "construction companies and trades",
    linkedFrom: ["construction-trades-branding-ontario"],
    faqs: [
      {
        question: "What does construction branding include?",
        answer:
          "The name and positioning if they need work, then the logo, colours and type, and every place a client meets the company: the trucks, the site signs, the website, the quotes and the uniforms. We design them as one system, so a new truck or a new service is added without starting over.",
      },
      {
        question: "How much does a construction company logo cost?",
        answer:
          "In Canada, a focused logo project with a design studio typically costs about $1,000 to $5,000, and complete identity systems cost more. See [what a logo costs in Canada](/insights/how-much-does-a-logo-cost-in-canada).",
      },
      {
        question: "Do I need my licence number on my truck in Toronto?",
        answer:
          "If you hold a Toronto building renovator licence, yes. The licensing rules in chapter 545 of the Toronto Municipal Code require Toronto Licence No. and the licence number on both sides of every vehicle used in the business, in letters at least 10 centimetres high, and on invoices, stationery and advertising. Other trades and municipalities have their own rules, so check your licence.",
      },
      {
        question: "Do you design websites for contractors and trades?",
        answer:
          "Yes. We design the website with the identity, around what homeowners and general contractors look for before they ask for a quote, with photographs of finished work.",
      },
      {
        question: "Do you work with contractors outside Toronto?",
        answer:
          "Yes. We work with businesses across Canada and the United States, on calls and shared files, with one senior contact throughout.",
      },
    ],
    plannerService: "identity",
    placement: "industry_construction-trades",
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

// "All food and drink work" to /work?for=food-and-drink: from the business type, never stored. None
// for a market without a business type, or whose type is not in the list. types: getBusinessTypes.
export function industryWorkLink(page: Industry, types: readonly BusinessType[] = BUSINESS_TYPE_DEFAULTS): { label: string; href: string } | null {
  const type = types.find((t) => t.id === page.businessType);
  return type ? { label: `All ${type.label.toLowerCase()} work`, href: `/work?for=${type.id}` } : null;
}

// What the /work and homepage islands receive: no copy, only the slug, the link words and the type.
// Only markets with a business type: the others never reach the "(Your market)" links.
export type IndustryLink = { slug: string; linkPhrase: string; businessType: BusinessTypeId };
export function industryLinks(data: Industries = INDUSTRIES): IndustryLink[] {
  return allIndustries(data).flatMap(({ slug, page }) => (page.businessType ? [{ slug, linkPhrase: page.linkPhrase, businessType: page.businessType }] : []));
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

// The hub's groups: by business type, in the list's order (getBusinessTypes), then the hub only groups of the markets
// without one (hubGroup, in the order written), when any group holds INDUSTRY_GROUP_MIN or more live
// pages; otherwise one flat group without a heading.
export function industryGroups(groupMin: number, data: Industries = INDUSTRIES, types: readonly BusinessType[] = BUSINESS_TYPE_DEFAULTS) {
  const all = allIndustries(data);
  const byType = types.map((t) => ({ id: t.id, label: t.label, items: all.filter((i) => i.page.businessType === t.id) }));
  const hub = [...new Set(all.flatMap((i) => (!i.page.businessType && i.page.hubGroup ? [i.page.hubGroup] : [])))].map((label) => ({
    id: label.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    label,
    items: all.filter((i) => !i.page.businessType && i.page.hubGroup === label),
  }));
  const groups = [...byType, ...hub].filter((g) => g.items.length > 0);
  return groups.some((g) => g.items.length >= groupMin) ? groups : [{ id: null, label: null, items: all }];
}
