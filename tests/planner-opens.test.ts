// The Project Planner opens on question 1 (Dec 2026). Every "Plan your project" button already asked the
// visitor to start, so the intro screen and its second start button are gone: every entry opens on
// question 1, or on question 2 when services came with the link. The intro's words sit under question 1,
// unchanged; its heading stays the page's one, visually hidden, h1. The started event goes where the
// intro's button used to send it, the first answer or Continue, and never on load, old ?begin=1 links
// included (owner decision, 29 Dec 2026). Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { INTRO } from "@/lib/project-planner/content";
import { AUTO_ADVANCE } from "@/lib/project-planner/auto-advance";

const read = (f: string) => readFileSync(f, "utf8");
// The /start layout and the flow it shares with the homepage sheet (since 19 Dec 2026).
const layout = read("src/components/project-planner/ProjectPlanner.tsx");
const planner = layout + read("src/components/project-planner/use-planner-flow.ts");
const step = read("src/components/project-planner/PlannerStep.tsx");
const notes = read("src/components/project-planner/PlannerFirstNotes.tsx");

test("no intro screen: the component is gone and the flow has no intro state", () => {
  assert.equal(existsSync("src/components/project-planner/PlannerIntro.tsx"), false);
  assert.match(planner, /export type Screen = "step" \| "brief";/);
  assert.doesNotMatch(planner, /PlannerIntro|go\("intro"/);
  // Start again goes back to question 1 with a new brief id.
  assert.match(planner, /function startAgain\(\) \{[\s\S]*?session\.current = startSession\(placement\);\s*startSent\.current = false;\s*viewedFor\.current = null;\s*go\("step", 0\);\s*\}/);
});

test("the intro's words sit under question 1 only, character for character", () => {
  assert.deepEqual(
    { trust: INTRO.trust, privacy: INTRO.privacy, privacyLink: INTRO.privacyLink, writeLead: INTRO.writeLead, writeLink: INTRO.writeLink, pulseLead: INTRO.pulseLead, pulseLink: INTRO.pulseLink, heading: INTRO.heading },
    {
      trust: "Free to use. No account required. Your contact details are only collected if you choose to send your brief.",
      privacy: "Project selections may be recorded without contact details when a brief is completed, to improve this service.",
      privacyLink: "Privacy policy",
      writeLead: "Prefer to write to us?",
      writeLink: "Send a message.",
      pulseLead: "Not sure what needs improving?",
      pulseLink: "Try the Brand Pulse.",
      heading: "A clearer brief. A better starting point.",
    },
  );
  // The intro's own fields that nothing reads any more are gone.
  assert.deepEqual(Object.keys(INTRO).sort(), ["heading", "privacy", "privacyLink", "pulseLead", "pulseLink", "trust", "writeLead", "writeLink"]);
  assert.match(notes, /<p className="pp-text">\{INTRO\.trust\}<\/p>/);
  assert.match(notes, /\{INTRO\.privacy\} <IntentLink href="\/privacy" className="pp-link">\{INTRO\.privacyLink\}<\/IntentLink>\./);
  assert.match(notes, /\{INTRO\.writeLead\} <IntentLink href="\/contact" className="pp-link">\{INTRO\.writeLink\}<\/IntentLink>/);
  assert.match(notes, /\{INTRO\.pulseLead\} <IntentLink href="\/brand-pulse" className="pp-link">\{INTRO\.pulseLink\}<\/IntentLink>/);
  // After the way to the call, on question 1 only, and only on /start: the homepage sheet has its own
  // door links under it (since 19 Dec 2026).
  assert.ok(step.indexOf("{index === 0 && !sheet && <PlannerFirstNotes />}") > step.indexOf("FLOW.talkLink"));
});

test("one h1 on every screen: the intro's heading, visually hidden", () => {
  assert.match(layout, /\n\s*<h1 className="sr-only">\{INTRO\.heading\}<\/h1>/);
  assert.equal((layout.match(/<h1/g) || []).length, 1);
  assert.doesNotMatch(step + notes, /<h1/);
});

test("question 1 has no Back; the buttons only show once the page runs", () => {
  assert.match(planner, /const back = stepIndex === 0 \? undefined : \(\) => go\("step", stepIndex - 1\);/);
  assert.match(layout, /onBack=\{flow\.back\}/);
  assert.match(step, /\{onBack && <button type="button" className="pp-quiet" onClick=\{onBack\}>\{FLOW\.back\}<\/button>\}/);
});

test("started on /start goes with the first answer or Continue, once, and never on load", () => {
  assert.match(planner, /function sendStarted\(\) \{\s*if \(startSent\.current \|\| !session\.current\) return;\s*startSent\.current = true;\s*void sendEvent\(session\.current, \{ event: "started" \}\);/);
  // The one send on mount is for a press that mounted the flow (the homepage sheet); /start passes false.
  assert.match(planner, /session\.current = startSession\(placement\);\s*if \(begin\) sendStarted\(\);/);
  assert.match(layout, /usePlannerFlow\(\{[^}]*\bbegin: false\b[^}]*\}\)/);
  assert.equal((planner.match(/sendStarted\(\);/g) ?? []).length, 3, "the mount (begin only), Continue and an answer; nowhere else");
  assert.match(planner, /function continueFrom\(\) \{\s*sendStarted\(\);/);
  assert.match(planner, /function answer\(update: \(d: Draft\) => Draft\) \{\s*sendStarted\(\);/);
  for (const handler of ["onNeeds", "onPrimary", "onChange"]) assert.match(planner, new RegExp(`const ${handler} = \\([^)]*\\) => answer\\(`));
});

test("?begin=1: nothing under src reads it or writes it, so an old link opens the planner and sends nothing", () => {
  const page = read("src/app/(site)/start/page.tsx");
  assert.match(page, /const \{ service \} = await searchParams;/);
  assert.match(page, /<ProjectPlanner related=\{related\} initialServices=\{initialServices\} \/>/);
  const files = (readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.(tsx?|json)$/.test(f));
  const code = (f: string) => read(`src/${f}`).replace(/^\s*(\/\/|\*).*$/gm, "");
  assert.deepEqual(files.filter((f) => /parseBegin|begin=1/.test(code(f))), []);
});

// Taps from an entry button to the brief, answering with one option each time: an entry tap, then a
// multi answer question takes an answer and Continue, a single answer question one tap (it moves on by
// itself). Measured in the browser on 17 Dec 2026 too (PR description).
function tapsToBrief(entryTaps: number, from: "needs" | "start") {
  const steps = ["needs", "start", "goal", "priorities", "timing"];
  return steps.slice(steps.indexOf(from)).reduce((n, s) => n + (AUTO_ADVANCE.includes(s as never) ? 1 : 2), entryTaps);
}
test("taps to the brief: one fewer from the header button, the homepage (04) Start unchanged", () => {
  assert.equal(tapsToBrief(1, "needs"), 8, "the header button: 9 with the intro, 8 now");
  assert.equal(tapsToBrief(1, "needs"), 8, "the homepage (04) Start without a chip: 8, as before");
  assert.equal(tapsToBrief(2, "start"), 7, "with a chip chosen first: 7, as before");
  // Before, a link with ?service= showed the intro, then question 1 already answered, still needing Continue.
  assert.equal(tapsToBrief(1, "start"), 6, "a link with ?service= (a service page): 8 with the intro, 6 now");
});
