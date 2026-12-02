// Accessibility checks from the final accessibility pass (DoD W1-W9,
// SPECS 13.7). Expected values come from SPECS.md, not from the code.
// The browser-only checks (axe-core, the keyboard walk, focus-ring contrast
// measured on screen) are recorded in the work file / log entry for the pass.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test.describe("W5 focus-ring contrast (SPECS AGT-5, 13.7.6)", () => {
  // The Configure textarea is built as a string in the agents region.
  const match = html.match(/<textarea id="system-prompt"[^>]*class="([^"]*)"/);

  test("the Configure textarea exists with a class list", () => {
    assert.ok(match, "textarea#system-prompt with a class attribute");
  });

  test("its focus ring uses the solid 4.1 focus colors in both themes", () => {
    const classes = match[1].split(/\s+/);
    for (const c of ["focus:outline-none", "focus:ring-2", "focus:ring-amber-700", "dark:focus:ring-amber-400", "focus:border-amber-700", "dark:focus:border-amber-400"]) {
      assert.ok(classes.includes(c), "textarea has " + c);
    }
  });

  test("no focus ring anywhere is translucent (a /NN opacity ring fails 3:1)", () => {
    assert.doesNotMatch(html, /focus(-visible)?:ring-[a-z]+-\d{2,3}\/\d+/);
    assert.doesNotMatch(html, /focus(-visible)?:outline-[a-z]+-\d{2,3}\/\d+/);
  });
});
