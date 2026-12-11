// The website block: full length page mockups from our own design files, shown scrolling inside a
// browser frame on the case study page. Local file reads only (image headers). No network.
//
// Mockups are tall pages, so they skip the usual longest side rule (MAX_EDGE), which would shrink the
// text until it cannot be read. They are capped by width instead, and must not be taller than a set
// height (a longer page is shortened or split in Figma, never squashed).

import path from "node:path";
import sharp from "sharp";

export const WEBSITE = {
  // Figma: the desktop frame at 1440 wide exported at 2x, the phone frame at 390 wide at 3x.
  desktop: { width: 2880, minWidth: 2880, figma: "the desktop frame at 1440 wide, exported at 2x", maxHeight: 16000 },
  phone: { width: 1170, minWidth: 1170, figma: "the phone frame at 390 wide, exported at 3x", maxHeight: 20000 },
  // JPEG at quality 90 with full colour detail (4:4:4), so small text stays crisp.
  quality: 90,
  // A file over this is reported in the dry run: it still uploads, but the page will be slow to show it.
  bigBytes: 6 * 1024 * 1024,
  // "pages": more pages of the same site, shown as tabs after the main page (src/lib/website-pages.ts).
  maxMorePages: 7,
  pageNameMax: 24,
};

// A page's name, shown in its tab and the frame's top bar: text, at most 24 characters, sentence case.
export function checkPageName(value, where, errors) {
  if (typeof value !== "string" || !value.trim()) {
    errors.push(`${where}: name the page, like "Shop" or "Product page".`);
    return undefined;
  }
  const name = value.trim();
  if (name.length > WEBSITE.pageNameMax) {
    errors.push(`${where}: "${name}" is ${name.length} characters. A page name can be at most ${WEBSITE.pageNameMax}.`);
    return undefined;
  }
  if (/[A-Z]/.test(name.slice(1))) {
    errors.push(`${where}: "${name}" should be in sentence case, like "Product page".`);
    return undefined;
  }
  return name;
}

// The roles a website block gives its files: "desktop" or "phone"; more pages are desktop mockups.
// Block numbers per file come from usage.
export function mockupRoles(plan) {
  const roles = new Map();
  for (const b of plan) {
    if (b.type !== "website") continue;
    if (b.desktop) roles.set(b.desktop, "desktop");
    for (const page of b.pages || []) roles.set(page.image, "desktop");
    if (b.phone) roles.set(b.phone, "phone");
  }
  return roles;
}

// The site address shown in the frame's top bar: plain text, no http, never a link.
export function checkSite(value, where, errors) {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string") {
    errors.push(`${where}: must be text, like "kave.com".`);
    return undefined;
  }
  const site = value.trim();
  if (/^https?:\/\//i.test(site)) {
    errors.push(`${where}: write the address without http:// or https://, like "kave.com". It is shown in the frame, not linked.`);
    return undefined;
  }
  return site || undefined;
}

// A mockup belongs in a website block only: anywhere else it would show as one very tall image.
export function checkMockupUse(roles, usage, plan, errors) {
  const websiteBlocks = new Set(plan.filter((b) => b.type === "website").map((b) => b.n));
  for (const [file, role] of roles) {
    const elsewhere = (usage.get(file) || []).filter((n) => n !== "hero" && !websiteBlocks.has(n));
    if (elsewhere.length) {
      errors.push(`"${file}" is a website mockup (${role}) and can only be used in a website block. It is also used in block ${elsewhere.join(" and ")}.`);
    }
  }
}

// The size of each mockup as a reader of the file sees it: too narrow is soft text, too tall is refused.
export async function checkMockupShapes(dir, roles, errors, warnings) {
  for (const [file, role] of roles) {
    const spec = WEBSITE[role];
    let meta;
    try {
      meta = await sharp(path.join(dir, file)).metadata();
    } catch (err) {
      errors.push(`${file} could not be read as an image: ${err.message}`);
      continue;
    }
    const sideways = (meta.orientation || 1) >= 5;
    const width = sideways ? meta.height : meta.width;
    const height = sideways ? meta.width : meta.height;
    if (!width || !height) continue;
    if (width < spec.minWidth) {
      warnings.push(`${file} is ${width}px wide: export ${spec.figma} (${spec.minWidth} wide) so the text stays sharp.`);
    }
    // The height it will have once capped at the width.
    const shownHeight = Math.round(width > spec.width ? (height * spec.width) / width : height);
    if (shownHeight > spec.maxHeight) {
      errors.push(
        `${file} is ${shownHeight}px tall at ${Math.min(width, spec.width)} wide. A ${role} mockup can be at most ${spec.maxHeight}px tall: export a shorter page, or split it into two website blocks.`
      );
    }
    if (height < width) {
      warnings.push(`${file} is wider than it is tall (${width}x${height}). A website mockup is usually the full page height: check it is the right file.`);
    }
  }
}
