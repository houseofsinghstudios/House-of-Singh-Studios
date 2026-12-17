// The homepage (02) Your market: for each live industry, four short excerpts of its own page (owner
// approved, 16 Dec 2026, word for word). Each is copied from src/data/industries.ts and must stay so: the
// homepage never says anything the industry page does not (guard tests/home-your-market.test.ts, which
// compares them character for character, allowing only two differences: a full stop where the page goes
// on with a comma, and a capital first letter where the page has it lower case after a colon).
//   why: the "Why so many look the same" text, from the page.
//   ruleHeading: the industry's own section heading.
//   ruleLine: one sentence from that section.
//   design: the page's meta description after its colon, up to "one system" (or "rules"), capitalised,
//     with a full stop.

export interface MarketExcerpt {
  why: string;
  ruleHeading: string;
  ruleLine: string;
  design: string;
}

export const MARKET_EXCERPTS: Readonly<Record<string, MarketExcerpt>> = {
  "coffee-tea": {
    why: "Kraft paper, a mountain line drawing and an origin stamp: specialty coffee and tea packaging has a uniform, and the more brands wear it, the less any of them is remembered.",
    ruleHeading: "Labels carry more than the brand",
    ruleLine: "Coffee and tea packaging carries required details such as ingredients, net weight and, for many products, information in English and French, and origin claims like Product of Canada have rules behind them.",
    design: "Logo, bags, cartons and online store, designed as one system.",
  },
  "restaurants-cafes": {
    why: "White tile, a line drawn logo and a neon sign: new restaurants and cafés borrow from the same handful of looks, so they blur together on the street and on Google Maps.",
    ruleHeading: "A menu people can read in seconds",
    ruleLine: "In Ontario, food service chains with 20 or more locations must show the calories for each item on menus and menu boards.",
    design: "Logo, menus, storefront, signage and takeaway packaging, designed as one system.",
  },
  "ice-cream-gelato": {
    why: "Pastel colours, a cartoon cone and a script logo: most ice cream branding starts from the same handful of ideas, so a new shop disappears among every other one on the street and on delivery apps.",
    ruleHeading: "Ice cream or frozen dessert: the words on the pint",
    ruleLine: "In Canada, a product sold as ice cream has to meet a federal compositional standard that includes a minimum milk fat content, generally 10 percent.",
    design: "Logo, pint and cup packaging, flavour boards and signage, designed as one system.",
  },
  jewellery: {
    why: "Gold foil, a serif wordmark and a crown or diamond icon: jewellery branding falls back on the same signals of luxury, so jewellers end up looking like every other store at the mall and on Instagram.",
    ruleHeading: "Your trademark goes on the metal",
    ruleLine: "Marking jewellery is optional in Canada, but if you stamp a quality mark such as 14K or 925 on a piece, it must also carry a Canadian trademark that is registered or applied for.",
    design: "Logo, symbol, boxes, pouches and gift wrap, designed as one system.",
  },
  "clothing-apparel": {
    why: "Most new labels start from the same blank tees, the same print on demand mockups and a logo from the same free maker, so the feed looks like everyone else's and the price has nothing to stand on.",
    ruleHeading: "Clothing labels and hang tags, right the first time",
    ruleLine: "Labels and tags are ordered in minimums, so a mistake is expensive.",
    design: "Logo, labels, hang tags, packaging and online store, built as one system.",
  },
  "beauty-cosmetics": {
    why: "Soft neutrals, a thin sans serif and a white bottle: beauty branding has a uniform, and the more brands wear it, the harder it is for a customer to remember which serum they liked.",
    ruleHeading: "Labels carry the rules, and they changed this year",
    ruleLine: "Cosmetics sold in Canada list their ingredients by their INCI names and carry the other required information in English and French.",
    design: "Identity, cartons, bottles, labels and campaign imagery as one system.",
  },
  "dental-clinics": {
    why: "A tooth icon, a blue and white palette and a stock smile: most dental branding starts from the same handful of ideas, so clinics blur together on Google Maps and on the street.",
    ruleHeading: "Branding inside the RCDSO advertising rules",
    ruleLine: "Dentists in Ontario advertise under rules set by the Royal College of Dental Surgeons of Ontario.",
    design: "Logo, signage, website and patient materials, designed as one system and within the RCDSO advertising rules.",
  },
  "law-firms": {
    why: "Scales of justice, a column, navy and gold: most law firm branding reaches for the same symbols, so firms look interchangeable on a search page and in a referral email.",
    ruleHeading: "Branding inside the Law Society's marketing rules",
    ruleLine: "In Ontario, the Law Society's Rules of Professional Conduct treat firm names, letterhead, business cards and logos as marketing.",
    design: "Logo, letterhead, website and signage, designed as one system and within the Law Society's marketing rules.",
  },
  "construction-trades": {
    why: "A house outline, a hammer or a wrench, and a bold red or orange: most construction company logos come from the same template, so a truck on the highway is forgotten before the next exit.",
    ruleHeading: "Truck graphics and the Toronto licence rule",
    ruleLine: "In Toronto, a licensed building renovator's vehicles must carry the words Toronto Licence No. and the licence number on both sides.",
    design: "Logo, truck graphics, signage, website and quotes, designed as one system.",
  },
};
