// The css-what override in package.json (CLAUDE.md, SANITY, "Dependency overrides").
// @sanity/cli 6.7.2 reaches css-what through @sanity/cli-build, node-html-parser and css-select 5.2.2,
// which asks for css-what 6; every 6.x has open advisories, fixed in 8.1.0.
// tar is not overridden: tar 8 breaks sanity dataset export and sanity init --template.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const root = join(__dirname, "..");
const require = createRequire(join(root, "package.json"));

type Lock = { packages: Record<string, { version?: string }> };

function installed(name: string): { path: string; version: string }[] {
  const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8")) as Lock;
  return Object.entries(lock.packages)
    .filter(([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`))
    .map(([path, entry]) => ({ path, version: entry.version ?? "" }));
}

function atLeast(version: string, minimum: string): boolean {
  const a = version.split(".").map(Number);
  const b = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return true;
}

test("package.json overrides css-what to 8.1.0 or later", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(pkg.overrides?.["css-what"], "^8.1.0");
});

test("every installed copy of css-what is 8.1.0 or later", () => {
  const copies = installed("css-what");
  assert.ok(copies.length > 0, "css-what is in package-lock.json");
  for (const { path, version } of copies) {
    assert.ok(atLeast(version, "8.1.0"), `${path} is ${version}, below 8.1.0`);
  }
});

test("node-html-parser still matches selectors through css-select and css-what 8", () => {
  const { parse } = require("node-html-parser") as typeof import("node-html-parser");
  const doc = parse('<div><p class="a">one</p><p>two</p></div><p class="a">three</p>');
  const found = doc.querySelectorAll("div > p.a").map((node) => node.text);
  assert.deepEqual(found, ["one"]);
});
