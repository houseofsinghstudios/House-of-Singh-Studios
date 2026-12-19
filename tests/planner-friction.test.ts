// Project Planner friction fixes (Dec 2026): Continue and Back stay on screen on phones, the three single
// answer questions move on when an answer is tapped (never on the arrow keys), a way to the call under
// every question, and "Choose a time for your call" under the brief's headline as well as at its foot.
// Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AUTO_ADVANCE, AUTO_ADVANCE_MS } from "@/lib/project-planner/auto-advance";
import { FLOW } from "@/lib/project-planner/content";

const read = (f: string) => readFileSync(f, "utf8");
const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const css = read("src/components/project-planner/planner.css");
// The body of the first media block that opens with this query.
function media(query: string): string {
  const start = css.indexOf(`@media ${query} {`);
  assert.ok(start >= 0, query);
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(start, i);
  }
  return "";
}

test("phones: Continue and Back sit in a sticky bar on Silver Mist with a hairline, 44px targets; desktop unchanged", () => {
  const phone = media("(max-width: 1080px)");
  const bar = phone.match(/\.pp-step-actions \{([^}]*)\}/)![1];
  assert.match(bar, /position: sticky;/);
  assert.match(bar, /bottom: 0;/);
  assert.match(bar, /background: var\(--bg\);/);
  assert.match(bar, /border-top: 1px solid var\(--border\);/);
  assert.match(bar, /env\(safe-area-inset-bottom/);
  assert.match(phone, /\.pp-step-actions \.pp-btn \{[^}]*min-height: 44px;/);
  assert.match(phone, /\.pp-step-actions \.pp-quiet \{[^}]*min-height: 44px;/);
  // Outside the phone block the row is not sticky.
  assert.doesNotMatch(css.replace(phone, ""), /\.pp-step-actions \{[^}]*position: sticky/);
  // The tablet consent card rises above the bar.
  assert.match(media("(min-width: 768px) and (max-width: 1080px)"), /body:has\(\.pp-step-actions\) \.cx-root \{/);
});

test("auto advance: start, goal and timing only, 300ms, on a pointer only; the instruction is read with the question", () => {
  assert.deepEqual([...AUTO_ADVANCE], ["start", "goal", "timing"]);
  assert.equal(AUTO_ADVANCE_MS, 300);
  const step = code("src/components/project-planner/PlannerStep.tsx");
  // Only a click right after a pointer went down on the answer moves on; arrow keys and Space click too, without one.
  assert.match(step, /function pick\(\) \{\s*if \(Date\.now\(\) - pointerAt\.current > POINTER_WINDOW_MS\) return;/);
  assert.match(step, /onPointer=\{auto \? \(\) => \(pointerAt\.current = Date\.now\(\)\) : undefined\}/);
  assert.match(step, /onPick=\{auto \? pick : undefined\}/);
  // Through the same Continue (its fade, its planner_step_answer, editing from the brief), the latest one.
  assert.match(step, /window\.setTimeout\(\(\) => continueRef\.current\(\), AUTO_ADVANCE_MS\)/);
  assert.match(step, /useEffect\(\(\) => \(\) => window\.clearTimeout\(advance\.current\), \[\]\);/);
  // Continue stays on every question.
  assert.match(step, /<button type="button" className="btn-primary pp-btn" onClick=\{next\}>/);
  // Screen reader users hear it before they tap: a hidden line after the question, and on each answer.
  assert.equal(FLOW.autoAdvance, "Choosing an answer moves to the next question.");
  assert.match(step, /\{auto && <p id=\{`pp-auto-\$\{step\}`\} className="sr-only">\{FLOW\.autoAdvance\}<\/p>\}/);
  assert.match(step, /describedBy=\{auto \? `pp-auto-\$\{step\} pp-help-\$\{step\}` : `pp-help-\$\{step\}`\}/);
  const list = code("src/components/project-planner/OptionList.tsx");
  assert.match(list, /onPointerDown=\{onPointer\}/);
  assert.match(list, /onClick=\{onPick \? \(\) => onPick\(o\.id\) : undefined\}/);
});

test("every question: Rather talk now? Book a discovery call, to the call in a new tab, tracked", () => {
  assert.equal(FLOW.talkLead, "Rather talk now?");
  assert.equal(FLOW.talkLink, "Book a discovery call");
  const step = code("src/components/project-planner/PlannerStep.tsx");
  assert.match(step, /<a href=\{DISCOVERY_CALL_URL\} className="pp-link" target="_blank" rel="noopener noreferrer" onClick=\{onTalk\}>\{FLOW\.talkLink\}<\/a>/);
  const planner = code("src/components/project-planner/use-planner-flow.ts");
  assert.match(planner, /function onTalk\(\) \{\s*if \(session\.current\) sendFunnel\(skipToCall\(session\.current\.briefId, steps\[stepIndex\]\)\);\s*\}/);
});

test("the brief: Choose a time for your call under the headline and at the foot, with the identical link", () => {
  const brief = code("src/components/project-planner/PlannerBrief.tsx");
  const headline = brief.indexOf('className="pp-headline"');
  const top = brief.indexOf('<ActionButton action="book" primary href={p.bookingHref} onAction={p.onAction} />');
  const firstSection = brief.indexOf("<Section title={BRIEF.toldTitle}>");
  assert.ok(headline > 0 && top > headline && top < firstSection, "directly under the headline, before the sections");
  // Both book links take the one booking address, with the brief's notes; the book anchor uses it as given.
  const bookHrefs = [...brief.matchAll(/<ActionButton action=\{?"?([\w.]+)"?\}? primary href=\{([^}]+)\}/g)].map((m) => m[2]);
  assert.deepEqual(bookHrefs, ["p.bookingHref", "p.bookingHref"]);
  assert.match(brief, /if \(action === "book"\) \{\s*return <a href=\{href\}/);
  // The shared flow builds the one link from the brief id, the brief and the answers; both layouts hand it on.
  assert.match(code("src/components/project-planner/use-planner-flow.ts"), /const bookingHref = brief && answers \? bookingUrl\(briefId, brief, answers\) : "";/);
  for (const f of ["src/components/project-planner/ProjectPlanner.tsx", "src/components/homepage/start/SheetPlanner.tsx"]) assert.match(code(f), /bookingHref=\{flow\.bookingHref\}/, f);
  // Send my brief stays where it was: only the foot carries the secondary action.
  assert.equal((brief.match(/brief\.actions\.secondary && <ActionButton/g) ?? []).length, 1);
});
