// Static checks for the foundation of index.html: constraints (SPECS.md §2,
// criteria 1-10), the shell (§5, 13.7), and the store, derived values and
// formatting (§14, §15). Expected values come from SPECS.md, not from the code.
//
// The store and the pure helpers sit between the markers
// "/* #region PURE */" and "/* #endregion PURE */" in the inline script, with
// no DOM access, so they can be evaluated here in a plain vm context.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const htmlPath = path.join(root, "index.html");
const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, "utf8") : "";

function pure() {
  const start = html.indexOf("/* #region PURE */");
  const end = html.indexOf("/* #endregion PURE */");
  assert.ok(start >= 0 && end > start, "PURE region markers present");
  const code = html.slice(start, end);
  assert.doesNotMatch(code, /\b(document|window|localStorage)\./, "PURE region has no DOM access");
  return vm.runInNewContext(
    code +
      ";({ store, TODAY, CURRENT_MONTH, agentsEnabled, dashboardMetrics, contractTotals, tierAllows," +
      " formatMoney, formatDate, formatDateRange, formatTerm, formatDiscount, initials, escapeHtml, plural })",
    { Intl, Date, Math, Number, String, Array, Object, JSON }
  );
}

// Values built inside the vm context have that context's Array prototype, so
// deepStrictEqual would reject them; compare plain JSON copies instead.
const plain = (value) => JSON.parse(JSON.stringify(value));

function htmlFilesInRepo(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) htmlFilesInRepo(p, out);
    else if (entry.name.endsWith(".html")) out.push(path.relative(root, p));
  }
  return out;
}

test.describe("constraints (SPECS §2)", () => {
  test("T1/C1: the only .html file is index.html at the root", () => {
    assert.deepEqual(htmlFilesInRepo(root), ["index.html"]);
  });

  test("C2: doctype, lang, charset, viewport and title", () => {
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<meta charset="utf-8">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.match(html, /<title>AgentHub Admin<\/title>/);
  });

  test("C3: Tailwind is loaded only from the pinned v4.3.5 browser CDN", () => {
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ["https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5"]);
  });

  test("C4: exactly one style block, holding only the dark variant line", () => {
    const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)];
    assert.equal(styles.length, 1);
    assert.match(styles[0][0], /^<style type="text\/tailwindcss">/);
    assert.equal(styles[0][1].trim(), "@custom-variant dark (&:where(.dark, .dark *));");
  });

  test("C5: no stylesheet links, no style attributes, no element.style", () => {
    assert.doesNotMatch(html, /<link\b[^>]*stylesheet/i);
    assert.doesNotMatch(html, /style=/);
    assert.doesNotMatch(html, /\.style\b/);
    const cssFiles = fs.readdirSync(root).filter((f) => f.endsWith(".css"));
    assert.deepEqual(cssFiles, []);
  });

  test("C6/C7/C8: no package.json, no network calls, no browser dialogs", () => {
    assert.equal(fs.existsSync(path.join(root, "package.json")), false);
    assert.doesNotMatch(html, /\bfetch\s*\(/);
    assert.doesNotMatch(html, /XMLHttpRequest/);
    assert.doesNotMatch(html, /\b(alert|confirm|prompt)\s*\(/);
  });

  test("C1: one inline script at the end of body plus the theme script in head", () => {
    const head = html.slice(0, html.indexOf("</head>"));
    const body = html.slice(html.indexOf("<body"));
    const headInline = [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    const bodyInline = [...body.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(headInline.length, 1, "one inline script in head");
    assert.equal(bodyInline.length, 1, "one inline script in body");
    assert.match(body, /<\/script>\s*<\/body>/, "body script is last");
    // 13.4.3: the theme script runs before the Tailwind script
    assert.ok(head.indexOf("<script>") < head.indexOf("@tailwindcss/browser"));
    assert.match(headInline[0][1], /agenthub-theme/);
    assert.match(headInline[0][1], /try/);
  });
});

// A14 / 13.4.3: dark is the default. Run the head theme script against a fake
// <html> element and a fake localStorage, and check the class it leaves.
test.describe("default theme (A14, 13.4.3)", () => {
  const head = html.slice(0, html.indexOf("</head>"));
  const themeScript = (head.match(/<script>([\s\S]*?)<\/script>/) || [, ""])[1];

  function htmlClassAfterBoot(storage) {
    const htmlTag = html.match(/<html\b[^>]*>/)[0];
    const initial = (htmlTag.match(/\bclass="([^"]*)"/) || [, ""])[1].split(/\s+/).filter(Boolean);
    const classes = new Set(initial);
    const documentElement = {
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        toggle: (c, force) => {
          const on = force === undefined ? !classes.has(c) : force;
          on ? classes.add(c) : classes.delete(c);
          return on;
        },
        contains: (c) => classes.has(c),
      },
    };
    vm.runInNewContext(themeScript, { document: { documentElement }, localStorage: storage });
    return classes.has("dark");
  }

  const store = (value) => ({ getItem: (k) => (k === "agenthub-theme" ? value : null), setItem() {} });

  test("first visit (nothing saved) opens dark", () => {
    assert.equal(htmlClassAfterBoot(store(null)), true);
  });

  test("saved 'dark' opens dark", () => {
    assert.equal(htmlClassAfterBoot(store("dark")), true);
  });

  test("saved 'light' opens light", () => {
    assert.equal(htmlClassAfterBoot(store("light")), false);
  });

  test("unknown saved value opens dark", () => {
    assert.equal(htmlClassAfterBoot(store("sepia")), true);
  });

  test("storage that throws opens dark", () => {
    const throwing = {
      getItem() {
        throw new Error("SecurityError");
      },
    };
    assert.equal(htmlClassAfterBoot(throwing), true);
  });

  test("the markup itself starts dark: <html lang=\"en\" class=\"dark\">", () => {
    assert.match(html, /<html lang="en" class="dark">/);
  });
});

test.describe("shell (SPECS §5, 13.7)", () => {
  test("SHELL-1/13.7.1: the skip link is the first child of body", () => {
    assert.match(html, /<body[^>]*>\s*<a href="#main" data-action="skip"[^>]*>Skip to content<\/a>/);
  });

  test("SHELL-1/W7: exactly one h1, the sr-only page title at the start of main", () => {
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.match(html, /<main id="main"[^>]*>\s*<h1 class="sr-only">AgentHub Admin<\/h1>/);
  });

  test("SHELL-1: six sections in order, each labelled by its h2", () => {
    const ids = [...html.matchAll(/<section id="([a-z]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ["dashboard", "users", "agents", "skills", "contracts", "errors"]);
    for (const id of ids) {
      assert.match(html, new RegExp(`<section id="${id}"[^>]*aria-labelledby="${id}-title"`));
      assert.match(html, new RegExp(`<h2 id="${id}-title" tabindex="-1"`));
    }
  });

  test("SHELL-2: sidebar aside and Primary nav with six links in order", () => {
    assert.match(html, /<aside\b/);
    assert.match(html, /<nav aria-label="Primary">/);
    const nav = html.slice(html.indexOf('<nav aria-label="Primary">'), html.indexOf("</nav>"));
    const links = [...nav.matchAll(/<a href="(#[a-z]+)"[^>]*title="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(links, [
      ["#dashboard", "Dashboard"],
      ["#users", "User Management"],
      ["#agents", "Agent Management"],
      ["#skills", "Skills"],
      ["#contracts", "Agent Contracts"],
      ["#errors", "Error Log"],
    ]);
  });

  test("SHELL-4/12.10: header holds the theme toggle in its default dark-mode state", () => {
    assert.match(html, /<header\b/);
    assert.match(
      html,
      /<button type="button" id="theme-toggle" data-action="toggle-theme" aria-pressed="true" aria-label="Switch to light mode"/
    );
  });

  test("12.5: one shared modal root, a direct child of body, hidden by default", () => {
    assert.match(
      html,
      /<div id="modal-root" class="fixed inset-0 z-50 hidden items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">/
    );
  });

  test("W4/C11: every svg in the static markup is aria-hidden", () => {
    const svgs = [...html.matchAll(/<svg\b[^>]*>/g)].map((m) => m[0]);
    assert.ok(svgs.length > 0);
    for (const s of svgs) assert.match(s, /aria-hidden="true"/);
  });

  test("13.7.2: no tabindex other than -1", () => {
    const values = [...html.matchAll(/tabindex="([^"]*)"/g)].map((m) => m[1]);
    for (const v of values) assert.equal(v, "-1");
  });

  test("W6: every class list with a transition also has motion-reduce:transition-none", () => {
    const classes = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1]);
    for (const c of classes) {
      if (/(^|\s)transition(-|\s|$)/.test(c)) assert.match(c, /motion-reduce:transition-none/, c);
    }
  });

  test("W2/13.7.3: no outline-none without a ring", () => {
    const classes = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1]);
    for (const c of classes) {
      if (/outline-none/.test(c)) assert.match(c, /ring-/, c);
    }
  });
});

test.describe("store (SPECS §14)", () => {
  test("sizes match the dataset", () => {
    const { store } = pure();
    assert.equal(store.clients.length, 4);
    assert.equal(store.users.length, 6);
    assert.equal(store.skills.length, 6);
    assert.equal(store.agents.length, 6);
    assert.equal(store.contracts.length, 7);
    assert.equal(store.errors.length, 8);
  });

  test("agent names, statuses and skills are as in 14.4", () => {
    const { store } = pure();
    assert.deepEqual(
      plain(store.agents).map((a) => [a.id, a.name, a.status, a.skills.join(",")]),
      [
        ["A-01", "Atlas", "active", "S-01,S-02,S-05,S-06"],
        ["A-02", "Beacon", "failing", "S-01,S-03,S-04"],
        ["A-03", "Cipher", "active", "S-04,S-05"],
        ["A-04", "Drift", "inactive", "S-01,S-02,S-03"],
        ["A-05", "Echo", "failing", "S-01,S-02"],
        ["A-06", "Forge", "active", "S-03,S-04,S-06"],
      ]
    );
    for (const a of store.agents) assert.match(a.systemPrompt, new RegExp(`^You are ${a.name},`));
  });

  test("14.7.1: every agent named in contracts and errors exists", () => {
    const { store } = pure();
    const names = new Set(store.agents.map((a) => a.name));
    for (const c of store.contracts) assert.ok(names.has(c.agent), c.id);
    for (const e of store.errors) assert.ok(names.has(e.agent), e.id);
  });

  test("14.7.4: sold prices sum to totalPaid and never exceed list price", () => {
    const { store } = pure();
    const skill = Object.fromEntries(store.skills.map((s) => [s.id, s]));
    for (const c of store.contracts) {
      const sold = c.lines.reduce((t, l) => t + l.soldPrice, 0);
      assert.equal(sold, c.totalPaid, c.id);
      for (const l of c.lines) {
        assert.ok(l.soldPrice <= l.listPrice, `${c.id} ${l.skillId}`);
        assert.equal(l.listPrice, skill[l.skillId].monthlyPrice * c.term, `${c.id} ${l.skillId}`);
      }
    }
  });

  test("14.6: only E-5008 starts resolved; every error has a trace", () => {
    const { store } = pure();
    assert.deepEqual(plain(store.errors).filter((e) => e.resolved).map((e) => e.id), ["E-5008"]);
    for (const e of store.errors) assert.ok(e.trace.length > 0, e.id);
    assert.match(store.errors.find((e) => e.id === "E-5003").trace, /<html>502 Bad Gateway<\/html>/);
  });

  test("14.2: users, with lastActive null for Priya Nair", () => {
    const { store } = pure();
    assert.deepEqual(plain(store.users).map((u) => u.id), ["U-101", "U-102", "U-103", "U-104", "U-105", "U-106"]);
    assert.equal(store.users.find((u) => u.id === "U-102").lastActive, null);
  });
});

test.describe("derived values (SPECS §15)", () => {
  test("A10: today and the current month are fixed", () => {
    const { TODAY, CURRENT_MONTH } = pure();
    assert.equal(TODAY, "2026-11-20");
    assert.equal(CURRENT_MONTH, "2026-11");
  });

  test("15.1: dashboard metrics from the initial store", () => {
    const m = pure().dashboardMetrics();
    assert.equal(m.revenue, 49740);
    assert.equal(m.billedCount, 3);
    assert.equal(m.fullPrice, 54900);
    assert.equal(m.losses, 5160);
    assert.equal(m.activeAgents, 3);
    assert.equal(m.failingAgents, 2);
    assert.equal(m.totalAgents, 6);
  });

  test("15.1 example: deleting Atlas changes the agent cards and skill counts", () => {
    const p = pure();
    p.store.agents.splice(p.store.agents.findIndex((a) => a.name === "Atlas"), 1);
    const m = p.dashboardMetrics();
    assert.equal(m.activeAgents, 2);
    assert.equal(m.totalAgents, 5);
    assert.equal(m.revenue, 49740, "contracts are history");
    assert.deepEqual(["S-01", "S-02", "S-03", "S-04", "S-05", "S-06"].map(p.agentsEnabled), [3, 2, 3, 3, 1, 1]);
  });

  test("15.2: agents enabled per skill start at 4, 3, 3, 3, 2, 2", () => {
    const p = pure();
    assert.deepEqual(["S-01", "S-02", "S-03", "S-04", "S-05", "S-06"].map(p.agentsEnabled), [4, 3, 3, 3, 2, 2]);
  });

  test("14.5: per-contract totals", () => {
    const p = pure();
    const totals = Object.fromEntries(
      p.store.contracts.map((c) => {
        const t = p.contractTotals(c);
        return [c.id, [t.full, t.discount, t.paid]];
      })
    );
    assert.deepEqual(totals, {
      "C-1001": [40200, 3300, 36900],
      "C-1002": [12600, 1620, 10980],
      "C-1003": [52800, 5280, 47520],
      "C-1004": [2100, 240, 1860],
      "C-1005": [46200, 1080, 45120],
      "C-1006": [6300, 360, 5940],
      "C-1007": [26400, 1440, 24960],
    });
  });

  test("A12: stored contract status agrees with the end date rule", () => {
    const p = pure();
    for (const c of p.store.contracts) assert.equal(c.status, c.end >= p.TODAY ? "Active" : "Past", c.id);
  });

  test("A2/USR-4: tier order Starter < Pro < Enterprise", () => {
    const { tierAllows } = pure();
    assert.equal(tierAllows("Starter", "Starter"), true);
    assert.equal(tierAllows("Starter", "Pro"), false);
    assert.equal(tierAllows("Pro", "Enterprise"), false);
    assert.equal(tierAllows("Enterprise", "Pro"), true);
  });
});

test.describe("formatting (SPECS 15.3, SHELL-5)", () => {
  test("money", () => {
    const { formatMoney } = pure();
    assert.equal(formatMoney(12400), "$12,400.00");
    assert.equal(formatMoney(49740), "$49,740.00");
  });

  test("discount uses U+2212 and a whole percentage, or an em dash when none", () => {
    const { formatDiscount } = pure();
    assert.equal(formatDiscount({ listPrice: 12000, soldPrice: 10800 }), "−$1,200.00 (10%)");
    assert.equal(formatDiscount({ listPrice: 7200, soldPrice: 6120 }), "−$1,080.00 (15%)");
    assert.equal(formatDiscount({ listPrice: 7200, soldPrice: 7200 }), "—");
  });

  test("dates, date ranges and terms", () => {
    const { formatDate, formatDateRange, formatTerm } = pure();
    assert.equal(formatDate("2026-11-19"), "Nov 19, 2026");
    assert.equal(formatDate("2026-11-01"), "Nov 1, 2026");
    assert.equal(formatDateRange("2026-11-01", "2027-04-30"), "Nov 1, 2026 – Apr 30, 2027");
    assert.equal(formatTerm(1), "1 month");
    assert.equal(formatTerm(6), "6 months");
  });

  test("initials, escaping and plural counts", () => {
    const { initials, escapeHtml, plural } = pure();
    assert.equal(initials("Maya Chen"), "MC");
    assert.equal(initials("Jordan Lee"), "JL");
    assert.equal(escapeHtml('<html>&"x"'), "&lt;html&gt;&amp;&quot;x&quot;");
    assert.equal(plural(1, "user"), "1 user");
    assert.equal(plural(0, "user"), "0 users");
    assert.equal(plural(6, "agent"), "6 agents");
  });
});
