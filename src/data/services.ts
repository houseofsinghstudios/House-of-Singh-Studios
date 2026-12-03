import { DISCOVERY_CALL_URL } from "@/lib/constants/booking";
import { SERVICE_PAGES } from "./service-pages";

interface ServiceDeliverable {
  name: string;
  description: string;
}


interface ServiceProcessStep {
  step: string;
  name: string;
  description: string;
}

// One row in the service page's "Across the GTA" section: a situation, then one line about it.
interface ServiceLocalRow {
  name: string;
  description: string;
}

// One question on a service page. The answer is plain text; links are written in it as
// [visible text](/path) or [visible text](https://...), nothing else.
export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceData {
  slug: string;
  number: string;
  name: string;
  subtitle: string;
  // The page's h1: what the page is about, with its place. Shown in the small label above the hero line.
  seoH1: string;
  headline: string;
  description: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  gradient: string;
  deliverables: ServiceDeliverable[];
  impact: {
    heading: string;
    body: string;
  };
  // "(04) Across the GTA": where the studio works and who it works with.
  localSection: {
    heading: string;
    intro: string;
    rows: ServiceLocalRow[];
  };
  process: ServiceProcessStep[];
  // "Questions, answered", after Related work. A service without questions shows no section.
  faqs?: ServiceFaq[];
  ctaHeading: string;
}

export const services: ServiceData[] = [
  {
    slug: "brand-identity",
    number: "01",
    name: "Brand Identity and Visual Design",
    subtitle: "Brand Identity and Visual Design",
    seoH1: "Brand identity design and rebranding in Toronto",
    headline: "Your business has grown. Your brand has not kept up.",
    description: "We build complete visual systems: logo, typography, colour architecture and brand guidelines. They give your business a consistent, professional presence across every touchpoint.",
    tagline: "The system behind how your business looks.",
    seoTitle: "Brand Identity Design Toronto | House of Singh Studios",
    seoDescription:
      "Brand identity design and rebranding for Toronto and GTA businesses. Logo systems, guidelines and packaging from a studio with 110+ brand projects.",
    gradient: "linear-gradient(135deg, #3D3D3D 0%, #1A1A1A 100%)",
    deliverables: [
      {
        name: "Brand Strategy",
        description:
          "Market research, competitive analysis, audience definition, and positioning framework before any design begins.",
      },
      {
        name: "Brand Naming",
        description:
          "Name development, exploration, and validation for new brands or sub brands.",
      },
      {
        name: "Logo System",
        description:
          "Primary mark, wordmark, and responsive variations for every application from signage to social.",
      },
      {
        name: "Typography System",
        description:
          "Font selection, hierarchy, and usage rules that maintain clarity across all media.",
      },
      {
        name: "Colour Architecture",
        description:
          "Primary and secondary palettes with specifications for print, digital, and environmental use.",
      },
      {
        name: "Brand Guidelines",
        description:
          "Comprehensive documentation that ensures anyone on your team can apply the brand correctly.",
      },
      {
        name: "Collateral Suite",
        description:
          "Business cards, letterheads, presentation templates, and essential brand applications.",
      },
      {
        name: "Packaging Design",
        description:
          "Product packaging and label design that extends the brand system to physical touchpoints.",
      },
      {
        name: "Art Direction",
        description:
          "Photography and content direction that aligns all visual assets with the brand system.",
      },
    ],
    impact: {
      heading: "Your brand is a business asset, not a design exercise.",
      body: "An inconsistent brand costs you clients you never see. They visit your website, check your social presence, compare you to a competitor with sharper visuals, and leave without contacting you. A brand identity system fixes that permanently.",
    },
    localSection: {
      heading: "Who we work with across the GTA",
      intro: "Our identity work is built for local businesses moving upmarket, family businesses handing over to a new generation, and founders turning a name and a logo into a real brand. We work across Toronto, Mississauga, Brampton, Oakville, Vaughan and Markham, in person or on a call, and with clients across Canada and the United States.",
      rows: [
        { name: "Outgrown the brand it started with", description: "A business that has grown past the identity it launched with, and is losing credibility to competitors who look sharper." },
        { name: "Preparing to launch", description: "A founder who wants to start with a brand that looks established on day one." },
        { name: "Repositioning before the next stage", description: "A company entering a new market, service or growth phase that needs the brand to lead." },
      ],
    },
    process: [
      {
        step: "01",
        name: "Discovery",
        description:
          "We learn your business, market, and goals before we design anything.",
      },
      {
        step: "02",
        name: "Strategy",
        description:
          "Positioning, audience, and visual direction. Every decision has a reason.",
      },
      {
        step: "03",
        name: "Direction",
        description:
          "Visual language, tone, and systems that define how your brand shows up.",
      },
      {
        step: "04",
        name: "Production",
        description:
          "Assets, documentation, and deliverables with quality control at every step.",
      },
      {
        step: "05",
        name: "Delivery",
        description:
          "Complete system with guidelines, files, and structure to maintain it.",
      },
    ],
    faqs: [
      {
        question: "What is brand identity, and how is it different from a logo?",
        answer:
          "Brand identity is the complete visual and verbal system that makes a business recognisable: its logo, typography, colour, imagery, tone of voice and the rules that hold them together. A logo is one part of that system. A logo tells people your name; a brand identity tells them who you are, consistently, everywhere they meet you. See [what a complete brand identity system includes](/insights/what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough), or explore [the brand identity systems in our work](/work).",
      },
      {
        question: "How much does brand identity design cost in Toronto?",
        answer:
          "In Toronto, as across Canada, most businesses pay $8,000 to $35,000 for a complete brand identity from an established studio, before HST. Freelancers typically charge $1,500 to $8,000, and larger agencies start around $25,000. A rebrand usually costs about the same as a new identity, while a refresh typically costs 30 to 50 percent of one. Plan your project in two minutes with the [Project Planner](/start). We come to the call prepared. For a full breakdown, read [what brand identity design costs in Canada](/insights/how-much-does-brand-identity-design-cost-in-canada-a-studio-s-honest-breakdown) and [what Toronto branding agencies charge](/insights/branding-agency-pricing-toronto).",
      },
      {
        question: "What does a brand identity package include?",
        answer:
          "A complete brand identity package includes brand strategy, a logo system with variations, typography, a colour palette, brand guidelines and the everyday applications your business needs, such as stationery, presentation templates and social media templates. Some also cover packaging, signage or [brand photography direction](/services/visual-media). Two packages at the same price can contain very different work, so always ask what is included before comparing. We scope every package to what your business actually needs: [plan your project](/start), or [tell us what you are working on](/contact).",
      },
      {
        question: "What should brand guidelines include?",
        answer:
          "Brand guidelines should include how to use your logo, your colour palette with exact values for print and screen, typography and hierarchy, photography and imagery style, tone of voice, and real examples of the brand applied. Good guidelines are written for the people who use them, so your team and suppliers produce consistent work without having to ask. Every brand identity we deliver includes guidelines your team can actually use, and if your current brand has none, our [brand strategy and systems work](/services/creative-strategy) can create them.",
      },
      {
        question: "What are the steps to rebrand a business, and how long does it take?",
        answer:
          `A rebrand moves through five stages: discovery, to understand the business and its market; strategy, to define positioning and audience; creative direction, where the new identity takes shape; production, where every asset is built; and delivery, with guidelines and files your team can use. A focused rebrand takes four to six weeks, a complete identity system eight to twelve weeks, and a rebrand rolled out across signage, print and [your website](/services/digital-design) twelve to sixteen weeks or more. The first step is a [30 minute discovery call](${DISCOVERY_CALL_URL}).`,
      },
      {
        question: "Should I rebrand or refresh my brand?",
        answer:
          "Refresh if your brand still reflects who you are but looks dated or inconsistent: you keep the recognition you have built and tighten the system around it. Rebrand if your business has changed, moved into new markets or outgrown its positioning, so the brand no longer tells the truth about it. A refresh usually costs 30 to 50 percent of a full rebrand, and a well planned rollout keeps your existing customers with you either way. Not sure which you need? The two minute [Brand Pulse check](/brand-pulse) shows where your brand stands, and our guide to [rebrand or refresh](/insights/rebrand-or-refresh-how-established-businesses-should-decide) walks through the decision.",
      },
      ...SERVICE_PAGES["brand-identity"].faqs,
    ],
    ctaHeading: "Ready to fix your brand identity?",
  },
  {
    slug: "visual-media",
    number: "02",
    name: "Visual Media and Content Production",
    subtitle: "Visual Media and Content Production",
    seoH1: "Brand photography, headshots and video production in Toronto",
    headline:
      "Your content looks different on every platform. Nothing connects.",
    description: "We direct and produce brand photography, campaign films, and social content systems. Every piece serves a strategic purpose. Nothing is produced without a clear brief and defined outcome.",
    tagline: "Content with direction, not just production.",
    seoTitle: "Video & Photo Production Toronto | House of Singh Studios",
    seoDescription:
      "Brand photography, corporate headshots, product photography and video production for Toronto and GTA businesses, all directed from your brand.",
    gradient: "linear-gradient(135deg, #4A3F35 0%, #2C2419 100%)",
    deliverables: [
      {
        name: "Brand Photography",
        description:
          "Planned and directed shoots that capture your brand personality. Lifestyle, product, and team photography.",
      },
      {
        name: "Video Production",
        description:
          "Brand films, campaign videos, and promotional content from concept through post production.",
      },
      {
        name: "Short Form Content",
        description:
          "Instagram Reels, YouTube Shorts, and platform native video optimized for engagement and brand consistency.",
      },
      {
        name: "Social Content Systems",
        description:
          "Templates, formats, and visual frameworks that maintain brand consistency across platforms.",
      },
      {
        name: "Creative Direction",
        description:
          "Art direction and shot planning for all visual production. Every asset aligns with the brand system.",
      },
      {
        name: "Script and Narrative",
        description:
          "Story development and script writing that gives video and campaign content strategic purpose.",
      },
    ],
    impact: {
      heading:
        "Content that converts starts with direction, not a camera.",
      body: "Most businesses produce content reactively. A post here, a video there, no visual thread connecting them. We fix that by building content systems that are planned, directed, and designed to maintain brand consistency at scale.",
    },
    localSection: {
      heading: "Who we work with across the GTA",
      intro: "Our photography and video work is built for restaurants and food producers, retailers and product brands, and teams that need everyone photographed in one visit. We shoot on location across Toronto, Mississauga, Brampton, Oakville, Vaughan and Markham, and work with clients across Canada.",
      rows: [
        { name: "Content that looks different everywhere", description: "Photography and video made ad hoc, with no thread connecting them to the brand." },
        { name: "A launch that needs real imagery", description: "Products, spaces or people that stock photography cannot represent." },
        { name: "A team that posts every week", description: "Social content that needs a system, not a scramble." },
      ],
    },
    process: [
      {
        step: "01",
        name: "Discovery",
        description:
          "Understanding your brand, audience, and the visual story you need to tell.",
      },
      {
        step: "02",
        name: "Strategy",
        description:
          "Defining the content plan, channels, and visual direction before any production.",
      },
      {
        step: "03",
        name: "Direction",
        description:
          "Art direction, shot lists, and creative frameworks for every shoot and edit.",
      },
      {
        step: "04",
        name: "Production",
        description:
          "Photography, video, and content creation executed against the plan.",
      },
      {
        step: "05",
        name: "Delivery",
        description:
          "Final assets, content libraries, and templates your team can use ongoing.",
      },
    ],
    faqs: [
      {
        question: "How much does a corporate video cost?",
        answer:
          `A short interview or social video costs the least. Directed brand films, multi day shoots, extra locations, larger crews or animation increase the cost, and in Toronto, broader brand films commonly run into five figures. Length matters less than shoot days, locations, crew and editing. A well planned shoot can also produce short cut downs for social media, so one budget serves several channels. Plan your project in two minutes with the [Project Planner](/start), or [book a discovery call](${DISCOVERY_CALL_URL}) to scope your video.`,
      },
      {
        question: "How much does product and brand photography cost?",
        answer:
          "Product photography on a clean background is usually priced per image, roughly $50 to $150 each in Toronto. Styled product, food and brand photography is usually priced by the half or full day, typically $1,500 to $5,000, depending on styling, locations and retouching. The real cost driver is how many final images you need and where you will use them. One well planned brand shoot can supply your [website](/services/digital-design), social channels and print for months. [Plan your project](/start) in two minutes. We come to the call prepared.",
      },
      {
        question: "What is brand photography, and how is it different from stock photos?",
        answer:
          "Brand photography is imagery made for one business: your people, spaces, products and the way you work, shot in a style set by your brand. Stock photos are made for everyone, so your competitors can use the same images. Brand photography builds recognition, because every image looks like it belongs to you. It works best when directed by a clear [brand identity](/services/brand-identity), so photography, design and messaging feel like one system. See it in practice in [our work](/work).",
      },
      {
        question: "Who owns the photos and videos, and what are usage rights?",
        answer:
          "Under Canadian copyright law, the photographer owns the copyright to commissioned photos unless agreed otherwise, which is why usage rights matter. Many photographers license images by channel or time period and charge again for new uses. We keep it simple: you receive unlimited usage rights for your business, across your website, social media, advertising and print, with no expiry. The studio may show the work in its portfolio, which is standard; if a project is confidential, we agree that at the start. Questions about a specific use? [Ask us directly](/contact).",
      },
      {
        question: "Do you photograph food, products and teams for Toronto businesses?",
        answer:
          `Yes. We photograph food and dishes for restaurants and food brands, products for websites and online stores, and team headshots for businesses that want everyone to look consistent, on location across Toronto and the GTA. Every shoot is directed by your brand, so a menu photo, a product shot and a team portrait still feel like one company. Planning a launch? Pair a shoot with [a new website](/services/digital-design) so you go live with real imagery, or [book a discovery call](${DISCOVERY_CALL_URL}) to plan your shoot.`,
      },
      ...SERVICE_PAGES["visual-media"].faqs,
    ],
    ctaHeading: "Ready to build a content system?",
  },
  {
    slug: "digital-design",
    number: "03",
    name: "Digital Design and Experience",
    subtitle: "Digital Design and Experience",
    seoH1: "Website design and redesign in Toronto",
    headline:
      "Your website exists. But it does not work for your business.",
    description: "We design the visual direction, content architecture, and interface systems for websites and digital platforms. Your site should work as hard as your sales team.",
    tagline: "Your highest traffic brand touchpoint, designed.",
    seoTitle: "Website Design Toronto | House of Singh Studios",
    seoDescription:
      "Web design and website redesign for Toronto and GTA businesses. Strategy, UX and design that turn visits into enquiries, built to be found in search.",
    gradient: "linear-gradient(135deg, #2C3D4A 0%, #1A2530 100%)",
    deliverables: [
      {
        name: "UX Research",
        description:
          "User research, competitor audit, and audience analysis that inform every design decision before wireframes begin.",
      },
      {
        name: "Information Architecture",
        description:
          "Site mapping, page hierarchy, and content structure that guides visitors toward the right action.",
      },
      {
        name: "Wireframing",
        description:
          "Low and high fidelity wireframes that define layout, flow, and functionality before visual design begins.",
      },
      {
        name: "UI Design",
        description:
          "Visual design, component libraries, and page templates that translate your brand into a cohesive digital experience.",
      },
      {
        name: "Interaction Design",
        description:
          "Hover states, scroll behaviours, transitions, and micro interactions that make the experience feel intentional.",
      },
      {
        name: "Responsive Design",
        description:
          "Adaptive layouts for every screen size. Desktop, tablet, and mobile without compromise.",
      },
      {
        name: "Development Direction",
        description:
          "Design specs, asset handoff, and creative oversight during development. We work with your developers or our partners.",
      },
      {
        name: "Post Launch Support",
        description:
          "Design iterations, content updates, and visual refinements as your business evolves.",
      },
    ],
    impact: {
      heading: "Your website works 24 hours. It should sell like it.",
      body: "A website that looks good but does not convert is an expensive brochure. We design digital experiences where every page has a job: build trust, demonstrate capability, and move the visitor toward a conversation.",
    },
    localSection: {
      heading: "Who we work with across the GTA",
      intro: "Our website work is built for businesses whose website is their front desk: clinics and health practices, professional firms, hospitality businesses and independent retailers. We work across Toronto, Mississauga, Brampton, Oakville, Vaughan and Markham, in person or on a call, and with clients across Canada and the United States.",
      rows: [
        { name: "A website that no longer sells", description: "The business has moved on, the site has not, and enquiries show it." },
        { name: "A new brand that needs a home", description: "An identity is ready and the website has to carry it with the same care." },
        { name: "A product or service launch", description: "A new offer that deserves its own clear, convincing pages." },
      ],
    },
    process: [
      {
        step: "01",
        name: "Discovery",
        description:
          "Auditing your current digital presence, audience behaviour, and business goals.",
      },
      {
        step: "02",
        name: "Strategy",
        description:
          "Defining information architecture, user flows, and conversion objectives.",
      },
      {
        step: "03",
        name: "Direction",
        description:
          "Visual design direction, component systems, and interaction patterns.",
      },
      {
        step: "04",
        name: "Production",
        description:
          "High fidelity designs, prototypes, and specifications ready for developers.",
      },
      {
        step: "05",
        name: "Delivery",
        description:
          "Design handoff, development oversight, and post launch iteration support.",
      },
    ],
    faqs: [
      {
        question: "How much does a website cost in Canada?",
        answer:
          "A business website in Canada typically costs $3,000 to $12,000 from a freelancer, $12,000 to $45,000 from a design studio, and $45,000 and beyond from a large agency, before HST. Template builders can cost under $3,000, plus your own time. What changes the price is how much strategy, custom design and content goes in. Website design cost in Toronto sits toward the top of the Canadian range. For a full breakdown, read [how much a website costs in Canada](/insights/how-much-does-a-website-cost-in-canada), or plan your project in two minutes with the [Project Planner](/start).",
      },
      {
        question: "How long does it take to build a website?",
        answer:
          `A template website can be live within days. A freelance build usually takes four to eight weeks, and a studio project eight to sixteen weeks, most of it spent on strategy, structure, design and content rather than code. A website redesign takes a similar time, depending on how much is rethought. If your brand needs work too, plan [brand identity](/services/brand-identity) first, so the site is designed once, not twice. The fastest way to a clear timeline is a [30 minute discovery call](${DISCOVERY_CALL_URL}).`,
      },
      {
        question: "How much does a website redesign cost?",
        answer:
          "A website redesign that keeps your structure and content and refreshes the design costs less than a new site. A redesign that rethinks strategy, structure, content and design costs about the same as building a new website, because it effectively is one. Redesign when the site still serves your business but looks dated or converts poorly; start fresh when the business, audience or offer has changed. Not sure where your brand stands first? The two minute [Brand Pulse check](/brand-pulse) shows you, or [tell us about your current site](/contact).",
      },
      {
        question: "Squarespace, Wix or WordPress: which is best for a business website?",
        answer:
          "We recommend the platform in the proposal, based on how your team will update the site and what it needs to do, and the build runs through our development partners or your own developers. As a guide: Squarespace is the easiest to manage and suits simple sites with strong visuals. Wix is flexible for small businesses that want to build themselves. WordPress is the most extensible but needs ongoing maintenance and security care. Shopify is the standard for online stores. A business outgrows templates when it needs a distinctive design, faster pages, deeper search performance or connected systems. That is when a custom build with a modern content system pays off. If you are weighing the cost of each route, [read our website cost guide](/insights/how-much-does-a-website-cost-in-canada).",
      },
      {
        question: "How do I choose a web design company in Toronto?",
        answer:
          `Look at work similar to what you need, then ask every web design company the same questions: Who will actually design my site? Is there a strategy phase before design? Who writes the content? Will I own the site and be able to update it? What happens after launch? A studio that answers all five clearly is worth more than a cheaper quote that answers two. See [our work](/work), read [how to brief a design studio](/insights/how-to-brief-a-design-studio-so-you-actually-get-what-you-want), and bring your questions to a [discovery call](${DISCOVERY_CALL_URL}).`,
      },
      {
        question: "Will I own my website, and can my team update it?",
        answer:
          "You should own your domain, your content and your design files outright, with accounts set up in your business's name, never the designer's. We build every site on a content management system, so your team can edit pages, publish articles and add projects without calling anyone, and we hand over documentation and a walkthrough at launch. If your current site is held in someone else's account, that is worth fixing before anything else. [Plan your project](/start) to see what a handover includes, or [ask us directly](/contact).",
      },
      ...SERVICE_PAGES["digital-design"].faqs,
    ],
    ctaHeading: "Ready to redesign your digital presence?",
  },
  {
    slug: "creative-strategy",
    number: "04",
    name: "Creative Strategy and Systems",
    subtitle: "Creative Strategy and Systems",
    seoH1: "Brand strategy and positioning in Toronto",
    headline:
      "Your team makes brand decisions without a playbook. Every output looks different.",
    description: "We build the strategic layer that gives your team the ability to make brand decisions confidently. Positioning workshops, creative direction frameworks, and visual consistency systems.",
    tagline: "Strategy before design. Clarity before everything.",
    seoTitle: "Brand Strategy Consultant Toronto | House of Singh Studios",
    seoDescription:
      "Brand strategy and positioning for Toronto and GTA businesses at a turning point. Audits, workshops and a written strategy that make decisions clear.",
    gradient: "linear-gradient(135deg, #3A3A3A 0%, #1A1A1A 100%)",
    deliverables: [
      {
        name: "Brand Audit",
        description:
          "Comprehensive review of your current brand, digital presence, and competitive landscape with actionable recommendations.",
      },
      {
        name: "Positioning",
        description:
          "Define your market position, unique value, and the story that makes your brand the clear choice for your audience.",
      },
      {
        name: "Audience Discovery",
        description:
          "Audience profiles backed by research, a map of how customers find and choose you, and messaging that speaks to buying motivations.",
      },
      {
        name: "Brand Voice",
        description:
          "Tone of voice guidelines, key messaging frameworks, and communication templates for every channel.",
      },
      {
        name: "Creative Frameworks",
        description:
          "Visual and verbal standards that establish what on brand looks like for every piece of creative output.",
      },
      {
        name: "Content Strategy",
        description:
          "Channel plans, content pillars, publishing cadence, and editorial direction connecting brand messaging to goals.",
      },
      {
        name: "Brand Governance",
        description:
          "Usage rules, approval workflows, and quality standards that protect your brand as your team grows.",
      },
    ],
    impact: {
      heading: "Strategy is what separates a brand from a logo.",
      body: "A logo without strategy is decoration. A brand system without a framework is a collection of files nobody uses correctly. We build the strategic layer that gives your team the ability to make brand decisions confidently, consistently, and without needing external creative support for every choice.",
    },
    localSection: {
      heading: "Who we work with across the GTA",
      intro: "Our strategy work is built for owner led businesses at a turning point: firms moving to larger clients, family businesses preparing for a new generation, and companies entering a new market. Workshops run at your office anywhere in Toronto, Mississauga, Brampton, Oakville, Vaughan and Markham, or on a call with your leadership team, and we work with clients across Canada and the United States.",
      rows: [
        { name: "Decisions without a playbook", description: "A team making brand choices by instinct, with a different result each time." },
        { name: "Growth that outpaced the brand", description: "A business whose positioning no longer matches what it sells or who it serves." },
        { name: "Leadership that needs clarity first", description: "A founder or board that wants the strategy settled before any design begins." },
      ],
    },
    process: [
      {
        step: "01",
        name: "Discovery",
        description:
          "Auditing your brand, market position, and competitive landscape.",
      },
      {
        step: "02",
        name: "Strategy",
        description:
          "Defining positioning, audience, and the strategic direction for your brand.",
      },
      {
        step: "03",
        name: "Direction",
        description:
          "Building creative frameworks, voice guidelines, and visual standards.",
      },
      {
        step: "04",
        name: "Documentation",
        description:
          "Brand governance, usage rules, and systems your team can follow.",
      },
      {
        step: "05",
        name: "Delivery",
        description:
          "Presentation to leadership, team training, and implementation roadmap.",
      },
    ],
    faqs: [
      {
        question: "What is brand strategy, and what does it include?",
        answer:
          "Brand strategy is the plan that defines who your business is for, what it stands for and why customers should choose it over the alternatives. It usually includes a brand audit, market positioning, audience profiles, brand voice and messaging, and a creative framework that guides every design and marketing decision. Unlike a marketing strategy, which plans campaigns and channels, brand strategy sets the foundation those campaigns build on. See [the five signs your brand is costing you business](/insights/5-signs-your-brand-is-actively-costing-you-business), or [how strategy shapes a brand identity](/services/brand-identity).",
      },
      {
        question: "What is brand positioning, and how do you write a positioning statement?",
        answer:
          `Brand positioning is the specific place your business holds in customers' minds compared with competitors: who you serve, what you do best and why it matters to them. A positioning statement puts that in one sentence, usually in this form: for a defined audience, your business is the choice that delivers a specific benefit, because of a clear reason to believe. Most statements fail by trying to appeal to everyone. A sharp one guides every decision, from your website to your pricing. If yours feels vague, [a discovery call](${DISCOVERY_CALL_URL}) is the quickest way to test it.`,
      },
      {
        question: "What is a brand audit, and when does a business need one?",
        answer:
          "A brand audit is a structured review of how your brand looks, sounds and performs across every touchpoint, compared with your competitors and your goals. A business needs one when its visuals look different on every channel, when it is losing work to sharper competitors, before a rebrand, or after a merger or new direction. A full audit covers identity, messaging, website, content and customer perception. For a quick first read, take [the free two minute Brand Pulse check](/brand-pulse), or see [why brands look different everywhere](/insights/why-your-brand-looks-different-everywhere-and-what-it-is-actually-costing-you).",
      },
      {
        question: "What is brand voice, and why does it matter?",
        answer:
          "Brand voice is the consistent personality in how your business writes and speaks, while tone adapts that voice to the moment, for example warmer in a welcome email and more precise in a proposal. It matters because customers trust what feels consistent: when your website, sales emails and social posts sound like different companies, credibility drops. A tone of voice document turns this into clear rules your team can follow. Voice works best alongside a consistent [brand identity](/services/brand-identity) and [photography](/services/visual-media), so everything feels like one business.",
      },
      {
        question: "What happens in a brand strategy workshop?",
        answer:
          "A brand strategy workshop brings your leadership team together, at your office or on a call, to agree on the essentials: who you serve, how you are different, what you want to be known for and how you should sound. We prepare by reviewing your business, market and competitors, then guide the session with structured exercises, so decisions come from evidence rather than opinion. Afterwards, everything agreed is documented as a framework your team can use. The best preparation is a clear brief; read [how to brief a design studio](/insights/how-to-brief-a-design-studio-so-you-actually-get-what-you-want), or [tell us about your team](/contact).",
      },
      ...SERVICE_PAGES["creative-strategy"].faqs,
    ],
    ctaHeading: "Ready to get a strategic framework?",
  },
];

export function getServiceBySlug(slug: string): ServiceData | undefined {
  return services.find((s) => s.slug === slug);
}
