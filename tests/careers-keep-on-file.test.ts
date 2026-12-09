// The careers form's optional "keep on file" consent (9 Dec 2026): unticked by default, sent as
// keepOnFile (true, or "on" from a plain form post; anything else false, never a 400), the exact label
// and confirmation, and the privacy line the owner approved for it. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KEEP_ON_FILE_CONFIRMATION, KEEP_ON_FILE_LABEL, checkCareers, cleanCareers, readKeepOnFile } from "@/lib/careers";

const read = (f: string) => readFileSync(f, "utf8");
const FORM = "src/components/careers/CareersClient.tsx";
const valid = { name: "Ada", email: "ada@example.com", role: "Designer" };

test("keepOnFile: false by default, true only for true or a ticked box's \"on\"", () => {
  assert.equal(cleanCareers(valid).keepOnFile, false, "missing");
  assert.equal(cleanCareers({ ...valid, keepOnFile: true }).keepOnFile, true);
  assert.equal(cleanCareers({ ...valid, keepOnFile: "on" }).keepOnFile, true, "a ticked checkbox in a form post");
  for (const v of [false, "true", "yes", "off", 1, 0, null, {}, [], "ON"]) {
    assert.equal(readKeepOnFile(v), false, JSON.stringify(v));
    assert.equal(cleanCareers({ ...valid, keepOnFile: v }).keepOnFile, false, JSON.stringify(v));
  }
});

test("never a reason to refuse an application", () => {
  for (const v of [undefined, true, false, "on", "nonsense", 42, { a: 1 }]) {
    assert.equal(checkCareers(cleanCareers({ ...valid, keepOnFile: v })), null, String(v));
  }
  // The route forwards every cleaned field, keepOnFile included, and its plain form post handling is
  // unchanged: a post without JavaScript is answered "not sent" before anything is read.
  const route = read("src/app/api/careers/route.ts");
  assert.match(route, /const fields = cleanCareers\(body\);/);
  assert.match(route, /\.\.\.fields,\s*source: "careers-page",/);
  assert.ok(route.indexOf("noScriptPost(request") < route.indexOf("readBodyText(request)"));
  assert.match(route, /heading: "Your application was not sent\."/);
});

test("the label and the confirmation, word for word", () => {
  assert.equal(KEEP_ON_FILE_LABEL, "If you are not hiring for my role, you may keep my portfolio on file for future project work.");
  assert.equal(KEEP_ON_FILE_CONFIRMATION, "We have kept your portfolio on file for future project work, as you asked.");
});

test("the form: an unticked checkbox with a real label, after the message and before submit, sent as keepOnFile", () => {
  const form = read(FORM);
  assert.match(form, /const \[keepOnFile, setKeepOnFile\] = useState\(false\);/);
  assert.match(form, /<label className="pp-tick careers-tick">\s*<input\s*id="careers-keep-on-file"\s*type="checkbox"\s*name="keepOnFile"\s*checked=\{keepOnFile\}/);
  assert.match(form, /<span>\{KEEP_ON_FILE_LABEL\}<\/span>\s*<\/label>/);
  const message = form.indexOf('id="careers-message"');
  const box = form.indexOf('id="careers-keep-on-file"');
  const submit = form.indexOf('type="submit"');
  assert.ok(message < box && box < submit, "after the message field, before submit");
  assert.match(form, /body: JSON\.stringify\(\{ \.\.\.formData, keepOnFile, honeypot, submissionId: id \}\)/);
  // The confirmation shows only when the sent application said so.
  assert.match(form, /setKeptOnFile\(keepOnFile\);/);
  assert.match(form, /\{keptOnFile && \(\s*<p className="careers-kept"[^>]*>\s*\{KEEP_ON_FILE_CONFIRMATION\}/);
  // Tap area: 44px at 1080px and below.
  const css = read("src/components/careers/careers.css");
  assert.match(css.slice(css.lastIndexOf("@media (max-width: 1080px)")), /\.careers-tick \{\s*padding: 12px 0;\s*margin: -12px 0;/);
  // Never named after another programme.
  assert.doesNotMatch(form + read("src/lib/careers.ts"), /Studio Associates/i);
});

test("privacy: the owner approved job applications line in Section 6, and the new date", () => {
  const privacy = read("src/app/(site)/privacy/page.tsx");
  assert.match(privacy, /up to a maximum of seven years from last contact unless a longer period is required by law\. Job applications are kept while we consider them\. If you ask us to keep your portfolio on file for future project work, we keep your application for up to two years from when you send it, and you can ask us to remove it at any time\./);
  assert.match(privacy, /Last updated: December 9, 2026/);
});
