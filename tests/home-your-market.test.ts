// The homepage's (02) Your market (owner approved, 16 Dec 2026): the excerpts match their industry pages
// character for character (two differences allowed), every live industry has one and none is left
// without a page, the groups and order are the hub's, the no work line shows exactly for markets
// without client or Commons case studies, coffee and tea by default, the session's market (and nothing
// else: never the hero, the referrer or the location), the panels that never move the page, the
// fallback without JavaScript and the analytics.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { INDUSTRIES, industryGroups, industryProjects, industriesForCaseStudy } from "@/data/industries";
import { INDUSTRY_GROUP_MIN } from "@/data/industry-index";
import { MARKET_EXCERPTS } from "@/data/market-excerpts";
import { DEFAULT_MARKET, MARKET_KEY, caseStudyMarket, rememberMarket, sessionMarket } from "@/lib/home-market";
import { MARKET_COPY, MARKET_WORK_MAX, defaultMarket, yourMarkets } from "@/lib/your-market";
import { BUSINESS_TYPE_DEFAULTS } from "@/lib/work-index";

const read = (file: string) => readFileSync(file, "utf8");
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const DIR = "src/components/homepage/your-market";

// A page's words as a reader sees them: links show their words only.
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// The excerpt appears in the source exactly, or with one of the two allowed differences: a full stop
// where the page goes on with a comma, and a capital first letter where the page has it lower case
// after a colon.
function inPage(excerpt: string, source: string): boolean {
  for (const end of [excerpt, excerpt.replace(/\.$/, ",")]) {
    if (source.includes(end)) return true;
    const low = lowerFirst(end);
    if (low !== end && source.includes(`: ${low}`)) return true;
  }
  return false;
}

test("every live industry has an excerpt, and every excerpt has a live industry", () => {
  assert.deepEqual(Object.keys(MARKET_EXCERPTS).sort(), Object.keys(INDUSTRIES).sort());
});

test("the excerpts match their industry pages character for character", () => {
  for (const [slug, page] of Object.entries(INDUSTRIES)) {
    const ex = MARKET_EXCERPTS[slug];
    const all = plain([page.description, page.opening, ...page.sections.flatMap((s) => [s.body ?? "", ...(s.list ?? []), s.after ?? ""])].join("\n"));
    assert.ok(inPage(ex.why, all), `${slug}: why`);
    const section = page.sections.find((s) => s.heading === ex.ruleHeading);
    assert.ok(section, `${slug}: the rule heading is one of its own section headings`);
    assert.ok(inPage(ex.ruleLine, plain([section!.body ?? "", ...(section!.list ?? []), section!.after ?? ""].join("\n"))), `${slug}: the rule line, from that section`);
    assert.ok(inPage(ex.design, plain(page.description)), `${slug}: what we design, from the meta description`);
    for (const t of Object.values(ex)) {
      assert.doesNotMatch(t, /[-‐‑‒–—―]/, `${slug}: no dashes`);
      assert.match(t, /[.?]$|^[^.]*[a-z]$/, `${slug}: "${t}"`);
    }
  }
  // The matcher itself refuses anything else.
  assert.equal(inPage("Logo and bags.", "Branding: logo and bags."), true);
  assert.equal(inPage("Logo and bags.", "Branding: logo and bags, as one."), true);
  assert.equal(inPage("Logo and bags.", "Branding, logo and bags."), false, "lower case only after a colon");
  assert.equal(inPage("Logo and bag.", "Branding: logo and bags."), false);
});

test("the groups and their order are the hub's, with a count each", () => {
  const { groups, markets } = yourMarkets([], BUSINESS_TYPE_DEFAULTS);
  const hub = industryGroups(INDUSTRY_GROUP_MIN, INDUSTRIES, BUSINESS_TYPE_DEFAULTS);
  assert.deepEqual(groups.map((g) => [g.label, g.slugs]), hub.map((g) => [g.label, g.items.map((i) => i.slug)]));
  assert.deepEqual(groups.map((g) => g.count), hub.map((g) => String(g.items.length).padStart(2, "0")));
  assert.equal(groups[0].label, "Food and drink");
  assert.equal(groups[0].count, "03");
  assert.deepEqual(markets.map((m) => m.slug), hub.flatMap((g) => g.items.map((i) => i.slug)));
  // Each market carries its group's name for the panel.
  for (const m of markets) assert.equal(m.group, groups.find((g) => g.slugs.includes(m.slug))!.label);
});

test("the no work line shows exactly for markets without client or Commons case studies", () => {
  // Every case study any industry names, as client work, plus an exploration that must never count.
  const projects = [...new Set(Object.values(INDUSTRIES).flatMap((p) => p.caseStudies))].map((slug) => ({ slug, projectType: "client" }));
  const { markets } = yourMarkets([...projects, { slug: "lenta-gelato", projectType: "exploration" }], BUSINESS_TYPE_DEFAULTS);
  for (const m of markets) {
    const own = industryProjects(INDUSTRIES[m.slug], projects);
    assert.equal(m.work.length === 0, own.length === 0, m.slug);
    assert.ok(m.work.length <= MARKET_WORK_MAX, m.slug);
  }
  const none = markets.filter((m) => m.work.length === 0).map((m) => m.slug);
  assert.ok(none.includes("law-firms") && none.includes("construction-trades"));
  assert.ok(!none.includes("dental-clinics"), "Oradelle Dentistry");
  const panel = code(`${DIR}/YourMarketPanel.tsx`);
  assert.match(panel, /\{market\.work\.length === 0 \? \(\s*<p className="ym-no-work">\{MARKET_COPY\.noWork\}<\/p>/);
  assert.equal(MARKET_COPY.noWork, "No client project in this market yet. The page shows how we approach it.");
});

test("the copy, word for word", () => {
  assert.equal(`(${MARKET_COPY.number}) ${MARKET_COPY.label}`, "(02) Your market");
  assert.equal(MARKET_COPY.heading, "Your market has its own rules. We design inside them.");
  assert.equal(MARKET_COPY.line, "Pick yours to see why brands in it look alike, the rules that apply, and our work there.");
  assert.deepEqual([MARKET_COPY.why, MARKET_COPY.rule, MARKET_COPY.design, MARKET_COPY.work], ["Why so many look the same", "The rule that shapes it", "What we design", "Our work in this market"]);
  assert.equal(MARKET_COPY.link("coffee and tea brands"), "How we work with coffee and tea brands");
});

test("coffee and tea by default; the session's market from an industry page or a single market case study", () => {
  assert.equal(DEFAULT_MARKET, "coffee-tea");
  assert.equal(defaultMarket(Object.keys(INDUSTRIES)), "coffee-tea");
  assert.equal(defaultMarket(["law-firms", "jewellery"]), "law-firms", "the first when coffee and tea is not live");
  const live = Object.keys(INDUSTRIES);
  const store = new Map<string, string>();
  const fake = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  assert.equal(sessionMarket(live, fake), null);
  rememberMarket("jewellery", fake);
  rememberMarket("law-firms", fake);
  assert.equal(store.get(MARKET_KEY), "law-firms", "the most recent wins");
  assert.equal(sessionMarket(live, fake), "law-firms");
  store.set(MARKET_KEY, "not-a-market");
  assert.equal(sessionMarket(live, fake), null, "only a live market");
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  assert.equal(sessionMarket(live, blocked), null);
  assert.doesNotThrow(() => rememberMarket("jewellery", blocked));
  // A case study: its one industry, nothing when several (or none) list it.
  assert.equal(caseStudyMarket([{ slug: "jewellery" }]), "jewellery");
  assert.equal(caseStudyMarket([{ slug: "a" }, { slug: "b" }]), null);
  assert.equal(caseStudyMarket([]), null);
  assert.equal(caseStudyMarket(industriesForCaseStudy("oradelle-dentistry")), "dental-clinics");
  // Who writes it: every industry page, and a case study only through caseStudyMarket, never a piece.
  assert.match(read("src/components/industries/IndustryPage.tsx"), /<MarketSignal slug=\{slug\} \/>/);
  const cs = read("src/components/casestudy/CaseStudyTemplate.tsx");
  assert.match(cs, /const market = piece \? null : caseStudyMarket\(industriesForCaseStudy\(project\.slug\)\);/);
  assert.match(cs, /\{market && <MarketSignal slug=\{market\} \/>\}/);
});

test("nothing decides the market but the visitor and the session: never the hero, the referrer or the location", () => {
  const files = [...readdirSync(DIR).map((f) => `${DIR}/${f}`), "src/lib/home-market.ts", "src/lib/your-market.ts", "src/components/industries/MarketSignal.tsx"];
  for (const f of files) {
    const c = code(f);
    assert.doesNotMatch(c, /referrer|geolocation|navigator\.language|timeZone|location\.|heroWord|getHeroProjects|HeroSection|lead-source/, f);
  }
  const hook = code(`${DIR}/use-your-market.ts`);
  assert.match(hook, /const slug = sessionMarket\(markets\.map\(\(m\) => m\.slug\)\);/);
  // On phones the session's market opens only while the section is below the fold.
  assert.match(hook, /if \(window\.matchMedia\(PHONE\)\.matches && root\.getBoundingClientRect\(\)\.top < window\.innerHeight\) return;/);
  assert.doesNotMatch(hook, /because you viewed/i);
});

test("desktop: every panel in one cell, hidden and inert when not chosen, never removed", () => {
  const desk = code(`${DIR}/MarketDesk.tsx`);
  assert.match(desk, /aria-pressed=\{slug === chosen\} aria-controls=\{panelId\(slug\)\}/);
  assert.match(desk, /\{markets\.map\(\(m\) => \(\s*<div key=\{m\.slug\} id=\{panelId\(m\.slug\)\} className="ym-panel" data-on=\{m\.slug === chosen \|\| undefined\} inert=\{inBrowser && m\.slug !== chosen \? true : undefined\}>\s*\{m\.desk\}/);
  const css = read(`${DIR}/your-market.css`);
  assert.match(css, /\.ym-panels \{\s*grid-column: 7 \/ -1;\s*display: grid;/);
  assert.match(css, /\.ym-panel \{\s*grid-area: 1 \/ 1;\s*border-top: 1px solid var\(--text-primary\);\s*padding-top: 24px;\s*opacity: 0;\s*visibility: hidden;/);
  assert.doesNotMatch(css, /\.ym-panel[^{]*\{[^}]*display: none/);
  assert.match(css, /\.ym-market\[data-on\] \{\s*color: var\(--text-primary\);\s*background-size: 100% 0\.9em;/);
  assert.match(css, /background-position: 0 0\.14em;\s*background-size: 0% 0\.9em;/);
  assert.match(css, /\.ym-group \+ \.ym-group \{\s*margin-top: 22px;/);
  assert.match(css, /\.ym-heading \{[^}]*font-size: 46px;\s*line-height: 56px;\s*font-weight: 500;\s*letter-spacing: -0\.03em;/);
  assert.match(css, /\.ym-section \{\s*padding: 120px var\(--page-px\);/);
});

test("phones: an accordion, one open, the tapped row never moves under the finger", () => {
  const acc = code(`${DIR}/MarketAccordion.tsx`);
  assert.match(acc, /<h3 className="ym-acc-heading">/);
  assert.match(acc, /aria-expanded=\{isOpen\} aria-controls=\{panelId\(slug\)\}/);
  assert.match(acc, /const delta = at\.el\.getBoundingClientRect\(\)\.top - at\.top;\s*if \(Math\.abs\(delta\) >= 1\) scrollPageBy\(delta\);/);
  assert.match(acc, /if \(open && order\.indexOf\(open\) < order\.indexOf\(slug\)\) setInstant\(open\);/, "a row open above closes at once");
  const css = read(`${DIR}/your-market.css`);
  assert.match(css, /\.ym-acc-panel \{\s*display: grid;\s*grid-template-rows: 0fr;/);
  assert.match(css, /\.ym-acc-panel\[data-open\] \{\s*grid-template-rows: 1fr;[^}]*transition: grid-template-rows 0\.6s cubic-bezier\(0\.23, 1, 0\.32, 1\);/);
  assert.match(css, /\.ym-acc-row \{[^}]*min-height: 48px;/);
  assert.match(css, /\.ym-section \{\s*padding: 72px var\(--page-px\);/);
});

test("without JavaScript: the default panel in full, every market a plain link to its industry page", () => {
  for (const f of ["MarketDesk.tsx", "MarketAccordion.tsx"]) {
    const c = code(`${DIR}/${f}`);
    assert.match(c, /\{inBrowser \? \(/, f);
    assert.match(c, /<IntentLink href=\{`\/industries\/\$\{slug\}`\}/, f);
  }
  const section = code(`${DIR}/YourMarketSection.tsx`);
  assert.doesNotMatch(section, /^"use client"/);
  assert.match(section, /<section className="ym-section css-reveal" aria-labelledby=\{HEADING_ID\}>/);
  assert.match(code(`${DIR}/use-your-market.ts`), /const \[chosen, setChosen\] = useState\(first\);/, "the server renders the default market chosen");
});

// 19 Dec 2026 (the homepage's blocking time): the panels are rendered on the server and reach the
// client island as finished elements, so its picks and its redraw after hydration never rebuild them.
test("the panels: rendered on the server, handed to the island as slots", () => {
  assert.doesNotMatch(code(`${DIR}/YourMarketPanel.tsx`), /^"use client"/);
  const section = code(`${DIR}/YourMarketSection.tsx`);
  assert.match(section, /desk: <YourMarketPanel market=\{m\} \/>, phone: <YourMarketPanel market=\{m\} phone \/>/);
  assert.match(section, /<YourMarket markets=\{slots\} groups=\{groups\} first=\{first\} \/>/);
  for (const f of ["YourMarket.tsx", "MarketDesk.tsx", "MarketAccordion.tsx", "use-your-market.ts"]) {
    assert.doesNotMatch(code(`${DIR}/${f}`), /YourMarketPanel\b(?! \()|from "\.\/YourMarketPanel"/, f);
  }
  assert.match(code(`${DIR}/MarketAccordion.tsx`), /<div className="ym-acc-inner">\s*\{m\.phone\}/);
});

test("analytics: the view once, picks, the industry link and the work links", () => {
  const hook = code(`${DIR}/use-your-market.ts`);
  assert.match(hook, /track\("home_market_view", \{ market: current\.current, source: source\.current \}\)/);
  assert.match(hook, /watch\.disconnect\(\);\s*track\("home_market_view"/, "once");
  assert.match(hook, /track\("home_market_pick", \{ market: slug \}\)/);
  // The panel is rendered on the server; its two tracked links are small client components.
  const panel = code(`${DIR}/YourMarketPanel.tsx`);
  const links = code(`${DIR}/market-links.tsx`);
  assert.match(links, /track\("industry_link_click", \{ industry, from: "home" \}\)/);
  assert.match(links, /track\("home_market_work_click", \{ market, project \}\)/);
  assert.match(panel, /<MarketIndustryLink industry=\{market\.slug\}>/);
  assert.match(panel, /<MarketWorkLink market=\{market\.slug\} project=\{p\.slug\}>/);
  assert.match(panel, /sizes="96px" loading="lazy"/);
  assert.match(read("src/app/(site)/(home)/page.tsx"), /<YourMarketSection projects=\{indexProjects\} types=\{businessTypes\} \/>/);
});

// Owner review, 17 Dec 2026: above 1080px each sentence of the heading on its own line, still one h2.
test("the heading: one h2, each sentence a line of its own above 1080px, natural wrap on phones", () => {
  assert.equal(MARKET_COPY.headingLines.join(" "), MARKET_COPY.heading);
  const section = code(`${DIR}/YourMarketSection.tsx`);
  assert.match(section, /<h2 id=\{HEADING_ID\} className="ym-heading">\s*<span className="ym-heading-line">\{MARKET_COPY\.headingLines\[0\]\}<\/span> <span className="ym-heading-line">\{MARKET_COPY\.headingLines\[1\]\}<\/span>\s*<\/h2>/);
  assert.equal((section.match(/<h2\b/g) || []).length, 1);
  const css = read(`${DIR}/your-market.css`);
  assert.match(css, /\.ym-heading-line \{\s*display: block;/);
  assert.match(css, /@media \(max-width: 1080px\) \{[\s\S]*\.ym-heading-line \{\s*display: inline;/);
});

// Owner decision, 19 Dec 2026: the View cursor (an 80px circle) is only for image cards whose image is
// at least 200px wide where it shows. The 96 by 72 work thumbnails take the link cursor state, and
// their name turns Gunmetal on hover with no image scale.
test("work links: the link cursor, never View, the name to Gunmetal and no image scale", () => {
  const panel = code(`${DIR}/YourMarketPanel.tsx`);
  const links = code(`${DIR}/market-links.tsx`);
  const link = links.match(/<IntentLink[^>]*className="ym-work-link"[^>]*>/)?.[0] ?? "";
  assert.ok(link, "the work link is in the panel");
  assert.match(link, /data-cursor="link"/);
  assert.match(panel, /<MarketWorkLink /);
  assert.doesNotMatch(panel + links, /data-cursor="view"/);
  const css = read(`${DIR}/your-market.css`);
  assert.match(css, /\.ym-work-link:hover \.ym-work-name\s*\{\s*color: var\(--text-secondary\)/);
  assert.match(css, /\.ym-work-name\s*\{[^}]*transition: color 0\.3s/);
  assert.doesNotMatch(css, /\.ym-(thumb|work-link)[^{]*\{[^}]*scale/);
});

// Owner approved, 19 Dec 2026: text only cards take the link cursor too. The Related thinking cards
// (service, sub page and industry pages) carry no image, so View does not fit them.
test("Related thinking: text only cards, the link cursor, never View", () => {
  const cards = code("src/components/services/RelatedThinking.tsx");
  assert.doesNotMatch(cards, /<Image|next\/image/, "the cards stay text only");
  const link = cards.match(/<IntentLink[\s\S]*?>/)?.[0] ?? "";
  assert.match(link, /className="ins-card svcd-thinking-card[^"]*"/);
  assert.match(link, /data-cursor="link"/);
  assert.doesNotMatch(cards, /data-cursor="view"/);
});
