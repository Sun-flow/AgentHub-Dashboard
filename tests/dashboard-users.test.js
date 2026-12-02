// Render checks for the Dashboard (SPECS §6, criteria 14-16) and User
// Management (SPECS §7, criteria 17-20) sections. Expected values come from
// SPECS.md, not from the code.
//
// The script's PURE, ICONS and COMPONENTS regions plus the two SECTION
// regions are evaluated in a vm context with a minimal `document` stub; each
// section's render(body) writes a markup string to body.innerHTML, which the
// tests read. openModal and confirmDelete are replaced with spies so the
// section actions can be checked without a DOM.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function region(start, end) {
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  assert.ok(a >= 0 && b > a, "region markers present: " + start);
  return html.slice(a, b);
}

/** A fresh copy of the store, components and the two sections. */
function load() {
  const code = [
    region("/* #region PURE */", "/* #endregion PURE */"),
    region("/* #region ICONS", "/* #endregion ICONS */"),
    region("/* #region COMPONENTS", "/* #endregion COMPONENTS */"),
    "const sections = {}; const actions = {};",
    region("/* #region SECTION dashboard", "/* #endregion SECTION dashboard */"),
    region("/* #region SECTION users", "/* #endregion SECTION users */"),
    ";({ store, sections, actions })",
  ].join("\n");
  const context = {
    Intl, Date, Math, Number, String, Array, Object, JSON,
    document: { getElementById: () => ({}), querySelector: () => null },
  };
  const env = vm.runInNewContext(code, context);
  const calls = { modal: [], confirm: [] };
  context.openModal = (opts) => calls.modal.push(opts);
  context.confirmDelete = (opts) => calls.confirm.push(opts);
  return { ...env, calls };
}

function render(env, id) {
  const body = { innerHTML: "" };
  env.sections[id].render(body);
  return body.innerHTML;
}

/** Visible text of a markup string, whitespace collapsed. */
const text = (markup) =>
  markup.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

const articles = (markup) => [...markup.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((m) => m[0]);
const bodyRows = (markup) => [...markup.split("<tbody>")[1].matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((m) => m[0]);

test.describe("Dashboard (SPECS §6)", () => {
  test("DASH-1: four cards in a 1/2/4 column grid", () => {
    const out = render(load(), "dashboard");
    assert.match(out, /class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4"/);
    assert.equal(articles(out).length, 4);
  });

  test("DASH-1/criterion 14: labels, values and sub-lines in order", () => {
    const cards = articles(render(load(), "dashboard")).map(text);
    assert.deepEqual(cards, [
      "Total revenue (this month) $49,740.00 3 contracts billed in November 2026",
      "Discount & coupon losses $5,160.00 Full price $54,900.00 − sold $49,740.00",
      "Active agents 3 of 6 agents on the platform",
      "Failing agents 2 Flagged as failing right now",
    ]);
  });

  test("DASH-2: each card has its accent border and an aria-hidden icon", () => {
    const cards = articles(render(load(), "dashboard"));
    ["border-l-emerald-500", "border-l-rose-500", "border-l-amber-500", "border-l-red-500"].forEach((accent, i) => {
      assert.match(cards[i], new RegExp(accent));
      assert.match(cards[i], /<svg[^>]*aria-hidden="true"/);
    });
  });

  test("DASH-3: full-width weekly activity placeholder below the cards", () => {
    const out = render(load(), "dashboard");
    const chartAt = out.indexOf("Weekly activity chart");
    assert.ok(chartAt > out.lastIndexOf("</article>"), "placeholder comes after the cards");
    assert.match(out, /Weekly activity<\/h3>/);
    assert.match(out, /Agent runs per day, last 7 days/);
    assert.match(out, /Chart placeholder: Mon–Sun/);
    assert.match(out, /class="[^"]*\bw-full\b[^"]*"/);
    assert.match(out, /h-64[^"]*border-2 border-dashed border-stone-300 dark:border-stone-700/);
  });

  test("15.1 example / criterion 16: deleting Atlas updates the agent cards", () => {
    const env = load();
    env.store.agents.splice(env.store.agents.findIndex((a) => a.name === "Atlas"), 1);
    const cards = articles(render(env, "dashboard")).map(text);
    assert.equal(cards[2], "Active agents 2 of 5 agents on the platform");
    assert.equal(cards[3], "Failing agents 2 Flagged as failing right now");
    assert.match(cards[0], /\$49,740\.00/, "revenue never changes");
  });
});

test.describe("User Management (SPECS §7)", () => {
  test("USR-1: table header columns, with Email hidden under lg", () => {
    const out = render(load(), "users");
    const heads = [...out.matchAll(/<th\b([^>]*)>([\s\S]*?)<\/th>/g)];
    assert.deepEqual(heads.map((h) => text(h[2])), ["Name", "Email", "Plan", "Status", "Actions"]);
    assert.match(heads[1][1], /hidden lg:table-cell/);
    assert.match(heads[4][2], /sr-only/);
  });

  test("USR-1/criterion 17: six rows in dataset order with initials, plan and status", () => {
    const rows = bodyRows(render(load(), "users"));
    assert.equal(rows.length, 6);
    const expected = [
      ["MC", "Maya Chen", "Northwind Logistics", "maya.chen@northwind.example", "Enterprise", "Active"],
      ["PN", "Priya Nair", "Northwind Logistics", "priya.nair@northwind.example", "Enterprise", "Invited"],
      ["DO", "Daniel Okafor", "Brightpath Health", "daniel.okafor@brightpath.example", "Pro", "Active"],
      ["JW", "James Whitfield", "Cobalt Legal", "james.whitfield@cobaltlegal.example", "Pro", "Suspended"],
      ["SR", "Sofia Ramirez", "Lumen Retail", "sofia.ramirez@lumenretail.example", "Starter", "Active"],
      ["TB", "Tom Becker", "Lumen Retail", "tom.becker@lumenretail.example", "Starter", "Active"],
    ];
    rows.forEach((row, i) => {
      const [ini, name, company, email, plan, status] = expected[i];
      const t = text(row);
      for (const part of [ini, name, company, email, plan, status]) assert.ok(t.includes(part), name + ": " + part);
      assert.ok(t.indexOf(ini) < t.indexOf(name) && t.indexOf(name) < t.indexOf(company));
      assert.match(row, /border-t/);
      // the status badge carries the dot (4.3)
      assert.match(row, new RegExp('size-1\\.5 rounded-full bg-current" aria-hidden="true"></span>' + status));
    });
  });

  test("USR-1: under lg the email also shows under the company", () => {
    const row = bodyRows(render(load(), "users"))[0];
    assert.match(row, /class="[^"]*\blg:hidden\b[^"]*"[^>]*>maya\.chen@northwind\.example</);
    assert.match(row, /<td class="[^"]*hidden lg:table-cell[^"]*">[\s\S]*maya\.chen@northwind\.example/);
  });

  test("USR-2/criterion 18: every row's menu has View detail and Delete", () => {
    const rows = bodyRows(render(load(), "users"));
    rows.forEach((row) => {
      const items = [...row.matchAll(/role="menuitem" data-action="([^"]+)" data-id="([^"]+)"[^>]*>[\s\S]*?<\/svg>([^<]+)</g)];
      assert.deepEqual(items.map((m) => [m[1], m[3]]), [["view-user", "View detail"], ["delete-user", "Delete"]]);
      assert.equal(items[0][2], items[1][2]);
      assert.match(row, /text-red-600 dark:text-red-400[^"]*">[\s\S]*?Delete/);
      assert.match(row, /aria-label="Actions for [^"]+"/);
    });
  });

  test("USR-1/12.12: empty state when every user is deleted", () => {
    const env = load();
    env.store.users.length = 0;
    const out = render(env, "users");
    assert.match(out, /<td colspan="5"[^>]*>No users\.<\/td>/);
  });

  test("USR-3/criterion 19: View detail opens a modal with every field in order", () => {
    const env = load();
    env.actions["view-user"]("U-102");
    assert.equal(env.calls.modal.length, 1);
    const m = env.calls.modal[0];
    assert.equal(m.title, "Priya Nair");
    assert.equal(m.subtitle, "priya.nair@northwind.example");
    const dts = [...m.body.matchAll(/<dt[^>]*>([^<]+)<\/dt>/g)].map((x) => x[1]);
    assert.deepEqual(dts, ["User ID", "Company", "Role", "Plan", "Status", "Joined", "Last active", "Email"]);
    const dds = [...m.body.matchAll(/<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((x) => text(x[1]));
    assert.deepEqual(dds, ["U-102", "Northwind Logistics", "Data Analyst", "Enterprise", "Invited", "Nov 17, 2026", "Never", "priya.nair@northwind.example"]);
    assert.equal(m.footer, undefined, "default footer is one Close button");
  });

  test("USR-3: last active is shown exactly as stored", () => {
    const env = load();
    env.actions["view-user"]("U-101");
    assert.match(text(env.calls.modal[0].body), /Last active 2026-11-19 21:04 UTC/);
    assert.match(text(env.calls.modal[0].body), /Joined Feb 3, 2025/);
  });

  test("USR-4/criterion 20: Sofia (Starter) sees Pro and Enterprise skills locked", () => {
    const env = load();
    env.actions["view-user"]("U-105");
    const body = env.calls.modal[0].body;
    assert.match(body, /Skill access<\/h4>/);
    assert.match(body, /Skills available on the Starter plan\./);
    const items = [...body.matchAll(/<li\b[\s\S]*?<\/li>/g)].map((m) => m[0]);
    assert.deepEqual(items.map(text), [
      "Email Drafting Included",
      "Scheduling Included",
      "Ticket Triage Requires Pro",
      "Knowledge Base Q&A Requires Pro",
      "Document Summarization Requires Pro",
      "Data Extraction Requires Enterprise",
    ]);
    for (const li of items.slice(2)) {
      assert.match(li, /^<li class="[^"]*text-stone-500 dark:text-stone-400/, "locked row is muted");
      assert.match(li, /title="Upgrade to (Pro|Enterprise) to unlock"/);
      assert.doesNotMatch(li, /opacity-/);
    }
    assert.doesNotMatch(items[0], /^<li class="[^"]*text-stone-500/);
  });

  test("USR-4/criterion 20: Maya (Enterprise) has nothing locked", () => {
    const env = load();
    env.actions["view-user"]("U-101");
    const body = env.calls.modal[0].body;
    assert.match(body, /Skills available on the Enterprise plan\./);
    assert.doesNotMatch(body, /Requires /);
    assert.equal((body.match(/Included/g) || []).length, 6);
  });

  test("USR-4: the skill list follows the current store", () => {
    const env = load();
    env.store.skills.splice(0, 1);
    env.actions["view-user"]("U-105");
    assert.doesNotMatch(env.calls.modal[0].body, /Email Drafting/);
  });

  test("USR-5: Delete confirms first, then removes only that user", () => {
    const env = load();
    env.actions["delete-user"]("U-104");
    assert.equal(env.store.users.length, 6, "nothing changes before confirming");
    const c = env.calls.confirm[0];
    assert.equal(c.title, "Delete user?");
    assert.equal(c.body, "James Whitfield (james.whitfield@cobaltlegal.example) will be removed from AgentHub. This can't be undone in this prototype.");
    c.onConfirm();
    assert.deepEqual(JSON.parse(JSON.stringify(env.store.users.map((u) => u.id))), ["U-101", "U-102", "U-103", "U-105", "U-106"]);
    assert.equal(bodyRows(render(env, "users")).length, 5);
  });
});
