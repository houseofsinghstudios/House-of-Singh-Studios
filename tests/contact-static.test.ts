// /contact is built once (17 Dec 2026; it was rendered on every request to read ?service=). The four
// ?service= values that preselect the form have their own prebuilt pages, /contact/<value>, served by
// a rewrite for /contact?service=<value>, so the preselection is in the HTML with or without
// JavaScript and nothing on the page moves. Any other value lands on the plain form, as before.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contactServiceFromQuery, PARTNER_SERVICES } from "@/lib/partners/forms";
import { NOMINATION_SERVICES } from "@/lib/initiatives/nominations";
import { CONTACT_QUERY_SERVICES } from "@/lib/contact-services";

const read = (file: string) => readFileSync(file, "utf8");
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("/contact is static: it reads no query parameters", () => {
  const page = code("src/app/(site)/contact/page.tsx");
  assert.doesNotMatch(page, /searchParams|headers\(|cookies\(|dynamic\s*=/);
  assert.match(page, /<ContactPageBody initialService="" \/>/);
});

test("each of the four ?service= values has a prebuilt page that preselects it", () => {
  assert.deepEqual([...CONTACT_QUERY_SERVICES].sort(), ["commons", "introduction", "parallel", "partnership"]);
  assert.deepEqual([...CONTACT_QUERY_SERVICES], [...Object.keys(NOMINATION_SERVICES), ...Object.keys(PARTNER_SERVICES)]);
  const labels = { parallel: "Parallel suggestion", commons: "Commons nomination (pro bono)", introduction: "Introducing a client", partnership: "Becoming a partner" };
  for (const [value, label] of Object.entries(labels)) assert.equal(contactServiceFromQuery(value), label, value);
  const variant = code("src/app/(site)/contact/[service]/page.tsx");
  assert.match(variant, /export const dynamicParams = false;/, "any other value is the 404, never built on request");
  assert.match(variant, /return CONTACT_QUERY_SERVICES\.map\(\(service\) => \(\{ service \}\)\);/);
  assert.match(variant, /<ContactPageBody initialService=\{contactServiceFromQuery\(service\)\} \/>/);
  // Every variant keeps /contact as its canonical address, as /contact?service= did.
  assert.match(read("src/app/(site)/contact/contact-page.tsx"), /canonical: 'https:\/\/studios\.houseofsingh\.com\/contact'/);
});

test("the rewrite serves /contact?service=<value> from /contact/<value> for exactly those four values", () => {
  const config = read("next.config.ts");
  const rewrite = config.slice(config.indexOf("async rewrites()"), config.indexOf("async headers()"));
  assert.match(rewrite, /beforeFiles: \[\s*\{\s*source: "\/contact",\s*has: \[\{ type: "query", key: "service", value: "\(\?<service>([a-z|]+)\)" \}\],\s*destination: "\/contact\/:service",/);
  const values = rewrite.match(/\(\?<service>([a-z|]+)\)/)![1].split("|").sort();
  assert.deepEqual(values, [...CONTACT_QUERY_SERVICES].sort());
  // The sitemap rewrite is unchanged.
  assert.match(rewrite, /afterFiles: \[\{ source: "\/sitemap\.xml", destination: "\/site-urls\.xml" \}\]/);
});
