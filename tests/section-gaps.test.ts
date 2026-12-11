// Content never touches a coloured section (owner approved spacing fix, 11 Dec 2026). Related thinking
// has no top padding by default (after a white section, that section's bottom padding makes the gap),
// so after a Cloudy White section (the service sub pages' Related work) it takes the section top padding.
// The guard reads every .surface-cloudy section in src and checks that whatever comes next starts with
// a top padding: an element with an inline padding, a known component with its own, or Related thinking
// through the rule. A new follower fails here until its top padding is checked and it is listed.
// The site's dark sections are the closing calls to action, last before the footer, so nothing follows
// them. Run with: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const read = (f: string) => readFileSync(f, "utf8");
const tsx = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsx(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []));
const firstTop = (padding: string) => padding.trim().split(/\s+/)[0];

// Components that may follow a grey section, and the top padding they start with.
const TOP: Record<string, () => string> = {
  ServiceMoreLinks: () => read("src/components/services/ServiceMoreLinks.tsx").match(/padding: "([^"]+)"/)![1],
  ServiceLocalSection: () => read("src/components/services/ServiceLocalSection.tsx").match(/padding: "([^"]+)"/)![1],
  ServiceQuestions: () => read("src/components/services/ServiceQuestions.tsx").match(/padding: "([^"]+)"/)![1],
  ImageGallery: () => read("src/components/casestudy/ImageGallery.tsx").match(/padding: "([^"]+)"/)![1],
  AssociateBand: () => read("src/components/associates/associates.css").match(/\.as-band \{[^}]*padding: ([^;]+);/)![1],
  RelatedThinking: () => read("src/components/services/service-detail.css").match(/\.surface-cloudy \+ \.svcd-thinking \{\s*padding-top: ([^;]+);/)![1],
};

function followers() {
  const found: { file: string; next: string; top: string }[] = [];
  for (const file of tsx("src")) {
    const src = read(file);
    for (const m of src.matchAll(/<(section|div)\b[^>]*className="[^"]*\bsurface-cloudy\b[^"]*"/g)) {
      const tag = m[1];
      let depth = 1;
      let end = -1;
      const re = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
      re.lastIndex = m.index! + m[0].length;
      for (let t = re.exec(src); t; t = re.exec(src)) {
        if (t[1]) depth -= 1;
        else if (!t[2]) depth += 1;
        if (depth === 0) {
          end = t.index + t[0].length;
          break;
        }
      }
      const rest = src.slice(end).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
      const next = rest.match(/<([A-Za-z][\w.]*)/)?.[1] ?? "";
      if (next === "section" || next === "div") {
        const own = rest.slice(rest.indexOf(`<${next}`)).match(/^<(?:section|div)\b[\s\S]*?>/)![0];
        found.push({ file, next, top: firstTop(own.match(/padding: "([^"]+)"/)?.[1] ?? "0") });
      } else found.push({ file, next, top: TOP[next] ? firstTop(TOP[next]()) : "unknown" });
    }
  }
  return found;
}

test("Related thinking: no top padding by default, the section top padding after a grey section", () => {
  const css = read("src/components/services/service-detail.css");
  assert.match(css, /\.svcd-thinking \{\s*padding: 0 var\(--page-px\) clamp\(48px, 8vw, 96px\);\s*\}/, "unchanged after a white section");
  assert.match(css, /\.surface-cloudy \+ \.svcd-thinking \{\s*padding-top: clamp\(48px, 8vw, 96px\);\s*\}/);
  // On the sub pages Related thinking is Related work's next sibling, so the rule reaches it.
  assert.match(read("src/components/services/ServiceSubpage.tsx"), /<ProjectCardRow projects=\{projects\} \/>\s*<\/section>\s*\)\}\s*<RelatedThinking articles=\{articles\} \/>/);
});

test("whatever follows a grey section starts with a top padding", () => {
  const all = followers();
  assert.ok(all.length >= 8, "the scan finds the grey sections");
  for (const f of all) {
    assert.notEqual(f.top, "unknown", `${f.file}: ${f.next} follows a grey section; check its top padding and list it in TOP`);
    assert.notEqual(f.top, "0", `${f.file}: ${f.next} follows a grey section with no top padding`);
  }
});

// The case study's "Planning something similar? Build your brief." (owner approved, 11 Dec 2026): space
// before the Next project row, so the link's underline never meets the row's hairline, and the
// standalone action link style (the shared .as-link-text underline under the words), never a text
// decoration underline. Its tap area stays vertical padding only: 24px, 44px at 1080px and below.
test("case study: the plan similar link keeps its distance from the Next project row", () => {
  const css = read("src/components/casestudy/case-study.css");
  const para = css.match(/\.cs-plan-similar \{([^}]*)\}/)![1];
  assert.match(para, /padding-top: 24px;/);
  assert.match(para, /padding-bottom: clamp\(40px, 5vw, 64px\);/);
  assert.match(para, /border-top: 1px solid var\(--border\);/);
  const link = css.match(/\.cs-plan-similar-link \{([^}]*)\}/)![1];
  assert.doesNotMatch(link, /text-decoration:\s*underline|text-underline-offset|text-decoration-thickness/);
  assert.match(link, /text-decoration: none;/);
  assert.match(css, /\.cs-plan-similar-link:hover \.as-link-text \{\s*background-position: 100% 100%;\s*background-size: 0 1px;/, "wipes out to the right on hover");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.cs-plan-similar-link \.as-link-text \{\s*transition: none;/);
  assert.match(css, /\.cs-plan-similar-link \{\s*padding: 3px 0;\s*\}\s*@media \(max-width: 1080px\) \{\s*\.cs-plan-similar-link \{\s*padding: 13px 0;/, "tap area unchanged");
  // The shared underline rule, and the words wrapped in it.
  assert.match(read("src/components/associates/associates.css"), /\.as-link-text \{\s*background-image: linear-gradient\(var\(--text-primary\), var\(--text-primary\)\);[\s\S]*?background-size: 100% 1px;\s*-webkit-box-decoration-break: clone;\s*box-decoration-break: clone;/);
  assert.match(read("src/components/casestudy/caseMetaItems.tsx"), /import "@\/components\/associates\/associates\.css";/, "loaded on every case study");
  assert.match(read("src/components/casestudy/CaseStudyTemplate.tsx"), /className="cs-plan-similar-link" data-cursor="link">\s*<span className="as-link-text">\{PLACEMENTS\.caseStudy\}<\/span>/);
});
