# HOUSE OF SINGH STUDIOS — DEFINITIVE UI/UX DESIGN SYSTEM
# Version 2.1 | Evolved from editorial minimalism toward confident interactive editorial
# Updated 2026-10-30 from the code: page map, header, homepage, Work, Packages, design exceptions, protected list.
# This document governs all design and development decisions across the entire site.

---

## DESIGN PHILOSOPHY

The site operates at the intersection of editorial calm and interactive confidence. Every page should feel like a luxury magazine that responds to your touch. The aesthetic is typographically driven, spatially generous, and interaction rich without being performative.

Three governing principles:

1. CONTENT AS EXPERIENCE — The content does not sit on the page. It arrives. Every heading, image, and section enters the viewport with intention. The scroll is the narrative device.

2. QUIET UNTIL ENGAGED — Elements are restrained at rest but responsive on interaction. A row is a simple line of text until you hover it and the background shifts, the spacing breathes, the description reveals. The site rewards attention without demanding it.

3. CONTINUOUS FLOW — The page is one long story, not disconnected sections. Sections flow into each other through shared rhythm, consistent dividers, and progressive revelation. Hard visual breaks (dark sections) are used sparingly and only at narrative turning points.

---

## NON-NEGOTIABLE FOUNDATIONS

These never change. They are the identity of House of Singh.

### Color Palette

| Token              | Name           | Hex       | Usage                                              |
|--------------------|----------------|-----------|-----------------------------------------------------|
| --bg               | Silver Mist    | #F7F6F5   | Page background, lightest surface                   |
| --bg-shift         | Cloudy White   | #E5E3E0   | Alternate sections, hover states, cards              |
| --text-primary     | Obsidian Black | #22211F   | Headlines, primary text, dark section backgrounds   |
| --text-secondary   | Gunmetal Gray  | #5C5B58   | Body text, descriptions                             |
| --text-muted       | Marble Ash     | #A9A6A2   | Hairlines, borders, dividers, decorative shapes; text on dark backgrounds |
| --text-label       | Accessible Ash | #716F6C   | Small text on light backgrounds: labels, metadata, numbers, back links (4.64:1 on Silver Mist) |
| --border           | Cloudy White   | #E5E3E0   | Dividers, borders, structural lines                 |
| --error            | Oxide          | #7A4136   | Form and tool error text only, through .form-error (7.4:1 on Silver Mist, 6.2:1 on Cloudy White) |

No saturated colors. No gradients. No neon. The entire visual language operates in warm neutrals.

Oxide (decided 1 Nov 2026): the one error colour, a muted warm brick that sits with the neutrals. Every form
and tool error (contact, careers, newsletter, Project Planner, Brand Pulse) uses the shared .form-error style:
13px Inter, line height 1.5, Oxide, 8px above (.form-error--lead for a message that opens a form). The written
message always shows next to its field or button; colour is never the only signal. Oxide is for nothing else.

Overlays: --overlay-3, -8, -15, -28, -42, -50 and -60 are #1A1A1A at those strengths, for soft hairlines, tints and scrims (28 and 42: the homepage hero's Pause button at rest and on hover).

Accessible Ash (decided 30 Oct 2026): every small text element on a light background uses --text-label,
never Marble Ash: editorial labels, metadata lines, numbers, tags, back links, share labels, placeholders.
Marble Ash stays for non text uses (hairlines, borders, dividers, decorative shapes) and for text on dark
backgrounds, where it passes (6.6:1 on Obsidian). On Cloudy White panels (#E5E3E0) Accessible Ash
is only 3.91:1, so small text there uses Gunmetal (5.3:1): the panel carries .surface-cloudy, which
sets --text-label to Gunmetal for everything inside it. The same holds while a hover ground shows (since 22 Nov 2026): the next project row and the About process steps (.row-bleed), the service deliverables and accordion rows, the About network cards and the Approach rows (.row-bleed) set --text-label to Gunmetal on hover (globals.css), as the homepage What we do row does. Dark section labels in Silver Mist at reduced opacity
stay at 65 percent or more. Hovers that darken a label go from Accessible Ash to Obsidian.

### Typography

Font: Inter (--sans). Everywhere. No exceptions.
Weights: 400 (regular) and 500 (medium) only.
Headlines: Tight negative letter-spacing (-0.02em to -0.03em). This is the editorial signature.
Body: 1.6 line height. Max width 680px.
Labels: 11px, uppercase, letter-spacing 0.1em to 0.12em, --text-label color (--text-muted on dark backgrounds).

### Spacing

8px base grid. Section padding uses clamp() for responsive scaling.
Page horizontal padding: var(--page-px) = max(40px, 8vw).
Generous whitespace is non-negotiable. When in doubt, add more space.

### Anti-Patterns

Zero border-radius. Zero box-shadow. Zero gradients. Zero colored accent buttons.
Zero serif fonts. Zero animation libraries. Zero generic component defaults.
Left-aligned by default. Maximum 2 font weights per page.

Known exceptions, as built:
- Box shadow: one, deliberate. Form fields show keyboard focus as a 2px Obsidian bottom rule; the second pixel is an inset shadow so the field keeps its size (globals.css, contact-input focus-visible, shared by the contact form, the Project Planner and Brand Pulse; careers.css for the careers form; article.css for the article newsletter field). No other shadow is allowed.
- Font weights: only 400 and 500 are loaded (src/app/fonts.ts, shared by the root layout and the error page), so only those render.
- Colour: Canada red #D52B1E, for one element only: the 11 point maple leaf before "Proudly Canadian owned and operated." in the closing crest section (src/components/layout/FooterReveal.tsx), 12px, decorative (aria-hidden). Nowhere else: no buttons, accents, borders or text. The line itself stays on the page only, never in metadata, structured data or llms.txt.

---

## EVOLVED INTERACTION SYSTEM

Inspired by Dash Digital's interaction philosophy, adapted to our editorial language.

### Layer 1: Navigation

Philosophy: Minimal. The nav should almost disappear. Content is king.

AS BUILT (src/components/layout/Header.tsx, MenuDrawer.tsx, TorontoTime.tsx; scroll rules in src/lib/header-scroll.ts):
- One fixed bar on --bg, at every width and scroll position: 72px above 1080px, 56px at 1080px and below. The single token is --header-bar; pages that clear the header use it (the old --header-logo-top, --header-logo-height and --header-clearance are gone).
- Home link: the text "House of Singh Studios", never artwork, in the nav's own type: Inter 500, 11px, uppercase (written in normal case in the markup, capitals from CSS, so screen readers say the name naturally), 0.14em, Obsidian (the links are Gunmetal; that is the one difference). Its own text is its accessible name; view-transition-name site-logo. The same size at every width, on one line (about 180px wide), with at least 132px before the links and 100px before the menu button from 360px up, so no width rule. The owner keeps the master wordmark artwork outside the site. The crest no longer appears in the header; the file stays for the footer.
- A 1px --border line fades in under the bar after 20px of scroll (0.3s).
- Hides on the way down and shows on the way up: hides only past 400px and after more than 8px down since the last change of direction, shows after more than 8px up, translateY(-100%) over 0.35s cubic-bezier(0.23, 1, 0.32, 1) (the token --header-slide). Always shown at the top, while the drawer is open, and when keyboard focus moves into it. With reduced motion it never hides. Header.tsx sets html[data-header-hidden] while it is hidden, so --header-edge reads 0px instead of the bar height: anything that sits under the header and follows it uses --header-edge and --header-slide, never its own scroll logic.
- Above 1080px: five links (Services, Work, Approach, About, Insights; Approach took AI Lab's place in Dec 2026; one list in src/components/layout/site-links.ts, which the drawer shares and adds Contact to) with the underline wipe, 32px apart, then "Plan your project" to /start: .btn-primary at the nav's size (Obsidian, Silver Mist text), data-cursor="link", tracked as header_cta_click { location: "header" }. Contact is not in the desktop header.
- At 1080px and below: the menu button (aria-label "Open menu" / "Close menu", aria-expanded, aria-controls, 44px tap area) opens and closes the drawer, tracked as menu_open on opening. No "Plan your project" on phones. Its two lines (22px, 1.5px, Obsidian) morph into the close cross: opening, they slide to the middle (translateY 3.75px, 180ms) and then turn to 45 and minus 45 degrees (280ms, from 180ms); closing is the exact reverse. Reduced motion: the icon swaps at once. The header sits above the drawer and its scrim (z-index 130 over 121 and 120), so the button stays in place, visible and usable, while the drawer is open.
- The drawer: from the right, 85vw up to 420px, translateX(100%) to 0 over 0.55s, over a var(--overlay-50) scrim fading over 0.45s, its top under the header bar. No close X of its own: the morphing menu button is the one control. Six links (Services, Work, Approach, About, Insights, Contact), about 55px each, entering from 24px with a stagger from 0.16s, 50ms apart. Under them (since Dec 2026), a quieter second group, a nav named "More pages": Industries (only while showIndustrySection is true, as in the footer), Initiatives, Partners and Careers, from the same lists as the footer (DRAWER_MORE_LINKS, built from industriesLinks and COMPANY_LINKS in site-links.ts; nothing retyped); 32px below the main links with a hairline above, 15/22 at 400 in Gunmetal (Obsidian on hover), each 44px tall, no dividers between them, entering with the same stagger after the main links (their --i continues). Desktop, the header and the footer are unchanged. At the foot: "(Studio)" over "Toronto, Canada" and "(Local time)" over the live Toronto time (America/Toronto whatever the visitor's zone, shown after mount only, refreshed every 15s while open, the colon dimming every 2s).
- The drawer is a disclosure, not a dialog: a region named "Menu" that the menu button controls (aria-expanded, aria-controls) from outside it; role dialog with aria-modal would hide that button from screen readers. While open, everything else is inert (the rest of the header included, the menu button excepted), so the page behind cannot be reached by keyboard or screen reader, and it does not scroll (Lenis paused). Focus moves to the menu button, Tab wraps between it and all the drawer's links (the navs named "Site pages" and "More pages"), and focus returns to the button on close. It closes on the menu button, the scrim, Escape, a link, a swipe right of more than 60px, and when the window widens past 1080px. Reduced motion: a 0.3s fade, no slide or stagger. This closes health check F-10.
- Design exception, decided for the drawer: its links have no dividers between them, unlike the rest of the site's rows.
- Partners, Initiatives, Careers, Privacy and Terms are reached from the footer, not the header (and, at 1080px and below, all but Privacy and Terms from the drawer's second group). The footer's legal links read "Privacy policy", "Privacy choices" and "Terms" (sentence case; the legal pages' own wording is unchanged). Commons is linked from the About page and the Initiatives page instead.
- Footer: three columns of four links (Studio, Company, Start); from three live industry pages (INDUSTRY_SECTION_MIN, src/data/industry-index.ts) Studio gains "Industries" (/industries) after Services, five links (since 9 Dec 2026; checked at 320 and 390, where Studio and Company stay side by side, 136px and 171px wide, Company ending one row early). Below 768px the headings show, Studio and Company sit side by side, and Start follows with its links in two columns, row by row.

- Action names (owner decision, Nov 2026): the main action is "Plan your project" everywhere, in sentence case, to /start (a heading reads "Plan your project."); the second action is "Book a discovery call", in sentence case, to DISCOVERY_CALL_URL. Guard: tests/one-action-name.test.ts. Every other button and link label is in sentence case too ("Send my brief", "Try again", "Learn more"), never Title Case (22 Nov 2026; guard in tests/audit-pr1.test.ts). Since 23 Nov 2026 (site audit S-15) the guard holds a rule over all of src: every parenthesised editorial label ("(02) The challenge", "(Next step)") and every EditorialLabel text is in sentence case, a capital after the first word allowed only for a name (Brand Pulse, AI Lab, Studio Guide, House of Singh, Toronto, RGD and the like); missing page titles read "Project not found", "Service not found", "Post not found". Insights article titles are the exception by design: they use Title Case as the editorial headline style ("What a Brand Identity System Actually Includes (And Why a Logo Is Not Enough)"), written in Sanity, while every label, button and link stays in sentence case; the guard reads a parenthesis as a label only when it opens its string or text node, so a title is never flagged (a test pins it with title samples). The service and deliverable names in src/data/services.ts are names and keep their capitals; "(Studio Guide)" is a feature name (owner decision). The service page's second button reads "Plan your project" (owner decision, 23 Nov 2026), its link keeping the ?service= value.

NOT BUILT: the earlier "Menu +" overlay with a 48px bar, link counts ("Work 04") and a "Close" label was never shipped, and the full screen panel it replaced is gone. Do not rebuild either without the owner's approval.

### Layer 2: Page Transitions

CURRENT BEHAVIOR — View Transitions API with simple crossfade (0.4s).

EVOLVED BEHAVIOR:
- Keep the View Transitions API as the foundation
- Outgoing page: fade out + slight upward shift (-12px) over 0.3s
- Incoming page: fade in + slight downward origin (+16px) over 0.5s with 0.1s delay
- For project-to-case-study transitions: the project image or title should morph between pages using viewTransitionName (already partially implemented)
- Page transitions should feel like turning a page, not teleporting

WHY: Smooth page transitions are one of the highest-impact Awwwards criteria. They make the site feel like a native app, not a website.

IMPLEMENTATION: Update the View Transition keyframes in globals.css. No new libraries needed.

### Layer 3: Scroll Storytelling

CURRENT BEHAVIOR — css-reveal class triggers fade-up on viewport entry.

EVOLVED BEHAVIOR:
- Every section still uses scroll-triggered reveals but with MORE variety in how elements enter
- Standard reveal: opacity 0 + translateY(30px) → visible (the current pattern, keep it)
- Stagger reveal: Children of a section enter sequentially with 80-100ms delays between siblings
- Text reveal: Headlines use the TextReveal mask-up animation for major section headings
- Image reveal: Images use clip-path wipe (inset(0 100% 0 0) → inset(0)) for a curtain effect
- Counter reveal: Stats count up from 0 on viewport entry (already implemented)
- The scroll progress indicator (1px line at top) remains as a subtle orientation device

REVEAL TIMING:
- Stagger base delay: 80ms between siblings
- Reveal duration: 0.6s to 0.8s depending on element size
- Easing: cubic-bezier(0.23, 1, 0.32, 1) for all reveals
- Elements reveal once. Never re-animate.

WHY: Variety in entrance animations prevents the page from feeling monotonous. One single fade-up for everything gets boring after 3 sections. Different elements deserve different entrances.

AS BUILT (since 22 Nov 2026): one path in every browser, no scroll linked animation-timeline: view() (it reversed on the way back up and left content half faded on the first screen). An inline script in the root layout's head, src/app/layout.tsx (REVEAL_ARM_SCRIPT, src/lib/reveal.ts; it skips /studio; <html> carries suppressHydrationWarning for its two attributes), sets html[data-js] and html[data-reveal] before the page paints, only when JavaScript runs; ClientShell sets data-js on mount if it is missing (never data-reveal); the hidden starting states in globals.css ("The shared reveal") apply only under it, so a page without JavaScript shows everything at full strength. ScrollObserver adds .in-view once to every element in REVEAL_SELECTOR: at once for anything already on screen (any part of it), as it enters for the rest (its top a tenth of the screen in), and for elements added later (a MutationObserver); it never removes the class. If ScrollObserver has not started within 4s, the script disarms the page and everything shows. Reduced motion: nothing is hidden. Classes: .css-reveal, .scroll-reveal-up, .scroll-clip-reveal, .reveal-clip (curtain wipe; a fade up below 768px), .reveal-stagger-parent (children 80ms apart), .reveal-text, and the About and Insights cascades. Elements whose class string changes after render (React rewrites className) must carry their changing state in a data attribute instead, or the reveal is lost.

### Layer 4: Hover Interactions

CURRENT BEHAVIOR — Various hover effects across components.

EVOLVED BEHAVIOR — Standardize to a consistent interaction vocabulary:

ACCORDION ROWS (services, brands):
- Background: ::before pseudo with --bg-shift, opacity 0 → 1 over 0.5s, extends full bleed
- Title: letter-spacing loosens from -0.02em to +0.01em over 0.5s
- Metadata: color shifts from --text-muted to --text-secondary over 0.3s
- Description (if hover-reveal): max-height 0 → content over 0.6s, opacity 0 → 1
- Arrow: fades in with 0.15s delay, translateX(-4px) → 0

IMAGE CARDS (work grid, case studies, homepage featured):
- Image: scale(1.03) over 0.7s cubic-bezier(0.23, 1, 0.32, 1)
- Custom cursor: switches to VIEW state (80px frosted glass circle with "View" label)
- Title: colour shifts from Obsidian to Gunmetal over 0.3s (never opacity on text; since 23 Nov 2026, site audit S-18, guard tests/hover-colour.test.ts). Dark filled buttons outside the shared Button (Learn more on /services, Explore on /initiatives, the careers submit) take the primary button's light sweep, as a one colour background growing from the left over 0.4s. Opacity on hover only for decorative hover grounds (::before, ::after) and the work card's name to description swap; the /work Grid card's one line rises in by opacity and transform on hover (its colour stays Gunmetal; since Dec 2026).

TEXT LINKS:
- Underline wipe: scaleX(0) → scaleX(1) via ::after pseudo, transform-origin switches from right (rest) to left (hover)
- Standalone action links, the second shared style (recorded 22 Nov 2026): a link that must read as a link at rest, on its own line inside a panel, shows its 1px Obsidian underline at rest and wipes it out to the right on hover (scaleX(1) → scaleX(0), origin left at rest, right on hover, 0.3s). Used by the homepage What we do "<Service name> in detail" (wwd.css) and the Living Index invitation link, "Plan your project" (work-index.css, on /work and in the homepage Selected work). Every other text link uses the wipe in above.

BUTTONS:
- Primary: light sweep overlay via ::before translateX(-100% → 0) over 0.4s
- Secondary: dark fill sweep via ::before, text color inverts
- Magnetic hover: button follows cursor at 0.15 strength via translate3d

NAVIGATION LINKS:
- Same underline wipe as text links

### Layer 5: Section Composition

EVOLVED PATTERNS for how sections are structured:

NUMBERED SECTIONS:
- Major sections get a number label: "(01) Selected work", "(02) What we do", etc.
- The number is rendered as part of the editorial label, not as a decorative element
- Numbers create narrative progression and help the user orient within the page

SECTION ANNOUNCEMENTS:
- Each section begins with: editorial label (number + title) → section heading → optional supporting text → content
- This is consistent across all pages. The label-heading-content pattern is the signature structural rhythm.

DARK SECTIONS:
- Used sparingly. Maximum 2 per page (typically the argument/problem section and the CTA)
- --text-primary background, --bg text
- Creates narrative emphasis. "This is the important part."

DIVIDERS:
- 1px solid var(--border) between all major content blocks within a section
- Full-bleed dividers between sections
- Dividers are structural, not decorative. They create rhythm like bar lines in music.

ASYMMETRIC LAYOUTS:
- Default split for two-column sections: 55/45 or 60/40
- Never 50/50 unless both columns have identical content types
- The wider column contains the primary content (heading, description)
- The narrower column contains secondary content (steps, metadata, image)

### Layer 6: Image Presentation

EVOLVED APPROACH:

- Images are DOMINANT. They should be the largest visual element in any section that contains them.
- Minimum image height on desktop: 400px for inline images, 500px for hero/featured images. Exception: the /work image window, 400px to 590px, following each image's proportion
- Aspect ratios: 3:4 portrait for project cards, 4:3 landscape for case study heroes, 16:9 for full-width banners
- Images enter viewport with clip-path reveal: inset(0 100% 0 0) → inset(0 0 0 0) over 0.8s
- On hover (when image is a link): scale(1.03) zoom
- All images use Next.js Image component with proper sizes, alt, and priority attributes
- Sanity sources (since 23 Nov 2026, site audit S-03 and S-08; guard tests/image-sources.test.ts): every on-page Sanity image is built by imageSource in src/lib/sanity/image.ts, at least twice the width it is shown at and capped at 2400, fit max (never enlarged past the original), automatic format, the Studio crop kept. Caps: the case study hero, project cards, related rows and block images 2400 (CASE_IMAGE_WIDTH); Insights featured and article hero 2400, cards 1200, images in an article's text 1600; the homepage hero 2400, the What we do preview 900. Only the crops keep their own chain: share images (1200 by 630, never through next/image) and the square network photos (an 800 square crop, whose width, height and quality the loader then sets like any other). Insights frames crop with object-fit at the Studio hotspot (insightImagePosition, the homepage hero's rule; the centre without one). The sources themselves are the limit: every case study featured and homepage hero image is under 2880px wide today, so they stay soft on 2x screens until larger exports go into Studio.
- Served by Sanity's image CDN, never Vercel's /_next/image (since 28 Nov 2026; guard tests/image-loader.test.ts): the Hobby plan's 5,000 image transformations a month ran out and every image Vercel had not cached answered 402. next.config.ts sets images.loader "custom" with src/lib/sanity/image-loader.ts, which takes the cdn.sanity.io address and sets only the width next/image asks for (never past the builder's cap; a fixed height, the square network photos, scales with it) and the quality (75, the homepage hero 60), keeping the crop, fit and auto=format: Sanity compresses each image once, from the original, and picks AVIF, WebP or JPEG from the browser's Accept header (a new size comes as WebP until Sanity has encoded its AVIF). next/image keeps sizes, priority, lazy loading and the hero's preload; the root layout preconnects to cdn.sanity.io. Files in /public and any other host pass through unchanged (the About fallback, /images/studio/studio.jpg, is 2400px, about 440 KB). Share images (shareImageUrl), the JSON-LD and llms.txt never pass through next/image, so their addresses are unchanged. Sanity bandwidth now carries the site's images: watch it in sanity.io/manage (the Free plan has a monthly limit, and over it Sanity answers 402 too).
- Placeholder state (before real images): --bg-shift background, no text, no labels

### Layer 7: Loading and Empty States

- No spinning loaders anywhere
- Page loads: content enters via the staggered reveal system. The page appears to "build" itself.
- Form submissions: button text changes to "Sending..." with reduced opacity
- Empty content states: a quiet message in Accessible Ash (--text-label, the small text colour on light grounds; settled 23 Nov 2026, it was written as --text-muted, which fails as text there), no decorative elements: /insights ("No posts in this category yet."), /careers with no roles, the Initiatives work slot.
- Skeleton loading: not built (pages are static or ISR, so content arrives with the HTML). If ever needed: thin horizontal bars (8px height, --bg-shift fill, subtle pulse animation) in place of text blocks
- Without JavaScript (since 22 Nov 2026, homepage audit H-14; guard tests/needs-js.test.ts): nothing visible does nothing. Controls that only work with JavaScript carry .needs-js and stay hidden until the inline script in the root layout sets html[data-js] before the page paints (the menu button, Pause, the Living Index choice lists, the Proof index, the Start chips and their help line, Top, the Insights filters, the Brand Pulse and planner start buttons, Copy text on /partners, Copy link on articles, the careers Apply buttons), so nothing flashes with it. Controls that carry content are plain text until the page runs in the browser: the What we do row headings and phone words, and the Living Index choices (no underline or chevron without JavaScript). The contact, careers and article newsletter forms post to their route, which answers a plain post from the site with a written page (src/lib/no-script-page.ts), so nothing goes into a page address. The services and questions accordion (ServiceDetailAccordion, protected; owner approved, 22 Nov 2026) shows every answer without JavaScript, its triggers plain headings and no plus; its closed panels collapse only under html[data-js] (data-open, globals.css), and the buttons, inert and inline heights arrive once the page runs, so nothing flashes and layout shift stays 0. The questions, their order, their wording and the FAQPage JSON-LD are unchanged.
- The 404 (since 23 Nov 2026, site audit Step 1b; guard tests/not-found.test.ts): an address no route matches reaches the root src/app/not-found.tsx, which Next.js builds as /_not-found and answers with a 404 status as real HTML: the site shell (src/components/layout/SiteShell.tsx, shared with (site)/layout.tsx), so the header, the arming script in the head, the copy and the footer read in full without JavaScript. Title "Page not found", noindex, follow, no canonical. There is no catch-all route: it would turn every unknown address into a notFound() call. notFound() from a site page (a missing case study, article, initiative, service or archive page, and /initiatives/foundry on purpose) uses (site)/not-found.tsx, with the same copy (NotFoundContent) and metadata: a correct 404 status and noindex, but Next.js 16 draws it in the browser only (vercel/next.js #99287, open in 16.4.6 and 16.5.0-canary.60). Owner decision, 23 Nov 2026: no proxy in front of the slug pages to change that; revisit when a Next.js release draws notFound() on the server.
- Errors: src/app/(site)/error.tsx shows "This page could not load right now." inside the site layout, with Try again, the homepage and /contact; src/app/global-error.tsx shows the same outside it. Both are noindex.

---

## PAGE-SPECIFIC INTERACTION MAPS

### Homepage
Flow, as built (src/app/(site)/(home)/page.tsx): Hero → (01) Selected work → (02) What we do → (03) Proof → (04) Start, then the footer. No Next page link on the homepage. The Testimonials carousel, the Proof counters (50+ projects, 12+ years, 8+ industries), "Two ways to start" (ToolBand) and the dark homepage call to action (CtaSection) are gone.

- Hero (src/components/homepage/HeroSection.tsx, a server component, with the client parts HeroInteractive, HeroImages, HeroCaption, HeroLine and HeroPause; styles in hero.css; words, timings and helpers in src/lib/homepage-hero.ts). Projects from getHeroProjects, the Studio "Homepage hero" fieldset. The H1 stays visually hidden (protected), then the label "(Brand identity studio, Toronto)".
  - Layout: above 1080px the hero fills the first screen under the header; the image runs from 46% of the width to the right edge, full height, and the text column holds the label (64px under the header), the value line and, at its foot, the caption (44px above the hero's bottom). At 1080px and below: the image first (full width, clamp(380px, 110vw, 620px) tall), the caption 12px under it, then the label and the value line.
  - Value line: "Brand identity, design and digital for growing businesses.", weight 500, -0.03em, three lines always reserved so no word length moves anything. Nothing in it is interactive, at any width (no list, no button, no plus). The visible line is aria-hidden; screen readers read the sentence once, with "businesses", from a visually hidden copy, and word changes are not announced.
  - The word follows the image, at every width: while a project's image shows, the word is that project's Studio "Field word" (heroWordFor in src/lib/homepage-hero.ts). The first image on the first pass shows "businesses"; once the rotation has looped, the first project shows its own word; a project without a field word shows "businesses" for its turn. A new word needs no code change: add a project with "Show in the homepage hero" on and a Field word set in Studio. The word sits on a marker band: Cloudy White behind the word, 3px wider each side, from 0.12em below the line's top to 0.02em above its bottom, with the full stop just outside it (the stop belongs to the word and leaves and arrives with its letters, so nothing already on the page moves). At 1080px and below the word starts its own line, kept whole, so no word length moves the lines above it: layout shift from a word change is 0 there (measured at 320, 360, 390, 768 and 1080). Above 1080px a short word ends line two and a longer one starts line three, as before; each word arrives in a box of its own (keyed by the change, with the space before it), so nothing already on the page moves and the layout shift is 0 there too (measured at 1081, 1280 and 1440; the line is pixel identical in screenshots of every word, since 22 Nov 2026). A change: as the old image starts to fade, the band wipes away to the right while the letters rise out (240ms, 12ms apart); then, as the new image fades in, the letters rise in (600ms, 25ms apart) while the band wipes in from the left (700ms).
  - One clock: the images, one per project (its first hero image, in hero order), hold 5s each, the first included, at every width, and crossfade over 1.2s (1.4s at 1080px and below); the word changes with them. A 2px progress line along the image's foot is the clock. When it ends, the rotation moves on only once the next image has loaded and decoded: a late image holds the current image, its word and its caption (the line stays full) until it is ready, then they change together and the line starts again; a broken image never stalls it. Pause, a pointer, keyboard focus or a finger on the image hold the image and its word together, a late image included.
  - Links: the whole image and "View project" go to the project on screen (/work/slug); the image takes the site cursor's View state. Both are named "View project: <Hero name>" (VIEW_PROJECT and heroLinkTopic, src/lib/homepage-hero.ts): the visible words first, the name as sr-only text, no aria-label (WCAG 2.5.3); the image link has no visible words, so its slides are aria-hidden and it carries the same sr-only text.
  - Pause: a small button over the image, bottom right, because anything that moves on its own for more than five seconds needs one (WCAG 2.2.2). It stops the images and the word, so it is named "Pause the animation" / "Play the animation", its name switching with its icon (pause bars / play triangle) and no aria-pressed (a changing name and a pressed state together read as a contradiction; changed 22 Nov 2026). Each press sends hero_pause_toggle { state }. Shown only when something moves (two projects or more, motion allowed).
  - Reduced motion: nothing moves: the first image only, "businesses" on its band, no entrance, no Pause.
  - Caption: the project's hero name, its hero line (desktop only) and "View project". Intended: no Client or Exploration tag in the hero; the case study page carries it.
  - Images: next/image at quality 60 through the Sanity loader (Layer 6), compressed once by Sanity's CDN from the original with the Studio crop (at most 2400px wide), AVIF or WebP by the browser's Accept header; the hotspot as object-position; sizes "(max-width: 1080px) 100vw, 54vw"; the first image preloaded with high fetch priority (it is the LCP element), the rest lazy. "Contain" images sit inside the frame on Cloudy White.
  - With no hero projects: the text column only, beside an empty Cloudy White column (no image column on phones); nothing moves and there is no Pause.
  - Not read: the Studio "Field". It stays filled in Studio for later use; getHeroProjects does not query it (since 22 Nov 2026).
  - Analytics: hero_project_click { project, source: image or caption }, hero_pause_toggle { state }.
- (01) Selected work (src/components/homepage/SelectedWorkSection.tsx, server; the client island src/components/work/index/HomeWorkIndex.tsx with home-work.css): a short Living Index, the /work parts in a "home" mode (rows, lists and window shared through index-shared.ts; the six for each choice from homeOrders, rows numbered by homeRows, the closing link from homeAllWorkLink, all in src/lib/work-index.ts; data from getIndexProjects).
  - The section is named by its h2 (aria-labelledby, id selected-work-heading). Header row on the 12 column grid: the label "(01) Selected work" on 1 to 2; on 3 to 12 the h2 "See our work for [your kind of business]" (no full stop, since Dec 2026; Inter 500, 46px, -0.03em, Gunmetal, the choice Obsidian; 32px at 1080px and below; at 768px and below the choice starts its own line, "See our work for" / "<choice>", never broken, at min(32px, the column width over 10.3em), line height 1.25, in the short words, as on /work), its one choice built as on /work (the shared Choice: one continuous 2px underline under the chevron, role button, aria-expanded and aria-controls, Enter, Space, Escape). No discipline choice.
  - The list it opens: All work, the five business types with counts and up to three thumbnails across the whole portfolio (zero count options disabled), then "Something else? Tell us about yours" to /start. Thumbnails load only once the list has first opened.
  - Six rows from homeSelection: with no choice, the projects with Show on Homepage on, by Homepage order (fewer than six when fewer are featured); with a choice, every match from the whole portfolio first, then the curated ones fill to six. Numbers 01 to 06 in the order shown (the frame code follows), names 44px h3 links with the project's one view transition name (the hero names none). Each home row is the number, the name and the meta line only: no thumbnail strip (none of its images load), 20px above and below, 6px between the name and the meta line, and no year on the meta line, only the type label for non client work in its place on the right (since Dec 2026; /work keeps its strips, and since Dec 2026 its rows have no year either). With a choice: the matches (Obsidian), the question row with Plan your project (and, when industry pages exist for that business type, the (Your market) links, as on /work), then the label "More from the studio" and the rest in Accessible Ash.
  - The choice is page state only: the address never changes. It carries forward through the closing row under the grid (hairline above), which holds only the link on the right: "All work (08)", or "All work for food and drink (03)" to /work?for=food-and-drink. The "Studio exploration" labels on rows and in the window stay.
  - Window and phones as on /work (sticky window, under the header and following it at 1080px and below, the row at its edge shown), except that the home window's caption has no frame code or counter ("04B", "02 / 03"): it starts at the name (WorkWindow codes={false}). Phones lose the strips and take the tighter rows too.
  - Performance: the hero image stays the LCP. Nothing here is priority or preloaded; the window image renders only after intent (a pointer or focus in the section, or the window scrolling into view once the page has loaded), and the home items carry no blurred placeholders, to keep the first download small. The page source carries the h2 and the six h3 links in the default order. No css-reveal on the rows; the section itself reveals.
- (02) What we do (src/components/homepage/what-we-do: WhatWeDoSection, a server component, with the client island WhatWeDo, WwdField, WwdRows and WwdPhoneWords; wwd.css; rules in src/lib/what-we-do.ts; approved on the canvas, desktop WWDSideBySide, phone WWDPhoneM1). It replaced The Argument and the Capabilities rows.
  - Content: every word from src/data/services.ts (number, name, tagline, description, deliverables as the disciplines: 9, 6, 8, 7). Every count is derived, including the heading number written as a word: "Four services. Thirty disciplines. One studio." (wwdHeading). The real work behind a discipline comes from the Studio "What we do" fieldset (getWhatWeDoWork); without it the word is plain text.
  - Desktop (above 1080px): the label over a full width h2 (48/56, -0.03em, 20px under the label; on one line, white-space nowrap, from 1280px up, two balanced lines between 1081 and 1279px) and, 16px lower, "Everything we make is built to work as one system, from the strategy to the last business card." (16/24 Gunmetal). 72px lower the keyword field and the service rows sit side by side, so a row and the words it lights are always on one screen; both start at the same top. At 1440 by 900 the heading, the whole field and all four rows with the first open fit at once (label to last row about 762px).
  - The keyword field: columns 1 to 7 with 56px right padding, sticky at --header-edge plus 32px and moving with --header-slide; 25/32, -0.02em, max 1100px. All thirty disciplines interleaved (interleave), a "/" at weight 400 in Accessible Ash in a 0.9em cell only between words on the same line (each term a nowrap flex item with its slash in front, the list pulled left one cell inside an overflow hidden frame). A word with work links to /work/<slug> with a 1px Marble Ash underline (0.16em offset); hover or focus swaps it for the hero's marker band (Cloudy White, 3px wider each side, from 0.14em below the line top, 0.9em tall, wiping in from the left over 0.4s), plus a 2px Obsidian focus outline. Pointing at a word shows a decorative 300 by 220 preview that never covers the word or its line (placePreview): its bottom left corner (the caption included) 24px right of the pointer and 24px above it, and never below the top of the word's line; mirrored to the left of the pointer when it would leave the viewport on the right, and placed below the pointer's line when it would rise above the header's edge; with "<Discipline> for <Client>" and the service name under it; next/image at sizes 300px, never priority, loaded only after the pointer first enters the field.
  - The rows: columns 8 to 12. An h3 holding a button (aria-expanded, aria-controls), padding 24px 0, the number (11px label, 24px wide), 16px, the name (25/32), then the count (two digits) and a 12px plus that turns into a minus (0.4s) on the right. The first open; one at a time. The panel (grid rows 0fr to 1fr over 0.6s; closed panels inert; without JavaScript every panel is open and nothing is inert: they collapse only under html[data-js], which the inline script in the root layout sets before the page paints, and inert is added only once the page runs in the browser, so nothing flashes or shifts), indented 40px to line up with the name: the tagline (20/28), the description (14/20 Gunmetal) 12px under it, "<Service name> in detail" to /services/<slug> 20px under that, 32px bottom padding. No "What it includes" list on desktop: the lit words in the field show the disciplines.
  - Lighting (a mouse, or keyboard focus; the rules in wwdLight, src/lib/what-we-do.ts; approved on the canvas as WWDLightShared): while nothing is pointed at, the open row keeps its disciplines Obsidian in the field and turns the rest Accessible Ash, by colour only (no bands at rest, and the open row has no ground). The row pointed at or focused takes a Cloudy White ground, 16px wider than its text on each side, fading in over 0.5s with the site easing (while it shows, the row's small text, the 11px number, turns Gunmetal with it, the .surface-cloudy rule), and its name loosens from -0.025em to -0.01em (0.5s ease); in the field, each of its disciplines takes the marker band (Cloudy White, background-position 0 0.14em, 0.9em tall, 3px wider each side, box-decoration-break clone, on the word's inner span .wwd-ink so it never fights a linked word's underline or hover band), wiping in from the left over 0.45s, 12ms apart in reading order, while the other words turn Accessible Ash. Leaving the rows (after 150ms) wipes the bands out and returns to the open row's colour only state; with every row closed, every word is Obsidian. Pointing at a field word keeps its own band and preview and turns the other services' names Accessible Ash. Reduced motion: the ground and bands appear at once, no stagger. Desktop only; phones unchanged.
  - Phone (1080px and below, minor third): heading 32/40, "Everything we make is built to work as one system.", no keyword field, the same rows (72px minimum, first open). An open row shows the tagline, the service's own disciplines as the slash field (20/32), every word a button (aria-expanded, aria-controls; underlined when it has work), then the detail link. A tap marks the word with the band and opens a card under the field (0.45s, one at a time, tap again or Close, a 44px target): the name, the description and, with work, "See it in <Client>". No images on phones.
  - Reduced motion: no stagger, the band at once, no height animation, no preview motion.
  - Analytics: home_wwd_service_open { service }, home_wwd_word_click { discipline, has_work, layout }, home_service_click { service } on the detail links. No hover events.
- (03) Proof, "What every client can count on." (src/components/homepage/proof: ProofSection, a server component, with the client island ProofLight; proof.css; promises, copy and rules in src/lib/proof.ts; approved on the canvas, desktop ProofScrollLit, phone ProofScrollLitPhone). It replaced the Testimonials carousel and the Proof counters.
  - Content: four chapters in order, each a label, a promise (h3) and one client quote: 01 Understanding "We learn your business before we design for it. The strategy is agreed with you first." (Siddhartha Sharma), 02 Time "First concepts within two weeks. A reply within one business day." (Lovejot), 03 Effort "Two revision rounds included. The thinking happens before the drawing." (Keval), 04 People "One senior contact, from the first call to the final file." (Yanina). The promises live in code and are true on every project: never add numbers, statistics, prices or an exit or refund line. Each quote is the testimonial's excerpt with its key phrase on the marker band, captioned "Name, Role"; the testimonials come from Sanity, with the coded TESTIMONIALS as the fallback per promise (see SANITY).
  - Structure: section aria-labelledby the h2; an ol of chapters, each an h3 then a figure with blockquote and figcaption; the key phrase a span with the band. The server renders 01 lit and the rest at rest, the island's first state, so nothing flashes and all of it reads without JavaScript.
  - The light (both widths): one chapter lit at a time, 01 first. Lit: promise, quote and name Obsidian, and the key phrase's Cloudy White band wiping in from the left (background-position 0 0.14em, size 0% to 100% by 0.9em, 0.7s with a 0.12s delay, 3px wider each side, box-decoration-break clone; the band is a one colour background image so it can wipe). At rest: Accessible Ash, colour only, never opacity, band at 0%. Colour 0.5s; the desktop promise loosens from -0.025em to -0.02em when lit. Scroll decides: the last chapter whose top has crossed 55% of the viewport (IntersectionObserver, root margin 0 0 -45% 0, no scroll listeners); the list gets measured bottom space only if the last chapter could not reach the line.
  - Desktop (above 1080px): 12 columns, 160px vertical padding. Columns 1 to 4 sticky at --header-edge plus 48px, moving with --header-slide: the label, the h2 (48/56, -0.03em, balance), and 48px lower the index (ol "Our promises", max 240px): buttons with the number (11px, Accessible Ash) over the name (16/24, 500), padding 12px 0 12px 20px, a 2px Obsidian bar on the left (scaleY from the top, 0.5s) and aria-current="step" for the lit one. A click scrolls its chapter to 30% down the viewport (never under the header; Lenis when it runs, instant with reduced motion); keyboard focus on a button lights its chapter (2px Obsidian outline, 2px offset). Columns 6 to 12 the chapters: hairline above, 40px padding, at least 420px tall; promise 31/40; the figure 40px lower, max 520px, quote 20/28, caption 14px under it. Pointing at a chapter (a mouse, above 1080px) lights it until the pointer leaves the list. No per chapter label: the index carries the names.
  - Phone (1080px and below): one column, 96px vertical padding, no index; h2 32/40 16px under the label; chapters with a hairline, 24px padding, at least 360px tall, the label "01  Understanding" (11px, following the light), promise 24/32, quote 16/24, caption 10px under it. Scroll only. A zero height sticky shell at the section's top (at --header-edge, moving with --header-slide, z-index 20, under the header and the drawer) holds the compact bar on Silver Mist: "(03) Proof" and the count "02 / 04", the title at 20/28, and four 2px segments (Obsidian up to the lit chapter). It fades in and drops 8px over 0.4s once the h2 has scrolled under the header (IntersectionObserver on the h2), hides when it comes back, and leaves with the section (the section clips it). Decorative: aria-hidden, nothing focusable.
  - Reduced motion: every chapter Obsidian with its band, no transitions, letter-spacing -0.02em; the index bar, the segments and the compact bar update at once.
  - Analytics: proof_index_click { promise } on desktop index clicks only. No images, no new dependencies.
- (04) Start, "Tell us about your business. We come to the call prepared." (src/components/homepage/start: StartSection, a server component, with the client island StartSheet; start.css; copy and rules in src/lib/home-start.ts; approved on the canvas, desktop HomeStart2, phone HomeStart2Phone). It closes the homepage and replaced "Two ways to start" and the dark call to action.
  - Content: the label "(04) Start", the h2, and "Five quick questions, then pick a time. A 30 minute call with the studio. No pitch, no obligation." ("Five" is the planner's own question count, stepCount, written as a word; "30" is DISCOVERY_CALL_MINUTES in src/lib/constants/booking.ts). Door links under a hairline: "Not sure what needs work? Take the Brand Pulse. One minute, free." (/brand-pulse?from=home_start) and "Rather skip the questions? Book a discovery call." (DISCOVERY_CALL_URL, tracked by the site wide discovery_call_click listener). No prices.
  - The call brief (a Silver Mist sheet): "Your call brief" and the count ("0 of 5"), "Started <day> <Month> <year>" in Toronto time (written after mount only), a "Business" row when a business type was chosen in (01) Selected work (page state shared through src/lib/home-choice.ts, never the address), question 01 in the planner's own words (NEEDS) with every one of its options as chips, in its order and words (SERVICE_IDS and SERVICE_LABELS: Brand identity or rebrand, Website, Photography, Video, Packaging design, Positioning or brand strategy, I need help defining the work), the later questions as labels by the planner's short names (TOLD_QUESTIONS: Starting point, Success looks like, Priorities, Timing; Priorities is skipped and the count reads "of 4" when the visitor is unsure, as in the planner), "Then / Choose a time for your call." (ACTIONS.book), the full width "Plan your project" button, and the planner's CALL.line under it. Nothing is retyped from the planner.
  - Chips: the planner's own rule (toggleMulti in src/lib/project-planner/engine.ts, shared): up to three (aria-pressed), and "I need help defining the work" stands alone (choosing it clears the others, choosing another clears it); a fourth tap does nothing; at rest a Marble Ash border, chosen Obsidian with Silver Mist text, hover border Obsidian, 44px tall, 0.3s. Any chip makes the count "1 of 5" and turns "02 Starting point" Obsidian; an aria-live polite line says what changed ("Brand identity or rebrand, Website added. 1 of 5 answered."). "Plan your project" goes to /start?service=identity,website&begin=1&from=home_start (the planner's ids; the planner opens with them chosen, on question 02), or /start?begin=1&from=home_start with none. from=home_start is the site's placement convention for links within the site (parsePlacement in src/lib/project-planner/start-links.ts and src/lib/brand-pulse/entry.ts): a brief or a Brand Pulse result started here records attribution.entryPlacement "home_start" (tests/home-start-attribution.test.ts). src/lib/lead-source.ts, the session's first page, is unchanged. The discovery call link carries nothing. The planner has no business type question, so the Selected work choice is not passed on.
  - Desktop (above 1080px): Obsidian, 160px top and 140px bottom padding, 12 columns. Columns 1 to 5: the label (Marble Ash), the h2 (52px, -0.035em, line height 1.08, Silver Mist) 28px under it, the line (16/1.6 Marble Ash, max 420px) 24px lower, the door links 72px lower (hairline in Gunmetal above, 15px, Marble Ash, links Silver Mist with a 1px Marble Ash underline). Columns 7 to 12: the sheet, 36px padding. The button: full width, 56px, the site's primary button and its sweep, 14px 500.
  - Phone (1080px and below): one column, 72px top and 80px bottom padding, h2 34px, line 15px, the sheet next (24px padding, 8px wider than the text each side), then the door links 40px lower.
  - Motion: once, when the sheet first comes into view (IntersectionObserver on its unclipped wrapper), the sheet wipes open from the top (clip-path inset 0 0 100% 0 to 0, 0.8s, cubic-bezier(0.77, 0, 0.175, 1), 0.2s delay), then its hairlines draw from the left (scaleX, 0.6s, the site easing, 80ms apart). Armed only in the browser, so without JavaScript the sheet simply shows. Reduced motion: no wipe, no draw.
  - Analytics: home_start_chip { service, selected }, home_start_plan_click { services_count }.
- About Preview and Brands sections no longer exist.

### Work Page (the Grid and the Living Index)
As built (src/app/(site)/work/page.tsx, server; the client island in src/components/work/index: WorkViews (the island: the view, the sentence, the lists, the order and the status line), WorkViewSwitch, WorkGrid, WorkCard, use-card-flip.ts, work-grid.css (the Grid), WorkIndex, WorkRows, WorkWindow, use-work-window.ts (the Index), WorkInvite (the invitation row and the Studio Associates tier's head, shared), WorkSentence, WorkChoicePanel, work-index.css; words and rules in src/lib/work-index.ts; data from getIndexProjects). Two views since Dec 2026 (owner approved on the canvas; it replaced "No grid, list or switch"): the Grid is the default, the Living Index the second.
- The views (guard tests/work-grid.test.ts): ?view=index selects the Index (parseWorkView); the Grid, the default, is never written to the address. workHref(choice, view) writes ?for=, ?in= and view=index with router.replace (scroll false): a new choice keeps the view, a new view keeps the choice; the view is never part of the choice (parseWorkParams, and the homepage, never see it). Canonical /work for every address; not in the sitemap. The switch, on the right of the "Work (10)" line: a group named "View" with two text buttons, "Grid" then "Index" (11px uppercase label, the chosen one Obsidian with a 1px underline, the other Accessible Ash, aria-pressed on each; 44px tap areas at 1080px and below; .needs-js). Without JavaScript the page is the Grid, every project an h3 link in the page source in the default order, each with its first image only (the Suspense fallback). A link to the Index (?view=index) never flashes the Grid: an inline script before the fallback sets html[data-work-view="index"] and the fallback's Grid is hidden (visibility, its space kept) until the Index takes its place in the browser (layout shift 0, measured at 390 and 1440). Only one view renders at a time, so each project's one view transition name (project-<slug>) is in the DOM once. Analytics: work_view_switch { view } on each switch press, work_project_click { project, view } on every project link in either view (never from the homepage rows). No hover events.
- The Grid (WorkGrid, WorkCard): the same order as the Index (matches, the invitation row, "Other work" and the rest, then the Studio Associates tier); nothing hidden; the aria-live status in both views. Above 768px two columns, 32px column gap, 48px row gap; 768px and below one column, 40px apart. A card: the image in a fixed frame (16:9 above 768px, 4:3 at 768px and below, so nothing ever shifts; object-fit cover at the hotspot, Cloudy White while loading), then 14px lower one row: the name as the h3 link (25/32, 500, -0.02em; 22/28 at 768px and below) carrying project-<slug>, and on the right, for non client work only, its type label always shown in the Index window's words ("Studio exploration", "Parallel", "Commons", "Studio Associate"; 11px label, Accessible Ash). The whole card is the link (the h3 link's ::after), with the cursor's View state. No number, year or hairline. Under the name, 4px lower, the one line (13/20 Gunmetal, one line with an ellipsis): the Studio "Grid line" when set, else "<Business type>. <the first three deliverables, comma separated, sentence case>." (gridCardLine; a deliverable's first letter is lowered only when its second is lower case, so names such as TEDx keep their capitals). With a mouse above 768px it is hidden at rest (opacity 0, 6px down, its space kept) and rises in on hover over 0.4s with the site easing, and shows with keyboard focus; at 768px and below and on touch screens it always shows and may wrap to two lines. Other work, while a choice is made: the name in Accessible Ash and the image at 45 percent, both full while hovered. The Grid enters by moving only (no fade), so its first image paints at once.
- The flip (use-card-flip.ts, one card at a time): a mouse on a card (hover: hover) flips its index images (six at most, never website mockups) in order every 700ms, looping, as hard cuts, with the image at scale 1.03 over 0.7s, the name to Gunmetal and loosening from -0.02em to -0.01em (0.5s ease), and a 2px progress line along the image's foot (Silver Mist at 35 percent, a Silver Mist fill growing over each 700ms). Leaving returns to the first image at once. Keyboard focus plays one round, then holds on the first image. Single image projects: no flip, no line. Touch screens: no flip, first image only. Reduced motion: no flip, scale or line, and the one line shows without moving. Only the first image per card loads with the page; the rest mount only once the pointer (or focus) has first entered that card, and a flip waits until the next image has loaded and decoded, so a frame is never blank. The first row's two images load eagerly, the very first preloaded with high fetch priority (the page's likely largest paint); every other card image is lazy; sizes "(max-width: 768px) 100vw, 45vw", through the Sanity loader. Only the first image has alt text; flip images are decorative.
- Top: the label "Work (10)" (the count of studio work) with the view switch on its right, a visually hidden H1 "Work: brand identity, packaging, websites and photography by House of Singh Studios, Toronto", then the sentence "Work for [your kind of business] in [every discipline]" (no comma or full stop, since Dec 2026; two lines, the break before "in") as the page's h2 (since 22 Nov 2026, so the outline runs H1, H2, then the project H3s; Inter 500, 76px, -0.04em, line height 1.08, Gunmetal; the choices Obsidian; 34px at 1080px and below). The choices read in each business type's short words ("food and drink", "fashion and jewellery", "beauty and fragrance", "home and lifestyle", "events"; the short field in BUSINESS_TYPES, used by sentenceWords only); the full words ("food and drink brands", "fashion and jewellery houses") stay in the status line and everywhere else (since 9 Dec 2026). At 768px and below a choice never breaks across lines (white-space nowrap) and the sentence breaks before each choice ("Work for" / "<choice>" / "in <choice>"), sized so the longest choice, "beauty and fragrance" with its chevron (about 10.2em in Inter 500 at -0.035em; "your kind of business" is 0.1em shorter), fits the text column at 320px with the 24px page padding: min(34px, the column width over 10.3em), -0.035em, line height 1.25 so a line's 2px underline never crowds the next, and a chevron that grows with the text (0.26em, its strokes 0.075em) (26.4px at 320, 30.3px at 360, 33.2px at 390; every business type and discipline checked at 320, 360 and 390). The sentence drives both views.
- The choices: span role="button" (a button cannot wrap across lines), aria-expanded and aria-controls, Enter and Space open, Escape closes and returns focus. One continuous 2px Obsidian underline (a bottom border, box-decoration-break clone) runs under the words and a CSS chevron glued to the last word; the chevron turns 180 degrees when open (0.4s) and drops 2px on hover. Choosing writes the chosen words into the sentence.
- The lists: one open at a time, opening by height (0.55s) and pushing the page down; a "Close" text button. Business: All work, the five business types, then "Something else? Tell us about yours" (Plan your project, /start). Discipline: Every discipline, Identity, Packaging, Websites, Photography. Rows 28px Inter 500 with a hairline above; on the right up to three 32px thumbnails and the count, combined with the other current choice. An option with no match is Accessible Ash, aria-disabled, and cannot be chosen. At 1080px and below: 48px rows, no thumbnails.
- The index (12 columns): the list on 1 to 6, the image window on 7 to 12. A row: the number hanging in the page margin (above the name on phones), the name as an h3 link (48px, -0.035em) carrying the project's one view transition name (project-<slug>), a strip of up to six index images 24px tall at their true proportions (decorative), then "Sector. Deliverables." in 12px Gunmetal and, for non client work, its type label on the right (no year since Dec 2026, owner approved). 24px padding, hairline above.
- Order: rankProjects. Matches first, then an invitation row (1px Obsidian rule, the business type's question, else the discipline's, and "Plan your project" to /start; with a business type chosen that has live industry pages, under it "(Your market)" and one "How we work with <linkPhrase>" link per industry, 12px apart, in the standalone action link style (the underline a one colour background image on the words, repeated on every line a long phrase wraps to, never a rule as wide as the box; since 9 Dec 2026), 44px blocks at 1080px and below; the server passes only { slug, linkPhrase, businessType } (industryLinks), picked by marketFor in src/lib/work-index.ts; each click sends industry_link_click { industry, from: "work" or "home" }), then an h2 "Other work" and the rest, names in Accessible Ash and strips at 30 percent. No match: "Nothing for that combination yet." and everything under Other work. Nothing is ever hidden. Rows that reorder carry no css-reveal; the page section enters once instead.
- Hover: the row pointed at (or focused) keeps Obsidian and loosens to -0.025em; every other name turns Accessible Ash (colour, never opacity).
- The image window: decorative (aria-hidden, no links, nothing focusable), sticky at 120px, 590px wide, object-fit cover at the hotspot, height clamp(400px, the image's proportion, 590px) easing over 0.6s. Under it: the frame code ("04B") and "02 / 03" (not for single image projects), the name with "Client work" or "Studio exploration", the one line (Hero line, else the overview's first sentence), "View case study". Pointing at a row flips its images every 1.4s on a 2px Silver Mist time line; pointing at a strip image holds it; keyboard focus plays one round, then holds; leaving the list keeps the last project. The next image is fetched before its turn (getImageProps). Never priority; strip images sizes 60px, lazy.
- 1080px and below: one column; the window full width, 220px tall, sticky at --header-edge (under the header, or at the top while the header is slid away, moving with it over --header-slide), with the frame code and name; the row crossing the window's bottom edge (IntersectionObserver) is the one shown. Strip images are not tappable.
- Reduced motion: no flip, no time line, no height easing, no list or entrance animation.
- The address: ?for=<business type>&in=<discipline> (parseWorkParams), written with router.replace (scroll false). The page stays static (ISR 60 s): the island reads the address in the browser, and its Suspense fallback is the full list in the default order, every name an h3 link, in the page source. Canonical /work for every address; not in the sitemap.
- An aria-live polite status says what a choice did: "2 projects for food and drink brands. 6 more below."
- The case study cards (WorkCards.tsx, DisciplineTags) stay for the Initiatives pages and /services; their tags are plain text.
- Shared with the homepage's (01) Selected work, which uses these parts in a home mode (see Homepage).
- The Studio Associates tier (since 9 Dec 2026), after everything else and in every state of the index, only when a shown piece exists (getAssociatePieces, toAssociateItems): an h2 "From Studio Associates" in the "Other work" style, "Designers we invite to work with us on specific projects, directed by the studio." and "Who they are" to /about#associates (standalone action link style), then the pieces as index rows (numbered on after the studio rows; "Studio Associate" on the right of the meta line), dimmed with the rest while a choice is made. They never match a business type or discipline, never add to the choice counts, the thumbnails or "Work (08)", and never reach the homepage Selected work. The window follows them too: its type slot reads "Studio Associate" and the line ends "by <name>." (associateLine).
- After the index: a note, "About our initiatives." (a link to /initiatives), the Next link, then the dark call to action "Have a project in mind?".

Page endings (as built): most pages end with a "Next" link (NextPageLink, src/components/layout/NextPageLink.tsx; each page passes its own route and one map picks the target: /services to Work, /work, /about, /initiatives and /partners to Contact, /contact to Work, /approach and /insights to Services, /careers to About, service pages (sub pages included) to Work, /industries and industry pages to Work, case studies to Contact, articles to Services, programme pages to Initiatives, anything else to Contact), then a dark call to action with the label "(Next step)", a heading and two buttons, "Book a discovery call" (DISCOVERY_CALL_URL, new tab) and a second one (usually "Plan your project"). The homepage has neither; /contact, /start, /brand-pulse and /partners have no dark call to action.

### Services Overview (/services)
As built (src/app/(site)/services/page.tsx, ServiceBlocks.tsx):
- Hero: text only, no image: the label, the h1, a line, and under it (Search Growth Plan, Dec 2026) "Comparing branding agencies in Toronto? This is what working with a studio looks like: four services, one senior contact, one connected system." (HUB_LINE, src/data/services-hub.ts).
- Four service blocks, each text left and its project card right (not alternating): "(01) Brand identity" and so on (the block labels in sentence case; the service names are names), the name as h2, the description, the deliverables list, "Learn more" (the dark button with the primary sweep; sr-only service name, protected).
- Each service block's project card rotates every 5s; every project's image, tags and name are always in the card, stacked in one cell as tall as the tallest, so a change never moves the page (site audit S-12: tags that wrapped to another line shifted the footer by 21px on phones). Without projects the card shows "Project image coming soon" on Cloudy White.
- Under the service blocks, from three live industry pages (INDUSTRY_SECTION_MIN): "(Industries)" (IndustriesSection), before (Questions): the label, the h2 "Industries we know from the inside." (44px, -0.03em; 32px at 1080px and below) and a line beside it, then the industry rows (IndustryRows, see Industry pages) and "All industries" to /industries in the standalone action link style. With fewer pages nothing shows here: the "By industry" line left /services on 9 Dec 2026 (owner decision). Shown since 9 Dec 2026, with four live pages.
- Under each block's deliverables, when the service has sub pages: "More in <service>" and a link to each (src/data/service-subpages.ts); nothing without them. The block labels come from PILLAR_NAMES (src/lib/service-path.ts), the names the path at the top of the service pages uses.
- "(Questions)", unnumbered, before the planner invite (ServiceQuestions with HUB_FAQS, src/data/services-hub.ts, and their FAQPage JSON-LD): "Do you offer the same services as a branding agency?", "Which service should we start with?" (its "plan your project" links to /start?from=services_faq) and "Do you work with businesses outside Toronto?".
- The planner invite (PlannerInvite: Plan your project, and Book a discovery call as a plain link), the Next link, then the dark call to action "Ready to start a conversation?".
- No "Services Unpacked" grid: never built.

### Service Detail (/services/[slug])
As built (src/components/services/ServiceDetail.tsx; copy from src/data/services.ts, and the Phase 1 additions from src/data/service-pages.ts, HoS Service Pages Fix Brief v2, approved 3 Dec 2026; guard tests/service-pages.test.ts):
- Titles: "Brand Identity Design Toronto", "Website Design Toronto", "Video & Photo Production Toronto", "Brand Strategy Consultant Toronto", each with " | House of Singh Studios". H1s for Website Design ("Website design and redesign in Toronto") and Photography and Video ("Brand photography, headshots and video production in Toronto").
- Hero, padding only (no fixed height): the path (ServicePath, since Dec 2026, in place of the back link: "Services / Brand identity" in the label style, every part a link except the page itself, aria-current on it, a nav named "Breadcrumb"; its links 24px tall, 44px at 1080px and below), "(Services)", the h1 (the page topic in the small label style, protected H1 swap), the h2 hero line, the opening paragraph (who the studio is, what it makes and the proof), and nothing more: service.description is not shown here (it repeated the opening; it stays in src/data/services.ts for the homepage What we do rows and the Sanity mirror). No view transition name (the unpaired service-<slug> name was removed on 23 Nov 2026).
- The path and the BreadcrumbList come from one function (servicePath and breadcrumbItems, src/lib/service-path.ts): Home first in the structured data only, then exactly the visible parts, the same names, addresses and order. The pillar names are the /services block labels in sentence case (PILLAR_NAMES: Brand identity, Visual media, Digital design, Creative strategy); the BreadcrumbList read "Brand Identity" and the like before Dec 2026.
- "(More in brand identity)" (ServiceMoreLinks, unnumbered, after the added sections): the pillar's sub pages as deliverable rows whose names are links, with their meta descriptions; nothing when the pillar has none.
- The proof strip under the hero: four short statements in the /partners at a glance row (ServiceProofStrip; two by two on phones), always four: "110+ brand projects across 15 industries.", "TEDxToronto identity system.", "Led by an RGD member.", "Clients in Canada and the US."; on digital design the two website projects, "110+ brand projects, led by an RGD member." and "Clients in Canada and the US.". The numbers come from the shared constants in src/lib/constants/studio-proof.ts (STUDIO_PROOF_LINE, "110+ brand projects across 15 industries"), shared with llms.txt and the Organization description.
- (01) What you get: the deliverables as one column of rows (ServiceDeliverableRow), beside a spacer.
- (02) Why it matters: the impact heading and text, on Silver Mist.
- The added sections (ServicePageSections, in the Why it matters layout with a hairline above, unnumbered labels): Logo design and Rebranding (brand identity); Website redesign and "Accessible websites for Ontario businesses" (digital design); Headshots, Product photography and Video (photography and video); What you receive (brand strategy, a list and a Brand Pulse line).
- "(In their words)": one client quote per page from Sanity, chosen by testimonial id in src/data/service-pages.ts (owner approved, permission confirmed): Yanina on brand identity, Lovejot on digital design, Keval on brand strategy, none on photography and video. The full quote with name and role only; no Review or AggregateRating schema (ServiceTestimonial, getServiceTestimonial).
- "Is this for you?" (the qualifier), unnumbered.
- (04) Across the GTA (ServiceLocalSection): "Our <service> work is built for..." the kinds of business, never past clients ("We often work with" is gone: unverifiable), then the areas served (Toronto, Mississauga, Brampton, Oakville, Vaughan and Markham) and, on brand identity, digital design and strategy, clients across Canada and the United States; no "most of our" claims and no city paired with a client. Then Related thinking (articles; protected module; up to three in the brief's priority order, RELATED_THINKING in src/lib/linking.ts).
- (05) How we do it: the process as the services accordion (ServiceDetailAccordion, protected).
- (06) Related work (ProjectCardRow), when there is any, ordered by orderServiceProjects: the page's lead case studies first (Christmas Carnival and Tairn and Co. on digital design, Bruno Bakehouse on brand strategy), then client and Commons work; then Questions, (07) or (06), with the FAQPage JSON-LD (protected). The added questions close each page's list, so the FAQPage data carries them.
- The Next link, then the dark call to action: the service's own heading, Book a discovery call, and "Plan your project" to /start with the page's planner services chosen and its own placement (startHref): ?service=identity, website, photo,video or strategy, and from=service_brand_identity, service_digital_design, service_visual_media or service_creative_strategy, which parsePlacement accepts and the brief records as attribution.entryPlacement.

### Service sub pages (/services/[slug]/[sub])
As built (Search Growth Plan, PR 1, Dec 2026; the route src/app/(site)/services/[slug]/[sub]/page.tsx, ServiceSubpage.tsx; guard tests/service-subpages.test.ts):
- Live (PR 2, 8 Dec 2026, owner approved copy used word for word): /services/brand-identity/logo-design ("Logo design in Toronto: a mark built to work everywhere"; case studies Trilokchand Jewellers, Bruno Bakehouse, The Floreans and THREE; placement sub_logo-design, planner service identity) and /services/brand-identity/packaging-design ("Packaging design for Toronto product brands"; Kave, Tairn and Co., THREE and Trilokchand Jewellers; sub_packaging-design, packaging). PR 3 (8 Dec 2026, owner approved copy, word for word): /services/brand-identity/menu-design ("Menu design for Toronto restaurants, cafés and bakeries"; The Floreans and Bruno Bakehouse; sub_menu-design, identity), /services/brand-identity/brand-guidelines ("Brand guidelines your team will actually use"; THREE and The Floreans; sub_brand-guidelines, identity) and /services/visual-media/product-photography ("Product photography in Toronto, planned from your brand"; Tairn and Co.; sub_product-photography, photo), the first visual media sub page. Brand identity's order: logo design, packaging design, menu design, brand guidelines. Their cost answers give market ranges from our own Insights guides, as the pillars' do. The brand identity pillar's "(Logo design)" section ends "See [logo design](/services/brand-identity/logo-design).", and the visual media pillar's "(Product photography)" section ends "See [product photography](/services/visual-media/product-photography)."; nothing links to rebranding, which does not ship.
- A sub page exists only when its entry exists in src/data/service-subpages.ts (SERVICE_SUBPAGES, keyed by pillar slug and sub slug). No entry: a redirect set up in Studio or the 404 (redirectOrNotFound), and nothing in the sitemap, llms.txt or any link list. ISR 60 s; generateStaticParams from the entries.
- An entry: name (the short name in the path and link lists), title (complete, studio name included, at most 60 characters), meta description, H1, a two sentence opening answer, sections (heading, then a body, a list or both, and an optional line after the list, as ServicePageSection), case study slugs and Insights slugs (in order; only those that exist show), questions, the planner service and the placement (sub_<sub slug>, unique across pillars). Add the slug to src/data/service-subpage-index.ts (SUBPAGE_INDEX, which the planner reads so the copy never goes into its bundle; parsePlacement accepts sub_<slug> only while the page exists) and its date to STATIC_LASTMOD in src/lib/sitemap-dates.ts in the same commit; the guard fails otherwise. A fixture entry for the tests lives in tests/fixtures/service-subpages.ts, never in the shipped file.
- The page, from the pillar's own parts and styles: the path ("Services / Brand identity / Rebranding") and its BreadcrumbList, the H1 in the pillar's headline style with the opening under it, the sections in the "Why it matters" layout (no label), "(More in brand identity)" with the pillar first and then the other sub pages, "(Related work)" (ProjectCardRow), Related thinking, "(Questions)" (the questions accordion, with FAQPage JSON-LD), the Next link (to Work) and the pillar's dark call to action (ServiceCta, shared with the pillars): Book a discovery call, and Plan your project to /start?service=<id>&from=sub_<sub>. Labels unnumbered. No Service node of its own.
- Sitemap: each sub page with its own lastmod from the date map. llms.txt: each sub page indented under its pillar, with its H1 and meta description.
- House style, guarded as on the pillars (tests/service-subpages.test.ts): no dashes, the banned words, Canadian spelling, sentence case names, and dollar figures only in answers to cost questions; tests/no-studio-prices.test.ts reads every sub page answer and section too.

### Industry pages (/industries, /industries/[slug])
As built (Search Growth Plan, PR 4, 8 Dec 2026; the routes src/app/(site)/industries/page.tsx and [slug]/page.tsx, IndustryPage.tsx, IndustryLine.tsx, IndustryRows.tsx, IndustriesSection.tsx and IndustryMetaLink.tsx in src/components/industries; guards tests/industries.test.ts and, for industries in context (9 Dec 2026), tests/industries-in-context.test.ts):
- Live: /industries/coffee-tea ("Branding and packaging for coffee and tea brands"; owner approved copy, word for word; case studies Kave and Tairn and Co.; Related services packaging design, product photography, digital design and brand identity; placement industry_coffee-tea, planner service packaging). Batch 2 (9 Dec 2026, owner approved copy, word for word, HoS Industry Pages Copy Dec 9): /industries/restaurants-cafes ("Branding for restaurants, cafés and bakeries"; Food and drink; Bruno Bakehouse and The Floreans; Related services menu design, logo design, brand identity and creative strategy; industry_restaurants-cafes, identity), /industries/jewellery ("Branding and packaging for jewellery brands"; Fashion and jewellery; Trilokchand Jewellers; logo design, packaging design, brand identity and product photography; industry_jewellery, identity) and /industries/beauty-cosmetics ("Branding and packaging for beauty, skincare and fragrance brands"; Beauty and fragrance; THREE; packaging design, brand identity, brand guidelines and product photography; industry_beauty-cosmetics, packaging). Batch 3 (10 Dec 2026, owner approved copy, word for word): /industries/ice-cream-gelato ("Branding and packaging for ice cream and gelato brands"; Food and drink; Lenta Gelato; Related services packaging design, logo design, brand guidelines and brand identity; industry_ice-cream-gelato, identity), placed after restaurants and cafés. Batch 4 (11 Dec 2026, owner approved copy, word for word): /industries/clothing-apparel ("Branding, labels and packaging for clothing brands"; Fashion and jewellery; KERMOK; Related services logo design, packaging design, digital design and brand identity; industry_clothing-apparel, identity), placed after jewellery. Six live pages, so the /services (Industries) section and the footer's Industries link show, and the hub is grouped: Food and drink (03), Beauty and fragrance (01), Fashion and jewellery (02). Hub description: "Branding and packaging for the industries we know from client work: coffee and tea, restaurants and cafés, ice cream and gelato, clothing and apparel, jewellery, and beauty and cosmetics." We write an industry page only where we have done real client work in that market.
- An industry exists only when its entry exists in src/data/industries.ts (INDUSTRIES, keyed by slug, the pattern of the service sub pages): any other slug is a redirect set up in Studio or the 404 (redirectOrNotFound), and nothing appears in the sitemap, llms.txt or any link list. ISR 60 s; generateStaticParams from the entries. An entry: name, title (studio name included, at most 60 characters), meta description, H1, a two sentence opening, sections (as ServicePageSection), case study slugs, related service paths (live pillars or sub pages only; relatedService, src/lib/related-services.ts), Insights slugs, businessType (one of the Work index business types) and linkPhrase ("coffee and tea brands", for "How we work with ..."), linkedFrom (the Insights articles that show it under Related industries), questions, the planner service and the placement (industry_<slug>). Add the slug to src/data/industry-index.ts (INDUSTRY_INDEX, which the planner reads so the copy never goes into its bundle; parsePlacement accepts industry_<slug> only while the page exists) and its date to STATIC_LASTMOD in the same commit. A fixture entry for the tests lives in tests/fixtures/industries.ts, never in the shipped file.
- The page, from the service sub pages' parts and styles: the path "Industries / Coffee and tea" (ServicePath, industryPathParts) and its BreadcrumbList (Home first in the structured data only), the H1 and the opening, the sections in the "Why it matters" layout, "(Related work)" (ProjectCardRow) with the "see the work" link at its foot, derived from businessType (industryWorkLink: "All food and drink work" to /work?for=food-and-drink); Related work shows only the industry's own caseStudies, in order, and only client and Commons work (industryProjects), "(Related services)" (ServiceMoreLinks, each service's name linked with its meta description), Related thinking, "(Questions)" with FAQPage JSON-LD, the Next link (to Work) and ServiceCta: the site's existing heading "Ready to start a conversation?" (the brief gave none), Book a discovery call, and Plan your project to /start?service=<id>&from=industry_<slug>. Labels unnumbered.
- The industry rows (IndustryRows, industry-rows.css; built by industryRows in src/lib/industry-rows.ts), shared by the hub and the /services section: a whole row link (the h3 link's ::after covers the row) with a hairline above, on 12 columns: the name on 1 to 4 (25px; 32px on the hub), the meta description on 5 to 9 (14px Gunmetal), then up to two 48 by 36 thumbnails (decorative, lazy, sizes 48px) and "N case studies" (11px label) on the right. Thumbnails and counts come only from the industry's own caseStudies, client and Commons only. Hover (a mouse, above 1080px): a Cloudy White ground 16px wider each side (0.5s, the site easing), the name loosens from -0.025em to -0.01em (0.5s ease), the thumbnails come in from 35 percent and 8px right, the count turns Gunmetal. At 1080px and below: one column, no thumbnails. Reduced motion: no transitions.
- The hub /industries: "(Industries)", the H1 "Industries we know from the inside", the intro, and the industry rows, flat, or grouped by business type once any type has INDUSTRY_GROUP_MIN (2) pages or more (industryGroups, in the Work index order): each group under an h2 in the 11px label style, the type in Obsidian and its count in Accessible Ash ("Food and drink (02)"); then the Next link (to Work); no dark call to action; BreadcrumbList Home, Industries; no visible path. Title "Industries | House of Singh Studios"; its meta description (HUB in src/data/industries.ts) names every live industry (guarded). Without a live industry the hub is the 404 and is in neither the sitemap nor llms.txt.
- Links in (owner decision, Option A, revised 9 Dec 2026): "By industry: ..." (IndustryLine, quiet, unnumbered, the small label style) after the sections of the service sub pages, from each entry's industries field (owner approved, 9 Dec 2026): logo design (Restaurants and cafés, Jewellery, Beauty and cosmetics, Ice cream and gelato, Clothing and apparel), packaging design (Coffee and tea, Jewellery, Beauty and cosmetics, Ice cream and gelato, Clothing and apparel; both gained Ice cream and gelato on 10 Dec 2026 and Clothing and apparel on 11 Dec 2026), menu design (Restaurants and cafés), brand guidelines (Restaurants and cafés, Beauty and cosmetics), product photography (Coffee and tea); every slug named there must be live (guarded); /services no longer carries it and shows the (Industries) section from three pages (INDUSTRY_SECTION_MIN = 3, showIndustrySection in src/data/industry-index.ts, which the footer reads too). In context: the (Your market) links on /work and the homepage Selected work invitation row, the case study Industry row, and Related industries on articles. Not in the header; Industries joins the footer Studio column at three pages. Only live industries show anywhere. Analytics: industry_link_click { industry, from: work, home or case_study }.
- Sitemap: the hub (while an industry exists) and each page, with their own dates in STATIC_LASTMOD. llms.txt: an "Industries" group after Services, each live page with its H1 and meta description; no group without one.
- House style, as on the sub pages: no dashes, the banned words, Canadian spelling, sentence case names, dollar figures only in the cost answer (market ranges from our Insights guides); tests/no-studio-prices.test.ts reads every industry page and the hub too.

### Case Study (/work/[slug])
As built (src/components/casestudy/CaseStudyTemplate.tsx; data from Sanity):
- Studio Associate pieces (since Branch 4, 9 Dec 2026; see Studio Associates under ENTITIES AND NAMING): a piece whose associate is shown on the website has this page; otherwise the 404. On a piece: the type slot reads "Studio Associate"; under the summary the credit line "Designed by <name>, Studio Associate." (AssociateCredit; 14/20 Gunmetal, the name Obsidian 500 linked to /about#associates, never an outside site; 24px tall, 44px at 1080px and below); in (01) Overview a "Designed by" row with the same link and no Industry row (caseMetaItems); after the work and before "Planning something similar?" the band (AssociateBand: a hairline above, on Silver Mist, never dark; "(Studio Associates)", the approved paragraph, "How we work with specialists" to /about#associates in the standalone action link style, sending associate_band_click { associate }, then "Also in the network: <other shown associates' specialties, lower case, in associate order>." only when there are others). "Planning something similar?" and the dark call to action's "Plan your project" go to /start?from=associate_piece (parsePlacement records attribution.entryPlacement "associate_piece"); Book a discovery call is unchanged. Next project: from a piece, "(Next project) From Studio Associates" to the next piece, and from the last to the first studio project; studio work cycles studio work only (nextProjectFor). The share image is /work/<slug>/share-image: the project name with "by <name>, Studio Associate" under it, in the share image family (any other slug redirects to the default). Structured data: a CreativeWork whose creator is a Person with the associate's name only (associateCreativeWork): never the studio, never its graph, no sameAs. In the sitemap and IndexNow while shown; never in llms.txt.
- Credits (client and Commons case studies only, decision 4): a "Credits" row last in (01) Overview, one line per credit, "<Role>: <name>, Studio Associate", the name linked to /about#associates only when that associate is in the About block (creditRows). The project stays studio work in every count and list.
- Hero, one grid (section.cs-hero, which the consent notice also watches; site audit Step 9): the back link "All projects" to /work, the project type label and the h1 with view transition name project-<slug> on 7 parts, the summary on 5 at the foot of the name, from the header bar plus 56px; the image full width under both, so it starts by half the screen (339 to 416px at 1440 by 900). At 1080px and below the image comes straight after the name and the summary follows it (image top about 205 to 223px at 390 by 844).
- The hero image: full width, 16:9 (3:2 on phones), view transition name project-image-<slug>, wiping in from the left over 0.8s (the shared .reveal-clip; a fade up below 768px). Its source is the featured image, a clean source up to 2400px (Layer 6).
- (01) Overview: the meta (client, year, sector and the like) and the service tags (links), then the overview text. Right after Client, when industry pages list the case study (industriesForCaseStudy, a reverse lookup of their caseStudies): "Industry" with each industry's name linked to its page (IndustryMetaLink; a 1px Marble Ash underline at 0.16em, Obsidian on hover; 25px tall, 44px at 1080px and below), comma separated, server rendered; a click sends industry_link_click { industry, from: "case_study" }.
- With page blocks (BlockRenderer, in Sanity order), the blocks follow, then "(02) What we delivered".
- The website mockup block (blockWebsite, since Dec 2026; WebsiteBlock, WebsiteFrames, WebsiteFrame and use-website-scroll.ts in src/components/casestudy/blocks, website-block.css; the rules in src/lib/website-scroll.ts; guard tests/website-block.test.ts): our website design from our own design files, never the client's live site, as full length page mockups in browser frames. Above 1080px the desktop frame takes 8 of 12 columns and the phone frame (optional) 3 beside it, tops aligned; at 1080px and below only the phone frame shows when there is one (at most 300px wide), the desktop frame only without it. A frame: a 1px Marble Ash border, no radius, no shadow, a 28px top bar with the site address (plain text, never a link) in the 11px label style, then a fixed viewport (16:10 desktop, 9:19.5 phone), so loading never moves the page. The page always comes first: once the page runs the viewport is no native scroller (overflow hidden; without JavaScript a plain scroll box), so a swipe over it always scrolls the page, and a wheel over it scrolls the page until the visitor engages with the frame: the pointer resting on it 600ms with no page scroll, or a click. Engaged, the wheel moves the mockup, and at its top or bottom passes on to the page (Lenis is told to leave an event alone, data-lenis-prevent set per event, only when the mockup takes it). The viewport is a region (tabindex 0, named "Website design, desktop" or "phone") the arrow, page, space, Home and End keys scroll while focused. A 2px Marble Ash position line shows how far through the page it is. The auto scroll runs only while the frame is on screen and the tab visible: a 2s hold at the top, down at 40px a second, a 2s hold at the bottom, a 1.2s glide back with the site easing, again. A mouse or pen over the frame or focus inside it stops the auto scroll at once; leaving ends the engagement and the auto scroll resumes after 1.5s from wherever the mockup was left, never the top: auto and manual scrolling share the one scrollTop. On touch the mockup only scrolls on its own: a tap on the frame pauses it and a second tap plays it. One shared pause, as the hero's button (32px, a 46px tap layer at 1080px and below), bottom right of the frame on screen (the desktop frame's above 1080px, the phone frame's below), named "Pause the scrolling" / "Play the scrolling", no aria-pressed, .needs-js; paused, nothing moves until played, and the wheel and keys still scroll. Reduced motion: no auto scroll and no button. More pages (since Dec 2026, approved on the canvas "Website preview module", artboard A, Tabs; WebsitePagesFrame and WebsiteTabs, rules in src/lib/website-pages.ts): a block with two pages or more (the main desktop page, named by "Main page name" or "Home", then each of "More pages", in order) shows one page at a time in the desktop frame, with a tab row above it as wide as the frame: "01 Home", "02 Shop" in the 11px uppercase label style, 28px apart, a 1px Cloudy White hairline under the row, the active tab Obsidian with a 2px Obsidian line under it filling from the left over the page's turn (scaleX, linear), the others Accessible Ash, Obsidian on hover; 32px tall, and at 1080px and below 44px, the row scrolling sideways when it does not fit; .needs-js (without JavaScript the main page shows alone). A tablist named "Website pages", each tab a real button with role tab, aria-selected and aria-controls on the viewport, roving tabindex, the arrow keys moving between tabs (wrapping) and showing their page, Home and End the first and last; the viewport is named "Website design, desktop, <page name>" and the top bar reads "<site> / <page name in lower case>" (the page name alone without a site). A page's turn is the auto scroll above (2s at the top, 40px a second, 2s at the bottom; a page shorter than the viewport holds 5s), then a 0.6s crossfade to the next page at its top (the old page fades out where it was left), and after the last, back to the first; a tab shows its page at its top and starts its turn. Engaging with the frame pauses the turn as it pauses the auto scroll, and the shared Pause stops both (its name unchanged). The page on show loads lazily as the frame nears the screen, the next page's mockup is fetched before its turn (getImageProps), the others wait. Reduced motion: no auto scroll, no page changes on their own, no crossfade; tabs switch at once and the line shows whole. The phone frame is unchanged, beside the desktop frame with its top under the tab row; with no phone, the desktop frame keeps its 8 of 12 columns. One page: everything as before, no tabs. The caption, when set, sits under the frames in Accessible Ash. Images through the Sanity loader, lazy, never priority, capped at 1800 (desktop and every more page) and 900 (phone) wide (WEBSITE_IMAGE_WIDTH, src/lib/sanity/image.ts). Mockup images, the more pages' included, never become any other image: the work index query leaves the block out (blocks[_type != "blockWebsite"]) and indexImages drops it too; the hero, What we do, cards, share images and JSON-LD never read page blocks. Without them: (02) The challenge and (03) Our approach, the first gallery, "(04) What we delivered", the second gallery and (05) The result.
- "Planning something similar? Build your brief." (to /start with the case study's service), the Next project row (its name loosens its letter spacing on hover, eased over 0.5s), the Next link, then the dark call to action "Plan your project.".

### About (/about)
As built (src/components/about/AboutClient.tsx):
- Hero: the label, the h1, the intro (with links to Parallel and Commons) and the Toronto clock ("Toronto, Canada" and the time).
- The Toronto clock reads the zone from Intl (torontoTime in src/lib/toronto-time.ts): EST in winter, EDT under daylight time, written in the browser only with the time (site audit S-16; tests/toronto-clock.test.ts).
- (02) Process: five steps (.row-bleed rows). Process step numbers (01 to 05): 28px to 40px (24px below 900px), weight 500, so large text; Accessible Ash at full strength (4.64:1), Gunmetal on the hover ground; read with their step, not hidden from assistive technology (since 22 Nov 2026).
- (03) How we are different: the two column comparison ("duel").
- (04) Network: the network cards from Sanity (NetworkGrid), then a full width image.
- (05) Founder: two columns, the photo on 45 and the bio, the primary content, on 55 (site audit Step 9); one column below 900px.
- (06) Collaborators, with "View careers" and "See our initiatives". Under the network cards, above "Think you belong here? Send your portfolio.", the Studio Associates block (AssociatesBlock, since 9 Dec 2026), only when an associate is shown on the website with a published piece (showAssociates): the anchor #associates (scroll margin --header-bar plus 24px), the label "Studio Associates", "By invitation. Designers whose work we would put our name next to, called in when a brief needs their specialty.", then rows in the site's row language: the number, the name as an h3 (25/32, 500), the specialty (11px label), the one line in Gunmetal and "See their work" on the right, to their newest piece; the whole row is the link (its ::after, as on /initiatives), sending associate_row_click { associate }. Hover (a mouse above 1080px): the .row-bleed Cloudy White ground (small text to Gunmetal), the name from -0.025em to -0.01em over 0.5s, and a decorative 300 by 220 preview of the piece placed by placePreview so it never covers the row's words; images load only after the pointer first enters the block, never priority. Phones: no preview, rows at least 72px. Without JavaScript: plain rows and links. Reduced motion: the ground at once, no preview movement. The (04) Network and (06) Collaborators copy and the network cards are unchanged.
- The Next link, then the dark call to action "Plan your project.".

### Contact (/contact)
As built (src/components/contact/ContactClient.tsx):
- Compact hero, then two columns: the form left, the booking column right ("Book a discovery call" and the studio's email).
- The form: name, email, the service menu (the services, plus nominations, introductions and partnerships, which hide the budget and ask their own questions; ?service= preselects them), the budget menu and the message. It posts to /api/lead; without JavaScript the route answers with a written page.
- Budget range (CAD), optional (since 23 Nov 2026, site audit S-09; guard tests/budget-bands.test.ts): the Project Planner's own investment ranges, from one shared list for both forms (src/lib/budget-bands.ts): Under $1,000, $1,000 to $4,000, $4,000 to $10,000, $10,000 to $20,000, $20,000 or more, then Not sure yet last. They are the visitor's own range, never the studio's price, so no band reads as a floor. The form sends the label text (the /api/lead budget field, at most 80 characters).
- No contact details grid and no dark call to action (the form is the call to action); the Next link goes to Work.

### Approach (/approach)
As built (Dec 2026, owner approved; it replaced the AI Lab page, and /ai redirects here with a 301; src/app/(site)/approach/page.tsx, src/components/approach: ApproachPage, ApproachIntro, ApproachDemo, StackDemo, ApproachRows, ApproachTech, ApproachCta, ProofStats, approach.css; every word in src/lib/approach.ts; guard tests/approach.test.ts). Title "Approach | House of Singh Studios", the meta description in PAGE_DESCRIPTIONS.approach, BreadcrumbList Home, Approach. Server components: only the statistics count up, the demo's Stack them button and Brand Pulse run in the browser. Labels unnumbered; two dark sections only (The shift and the closing call to action). Every section reveals with the shared classes; nothing is hidden without JavaScript.
- Hero, the /services text hero: "(Approach)", the h1 "Anyone can make a logo now. Knowing which one is right for your business is the work." and the intro.
- "(The shift)": dark, Obsidian; the label over a 55/45 split, the heading "When everyone uses the same tools, everyone starts to look the same." left (Silver Mist) and three paragraphs right (Marble Ash).
- "(A pattern we see)": the Initiatives editorial split (numbered-section.css): the label and the h2 "How a quick logo turns into a slow problem." (the section heading style) in the left column, above the body once it stacks on phones; four paragraphs on the right.
- "(Same brief, same answer)", the sameness demo, behind APPROACH_DEMO_LIVE in src/lib/constants/features.ts, on since 9 Dec 2026 (owner approved): six real outputs of one image tool, made on 9 Dec 2026 from the exact brief and not edited, their transparent backgrounds flattened onto white (JPEG, 1024px square, about 90 to 120 KB each; the alt text names each logo); with the flag false the section does not render and Kave is not read. Left, 7 of 12 columns: six square tiles (src/data/approach-demo.ts; files in /public/approach/, served as they are, so square, at most 1200px wide and 300 KB; tests/approach.test.ts fails if the flag is on while any is missing or larger), each captioned "AI output, unedited", and "Stack them" (StackDemo, .needs-js, aria-pressed, its name constant): pressed, every tile moves by translate and scale to the grid's centre and fades to 20 percent (0.8s, the site easing), so their shared shapes show through; at once with reduced motion; without JavaScript the grid only. approach_stack_toggle { state: stacked or grid }. Right, columns 9 to 12: "Kave: one question first.", the line, Kave's featured image (getProjectDetailBySlug, the imageSource cap, lazy; none when the read fails) and "See the Kave case study" (standalone action link style). Under both, the Science Advances note (14px Gunmetal, the link in a new tab).
- "(What a studio does)": "Four things a tool cannot do for you." and four numbered rows in About's process style (.about-process-step, .row-bleed hover ground, staggered reveal; numbers 28px to 40px Accessible Ash, Gunmetal on the ground; names h3).
- "(Where technology fits)": the heading, the line, then 55/45: "Where it helps" (four items, the name in 500, then its sentence) and "Where it never goes" (three items); under both, the commitments block: a hairline above, "(Our two commitments)" in the label style, then "Every mark is drawn by a person." and "A person reviews everything before it reaches you.", each on its own line at 20/28, 500, Obsidian; then the 14px Gunmetal line "We also offer consultations for teams that want to put these tools to work. Ask us on a discovery call." (since 10 Dec 2026), whose "Ask us on a discovery call" goes to DISCOVERY_CALL_URL in a new tab (discovery_call_click).
- "(What buyers think)": the h2 "Buyers notice the difference.", then ProofStats (count up and bars; the ai-proof-* styles in globals.css, shared with /partners) with 78 (Canva), 55 (Clutch) and 87 (Cashew), each linked to its source.
- "(In their words)": ServiceTestimonial with Keval's testimonial by id (TESTIMONIAL_ID, also on /services/creative-strategy), the full quote, name and role; nothing when Sanity has none. No marker band (the component has none) and no Review or AggregateRating schema.
- The Brand Pulse Check (the same component as /brand-pulse, its first screen without a fade, its own intro introducing it; no label or line above it), its start button "Take the Brand Pulse" (INTRO.buttonElsewhere).
- The Studio Guide teaser is hidden until the guide launches (owner decision, 23 Nov 2026): the section stays in ApproachPage behind one flag, STUDIO_GUIDE_LIVE in src/lib/constants/features.ts, false today; turning it on is that one change (and dropping "Coming soon." from its text). Guard: tests/studio-guide-flag.test.ts.
- The Next link (to Services), then the dark call to action: "(Next step)", "Start with your business, not a prompt.", Book a discovery call and Plan your project to /start?from=approach (parsePlacement records attribution.entryPlacement "approach"; the AI Lab page had no placement).
- Gone with the AI Lab page: the comparison table, its statistics (Figma, IBM), the Outcome columns and the dark "creative direction argument". Analytics: /approach is in the "tools" content group with /start and /brand-pulse, as /ai was (kept in the pattern too; owner approved, a protected file).

### Packages (retired)
- The Packages page no longer exists. /packages redirects (301) to /start, the Project Planner.
- src/data/packages.ts stays, without prices: only the three package names and timelines, which the planner reads (the retired page's other fields were removed on 22 Nov 2026).

### Project Planner (/start)
- Multi step brief builder. Rendered on every request (it reads ?service and ?begin). Described everywhere as "Plan your project in two minutes. We come to the call prepared."
- The first screen (the intro, or question 02 with ?begin=1) paints at once, with no fade: it holds the page's LCP text (since 23 Nov 2026, site audit S-11; guard tests/first-screen-fade.test.ts). The root takes data-moved on the first screen change, and from then on each new screen fades in over 0.2s as before. Lighthouse mobile LCP on the local build: 3.21s to 2.26s, the same as /contact.
- ?service= preselects up to three known services, comma separated, in order (parseService in src/lib/project-planner/start-links.ts; a single value works as before; unknown ids and repeats are ignored; "unsure" only alone). With ?begin=1 as well, question 01 is answered and the planner opens on question 02 (plannerOpening); ?begin=1 alone opens question 01.
- No prices (decided 20 Nov 2026): no price guide, starting price, fit note or budget comparison, in the planner, its brief, its result, its share image or anywhere it is described. Only the brand package timelines show, for brand identity as the main focus. The optional "investment range" question stays: it is the visitor's own range, sent to the studio.
- It ends in the call: the brief's main action is "Choose a time for your call" (DISCOVERY_CALL_URL, with the brief's notes), under it "Your answers go to the studio before the call, so we start with your business."; "Send my brief" stays second, with every form protection. The viewed event has already sent the answers to n8n, keyed by the brief id that the booking notes carry.
- The funnel in Google Analytics (since Dec 2026; src/lib/project-planner/funnel.ts, sent from ProjectPlanner through trackOnce, so each counts once per brief and Back and forward never count twice; Google Analytics only, nothing new to n8n; guard tests/planner-funnel.test.ts): planner_view once per page load { entry_placement (from ?from=, "direct" without it), preselected_count (0 to 3), opened_on (intro, step_1 or step_2) }; planner_step_view each question shown { step_number, step_id (needs, start, goal, priorities, timing), total_steps (5, or 4 when unsure) }; planner_step_answer on Continue { step_number, step_id }; planner_brief_view when the finished brief first shows { primary_service }; planner_call_click on "Choose a time for your call" { primary_service }; planner_send_open when the send form opens; planner_skip_to_call { step_id } on "Book a discovery call" under a question. Anonymous: only numbers, fixed words and the main service id, never contact details or free text. An event that fires before the tracker has read consent (planner_view, and a begin link's first question) waits in funnelSender and goes once analytics are allowed (checked every 250ms for 10s, and on a consent change), so it is never lost and never sent without consent. generate_lead and the four n8n events (started, viewed, call_clicked, sent) are unchanged. Reading the drop-off: docs/analytics/debug-checklist.md, "The planner funnel".
- Friction fixes (since Dec 2026; guard tests/planner-friction.test.ts). Phones and tablets (1080px and below): Continue and Back sit in a bar sticky at the foot of the window, inside the question (Silver Mist, a hairline above, 10px padding plus the safe area, both 44px tall), so they stay on screen after an answer and rest under the last option at the end of the scroll; between 768 and 1080px the fixed consent card rises 88px above it; desktop unchanged. Auto advance on the three single answer questions (Starting point, Success looks like, Timing; AUTO_ADVANCE in src/lib/project-planner/auto-advance.ts): a tap or click on an answer, the one already chosen included, moves on after 300ms through the same Continue (its fade, its planner_step_answer, editing from the brief; Timing opens the brief); a click counts only right after a pointer went down on the answer, so the arrow keys and Space never move on; a second tap restarts the wait and Back cancels it; reduced motion moves on without the fade. A visually hidden line, "Choosing an answer moves to the next question.", follows those questions and describes each answer, because VoiceOver and TalkBack taps move on too. Continue stays on every question. Under the buttons on every question: "Rather talk now? Book a discovery call" (DISCOVERY_CALL_URL, new tab, no notes: there is no brief yet), sending planner_skip_to_call and the site wide discovery_call_click; nothing to n8n. The brief shows "Choose a time for your call" directly under its headline as well as at its foot, with the identical link (bookingHref, the brief's notes included); "Send my brief" stays at the foot only. Measured from the homepage (04) Start "Plan your project" to the brief: 11 taps to 8 (10 to 7 with a chip chosen first; 12 to 9 from the header button and the intro). Layout shift 0 through a full run at 390 and 1440.
- The Service Pricing schema, its desk entry and the Studio singleton code were removed on 22 Nov 2026 (nothing read them). The document itself (id "servicePricing") was deleted from Sanity on 22 Nov 2026, with the owner's approval; nothing referenced it. The n8n payload no longer carries the price fields (priceSource, brief.priceLines and brief.fitNote, removed on 22 Nov 2026; docs/integrations/n8n.md).

### Brand Pulse Check (/brand-pulse)
- Self contained multi step tool with a shareable result (?r=, never indexed). Rendered on every request.
- The first screen (the intro, or question 1 with ?q=) paints at once, with no fade, as in the planner (S-11; data-moved on the root after the first screen change, then every new screen fades in). Lighthouse mobile LCP on the local build: 3.40s to about 2.7s.
- The result never moves the page (since 23 Nov 2026, site audit S-02; guard tests/brand-pulse-guide.test.ts): the moment the last answer is chosen, the whole result, follow up included, goes in place, hidden and inert, in the same grid cell as the question and then the reading screen, which sit over it (.bp-stack, BrandPulse.tsx), so the page reaches its height on the click itself. When the reading ends, the parts show in the same order and timing as before (header, vital signs, paragraphs, services and follow up, 400ms apart) by opacity and transform only (data-shown, staged() in PulseResultView.tsx); a part not yet shown is invisible and inert, so Tab and screen readers skip it. Focus moves to the result heading. Reduced motion shows everything at once. Layout shift after the last answer: 0 at 390, 1080 and 1440, on /brand-pulse and /ai, now /approach (it was 0.54, 0.31 and 0.15). The shared result renders every part shown.
- Below the tool, only when the page is not a shared result: PulseGuide, a server component built from the Initiatives numbered sections (label, section heading, editorial split, numbered rows, questions accordion). (01) What the Brand Pulse Check reads (the five VITALS), (02) How it works (three steps), (03) The brand profiles (the eight PROFILES), (04) Questions (four, with their FAQPage JSON-LD, which exists only with the section). Copy: GUIDE in src/lib/brand-pulse/content.ts; "Seven" and "five" come from the question and vital sign counts, the call length from DISCOVERY_CALL_MINUTES. The result's sentences live in sentences.ts.

### Initiatives (/initiatives, /initiatives/parallel, /initiatives/commons)
- The initiatives overview and two programme pages. Other initiatives are listed but have no page; /initiatives/foundry returns 404 on purpose.
- Their numbered sections (InitiativeSection, NumberedRows, InitiativeQuestions) bring their own small stylesheet, numbered-section.css, which /brand-pulse's guide shares without loading the rest of initiatives.css. The take part band (NominateBand, TakePartBand) has its stylesheet beside it, take-part-band.css (moved from the homepage folder on 23 Nov 2026); its label is Silver Mist at 65 percent.
- Programme rows with a page: "Explore <name>" is the link, stretched over the whole row (its ::after, above the cover), so a click anywhere opens the page and keyboard focus outlines the row; its name is its visible words, then the tagline as sr-only text, no aria-label (WCAG 2.5.3, since 22 Nov 2026).
- Logos (optional, Sanity "logo" and "logoOnDark", SVG or PNG): only when set, the logo replaces the visible name in the programme rows (the h3 stays as visually hidden text; while a programme has no published project, the logo shows large in the row's panel instead and the small one is hidden beside it, on phones the small one always shows), sits above the unchanged H1 in the program hero (decorative in both, empty alt; the alt field stays required in Studio), and the page shares /initiatives/[slug]/share-image (logo on Silver Mist). Without a logo every page and its share image are as before.

### Partners (/partners)
As built (src/components/partners/PartnersPage.tsx, server rendered; only the count up, Copy text and the analytics listener run in the browser):
- The hero and the partner stats, then numbered Initiatives sections: (01) the safe hands section, (02) how it works (the steps as numbered rows, and the introduction, ready to send, with a "Copy text" button), (03) what it is worth, (04) who it is for, (05) Questions (with FAQPage JSON-LD, and a note to email the partners address).
- The take part band (two columns: introduce a client, become a partner), then the Next link. No dark call to action.
- The introduction form itself, with its permission checkbox, lives on /contact (?service=introduction and ?service=partnership); /partners links to it.

### Careers, Privacy, Terms
- /careers: open roles from Sanity (each role opens from its title, a button in the h2; closed roles are inert), the apply form, and an empty state ("We are always looking for sharp thinkers.") in Accessible Ash when there are no roles.
- The apply form's optional consent (since 9 Dec 2026; guard tests/careers-keep-on-file.test.ts): after the message field, before submit, an unticked checkbox, "If you are not hiring for my role, you may keep my portfolio on file for future project work." (KEEP_ON_FILE_LABEL, src/lib/careers.ts), the site's square tick (.pp-tick) with a real label wrapping the input (id careers-keep-on-file, name keepOnFile), Gunmetal on the Cloudy White panel, keyboard focus as the other ticks, the whole label a 44px tap area at 1080px and below (.careers-tick, careers.css). Sent to /api/careers as keepOnFile: readKeepOnFile takes true (or "on" from a plain form post) and makes anything else, or nothing, false, never a 400; the route forwards it to n8n with the other fields. When it was true, the success state adds "We have kept your portfolio on file for future project work, as you asked." (KEEP_ON_FILE_CONFIRMATION); otherwise the success state is unchanged. Without JavaScript the form still posts to the route, which answers "Your application was not sent." and reads nothing (owner decision, 9 Dec 2026: no change); the checkbox keeps name="keepOnFile" so "on" maps to true if sending without JavaScript is ever built. The Careers Applications workflow maps keepOnFile to the Applicants field Keep on File (checkbox) and shows it in the careers alert email; the HoS Studio Reminders workflow emails the two year delete date for portfolios kept on file (docs/integrations/n8n.md).
- The Apply intro gains, after "We review every application.", "Not every strong portfolio becomes a hire. Some designers we invite to work with us on specific projects, as Studio Associates." with "Studio Associates" linked to /about#associates (AssociatesLine, since 9 Dec 2026), only when the About block renders (the same showAssociates). The keep on file consent never names the programme (guarded).
- /privacy and /terms: legal wording, approved by the owner. Change only with approval. Section 6 (Data retention) gained, after the contact form sentence, "Job applications are kept while we consider them. If you ask us to keep your portfolio on file for future project work, we keep your application for up to two years from when you send it, and you can ask us to remove it at any time." (owner approved, 9 Dec 2026), and "Last updated" reads December 9, 2026.

### Insights (/insights)
As built (src/components/insights/InsightsClient.tsx):
- Compact hero: the label, the h1 "Thinking, frameworks, and perspective.", a line.
- The filter bar: sticky under the header at --header-edge, moving with --header-slide, on Silver Mist (since 23 Nov 2026); the filters are .needs-js (hidden without JavaScript), 44px tall on phones.
- The featured post (the hero card, its title turning Gunmetal on hover), then the two column grid of cards, and "Load more", a real link to /insights/page/2 (the archive pages).
- Empty states in Accessible Ash ("No posts in this category yet.").
- The Next link, then the dark call to action (InsightsCta).
- Insights article titles are written in Title Case, the editorial headline style, in Sanity; every label, button and link on the site stays in sentence case (see Layer 1).

### Insight Article (/insights/[slug])
As built (src/components/insights/InsightArticle.tsx, rendered on the server):
- Compact hero: the back link to /insights, the category, date (en-CA) and reading time, the h1.
- The full width featured image (the LCP, high priority, at the Studio hotspot).
- "(Key takeaways)", then the body at max 740px (images in the text at the hotspot; RGD auto links, protected).
- The end of article call to action (the Brand Pulse CTA, its button "Take the Brand Pulse" since Dec 2026, ARTICLE_CTA), related work (protected). Inside it, under "Related services" and in the same meta label style, "Related industries" lists the industry pages whose linkedFrom names the article (industriesForArticle; nothing when none). coffee-tea lists six (owner approved, 9 Dec 2026): packaging-design-cost-canada, packaging-design-trends-2027, 2027-packaging-deadlines-canada, made-in-canada-vs-product-of-canada-branding, green-claims-packaging-canada-2026, bill-96-packaging-signage-design-guide. Batch 2 (9 Dec 2026): restaurants-cafes from how-much-does-a-logo-cost-in-canada, logo-vs-brand-kit-vs-brand-identity and what-a-brand-identity-system-actually-includes-and-why-a-logo-is-not-enough; jewellery from packaging-design-cost-canada, packaging-design-trends-2027 and brand-colour-meanings; beauty-cosmetics from green-claims-packaging-canada-2026, bill-96-packaging-signage-design-guide and packaging-design-trends-2027. Batch 3 (10 Dec 2026): ice-cream-gelato from packaging-design-cost-canada, how-much-does-a-logo-cost-in-canada and packaging-design-trends-2027. Batch 4 (11 Dec 2026): clothing-apparel from how-to-name-a-business-in-canada, how-much-does-a-logo-cost-in-canada and packaging-design-cost-canada. An article several pages name lists them in page order.
- The foot: a second back link, the share buttons (Copy link with a polite "Link copied."), and the newsletter field.
- Previous and next, related posts (protected), the Next link, then the dark call to action.

---

## MOBILE STRATEGY

Mobile gets a simplified experience prioritizing speed and readability.

- All hover interactions disabled (CSS @media(hover: hover) wrapper)
- Accordion sections: all content visible by default, no hover-reveal
- Custom cursor: hidden on touch devices; on a mouse, hidden until the pointer first moves, then starting at the pointer
- Tap areas (since 22 Nov 2026): every link and button on the homepage, its header, drawer and footer is at least 44px to the finger at 1080px and below. Block links take padding with an equal negative margin, so nothing moves (a full page screenshot at 390 was pixel identical before and after), and their underlines and bands are moved back under the words; inline links (Selected work names, the Start door links) take vertical padding only, which never touches a line; Pause keeps its 32px square with an invisible 46px layer. The skip link, shown only to the keyboard, is the exception. Since the site audit (S-10, 22 Nov 2026) the rest of the site follows: every link and button is at least 24px at every width and 44px at 1080px and below, by the same techniques; boxes that show their edges (the share buttons, Learn more, RGD) take an invisible 44px band centred on them instead of padding (the share buttons' band is also 44px wide on one narrower than that, the X button, since 23 Nov 2026). Three exceptions: discipline tag links are 24.5px at every width (they wrap into rows, 8px apart where they are links, so none covers another), RGD inside the /about founder heading keeps the heading's 34px line (the heading clips its overflow for the text reveal), and the Insights filters are 44px tall but as wide as their word plus 20px, so neighbours never overlap ("AI" is 33px). The header and footer links above 1080px are 17 to 20px tall and pass WCAG 2.5.8 by its spacing rule. Guard: tests/tap-targets.test.ts.
- Navigation: wordmark + menu button at 1080px and below, in the 56px bar. The menu opens as a drawer from the right (Layer 1).
- Image sizes reduced for performance
- Stagger delays reduced or removed
- Column layouts collapse to single column
- Scroll-driven animations: simplified to basic fade-in via IntersectionObserver
- Stats: 2x2 grid below 600px
- Work page: the Grid (the default) in one column at 768px and below, 4:3 frames, the one line always shown, no flip on touch; the Index (?view=index) in one column, the image window sticky under the header, the row at its bottom edge shown. At 768px and below each filter choice stays on one line, the sentence breaking before it (/work and the homepage Selected work heading).

---

## PERFORMANCE BUDGET

Target: Lighthouse 80+ across all metrics. Experience takes priority over perfect scores.

- No animation libraries (GSAP, Framer Motion, etc.)
- All animations: pure CSS + IntersectionObserver
- Images: Next.js Image with proper sizes and priority
- Fonts: Inter loaded via next/font with display swap
- Cursor: requestAnimationFrame for 60fps tracking
- Page transitions: View Transitions API (native, zero bundle cost)
- Prefetch on intent (since 22 Nov 2026 on the homepage, site wide since 23 Nov 2026, site audit S-06): every link to a page of the site is IntentLink (src/components/IntentLink.tsx), the view transition Link with viewport prefetch off and router.prefetch on hover, keyboard focus or touch (the router from useTransitionRouter), so nothing is fetched before the visitor shows intent and Chrome logs no unused preloaded stylesheets. The shared Button and NextPageLink use it, so every internal button and Next link does; external links (Book a discovery call, target _blank) are plain anchors or pass through unchanged. One exception, by owner decision: /work prefetches on sight on the homepage only (the header's Work link there and Selected work's All work), where it adds no stylesheet the homepage lacks; on every other page it preloaded work-index.css unused, so it goes through IntentLink there. global-error keeps next/link with prefetch off (it renders outside the site shell, with no transition provider). Before S-06: 116 unused preload warnings across the audited pages at 390 and 1440 in the first six seconds, and 4 to 23 route prefetches per page; after: 0 warnings, and no prefetch before interaction except /work on the homepage. A hover to click measured 73ms. Guard: tests/intent-link.test.ts, over all of src.
- Scroll reveals: one IntersectionObserver path in every browser (Layer 3), each element revealed once with a CSS transition. No scroll linked animation-timeline: view() for reveals since 22 Nov 2026; the 1px scroll progress line still uses animation-timeline: scroll()
- Exception: Lenis (smooth scroll) is the only approved third-party animation dependency. It provides the decelerated scroll feel that CSS cannot replicate. No other animation libraries are permitted.

---

## EASING REFERENCE

| Purpose                  | Easing                              | Duration    |
|--------------------------|-------------------------------------|-------------|
| Hover transitions        | cubic-bezier(0.23, 1, 0.32, 1)     | 0.2s - 0.3s |
| Fill sweeps              | cubic-bezier(0.23, 1, 0.32, 1)     | 0.4s        |
| Scroll reveals           | cubic-bezier(0.23, 1, 0.32, 1)     | 0.6s - 0.8s |
| Text reveals             | cubic-bezier(0.22, 1, 0.36, 1)     | 0.8s        |
| Image clip reveals       | cubic-bezier(0.77, 0, 0.175, 1)    | 0.8s        |
| Page transitions         | cubic-bezier(0.23, 1, 0.32, 1)     | 0.3s - 0.5s |
| Accordion expand         | cubic-bezier(0.23, 1, 0.32, 1)     | 0.6s        |
| Letter-spacing hover     | ease                                | 0.5s        |
| Cursor state changes     | ease-out                            | 0.3s        |
| Stagger offset           | —                                   | 80 - 100ms  |

Primary easing: cubic-bezier(0.23, 1, 0.32, 1). Fast start, gentle settle. Confident and premium.

---

## IMPLEMENTATION PRIORITY

Phase 1 (immediate): page transitions, scroll reveal variety (done; the Menu + overlay was not built, see Layer 1)
Phase 2 (next): Image clip-path reveals, hover interaction standardization
Phase 3 (polish): Loading states, mobile optimization, performance audit

---

## SITE MAP AND ROUTES (as built)

Live domain: https://studios.houseofsingh.com (canonical everywhere). Hosting: Vercel.

| Route | Rendering |
|---|---|
| / | Static, refreshed every 60 s (ISR) |
| /services, /services/[slug] (brand-identity, visual-media, digital-design, creative-strategy) | ISR 60 s; service copy from src/data/services.ts |
| /services/[slug]/[sub] | ISR 60 s; only the sub pages written in src/data/service-subpages.ts (/services/brand-identity/logo-design and /packaging-design since PR 2; /services/brand-identity/menu-design, /brand-guidelines and /services/visual-media/product-photography since PR 3, Dec 2026), every other address the 404; in the sitemap and llms.txt only when they exist |
| /industries | ISR 60 s; the hub, only while an industry page exists (src/data/industries.ts), otherwise the 404 |
| /industries/[slug] | ISR 60 s; only the industries written in src/data/industries.ts (/industries/coffee-tea since PR 4, Dec 2026; /industries/restaurants-cafes, /jewellery and /beauty-cosmetics since 9 Dec 2026; /industries/ice-cream-gelato since 10 Dec 2026; /industries/clothing-apparel since 11 Dec 2026), every other address the 404; in the sitemap and llms.txt only when they exist |
| /work, /work/[slug] | ISR 60 s; case studies from Sanity: studio work, and Studio Associate pieces whose associate is shown on the website (any other piece the 404) |
| /work/[slug]/share-image | Rendered on request; a shown Studio Associate piece's share image, otherwise a redirect to /share-image.png |
| /insights, /insights/[slug] | ISR 60 s; every published article generated ahead |
| /insights/page/[page] (2 onwards) | ISR 60 s; the archive pages behind "Load more" (a real link), indexed with their own title and canonical, not in the sitemap; 404 past the last page. /insights/page and /insights/page/1 redirect (301) to /insights |
| /about, /careers, /initiatives, /initiatives/[slug] (parallel, commons) | ISR 60 s |
| /approach, /partners, /privacy, /terms | Static, refreshed daily (the founder portrait in every page's structured data is read daily) |
| /start, /brand-pulse, /contact | Rendered on every request (they read query parameters) |
| /sitemap.xml, /llms.txt | Static, refreshed every five minutes (dynamic force-static, revalidate 300), and at once when Sanity publishes (/api/revalidate). Their Sanity reads use revalidate 0, so they never sit in Next's fetch cache (Vercel's data cache): until 3 Dec 2026 the sitemap kept serving the posts of the 28 Nov deployment. Guard: tests/sitemap-posts.test.ts |
| /robots.txt, og and share images | Static |
| Any address no route matches | The root not-found (/_not-found), built ahead, status 404, drawn on the server inside the site shell |
| /initiatives/[slug]/share-image | Rendered on request; redirects to /share-image.png when there is no logo |
| /studio | Sanity Studio, own route group, no site chrome |
| /api/lead, /api/careers, /api/subscribe, /api/brand-pulse, /api/project-planner | POST, forward to n8n (contracts: docs/integrations/n8n.md) |
| /api/consent-region | GET, decides strict consent regions |
| /api/revalidate | POST from the Sanity webhook, signed with SANITY_REVALIDATE_SECRET (constant time check, at most 5 minutes old); refreshes the whole site, the sitemap and llms.txt at once. Then, in after() so it never delays or fails the webhook, IndexNow (src/lib/indexnow.ts, since 4 Dec 2026): the document named in the sanity-document-id header, on create or update, read fresh from Sanity; a post submits its article and /insights (skipped while its publishedAt is in the future), a case study its page and /work, an initiative its programme page only when it renders (parallel, commons; never foundry); everything else nothing. Key from INDEXNOW_KEY (Production; public by design, checked against public/<key>.txt); without it, a log line and no submission. Shared submit code: scripts/indexnow/lib/submit.mjs. Guards: tests/indexnow-site.test.ts, tests/indexnow-routes.test.ts |
| /api/cron/indexnow | GET, Vercel cron once a day (vercel.json, 14:30 UTC: 9:30 in Toronto in winter, 10:30 in summer; Hobby runs it within that hour), with Authorization: Bearer CRON_SECRET (constant time; 401 without it). Submits every post whose publishedAt fell in the last 26 hours, and /insights, so a post scheduled ahead is submitted once its date arrives and a missed webhook is caught. Always 200 otherwise; failures are logged with [indexnow] |

Redirects (next.config.ts, 301): /ai → /approach (Dec 2026; /ai/ too, after Next.js drops the slash); /packages → /start; /plan → /start; /pulse → /brand-pulse; /journal and /journal/* → /insights; /work/meridian, /work/soulbound, /work/test → /work; /insights/page and /insights/page/1 → /insights. Unknown URLs give the site 404 (status 404, noindex, follow), drawn on the server; missing slugs give the same 404 status and copy, drawn in the browser (Layer 7).

When Sanity fails at runtime, pages keep their last good version (src/lib/sanity/resilience.ts); fallback content is used only while building. The same holds when Sanity answers with nothing (since 25 Nov 2026; guard tests/sanity-empty-answer.test.ts): the local case studies (src/data/projects.ts, projectDetails.ts) and the coded initiatives stand in only while building, so a case study Sanity does not have (/work/tedxtoronto) gives the 404 at runtime. A missing image or project never shows another project in its place: a card without an image shows the Cloudy White placeholder at the same size, and every service block without projects shows the same empty state.

Security, as built (audit of 20 Nov 2026, follow up 22 Nov 2026):
- Form routes take JSON only and check the Origin (src/lib/request-guards.ts): the live domain, the production alias house-of-singh-studios.vercel.app, this project's own deployment addresses (house-of-singh-studios-<9 letters or digits>-houseofsinghstudios-projects.vercel.app) and this deployment's own branch address (VERCEL_URL, VERCEL_BRANCH_URL). Never any other *.vercel.app; localhost outside production only.
- Headers (next.config.ts): CSP with frame-src 'none' and upgrade-insecure-requests (violations to /api/csp-report); HSTS two years with includeSubDomains, no preload (the preload list takes only houseofsingh.com); Permissions-Policy turns off camera, microphone, geolocation, payment, usb, serial, hid, display-capture and browsing-topics; COOP same-origin-allow-popups. /studio has its own CSP (frame-src 'self', form-action 'self') and X-Robots-Tag noindex, nofollow.
- Rate limiter (src/lib/rate-limit.ts): each request counts under the first x-forwarded-for address and, when it differs, Vercel's own client address too (clientAddresses).
- Form text: a value that is not a string is empty (a 400, never a 500); one line fields collapse line breaks; landing pages are paths on this site only. Text is sent to n8n as plain text, not HTML encoded: n8n escapes it wherever it builds HTML (docs/integrations/n8n.md); React escapes what the site shows.
- /api/revalidate: the Sanity signature compared in constant time, refused when its timestamp is over 5 minutes from now, the body read up to 64 KB before checking.

---

## ENTITIES AND NAMING (search engines and AI assistants)

Three entities, kept apart and linked by shared @ids in the structured data (src/lib/schema.ts,
src/lib/site-graph.ts) and described in plain sentences in llms.txt ("Who is who", src/lib/llms.ts):

| Entity | What it is | @id | Owned by |
|---|---|---|---|
| Maninder Singh | Person: creative director, photographer and multidisciplinary designer, RGD; founder and creative director of the studio | https://houseofsingh.com/#maninder-singh | houseofsingh.com |
| House of Singh | Parent brand and creative practice of Maninder Singh, since 2014; a registered Canadian trademark | https://houseofsingh.com/#organization | houseofsingh.com |
| House of Singh Studios | The design studio, a venture of House of Singh, founded in Canada in 2023 | https://studios.houseofsingh.com/#organization | this site |

- houseofsingh.com (a separate repository) owns the person and the parent brand entities. This site
  only references them by those @ids (the Person node here describes the same person, with the same
  @id); it never mints its own ids for them.
- Wording: the studio is a "venture" of House of Singh. Never "division" or "subsidiary".
- The studio's Organization description (src/lib/site-graph.ts) ends, since Dec 2026 (owner approved, added, nothing removed), with "House of Singh Studios is a Toronto design studio that does the work of a branding agency: brand identity, packaging, websites, photography and brand strategy for growing businesses." ("growing businesses" since PR 2, owner decision; it read "established businesses" in PR 1)
- "Branding agency" in visible text only, never hidden (no sr-only, aria-label, alt or keywords) and never in llms.txt, in these places (tests/service-subpages.test.ts counts them): the homepage meta description ("A Toronto design studio for businesses comparing branding agencies: brand identity, packaging, websites and photography, led by an RGD designer."; the share description is unchanged), the Organization description above, the /services line under the intro and its first question, the brand identity question "Is House of Singh Studios a branding agency?" (unchanged), and the existing link "what Toronto branding agencies charge" in the brand identity cost answer (unchanged; the owner set five places, this sixth was already there).
- Never publish the studio's exact founding day or month, anywhere (copy, metadata, JSON-LD,
  llms.txt): founded in 2023, nothing more. foundingDate is "2023". The founder's "14+ years" is
  personal experience, not the studio's age; do not change it.
- Never publish the trademark registration number: "HOUSE OF SINGH is a registered Canadian
  trademark", no number. Tests guard llms.txt and the JSON-LD against both.
- The founder's titles, always in this order: "creative director, photographer and
  multidisciplinary designer" (the Person description: "Creative director, photographer and
  multidisciplinary designer based in Toronto, Canada."). His job title on this site stays
  "Founder and Creative Director". RGD is "RGD (Registered Graphic Designers of Canada)".
- The founder's profiles (Person sameAs, src/lib/constants/profiles.ts), in this order: RGD
  (https://rgd.ca/members/profile/manindersingh), LinkedIn
  (https://www.linkedin.com/in/manindersingh333), Instagram (https://www.instagram.com/houseofsingh/),
  X (https://x.com/houseofsingh), Pinterest (https://ca.pinterest.com/houseofsingh). Match
  houseofsingh.com.
- houseofsinghstudios.com redirects to https://studios.houseofsingh.com at the Vercel domain level
  (not in next.config.ts); studios.houseofsingh.com stays the only canonical address.

### Studio Associates (owner approved, 9 Dec 2026)

- The name is "Studio Associates"; one person is a "Studio Associate". An associate is an invited designer in our
  network, credited by name on their own pieces.
- Never "partner": Partners is the client referral programme at /partners. Never staff, team, "our designers" or in
  house.
- Their pieces never count toward the studio's proof: no counts, STUDIO_PROOF_LINE, the hero, the work index, What we
  do, service, industry or Insights related work, or the structured data.
- A client or Commons project an associate worked on stays studio work; their credit on it never changes how the
  project counts.
- One rule in code: isStudioWork (and STUDIO_WORK_GROQ, the same rule inside a query) in src/lib/initiatives/types.ts.
  Guard: tests/associates-model.test.ts.
- Shown, since Branch 4 (owner approved on the canvas and in the Website Blueprint, 9 Dec 2026): a piece has a page
  only while its associate is published with "Show on website" on (SHOWN_ASSOCIATE_PIECE_GROQ; CASE_PAGE_GROQ is
  studio work or a shown piece, read only by the case study page, its build list, the sitemap and IndexNow). A piece
  whose associate is missing or hidden still answers the 404. Every surface renders only when its content exists:
  with no associate in Sanity nothing on the site changes. Surfaces: the piece page and its band (Case Study), the
  credits row, the /work tier (Work Page), the About block (About) and the careers sentence (Careers); copy and
  rules in src/lib/associates.ts, data in src/lib/sanity/associates.ts. Never in llms.txt, the homepage, What we do,
  service, sub page, industry or Insights related work, STUDIO_PROOF_LINE or any count. No photos, emails,
  websites, social links or rates anywhere.

## PRICING

Decided by Maninder, 20 Nov 2026: the site never shows the studio's own prices, not even a starting
price or a floor, in copy, the Project Planner, the contact form, structured data (no priceRange) or
llms.txt. Every path leads to a call or meeting; price comes last, after the call, in the written
proposal. Market price ranges for the industry (service FAQs, Insights articles) are allowed. The guard
is tests/no-studio-prices.test.ts. Insights articles live in Sanity: edit them there to the same rule.

## Protected: intentional work, do not remove

These look unusual or redundant but are deliberate. Any change touching them needs the owner's approval. Report a genuine defect in one of them as a defect; never remove or weaken it as cleanup.

- SEO structure: the semantic H1 swap on service pages (the label is the H1, the hero line an H2), and visually hidden H1s (homepage, Brand Pulse and Project Planner states, the hidden "Brand Pulse result" H1).
- Hidden descriptive link text: the sr-only text in "Learn more" links on /services, after the visible text of each "<Service name> in detail" link in the homepage (02) What we do (moved there from the old Capabilities rows, owner approved; no aria-label, so the name starts with the visible text), and in footer social links; the header home link named by its own text, "House of Singh Studios" (no aria-label).
- Service FAQs and the questions accordion, with FAQPage JSON-LD.
- The structured data graph: ProfessionalService and Organization with @id, founder Person, Service, CreativeWork, Article, BreadcrumbList.
- RGD links (RgdLink and the auto linker in article bodies).
- SITE_OG and WEBSITE_OG (og:type, og:locale en_CA, og:site_name) and the share image routes.
- Related thinking, related work and related services modules, and src/lib/linking.ts. The service sub pages (Dec 2026) were added to the structured data, the sitemap date map, llms.txt and these modules by adding only, owner approved.
- Sitemap lastmod (the static page date map) and llms.txt with its tests.
- Redirects in next.config.ts, and the intentional /initiatives/foundry 404.
- Consent gated GA4, Clarity and Speed Insights: in strict regions nothing loads before consent; elsewhere they load by default with notice and opt out (src/lib/consent.ts). Owner decision, 21 Nov 2026: keep this default; analytics outside strict regions load with notice and opt out, which suits PIPEDA (audit finding 22).
- The analytics helper (src/lib/analytics.ts): page view parameters, trackOnce, the "set" call.
- Lead events and the ?hos_internal and ?hos_debug flags.
- Lead source capture (src/lib/lead-source.ts, src/lib/referrer.ts).
- Partner referrals (?ref=) and their attribution.
- Form protections: honeypots, the shared rate limiter, length limits, timeouts, the partner permission checkbox.
- The Sanity services mirror (sanity/schemas/service.ts and scripts/import-services; the code is the source of truth).
- The Sanity resilience helper (src/lib/sanity/resilience.ts).
- Privacy and terms wording (the latest owner approved change: the job applications line in Section 6, 9 Dec 2026).
- The studio proof rule (isStudioWork and STUDIO_WORK_GROQ, src/lib/initiatives/types.ts): Studio Associate pieces never count as the studio's work, in any list, query, count or structured data (9 Dec 2026). Their own surfaces (Branch 4) show them as the associate's work only, through SHOWN_ASSOCIATE_PIECE_GROQ and CASE_PAGE_GROQ.
- Accessible Ash for small text on light backgrounds, decided 30 Oct 2026 (--text-label, #716F6C), Gunmetal on Cloudy White panels (.surface-cloudy); Marble Ash for non text and for text on dark backgrounds.

---

## SANITY

Sanity Studio is embedded at /studio inside its own route group and deploys with Vercel. Never run `sanity deploy`; it creates a separate hosted Studio that falls out of sync with the code. The one exception: `sanity deploy --external --url https://studios.houseofsingh.com/studio` (with `--schema-required`, so a schema that cannot be stored fails the run), run only by the workflow below; it registers our existing self hosted Studio and its schema with Sanity, and never builds, uploads or creates a hosted Studio.

Schema deploy is different, and automatic: `sanity schema deploy` uploads only the content model (the schema
document `_.schemas.hos-studios` in the production dataset), which tools such as the Sanity MCP server, Agent
Actions and Canvas validate against. It hosts nothing and changes no content. The embedded Studio never updates
that copy itself, so .github/workflows/sanity-schema-deploy.yml runs `npx sanity schema deploy --workspace
hos-studios` on every push to main that changes sanity/, sanity.config.ts or a file under src/ that they import,
directly or through their imports (sixteen today, listed in the workflow; tests/sanity-schema-deploy.test.ts walks
the imports and fails when one is missing from the trigger), and by hand from the Actions tab. A second step then
runs that one exception, `sanity deploy --external --url https://studios.houseofsingh.com/studio --schema-required`: Sanity's tools
validate against the registered Studio (user application h8sx77qg2395sepru27oouhh, urlType external), whose schema
descriptor only this command refreshes; the URL matches that registration, so no new one is made. Its token is the
GitHub secret SANITY_SCHEMA_DEPLOY_TOKEN: a project robot token with the "Deploy Studio (Token only)" permission,
the least both steps accept (the deployStudio grant, no content write). Never put it in Vercel, in .env files or in
the code. In short: `sanity schema deploy` and the external registration, yes, through the workflow; any other
`sanity deploy`, never (the guard test allows only that command, with or without --schema-required, in every workflow and npm script).

Publishing refreshes the site at once: a webhook in sanity.io/manage posts to /api/revalidate, signed with
SANITY_REVALIDATE_SECRET (set on Vercel and on the webhook). Without it, changes wait for each page's own refresh.

Insights order (src/lib/insights-listing.ts): one hero, the newest post marked Featured, then every other
post newest first. Featured never pushes a newer post below an older one. A future publishedAt is fixed in
Studio, not in code.

Homepage hero fieldset (Project documents, collapsed): "Show in the homepage hero" puts a project in the
rotating homepage hero; "Hero order" sorts it (client work always first, then explorations, then by order and
title, six at most); "Hero name" is the caption under the image; "Hero line" the short desktop line under it;
"Field word" is the word in the homepage line while the project's image shows (lower case, plural); "Field" is
not shown on the site at the moment, kept filled for later use; "Hero images" are one to four images, of which
the homepage shows the first; "Hero fit" fills the frame or fits inside it (website screens). Name, line, field, word
and images are required once the project shows. Read by getHeroProjects (src/lib/sanity/projects.ts, order
in src/lib/homepage-hero.ts); the homepage hero shows them.

Site Settings (sanity/schemas/siteSettings.ts): only the About page fields are read (studio image, founder portrait,
name, role, bio and second bio paragraph; src/lib/sanity/queries.ts). Founder role, bio and second paragraph say "When
empty, the About page shows the text written in the code." Hidden since 20 Nov 2026, not deleted (their data stays):
studioName, tagline, description, email, phone, location, instagramUrl, linkedinUrl, ogImage; nothing in src reads
them (tests/site-settings.test.ts).

Testimonials (listed in Studio as "Testimonials"; read by getProofChapters in src/lib/sanity/testimonials.ts, rules in
src/lib/proof.ts): quote, author, role, company, photo, related case study and featured as before, plus "Excerpt" (required,
the part shown in the homepage (03) Proof, copied exactly from the quote), "Key phrase" (required, the words on the
marker band, copied exactly from the excerpt) and "Promise" (optional: Understanding, Time, Effort or People; no two
published testimonials may share one). For each promise the homepage shows the published testimonial that supports it;
without one, or when Sanity fails while building, the coded testimonial for that promise (TESTIMONIALS in
src/lib/constants/homepage-data.ts, the fallback only), so a chapter is never empty. No Review or AggregateRating schema.
Publishing one refreshes the homepage through /api/revalidate, which refreshes the whole site for any document type.

What we do fieldset (Project documents, collapsed, after the Work index): "What we do" (whatWeDo) is up to twelve
entries, each a discipline (a dropdown of the thirty deliverable names from src/data/services.ts) and an image
with hotspot, crop and a required alt; each discipline at most once per project. Read by getWhatWeDoWork
(src/lib/sanity/projects.ts, picked in src/lib/what-we-do.ts): for each discipline, the first project listing
it that is marked client or Commons (explorations, Parallel projects and projects with no type are never used, so "See it in" never reads as client work when it is not), by Homepage order, then newest. The homepage (02) What
we do links that word to the case study and shows the image in its preview.

Website mockup block (blockWebsite, in a case study's Page blocks, since Dec 2026): "Desktop mockup" (required, alt
required; the Figma frame at 1440 wide exported at 2x), "Phone mockup" (optional, alt required when set; 390 wide at 3x),
"Site address" (optional plain text like kave.com, shown in the frame's top bar, never linked; a warning when it starts
with http) and "Caption" (optional). Since Dec 2026: "Main page name" (desktopName, optional, at most 24 characters,
sentence case, read as Home when empty) and "More pages" (pages, optional, 1 to 7, each "Page name", required, at most
24 characters, sentence case, and "Page mockup", a blockImage with required alt: other full length desktop pages of the
same site from our own design files, shown as tabs after the main page); the preview subtitle counts the pages when
there is more than one. The importer takes "desktopName" and "pages": [{ "name", "image" }] with the desktop mockup's
rules. Every field says the mockups come from our own design files, never a screenshot of
the client's live site. Added by hand in Studio, or by the portfolio import ({ "type": "website", "desktop", "phone",
"site", "caption" } in project.json; mockups capped by width, 2880 desktop and 1170 phone, never by the 2800px longest
side, at most 16000 and 20000px tall, JPEG quality 90 at 4:4:4; scripts/import-portfolio/lib/website.mjs and its README).

Project type (projectType, required since 20 Nov 2026): Client, Exploration, Parallel, Commons or Studio Associate
("associate", since 9 Dec 2026: a piece by an invited designer in our network, credited to them, never presented as
studio work); new projects start as Client. Studio requires it (a project without a type cannot be published; the field carries the three definitions)
and the portfolio import refuses a project.json without one (scripts/import-portfolio, checkProjectType, an error
naming the file). Every published project has a type. The client fallback in projectType()
(src/lib/initiatives/types.ts), used by the work index, the hero order, case study labels and tags, only guards old
data; What we do refuses an untyped project outright.

Studio Associates (since 9 Dec 2026; sanity/schemas/associate.ts, listed in the desk as "Studio Associates", by
order): name, slug (from the name, unique), specialty (sentence case, for example Illustration), oneLine (at most 120
characters: what they do best), order and showOnWebsite (on by default), all but order and showOnWebsite required;
the preview reads the name, then the specialty. The schema says: "Shown publicly on the website. The dataset is
public: never store email, phone, rates, payment details, agreement terms or private notes here. Those live in
Airtable." On a case study (sanity/schemas/caseStudyAssociate.ts, after Project type): "Studio Associate"
(associate), a reference shown and required only when the type is Studio Associate; "Credits" (credits), an optional
list of a role and an associate (both required), hidden on associate pieces, for client or Commons projects an
associate worked on. The rules are pure functions in src/lib/initiatives/types.ts (associateFieldHidden,
associateFieldMessage, creditsFieldHidden). Since Branch 4 (9 Dec 2026) the site reads them: getShownAssociates and getAssociatePieces
(src/lib/sanity/associates.ts; associates with showOnWebsite == true, published, with at least one published piece,
in their order), the case study's associate and credits (src/lib/sanity/projects.ts); see Studio Associates under
ENTITIES AND NAMING. The portfolio import takes "projectType": "associate" with "associate": "<slug>" (required for that type,
refused on any other), looks the slug up among published associates on --commit and stops the project, naming the
file, when there is none (checkProjectType, findAssociate). Never create associate documents or associate pieces
from code or tests: fixtures only.

Work index fieldset (Project documents, collapsed, after the Homepage hero; for the Living Index on the
homepage's Selected work and on /work): "Business type" (sector) is one of Food and drink,
Events, Beauty and fragrance, Fashion and jewellery, Home and lifestyle, or Other (on /work, in no business
type; unset reads as Other), the list in src/lib/work-index.ts; "Index images" are up to six images with
required alt text, in order, for the strip under the project name and the image window (empty: the featured
image, then the page blocks' images in page order, each asset once, six at most; each image carries its hotspot
and crop, for heroObjectPosition); "Grid line" (gridLine, optional, at most 70 characters, GRID_LINE_MAX in
src/lib/work-index.ts, since Dec 2026): "One line shown when someone points at the project in the Work grid. Leave
empty to use the business type and the first three deliverables."; "Homepage order" sorts the
projects with "Show on Homepage" on in Selected work, lowest first, six at most. Read by getIndexProjects
(src/lib/sanity/projects.ts), mapped, ranked and selected in src/lib/work-index.ts (client work first, then
newest; a chosen business type or discipline moves matches to the top and hides nothing; ?for= and ?in=). The year
shown is the Studio "Year" only, nothing when it is empty; the publish date only orders the list.
