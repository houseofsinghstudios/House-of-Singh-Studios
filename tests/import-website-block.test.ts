// Portfolio import: the website block. Mockups from our own design files, capped by width (never the
// 2800px longest side rule), not taller than the limit, only in website blocks, and written to Sanity
// as blockWebsite. Run with: npm run test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { validateProject } from "../scripts/import-portfolio/lib/project.mjs";
import { buildDocument } from "../scripts/import-portfolio/lib/sanity.mjs";
import { processImage } from "../scripts/import-portfolio/lib/images.mjs";
import { runProject } from "../scripts/import-portfolio/lib/run.mjs";
import { BLOCK_TYPES } from "../scripts/import-portfolio/lib/config.mjs";
import { WEBSITE } from "../scripts/import-portfolio/lib/website.mjs";

const EXAMPLE = path.join(process.cwd(), "scripts/import-portfolio/example");
let root = "";
before(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "hos-import-website-"));
});
after(() => fs.rmSync(root, { recursive: true, force: true }));

const plain = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: { r: 247, g: 246, b: 245 } } });

type Sizes = { desktop?: [number, number]; phone?: [number, number] };
// The bundled example plus one website block (or the given block) and its mockups.
async function makeProject(slug: string, block: Record<string, unknown>, sizes: Sizes = {}, extraBlocks: Record<string, unknown>[] = []) {
  const dir = path.join(root, slug);
  fs.mkdirSync(dir, { recursive: true });
  const meta = JSON.parse(fs.readFileSync(path.join(EXAMPLE, "project.json"), "utf8"));
  meta.images["website-desktop.png"] = "The Harbour and Pine homepage design on desktop";
  meta.images["website-phone.png"] = "The Harbour and Pine homepage design on a phone";
  meta.blocks = [...meta.blocks, ...extraBlocks, block];
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(meta));
  fs.copyFileSync(path.join(EXAMPLE, "copy.md"), path.join(dir, "copy.md"));
  for (const file of Object.keys(meta.images)) {
    if (file.endsWith(".png")) continue;
    await plain(1200, 900).jpeg().toFile(path.join(dir, file));
  }
  const [dw, dh] = sizes.desktop ?? [2880, 4000];
  const [pw, ph] = sizes.phone ?? [1170, 4000];
  await plain(dw, dh).png().toFile(path.join(dir, "website-desktop.png"));
  await plain(pw, ph).png().toFile(path.join(dir, "website-phone.png"));
  return dir;
}

// The same, with more pages of the site: their mockups, alt text and sizes.
async function makePagesProject(slug: string, block: Record<string, unknown>, pages: Record<string, [number, number]>) {
  const dir = await makeProject(slug, block);
  const metaFile = path.join(dir, "project.json");
  const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
  for (const [file, [w, h]] of Object.entries(pages)) {
    meta.images[file] = `The Harbour and Pine ${file.replace(/^website-|\.png$/g, "")} page design on desktop`;
    await plain(w, h).png().toFile(path.join(dir, file));
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta));
  return dir;
}

const WEBSITE_BLOCK = { type: "website", desktop: "website-desktop.png", phone: "website-phone.png", site: "harbourandpine.com", caption: "Homepage design" };

test("a website block validates and is written as blockWebsite with both mockups, the site and the caption", async () => {
  const project = await validateProject("site-ok", await makeProject("site-ok", WEBSITE_BLOCK));
  assert.deepEqual(project.errors, []);
  const entry = project.plan.at(-1);
  assert.equal(entry.type, "website");
  assert.equal(entry.desktop, "website-desktop.png");
  assert.equal(entry.phone, "website-phone.png");
  assert.equal(project.mockups.get("website-desktop.png"), "desktop");
  assert.equal(project.mockups.get("website-phone.png"), "phone");
  const refs = new Map(project.uploadFiles.map((f: string) => [f, `image-${f}`]));
  const block = buildDocument(project, refs).blocks.at(-1);
  assert.equal(BLOCK_TYPES.website, "blockWebsite");
  assert.equal(block._type, "blockWebsite");
  assert.equal(block.desktop.asset._ref, "image-website-desktop.png");
  assert.equal(block.desktop.alt, "The Harbour and Pine homepage design on desktop");
  assert.equal(block.phone.asset._ref, "image-website-phone.png");
  assert.equal(block.site, "harbourandpine.com");
  assert.equal(block.caption, "Homepage design");
});

test("the phone mockup, site and caption are optional", async () => {
  const project = await validateProject("site-desktop", await makeProject("site-desktop", { type: "website", desktop: "website-desktop.png" }));
  assert.deepEqual(project.errors, []);
  const refs = new Map(project.uploadFiles.map((f: string) => [f, `image-${f}`]));
  const block = buildDocument(project, refs).blocks.at(-1);
  assert.deepEqual(Object.keys(block).sort(), ["_key", "_type", "desktop"]);
});

test("validation messages: no desktop, an address with https, a mockup used elsewhere, the same file twice", async () => {
  const noDesktop = await validateProject("no-desktop", await makeProject("no-desktop", { type: "website", phone: "website-phone.png" }));
  assert.ok(noDesktop.errors.some((e: string) => /Block 8 \(website\), "desktop": missing\. A website block needs "desktop", the full page desktop mockup, for example "website-desktop\.png"\./.test(e)), noDesktop.errors.join("\n"));

  const https = await validateProject("https", await makeProject("https", { ...WEBSITE_BLOCK, site: "https://harbourandpine.com" }));
  assert.ok(https.errors.some((e: string) => /"site": write the address without http:\/\/ or https:\/\/, like "kave\.com"/.test(e)));

  const reused = await validateProject("reused", await makeProject("reused", WEBSITE_BLOCK, {}, [{ type: "full", image: "website-desktop.png" }]));
  assert.ok(reused.errors.some((e: string) => /"website-desktop\.png" is a website mockup \(desktop\) and can only be used in a website block\. It is also used in block 8\./.test(e)), reused.errors.join("\n"));

  const twice = await validateProject("twice", await makeProject("twice", { type: "website", desktop: "website-desktop.png", phone: "website-desktop.png" }));
  assert.ok(twice.errors.some((e: string) => /"phone": "website-desktop\.png" is also the desktop mockup/.test(e)));
});

test("size: a 1x export warns that text will be soft; a page over the height limit stops the import", async () => {
  const soft = await validateProject("soft", await makeProject("soft", WEBSITE_BLOCK, { desktop: [1440, 4000], phone: [390, 3000] }));
  assert.deepEqual(soft.errors, []);
  assert.ok(soft.warnings.some((w: string) => /website-desktop\.png is 1440px wide: export the desktop frame at 1440 wide, exported at 2x \(2880 wide\)/.test(w)));
  assert.ok(soft.warnings.some((w: string) => /website-phone\.png is 390px wide: export the phone frame at 390 wide, exported at 3x \(1170 wide\)/.test(w)));

  const tall = await validateProject("tall", await makeProject("tall", WEBSITE_BLOCK, { desktop: [1000, 16100] }));
  assert.ok(tall.errors.some((e: string) => /website-desktop\.png is 16100px tall at 1000 wide\. A desktop mockup can be at most 16000px tall/.test(e)), tall.errors.join("\n"));
  assert.equal(WEBSITE.desktop.maxHeight, 16000);
  assert.equal(WEBSITE.phone.maxHeight, 20000);
});

test("processing: mockups are capped by width, never by the 2800 longest side; photos keep the old rule", async () => {
  const dir = path.join(root, "processing");
  fs.mkdirSync(dir, { recursive: true });
  await plain(3000, 6000).png().toFile(path.join(dir, "desktop.png"));
  await plain(1500, 3000).png().toFile(path.join(dir, "phone.png"));
  const desktop = await processImage(path.join(dir, "desktop.png"), "desktop");
  assert.deepEqual([desktop.after.width, desktop.after.height], [2880, 5760]);
  const phone = await processImage(path.join(dir, "phone.png"), "phone");
  assert.deepEqual([phone.after.width, phone.after.height], [1170, 2340]);
  const photo = await processImage(path.join(dir, "desktop.png"));
  assert.deepEqual([photo.after.width, photo.after.height], [1400, 2800]);
});

test("the dry run lists the mockups like any other image", async () => {
  await makeProject("dry-site", WEBSITE_BLOCK);
  const lines: string[] = [];
  const log = console.log;
  console.log = (...a: unknown[]) => void lines.push(a.map(String).join(" "));
  try {
    const result = await runProject("dry-site", { dryRun: true, client: null, overwrite: false, importDir: root });
    assert.equal(result.status, "would create");
  } finally {
    console.log = log;
  }
  const text = lines.join("\n");
  assert.match(text, / 8 +website +site: harbourandpine\.com {2}caption: "Homepage design"/);
  assert.match(text, /website-desktop\.png \(desktop\)\s+2880 x 4000/);
  assert.match(text, /website-phone\.png \(phone\)\s+1170 x 4000/);
});

// ── More pages in one frame (Dec 2026) ──

const PAGES_BLOCK = {
  type: "website",
  desktop: "website-desktop.png",
  desktopName: "Home",
  pages: [{ name: "Shop", image: "website-shop.png" }, { name: "Product page", image: "website-product.png" }],
  site: "harbourandpine.com",
};
const PAGE_FILES: Record<string, [number, number]> = { "website-shop.png": [2880, 6000], "website-product.png": [2880, 3000] };

test("more pages: validated as desktop mockups and written as named pages after the main page", async () => {
  const project = await validateProject("pages-ok", await makePagesProject("pages-ok", PAGES_BLOCK, PAGE_FILES));
  assert.deepEqual(project.errors, []);
  const entry = project.plan.at(-1);
  assert.equal(entry.desktopName, "Home");
  assert.deepEqual(entry.pages, [{ name: "Shop", image: "website-shop.png" }, { name: "Product page", image: "website-product.png" }]);
  assert.equal(project.mockups.get("website-shop.png"), "desktop", "the same width cap, height limit and quality as the main page");
  assert.equal(project.mockups.get("website-product.png"), "desktop");
  const refs = new Map(project.uploadFiles.map((f: string) => [f, `image-${f}`]));
  const block = buildDocument(project, refs).blocks.at(-1);
  assert.equal(block.desktopName, "Home");
  assert.deepEqual(
    block.pages.map((p: { _type: string; name: string; image: { asset: { _ref: string }; alt: string } }) => [p._type, p.name, p.image.asset._ref]),
    [["websitePage", "Shop", "image-website-shop.png"], ["websitePage", "Product page", "image-website-product.png"]],
  );
  assert.ok(block.pages.every((p: { _key: string; image: { alt: string } }) => p._key && p.image.alt));
});

test("more pages: messages for too many, a missing or long name, Title Case, the same file twice, a page too tall", async () => {
  const eight = Array.from({ length: 8 }, (_, i) => ({ name: `Page ${i + 1}`.toLowerCase().replace(/^p/, "P"), image: "website-shop.png" }));
  const many = await validateProject("pages-many", await makePagesProject("pages-many", { ...PAGES_BLOCK, pages: eight }, PAGE_FILES));
  assert.ok(many.errors.some((e: string) => /"pages": a list of 1 to 7 pages/.test(e)), many.errors.join("\n"));
  const named = await validateProject(
    "pages-names",
    await makePagesProject("pages-names", { ...PAGES_BLOCK, pages: [{ name: "", image: "website-shop.png" }, { name: "Product Page", image: "website-product.png" }] }, PAGE_FILES),
  );
  assert.ok(named.errors.some((e: string) => /"pages\[1\]"\.name: name the page/.test(e)), named.errors.join("\n"));
  assert.ok(named.errors.some((e: string) => /"Product Page" should be in sentence case/.test(e)), named.errors.join("\n"));
  const long = await validateProject("pages-long", await makePagesProject("pages-long", { ...PAGES_BLOCK, pages: [{ name: "A very long page name indeed", image: "website-shop.png" }] }, PAGE_FILES));
  assert.ok(long.errors.some((e: string) => /is 28 characters\. A page name can be at most 24/.test(e)), long.errors.join("\n"));
  const twice = await validateProject("pages-twice", await makePagesProject("pages-twice", { ...PAGES_BLOCK, pages: [{ name: "Shop", image: "website-desktop.png" }] }, PAGE_FILES));
  assert.ok(twice.errors.some((e: string) => /"website-desktop\.png" is used for two pages of this block/.test(e)), twice.errors.join("\n"));
  const tall = await validateProject("pages-tall", await makePagesProject("pages-tall", PAGES_BLOCK, { ...PAGE_FILES, "website-shop.png": [2880, 16100] }));
  assert.ok(tall.errors.some((e: string) => /website-shop\.png is 16100px tall at 2880 wide\. A desktop mockup can be at most 16000px tall/.test(e)), tall.errors.join("\n"));
  assert.deepEqual([WEBSITE.maxMorePages, WEBSITE.pageNameMax], [7, 24]);
});

test("more pages: the dry run lists each page's mockup with its name", async () => {
  await makePagesProject("dry-pages", PAGES_BLOCK, PAGE_FILES);
  const lines: string[] = [];
  const log = console.log;
  console.log = (...a: unknown[]) => void lines.push(a.map(String).join(" "));
  try {
    await runProject("dry-pages", { dryRun: true, client: null, overwrite: false, importDir: root });
  } finally {
    console.log = log;
  }
  const text = lines.join("\n");
  assert.match(text, /website-desktop\.png \(desktop, home\)/);
  assert.match(text, /website-shop\.png \(desktop, shop\)\s+2880 x 6000/);
  assert.match(text, /website-product\.png \(desktop, product page\)/);
});
