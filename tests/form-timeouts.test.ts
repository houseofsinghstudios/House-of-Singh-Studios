// Form routes wait long enough for n8n, and the forms say the truth when a send cannot be confirmed
// (owner approved, 11 Dec 2026). n8n answers once the record is saved (a Respond to Webhook node right
// after the Airtable save), normally in 1 to 7 seconds; the routes wait up to N8N_TIMEOUT_MS and may run
// for maxDuration 30. Honeypots, the rate limiter, length limits, origin checks and submission ids are
// unchanged. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f: string) => readFileSync(f, "utf8");
const ROUTES = ["careers", "lead", "project-planner", "brand-pulse", "subscribe"].map((r) => `src/app/api/${r}/route.ts`);
// JSX text across lines reads as one line of words.
const words = (f: string) => read(f).replace(/\s+/g, " ");

test("one timeout for n8n, 25 seconds", () => {
  assert.match(read("src/lib/n8n.ts"), /export const N8N_TIMEOUT_MS = 25000;/);
});

test("every form route waits N8N_TIMEOUT_MS, logs it from the constant and may run for 30 seconds", () => {
  for (const route of ROUTES) {
    const src = read(route);
    assert.match(src, /import \{ N8N_TIMEOUT_MS, n8nTarget, postToN8n \} from "@\/lib\/n8n";/, route);
    assert.match(src, /postToN8n\([\s\S]*?N8N_TIMEOUT_MS,?\s*\)/, `${route}: passes the constant`);
    assert.doesNotMatch(src, /10000/, `${route}: no literal timeout`);
    assert.doesNotMatch(src, /after 10 seconds/, route);
    assert.match(src, /log\.error\(`n8n webhook timed out after \$\{N8N_TIMEOUT_MS \/ 1000\} seconds`\);/, route);
    assert.match(src, /^export const maxDuration = 30;$/m, route);
    // The same answers as before: 504 on a timeout, N8N_FAILED (502) on a failed n8n answer.
    assert.match(src, /TimeoutError[\s\S]*?504/, route);
    assert.match(src, /N8N_FAILED/, route);
  }
});

test("the careers and contact forms say when a send could not be confirmed", () => {
  assert.ok(
    words("src/components/careers/CareersClient.tsx").includes(
      "We could not confirm your application. If a confirmation email reaches you in the next few minutes, it arrived safely. If not, please try again, or email us at {STUDIO_EMAIL}.",
    ),
  );
  assert.ok(words("src/components/contact/ContactClient.tsx").includes("We could not confirm your message arrived. Please try again; it will not reach us twice. Or email us directly at{\" \"} <a href={`mailto:${STUDIO_EMAIL}`} className=\"underline\">"));
  for (const f of ["src/components/careers/CareersClient.tsx", "src/components/contact/ContactClient.tsx"]) {
    const src = read(f);
    assert.doesNotMatch(src, /Something went wrong/, f);
    // Announced and styled by the shared ReservedMessage, which keeps its space (Dec 2026).
    assert.match(src, /<ReservedMessage show=\{/, f);
  }
  const answer = read("src/components/forms/FormAnswer.tsx");
  assert.match(answer, /role="alert"/);
  assert.match(answer, /className = "form-error"/);
});
