// Behavior checks for the Agent Contracts (SPECS §10) and Error Log (§11)
// sections. Expected values come from SPECS.md (§10, §11, §14.5, §14.6, §15,
// criteria 29-35), not from the code.
//
// The page script runs here in a vm with a small stand-in for the DOM: section
// bodies and counts are plain objects whose innerHTML / textContent we read,
// and the modal root records its markup and whether it is shown. BOOT is left
// out; the tests call render() and the actions directly.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function element() {
  const classes = new Set();
  return {
    innerHTML: "",
    textContent: "",
    offsetParent: {},
    isConnected: true,
    dataset: {},
    classList: {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (c, on) => (on === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : on ? classes.add(c) : classes.delete(c)),
      contains: (c) => classes.has(c),
    },
    focus() {},
    setAttribute() {},
    removeAttribute() {},
    getAttribute: () => null,
    querySelector: () => element(),
    querySelectorAll: () => [],
    contains: () => false,
    closest: () => null,
  };
}

/** Load the page script (everything before BOOT) into a fresh context. */
function page() {
  const start = html.indexOf("/* #region PURE */");
  const end = html.indexOf("/* #region BOOT");
  assert.ok(start >= 0 && end > start, "PURE and BOOT markers present");
  const ids = ["dashboard", "users", "agents", "skills", "contracts", "errors"];
  const bodies = Object.fromEntries(ids.map((id) => [id, element()]));
  const counts = Object.fromEntries(ids.map((id) => [id, element()]));
  const modalRoot = element();
  modalRoot.classList.add("hidden");
  const document = {
    body: element(),
    documentElement: element(),
    activeElement: null,
    getElementById: (id) => (id === "modal-root" ? modalRoot : element()),
    querySelector(sel) {
      let m = sel.match(/data-section-body="([a-z]+)"/);
      if (m) return bodies[m[1]];
      m = sel.match(/data-count="([a-z]+)"/);
      if (m) return counts[m[1]];
      return null;
    },
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const ctx = {
    document,
    window: { addEventListener() {}, scrollTo() {} },
    location: { hash: "" },
    history: { replaceState() {} },
    localStorage: { getItem: () => null, setItem() {} },
    Intl, Date, Math, Number, String, Array, Object, JSON, Set, Map,
  };
  const api = vm.runInNewContext(html.slice(start, end) + ";({ store, sections, actions, renderAll })", ctx);
  api.renderAll();
  return { ...api, bodies, counts, modalRoot };
}

/** Split a rendered table body into its <tr> strings (header row excluded). */
function bodyRows(markup) {
  const tbody = markup.slice(markup.indexOf("<tbody>"), markup.indexOf("</tbody>"));
  return tbody.split("<tr").slice(1).map((r) => "<tr" + r);
}

function headerCells(markup) {
  const thead = markup.slice(markup.indexOf("<thead"), markup.indexOf("</thead>"));
  return [...thead.matchAll(/<th\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => ({
    className: m[1],
    text: m[2].replace(/<[^>]+>/g, ""),
  }));
}

const menuItems = (row) => [...row.matchAll(/role="menuitem" data-action="([a-z-]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]*)</g)].map((m) => [m[1], m[2]]);

test.describe("Agent Contracts (SPECS §10)", () => {
  test("CON-1: header row has the seven columns, Skills hidden under lg, money right-aligned", () => {
    const { bodies } = page();
    const cells = headerCells(bodies.contracts.innerHTML);
    assert.deepEqual(cells.map((c) => c.text), ["Client", "Agent", "Skills", "Dates", "Status", "Amount paid", "Actions"]);
    assert.match(cells[2].className, /hidden lg:table-cell/);
    assert.match(cells[5].className, /text-right/);
    assert.match(bodies.contracts.innerHTML, /<span class="sr-only">Actions<\/span>/);
  });

  test("CON-1/criterion 29: seven rows in dataset order with client, ID, agent, dates, status and amount", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.contracts.innerHTML);
    assert.equal(rows.length, 7);
    const ids = rows.map((r) => (r.match(/data-action="view-contract" data-id="([^"]+)"/) || [])[1]);
    assert.deepEqual(ids, ["C-1001", "C-1002", "C-1003", "C-1004", "C-1005", "C-1006", "C-1007"]);
    const first = rows[0];
    assert.match(first, /Northwind Logistics/);
    assert.match(first, /font-mono[^"]*">C-1001</);
    assert.match(first, /Atlas/);
    assert.match(first, /Nov 1, 2026 –/);
    assert.match(first, /Apr 30, 2027/);
    assert.match(first, /\$36,900\.00/);
    assert.match(first, /tabular-nums/);
    for (const name of ["Email Drafting", "Document Summarization", "Data Extraction"]) assert.ok(first.includes(name), name);
    assert.match(first, /3 skills/, "skill count shown under lg");
  });

  test("CON-2: five Active and two Past badges; past rows use muted text", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.contracts.innerHTML);
    const status = rows.map((r) => (r.match(/rounded-full[^"]*">(Active|Past)</) || [])[1]);
    assert.deepEqual(status, ["Active", "Active", "Active", "Active", "Active", "Past", "Past"]);
    assert.match(rows[5], /bg-stone-100 text-stone-700[^"]*">Past/);
    assert.match(rows[0], /bg-emerald-100 text-emerald-800[^"]*">Active/);
    for (const r of rows.slice(5)) assert.match(r, /<td class="[^"]*text-stone-500 dark:text-stone-400/);
    for (const r of rows.slice(0, 5)) assert.doesNotMatch(r, /<td class="[^"]*text-stone-500 dark:text-stone-400/);
  });

  test("CON-3/criterion 30: every row's menu offers View detail only", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.contracts.innerHTML);
    assert.equal(rows.length, 7);
    for (const row of rows) {
      assert.deepEqual(menuItems(row), [["view-contract", "View detail"]]);
    }
    assert.doesNotMatch(bodies.contracts.innerHTML, /delete-contract/);
  });

  test("CON-4/criterion 31: C-1001 breakdown lists each skill and the totals", () => {
    const { actions, modalRoot } = page();
    actions["view-contract"]("C-1001");
    const m = modalRoot.innerHTML;
    assert.equal(modalRoot.classList.contains("hidden"), false, "modal shown");
    assert.match(m, /max-w-2xl/);
    assert.match(m, /<h3 id="modal-title"[^>]*>Contract C-1001<\/h3>/);
    assert.match(m, /Northwind Logistics · Atlas/);
    for (const label of ["Client", "Agent", "Start date", "End date", "Term", "Billed on", "Status"]) assert.match(m, new RegExp("<dt[^>]*>" + label + "</dt>"));
    assert.match(m, /6 months/);
    assert.match(m, /Contracted skills/);
    for (const h of ["Skill", "List price", "Sold price", "Discount"]) assert.match(m, new RegExp("<th[^>]*>" + h + "</th>"));
    assert.match(m, /\$12,000\.00/);
    assert.match(m, /\$10,800\.00/);
    assert.match(m, /text-rose-700 dark:text-rose-400[^"]*">−\$1,200\.00 \(10%\)/);
    assert.match(m, /−\$2,100\.00 \(10%\)/);
    assert.match(m, />—</, "em dash for the undiscounted line");
    assert.match(m, /Full price/);
    assert.match(m, /\$40,200\.00/);
    assert.match(m, /Discounts &amp; coupons/);
    assert.match(m, /−\$3,300\.00/);
    assert.match(m, /Total paid/);
    assert.match(m, /\$36,900\.00/);
    assert.match(m, /Discount note: Launch promo: 10% off Pro and Enterprise skills/);
  });

  test("CON-4: Total paid equals the row's amount for every contract", () => {
    const { actions, modalRoot, bodies } = page();
    const expected = { "C-1002": "$10,980.00", "C-1003": "$47,520.00", "C-1004": "$1,860.00", "C-1005": "$45,120.00", "C-1006": "$5,940.00", "C-1007": "$24,960.00" };
    const rows = bodyRows(bodies.contracts.innerHTML);
    for (const [id, total] of Object.entries(expected)) {
      assert.ok(rows.find((r) => r.includes('data-id="' + id + '"')).includes(total), id + " row");
      actions["view-contract"](id);
      const m = modalRoot.innerHTML;
      const totalBlock = m.slice(m.indexOf("Total paid"));
      assert.ok(totalBlock.includes(total), id + " modal total");
      actions["close-modal"]();
    }
  });

  test("CON-4: term reads 1 month for C-1004; × and Close both close the modal", () => {
    const { actions, modalRoot } = page();
    actions["view-contract"]("C-1004");
    assert.match(modalRoot.innerHTML, />1 month</);
    assert.match(modalRoot.innerHTML, /data-close data-action="close-modal" aria-label="Close"/);
    assert.match(modalRoot.innerHTML, /data-action="close-modal"[^>]*>Close<\/button>/);
    actions["close-modal"]();
    assert.equal(modalRoot.classList.contains("hidden"), true);
  });
});

test.describe("Error Log (SPECS §11)", () => {
  test("ERR-1: header row has the six columns, Severity hidden under lg", () => {
    const { bodies } = page();
    const cells = headerCells(bodies.errors.innerHTML);
    assert.deepEqual(cells.map((c) => c.text), ["Timestamp", "Agent", "Type", "Severity", "Description", "Actions"]);
    assert.match(cells[3].className, /hidden lg:table-cell/);
  });

  test("ERR-1/criterion 32: eight rows, newest first, with timestamp, agent, type and description", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.errors.innerHTML);
    assert.equal(rows.length, 8);
    const ids = rows.map((r) => (r.match(/data-action="view-error" data-id="([^"]+)"/) || [])[1]);
    assert.deepEqual(ids, ["E-5001", "E-5002", "E-5003", "E-5004", "E-5005", "E-5006", "E-5007", "E-5008"]);
    assert.match(rows[0], /font-mono/);
    assert.match(rows[0], /2026-11-19/);
    assert.match(rows[0], /22:47 UTC/);
    assert.match(rows[0], /Beacon/);
    assert.match(rows[0], />Timeout</);
    assert.match(rows[0], /Knowledge base lookup exceeded the 30s limit; ticket left unanswered\./);
  });

  test("ERR-2: type and severity badges use the severity color; the type badge is titled with the severity", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.errors.innerHTML);
    const expected = [
      [0, "Timeout", "Critical", "bg-red-100 text-red-800"],
      [2, "API failure", "Error", "bg-orange-100 text-orange-800"],
      [3, "Rate limit", "Warning", "bg-yellow-100 text-yellow-800"],
      [6, "Invalid output", "Info", "bg-blue-100 text-blue-800"],
    ];
    for (const [i, type, severity, color] of expected) {
      assert.match(rows[i], new RegExp(color + '[^"]*" title="' + severity + '">' + type + "<"), type + " badge");
      assert.match(rows[i], new RegExp(color + '[^"]*">' + severity + "<"), severity + " badge");
    }
  });

  test("ERR-2: a legend before the table names the four severities in their colors", () => {
    const { bodies } = page();
    const before = bodies.errors.innerHTML.slice(0, bodies.errors.innerHTML.indexOf("<table"));
    assert.match(before, /bg-red-100 text-red-800[^"]*">Critical</);
    assert.match(before, /bg-orange-100 text-orange-800[^"]*">Error</);
    assert.match(before, /bg-yellow-100 text-yellow-800[^"]*">Warning</);
    assert.match(before, /bg-blue-100 text-blue-800[^"]*">Info</);
  });

  test("ERR-3/criterion 33: open entries offer View detail and Mark as resolved; E-5008 shows a disabled Resolved", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.errors.innerHTML);
    for (const r of rows.slice(0, 7)) {
      assert.deepEqual(menuItems(r), [["view-error", "View detail"], ["resolve-error", "Mark as resolved"]]);
      assert.doesNotMatch(r, /disabled/);
    }
    assert.deepEqual(menuItems(rows[7]), [["view-error", "View detail"], ["resolve-error", "Resolved"]]);
    assert.match(rows[7], /data-action="resolve-error"[^>]*disabled[^>]*opacity-50 cursor-not-allowed/);
  });

  test("ERR-5: E-5008 starts darkened in place with a Resolved badge and no opacity on text", () => {
    const { bodies } = page();
    const rows = bodyRows(bodies.errors.innerHTML);
    assert.match(rows[7], /^<tr class="[^"]*bg-stone-100 dark:bg-stone-950/);
    assert.match(rows[7], /no client impact\.[\s\S]*bg-stone-100 text-stone-700[^"]*">Resolved</);
    assert.match(rows[7], /<td class="[^"]*text-stone-600 dark:text-stone-400/);
    assert.doesNotMatch(rows[0], /bg-stone-950/);
    assert.doesNotMatch(rows[0], />Resolved</);
    // opacity only on the disabled menu item (13.7.6)
    const opacity = rows[7].match(/opacity-\d+/g) || [];
    assert.equal(opacity.length, 1);
  });

  test("ERR-5/criterion 35: Mark as resolved darkens the row in place and lowers the unresolved count", () => {
    const { actions, bodies, counts, store } = page();
    assert.equal(counts.errors.textContent, "8 errors · 7 unresolved");
    actions["resolve-error"]("E-5004");
    assert.equal(store.errors.find((e) => e.id === "E-5004").resolved, true);
    const rows = bodyRows(bodies.errors.innerHTML);
    assert.equal(rows.length, 8, "row stays in the list");
    assert.match(rows[3], /data-id="E-5004"/, "row keeps its place");
    assert.match(rows[3], /^<tr class="[^"]*bg-stone-100 dark:bg-stone-950/);
    assert.match(rows[3], />Resolved</);
    assert.deepEqual(menuItems(rows[3]), [["view-error", "View detail"], ["resolve-error", "Resolved"]]);
    assert.equal(counts.errors.textContent, "8 errors · 6 unresolved");
    assert.equal(store.agents.find((a) => a.name === "Atlas").status, "active", "agent status unchanged");
  });

  test("ERR-4/criterion 34: View detail shows the full trace in a monospace block", () => {
    const { actions, modalRoot } = page();
    actions["view-error"]("E-5003");
    const m = modalRoot.innerHTML;
    assert.match(m, /max-w-2xl/);
    assert.match(m, /<h3 id="modal-title"[^>]*>E-5003 · API failure<\/h3>/);
    assert.match(m, /Beacon · 2026-11-19 18:02 UTC/);
    assert.match(m, /Helpdesk API returned 502 Bad Gateway while updating ticket #48213\./);
    for (const label of ["Error ID", "Agent", "Type", "Severity", "Timestamp", "Status"]) assert.match(m, new RegExp("<dt[^>]*>" + label + "</dt>"));
    assert.match(m, /Full trace/);
    assert.match(m, /<pre class="mt-2 max-h-72 overflow-auto rounded-lg bg-stone-950 p-4 font-mono text-xs leading-relaxed text-stone-100 dark:ring-1 dark:ring-stone-800">/);
    assert.match(m, /ApiError: 502 Bad Gateway from helpdesk\.brightpath PUT \/tickets\/48213/);
    assert.match(m, /response_body=&quot;&lt;html&gt;502 Bad Gateway&lt;\/html&gt;&quot;/, "trace text is escaped");
    assert.match(m, /<dd[^>]*>Open<\/dd>/);
    assert.match(m, /data-action="resolve-error" data-id="E-5003"[^>]*>Mark as resolved<\/button>/);
    assert.match(m, /bg-amber-700[^"]*">Mark as resolved/, "primary button");
  });

  test("ERR-4: a resolved entry's modal says Resolved and has no Mark as resolved button", () => {
    const { actions, modalRoot } = page();
    actions["view-error"]("E-5008");
    assert.match(modalRoot.innerHTML, /<dd[^>]*>Resolved<\/dd>/);
    assert.doesNotMatch(modalRoot.innerHTML, /resolve-error/);
  });

  test("ERR-4/ERR-5: Mark as resolved in the modal resolves the entry and closes the modal", () => {
    const { actions, modalRoot, store, counts } = page();
    actions["view-error"]("E-5001");
    actions["resolve-error"]("E-5001");
    assert.equal(store.errors.find((e) => e.id === "E-5001").resolved, true);
    assert.equal(modalRoot.classList.contains("hidden"), true);
    assert.equal(counts.errors.textContent, "8 errors · 6 unresolved");
  });
});
