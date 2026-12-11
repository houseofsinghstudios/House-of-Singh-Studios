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
