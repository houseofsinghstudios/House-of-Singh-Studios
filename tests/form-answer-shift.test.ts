// Sending a form never moves the page (Dec 2026). Clarity showed CLS 1.3 on /contact and 0.46 on /careers:
// the thank you replaced the form at a smaller height, and everything below it jumped (measured locally
// against a fake n8n: 0.80 and 0.65 at 390 for a send that took 8 seconds). Now the answer appears in the
// form's own box, which keeps the height it had when sent; the "could not confirm" message and field
// messages keep their space before they appear; "Sending..." keeps the button's size; and the careers
// roles open on their own, so opening one never closes another above it. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { ReservedMessage, SwapLabel } from "@/components/forms/FormAnswer";
import { HUB } from "@/data/industries";

const read = (f: string) => readFileSync(f, "utf8");
const contact = read("src/components/contact/ContactClient.tsx");
const careers = read("src/components/careers/CareersClient.tsx");
const globals = read("src/app/globals.css");
type El = ReactElement<{ children?: ReactNode; className?: string; role?: string; "aria-hidden"?: unknown; "data-ghost"?: string; "data-on"?: string }>;
const kids = (el: El) => ([] as ReactNode[]).concat(el.props.children).filter(isValidElement) as El[];
const text = (n: ReactNode): string => (Array.isArray(n) ? n.map(text).join("") : isValidElement<{ children?: ReactNode }>(n) ? text(n.props.children) : n == null || typeof n === "boolean" ? "" : String(n));

test("the held height: measured as the form is sent, kept as a min-height, released only when the width changes", () => {
  const hook = read("src/lib/use-held-height.ts");
  assert.match(hook, /setHeight\(Math\.ceil\(el\.getBoundingClientRect\(\)\.height\)\)/);
  assert.match(hook, /const style = height === null \? undefined : \{ minHeight: height \};/);
  assert.match(hook, /if \(window\.innerWidth !== width\) setHeight\(null\);/);
});

test("contact: the thank you appears inside the form's box, which keeps its height; it takes focus", () => {
  // The box is the left column, holding the form or the thank you.
  assert.match(contact, /<div className="contact-col-left" ref=\{boxRef\} style=\{boxStyle\}>\s*\{submitted !== null \? \(/);
  // Held before anything in the box changes.
  assert.ok(contact.indexOf("holdBox();") > 0 && contact.indexOf("holdBox();") < contact.indexOf("setSubmitting(true);"));
  assert.match(contact, /ref=\{answerRef\}\s*tabIndex=\{-1\}\s*className="form-answer /);
  assert.match(contact, /if \(submitted !== null\) answerRef\.current\?\.focus\(\);/);
  // "Could not confirm" under the button, its space kept, never above the form.
  assert.match(contact, /<SwapLabel busy=\{submitting\} idle="Send message" busyLabel="Sending\.\.\." \/>\s*<\/Button>\s*\{\/\*[^*]*\*\/\}\s*<ReservedMessage show=\{error\}>\s*We could not confirm your message arrived\./);
  assert.doesNotMatch(contact, /form-error--lead/);
  assert.doesNotMatch(globals, /\.form-error--lead/);
});

test("careers: the answer appears inside the form's box, which keeps its height; roles open on their own", () => {
  assert.match(careers, /<div ref=\{boxRef\} style=\{\{ marginTop: 48, maxWidth: 600, \.\.\.boxStyle \}\}>\s*\{formState === "success" \? \(/);
  assert.ok(careers.indexOf("holdBox();") > 0 && careers.indexOf("holdBox();") < careers.indexOf('setFormState("submitting");'));
  assert.match(careers, /ref=\{answerRef\}\s*tabIndex=\{-1\}\s*className="form-answer"/);
  assert.match(careers, /<SwapLabel busy=\{formState === "submitting"\} idle="Submit application" busyLabel="Sending\.\.\." \/>\s*<\/button>/);
  assert.match(careers, /<ReservedMessage show=\{formState === "error"\}>\s*We could not confirm your application\./);
  // Each role toggles on its own: no single open role that closes the others.
  assert.match(careers, /useState<ReadonlySet<string>>\(\(\) => new Set\(\)\)/);
  assert.match(careers, /isOpen=\{openRoles\.has\(role\.slug\.current\)\}/);
  assert.doesNotMatch(careers, /expandedRole/);
});

test("ReservedMessage keeps its line: an invisible silent copy and the live alert share one grid cell", () => {
  const off = ReservedMessage({ show: false, children: "We could not confirm." }) as El;
  assert.equal(off.props.className, "form-reserve");
  const [ghost, live] = kids(off);
  assert.equal(ghost.props["aria-hidden"], "true");
  assert.equal(ghost.props["data-ghost"], "");
  assert.equal(text(ghost), "We could not confirm.", "the copy is always there, so its height is always kept");
  assert.equal(live.props.role, "alert");
  assert.equal(text(live), "", "nothing to announce until it shows");
  const on = ReservedMessage({ show: true, children: "We could not confirm." }) as El;
  assert.equal(text(kids(on)[1]), "We could not confirm.");
  assert.equal(kids(on)[0].props.className, "form-error", "the shared field message style by default");
  assert.match(globals, /\.form-reserve \{\s*display: grid;\s*\}\s*\.form-reserve > \* \{\s*grid-area: 1 \/ 1;\s*\}\s*\.form-reserve > \[data-ghost\] \{\s*visibility: hidden;\s*\}/);
  // The contact permission message keeps its own line too (one line, two on narrow phones).
  const css = read("src/components/contact/contact.css");
  assert.match(css, /\.contact-error \{\s*min-height: 1\.5em;\s*\}/);
  assert.match(css, /@media \(max-width: 559px\) \{\s*\.contact-error \{\s*min-height: 3em;/);
});

test("SwapLabel: both labels in one cell, the one not in use invisible and silent, so the button keeps its size", () => {
  const idle = SwapLabel({ busy: false, idle: "Send message", busyLabel: "Sending..." }) as El;
  const [a, b] = kids(idle);
  assert.deepEqual([text(a), a.props["data-on"], a.props["aria-hidden"]], ["Send message", "true", undefined]);
  assert.deepEqual([text(b), b.props["data-on"], b.props["aria-hidden"]], ["Sending...", "false", true]);
  const busy = SwapLabel({ busy: true, idle: "Send message", busyLabel: "Sending..." }) as El;
  assert.deepEqual(kids(busy).map((k) => [k.props["data-on"], k.props["aria-hidden"]]), [["false", true], ["true", undefined]]);
  assert.match(globals, /\.label-swap \{\s*display: inline-grid;\s*\}\s*\.label-swap > \* \{\s*grid-area: 1 \/ 1;\s*\}\s*\.label-swap > \[data-on="false"\] \{\s*visibility: hidden;\s*\}/);
});

test("/services: the (Industries) line is the hub's own intro, imported, never retyped", () => {
  const section = read("src/components/industries/IndustriesSection.tsx");
  assert.match(section, /export const INDUSTRIES_LINE = HUB\.intro;/);
  assert.equal(HUB.intro, "Each page shows how customers choose in that market, the rules that shape its branding, the questions owners ask us most, and our work in that market where we have it.");
});
