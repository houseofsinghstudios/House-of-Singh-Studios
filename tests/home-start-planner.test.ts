// The homepage (04) Start sheet runs the whole Project Planner in place (owner decision, 19 Dec 2026).
// Guards: one planner (the sheet and /start share one flow, one set of events and one copy file, nothing
// retyped), started only on the first deliberate step (the press, never a chip tap or the load), the
// plain link to /start without JavaScript, the planner out of the homepage's first load, and the
// sheet's rows and count. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import * as CONTENT from "@/lib/project-planner/content";
import { plannerView } from "@/lib/project-planner/funnel";
import { startSession } from "@/components/project-planner/events";
import { HOME_START_PLACEMENT, planHref } from "@/lib/home-start";
import { progressAnnouncement, sheetProgress, sheetRows } from "@/lib/home-start-sheet";

const read = (f: string) => readFileSync(f, "utf8");
const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const START_DIR = "src/components/homepage/start";
const HOME_FILES = [
  ...readdirSync(START_DIR).filter((f) => f.endsWith(".tsx") || f.endsWith(".ts")).map((f) => `${START_DIR}/${f}`),
  ...readdirSync("src/lib").filter((f) => /^home-start.*\.ts$/.test(f)).map((f) => `src/lib/${f}`),
];
const sheet = code(`${START_DIR}/StartSheet.tsx`);
const island = code(`${START_DIR}/SheetPlanner.tsx`);

// Every string the planner's copy file exports, however deep.
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") for (const v of Object.values(value)) strings(v, out);
  return out;
}

test("shared copy only: no planner string is typed out in the homepage Start files", () => {
  // The site's two action names (tests/one-action-name.test.ts) belong to the whole site, not the
  // planner: "Plan your project" (START_COPY.button) and "Book a discovery call" (the door link).
  const shared = new Set(["Plan your project", "Book a discovery call"]);
  const copy = [...new Set(strings(CONTENT))].filter((s) => s.length >= 8 && !shared.has(s));
  assert.ok(copy.length > 100, "the planner's copy is read");
  for (const file of HOME_FILES) {
    const src = code(file);
    for (const s of copy) {
      for (const quoted of [`"${s}"`, `\`${s}\``, `'${s}'`, `>${s}<`]) assert.ok(!src.includes(quoted), `${file} retypes the planner's words: ${s}`);
    }
  }
});

test("one planner: /start and the sheet run the same flow; the sheet sends nothing of its own", () => {
  for (const f of ["src/components/project-planner/ProjectPlanner.tsx", `${START_DIR}/SheetPlanner.tsx`]) {
    const src = code(f);
    assert.match(src, /usePlannerFlow\(\{/, f);
    assert.doesNotMatch(src, /sendEvent|sendFunnel|startSession|trackOnce|funnelSender|fetch\(/, `${f} sends events only through the shared flow`);
  }
  // The same parts: the question, the brief and the send form, with every protection they carry.
  for (const part of ["PlannerStep", "PlannerBrief", "PlannerSendForm"]) assert.match(island, new RegExp(`import ${part}\\b[^;]*from "@/components/project-planner/${part}"`));
  assert.match(island, /<PlannerSendForm onSend=\{flow\.onSend\} \/>/);
  // Where it began and how it opened: home_start, home_sheet.
  assert.match(island, /begin: true, placement: HOME_START_PLACEMENT, opened: "home_sheet"/);
  assert.equal(HOME_START_PLACEMENT, "home_start");
});

test("started goes on the press only: never a chip tap, never the load", () => {
  // The chips only fetch the island; they never mount it.
  const choose = sheet.slice(sheet.indexOf("const choose = "), sheet.indexOf("const plan = "));
  assert.doesNotMatch(choose, /setRunning/);
  // The island mounts only once running, which only the press sets, after question 01 has an answer.
  assert.equal((sheet.match(/setRunning\(true\)/g) ?? []).length, 1);
  const plan = sheet.slice(sheet.indexOf("const plan = "), sheet.indexOf("const onCount"));
  assert.ok(plan.indexOf("if (selected.length === 0) return setMessage(FLOW.required);") < plan.indexOf("setRunning(true)"));
  assert.match(sheet, /\{running && Planner \? \(\s*<Planner /);
  // Mounted by the press, so begin: the started event goes on mount; then the planner's own Continue
  // from question 01, once (so the funnel reads question 01 shown and answered, then 02).
  assert.match(island, /if \(kicked\.current\) return;\s*kicked\.current = true;\s*continueFrom\.current\(\);/);
});

test("the planner is not in the first load: a dynamic import on the first tap, focus or press", () => {
  assert.match(sheet, /import\("\.\/SheetPlanner"\)/);
  assert.doesNotMatch(sheet, /^import (?!type)[^;]*"\.\/SheetPlanner"/m, "only a type import, never the module");
  assert.match(sheet, /onFocus=\{\(\) => void load\(\)/);
  assert.match(choose(), /void load\(\)/);
  // If it cannot load, the press goes to /start with the choices.
  assert.match(sheet, /load\(\)\.then\(\(\) => setRunning\(true\), \(\) => window\.location\.assign\(href\)\)/);
  function choose() {
    return sheet.slice(sheet.indexOf("const choose = "), sheet.indexOf("const plan = "));
  }
});

test("without JavaScript the button is a plain link to /start, with the chosen services", () => {
  assert.match(sheet, /<IntentLink href=\{planHref\(selected\)\} className="btn-primary hs-plan" data-cursor="link" onClick=\{plan\}>/);
  assert.equal(planHref([]), "/start?begin=1&from=home_start");
  assert.equal(planHref(["identity", "website"]), "/start?service=identity,website&begin=1&from=home_start");
  // Modifier clicks (a new tab) keep the link.
  assert.match(sheet, /if \(modified\(e\)\) return;\s*e\.preventDefault\(\);/);
});

test("planner_view: entry_placement home_start, opened_on home_sheet", () => {
  const e = plannerView("load-1", "home_start", 2, "home_sheet");
  assert.deepEqual(e.params, { entry_placement: "home_start", preselected_count: 2, opened_on: "home_sheet" });
  assert.match(read("src/lib/project-planner/funnel.ts"), /export type OpenedOn = "intro" \| "step_1" \| "step_2" \| "home_sheet";/);
  // Once per page load, however often the sheet starts again.
  assert.match(island, /let sheetLoadId = "";/);
});

test("a brief from the sheet records home_start, the homepage as its landing page, and ?ref=", () => {
  const store = new Map<string, string>();
  Object.assign(globalThis, {
    window: {
      location: { search: "?ref=northco", pathname: "/", href: "https://studios.houseofsingh.com/?ref=northco" },
      sessionStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) },
    },
    document: { referrer: "" },
  });
  const a = startSession(HOME_START_PLACEMENT).attribution;
  assert.equal(a.entryPlacement, "home_start");
  assert.equal(a.landingPage, "/");
  assert.equal(a.referralCode, "northco");
  // Without a placement, /start reads ?from= as before.
  window.location.search = "?from=home_start";
  assert.equal(startSession().attribution.entryPlacement, "home_start");
});

test("the rows: the planner's short names, the answers in the brief's words, 4 when unsure", () => {
  const draft = { needs: ["identity", "website"], primary: "identity", start: "new" } as Parameters<typeof sheetRows>[0];
  const rows = sheetRows(draft);
  assert.deepEqual(rows.map((r) => [r.number, r.title]), [["01", "Services"], ["02", "Starting point"], ["03", "Success looks like"], ["04", "Priorities"], ["05", "Timing"]]);
  assert.equal(rows[0].answer, "Brand identity or rebrand, Website");
  assert.equal(typeof rows[1].answer, "string");
  assert.equal(rows[2].answer, null);
  assert.deepEqual(sheetProgress(draft), { answered: 2, total: 5 });
  assert.equal(progressAnnouncement(draft), "2 of 5 answered.");
  const unsure = sheetRows({ needs: ["unsure"], primary: "unsure" } as Parameters<typeof sheetRows>[0]);
  assert.deepEqual(unsure.map((r) => r.title), ["Services", "Starting point", "Success looks like", "Timing"]);
  assert.equal(progressAnnouncement({ needs: ["unsure"], primary: "unsure" } as Parameters<typeof sheetRows>[0]), "1 of 4 answered.");
});

test("an answered row is a button named Edit <short name>: <answer>", () => {
  assert.match(island, /<button type="button" className="hs-answer" onClick=\{onEdit\}>\s*<span className="sr-only">\{BRIEF\.editAnswer\} <\/span>\s*<span className="hs-row-label" aria-hidden="true">\{row\.number\}<\/span>\s*<span className="hs-answer-q">\{row\.title\}<\/span>\s*<span className="sr-only">: <\/span>\s*<span className="hs-answer-a">\{row\.answer\}<\/span>/);
});
