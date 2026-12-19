// Sending a form never moves the page (Dec 2026). Clarity showed CLS 1.3 on /contact and 0.46 on /careers:
// the thank you replaced the form at a smaller height, and everything below it jumped (measured locally
// against a fake n8n: 0.80 and 0.65 at 390 for a send that took 8 seconds). Now the thank you appears in
// the form's own box, which keeps the height it had when sent; "Sending..." keeps the button's size; and
// the careers roles open on their own, so opening one never closes another above it. The rare "could not
// confirm" message shows under the button only when it happens and may push the page down: no space is
// kept for it at rest (owner decision, Dec 2026). Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { SwapLabel } from "@/components/forms/FormAnswer";
import { HUB } from "@/data/industries";

const read = (f: string) => readFileSync(f, "utf8");
const contact = read("src/components/contact/ContactClient.tsx");
const careers = read("src/components/careers/CareersClient.tsx");
const globals = read("src/app/globals.css");
type El = ReactElement<{ children?: ReactNode; "aria-hidden"?: unknown; "data-on"?: string }>;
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
  // "Could not confirm" under the button, only when it happens (no space kept), never above the form.
  assert.match(contact, /<SwapLabel busy=\{submitting\} idle="Send message" busyLabel="Sending\.\.\." \/>\s*<\/Button>\s*\{\/\*[^*]*\*\/\}\s*\{error && \(\s*<p role="alert" className="form-error">\s*We could not confirm your message arrived\./);
  assert.doesNotMatch(contact, /form-error--lead/);
  assert.doesNotMatch(globals, /\.form-error--lead/);
});

test("careers: the answer appears inside the form's box, which keeps its height; roles open on their own", () => {
  assert.match(careers, /<div ref=\{boxRef\} style=\{\{ marginTop: 48, maxWidth: 600, \.\.\.boxStyle \}\}>\s*\{formState === "success" \? \(/);
  assert.ok(careers.indexOf("holdBox();") > 0 && careers.indexOf("holdBox();") < careers.indexOf('setFormState("submitting");'));
  assert.match(careers, /ref=\{answerRef\}\s*tabIndex=\{-1\}\s*className="form-answer"/);
  assert.match(careers, /<SwapLabel busy=\{formState === "submitting"\} idle="Submit application" busyLabel="Sending\.\.\." \/>\s*<\/button>/);
  assert.match(careers, /\{formState === "error" && \(\s*<p role="alert" className="form-error">\s*We could not confirm your application\./);
  // Each role toggles on its own: no single open role that closes the others.
  assert.match(careers, /useState<ReadonlySet<string>>\(\(\) => new Set\(\)\)/);
  assert.match(careers, /isOpen=\{openRoles\.has\(role\.slug\.current\)\}/);
  assert.doesNotMatch(careers, /expandedRole/);
});

test("planner send form (/start and the homepage sheet): the same send behaviour as /contact and /careers", () => {
  const send = read("src/components/project-planner/PlannerSendForm.tsx");
  // The box holds the form or the success line, and keeps its height once sent.
  assert.match(send, /const \[boxRef, boxStyle, holdBox\] = useHeldHeight<HTMLDivElement>\(\);/);
  assert.match(send, /<div ref=\{boxRef\} style=\{boxStyle\}>\s*\{sent \? \(/);
  // Held before anything in the box changes.
  assert.ok(send.indexOf("onHold();") > 0 && send.indexOf("onHold();") < send.indexOf('setStatus("sending");'));
  // The success line sits at the top of the box and takes focus; the planner's own words.
  assert.match(send, /<p ref=\{answerRef\} tabIndex=\{-1\} className="pp-note pp-send-answer form-answer">\{SEND\.success\}<\/p>/);
  assert.match(send, /if \(sent\) answerRef\.current\?\.focus\(\);/);
  // "Sending..." keeps the button's size.
  assert.match(send, /<SwapLabel busy=\{sending\} idle=\{SEND\.button\} busyLabel=\{SEND\.sending\} \/>\s*<\/button>/);
  // Could not confirm: under the button only when it happens, focus back on the button after it.
  assert.match(send, /<\/button>\s*\{\/\*[^*]*\*\/\}\s*\{status === "error" && <p className="form-error" role="alert">\{SEND\.failure\}<\/p>\}\s*<\/form>/);
  assert.match(send, /if \(status === "error" && document\.activeElement === document\.body\) buttonRef\.current\?\.focus\(\{ preventScroll: true \}\);/);
  assert.doesNotMatch(send, /ReservedMessage|data-ghost/);
});

test("could not confirm: no space kept for it at rest; the field message keeps its line", () => {
  // Rare, so no reserved gap under the button that every visitor would see (owner decision, Dec 2026).
  for (const src of [contact, careers]) assert.doesNotMatch(src, /ReservedMessage|data-ghost/);
  assert.doesNotMatch(read("src/components/forms/FormAnswer.tsx"), /ReservedMessage/);
  assert.doesNotMatch(globals, /\.form-reserve/);
  // The contact permission message under the introduction tick keeps its line, as before.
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
