import { showIndustrySection } from "@/data/industry-index";

// The main pages, in the order the header shows them: the desktop links (Header.tsx) and the drawer
// (MenuDrawer.tsx), which adds Contact after them. One list, so the two never drift apart.
export const SITE_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Approach", href: "/approach" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
] as const;

// The company pages: the footer's Company column (Footer.tsx); the drawer's second group shows all but
// About, which is already a main link.
export const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Initiatives", href: "/initiatives" },
  { label: "Partners", href: "/partners" },
  { label: "Careers", href: "/careers" },
] as const;

// The industries hub: in the footer's Studio column and the drawer's second group, only once
// INDUSTRY_SECTION_MIN industry pages are live (showIndustrySection, counted from the slugs only index,
// so no page copy comes into the browser).
export const INDUSTRIES_LINK = { label: "Industries", href: "/industries" } as const;
export const industriesLinks = () => (showIndustrySection() ? [INDUSTRIES_LINK] : []);

// The drawer's quieter second group, under its six main links (Dec 2026): Industries (while shown),
// Initiatives, Partners and Careers. Nothing retyped: both lists above.
export const DRAWER_MORE_LINKS = [...industriesLinks(), ...COMPANY_LINKS.filter((link) => link.href !== "/about")];
