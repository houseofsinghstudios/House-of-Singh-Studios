// Page descriptions flagged by the site audit (Dec 2026): each one between 70 and 160 characters, so
// search results show it whole. Covers the /industries hub, the Insights archive pages and /start.
import test from "node:test";
import assert from "node:assert/strict";
import { HUB } from "@/data/industries";
import { archiveDescription } from "@/lib/insights-listing";
import { PAGE } from "@/lib/project-planner/content";

const MIN = 70;
const MAX = 160;

function assertLength(label: string, text: string) {
  assert.ok(text.length >= MIN && text.length <= MAX, `${label}: ${text.length} characters`);
}

test("the /industries hub description is 70 to 160 characters", () => {
  assertLength("/industries", HUB.description);
});

test("the Insights archive descriptions are 70 to 160 characters, from page 2 to page 999", () => {
  for (const page of [2, 9, 10, 99, 100, 999]) assertLength(`/insights/page/${page}`, archiveDescription(page));
  assert.equal(
    archiveDescription(2),
    "Page 2 of the House of Singh Studios Insights archive: Toronto studio articles on brand identity, rebranding, websites and their cost in Canada.",
  );
});

test("the /start description is 70 to 160 characters", () => {
  assertLength("/start", PAGE.description);
});

test("the touched descriptions carry no dashes", () => {
  for (const text of [HUB.description, archiveDescription(2), PAGE.description]) assert.doesNotMatch(text, /[‒-―-]/);
});
