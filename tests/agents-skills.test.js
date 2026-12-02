// Checks for the Agent Management (SPECS §8) and Skills (§9) sections.
// Expected values come from SPECS.md (§8, §9, §12, §14, criteria 21-28,
// 41-43), not from the code.
//
// The script's PURE, ICONS and COMPONENTS regions and the two SECTION regions
// are evaluated in a vm with a tiny stand-in for `document`, so each section's
// render() can be called with a fake body and its markup string inspected.
// Clicking, transitions and focus are checked in a real browser, not here.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function region(name) {
  const start = html.indexOf("/* #region " + name);
  const end = html.indexOf("/* #endregion " + name);
  assert.ok(start >= 0 && end > start, "region " + name + " present");
  return html.slice(start, end);
}

function fakeElement() {
  return {
    innerHTML: "",
    value: "",
    offsetParent: null,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    removeAttribute() {},
    focus() {},
    querySelector: () => ({ focus() {} }),
    querySelectorAll: () => [],
  };
}

/** A fresh page: store, components and the two sections, with stubs for the shell. */
function load() {
  const elements = {};
  const document = {
    getElementById: (id) => (elements[id] ||= fakeElement()),
    querySelector: () => null,
    querySelectorAll: () => [],
    body: fakeElement(),
    documentElement: fakeElement(),
  };
  const shellStubs =
    "const sections = {}; const actions = {}; let lastMenuTrigger = null; let currentSection = 'agents';" +
    "function closeMenu() {} function focusSectionHeading() {} function renderAll() {}";
  const code = [
    region("PURE"),
    region("ICONS"),
    shellStubs,
    region("COMPONENTS"),
    region("SECTION agents"),
    region("SECTION skills"),
    ";({ store, sections, actions, modalState, agentsEnabled, expandedAgents })",
  ].join("\n");
  const page = vm.runInNewContext(code, { document, Intl, Date, Math, Number, String, Array, Object, JSON, Set });
  page.element = (id) => document.getElementById(id);
  page.modal = () => page.element("modal-root").innerHTML;
  page.render = (id) => {
    const body = fakeElement();
    page.sections[id].render(body);
    return body.innerHTML;
  };
  return page;
}

const textOf = (markup) => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const AGENT_IDS = ["A-01", "A-02", "A-03", "A-04", "A-05", "A-06"];
const FAILING_BAR = "shadow-[inset_3px_0_0_0_var(--color-red-500)]";

/** The <tr> for an agent row and the <tr> of its skills row. */
function rowsFor(markup, id) {
  const agentRow = markup.match(new RegExp('<tr[^>]*data-action="toggle-skills" data-id="' + id + '"[\\s\\S]*?</tr>'));
  const skillsRow = markup.match(new RegExp('<tr[^>]*>\\s*<td colspan="5"[^>]*>\\s*<div id="skills-' + id + '"[\\s\\S]*?</tr>'));
  assert.ok(agentRow, "agent row " + id);
  assert.ok(skillsRow, "skills row " + id);
  return { agent: agentRow[0], skills: skillsRow[0] };
}

const firstCell = (row) => row.match(/<td\b[^>]*>/)[0];
const cells = (row) => [...row.matchAll(/<td\b[^>]*>/g)].map((m) => m[0]);

test.describe("Agent Management (SPECS §8)", () => {
  test("AGT-1: a table with Agent, Owner, Status, Last run and an sr-only Actions header", () => {
    const out = load().render("agents");
    const heads = [...out.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => textOf(m[1]));
    assert.deepEqual(heads, ["Agent", "Owner", "Status", "Last run", "Actions"]);
    assert.match(out, /<th\b[^>]*><span class="sr-only">Actions<\/span><\/th>/);
    assert.match(out, /<th\b[^>]*hidden lg:table-cell[^>]*>Owner<\/th>/);
    assert.match(out, /<th\b[^>]*hidden lg:table-cell[^>]*>Last run<\/th>/);
  });

  test("AGT-1/criterion 21: six agent rows in dataset order, each followed by its skills row", () => {
    const out = load().render("agents");
    const body = out.slice(out.indexOf("<tbody>"));
    // Each body <tr> is either an agent row (toggle-skills on the <tr>) or a skills row (its panel).
    const sequence = [...body.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/g)].map((m) => {
      const own = m[1].match(/data-action="toggle-skills" data-id="(A-\d\d)"/);
      if (own) return "agent " + own[1];
      const panel = m[2].match(/<div id="skills-(A-\d\d)"/);
      return panel ? "skills " + panel[1] : "other";
    });
    assert.deepEqual(sequence, AGENT_IDS.flatMap((id) => ["agent " + id, "skills " + id]));
  });

  test("AGT-1: agent row content: tile, name, purpose, owner, status, last run as stored", () => {
    const { agent } = rowsFor(load().render("agents"), "A-01");
    assert.match(agent, /cursor-pointer/);
    assert.match(agent, /border-t/);
    assert.match(agent, /size-8[^"]*rounded-lg|rounded-lg[^"]*size-8/);
    assert.match(agent, /<p class="font-medium">Atlas<\/p>/);
    assert.match(agent, /Back-office assistant for operations/);
    assert.match(agent, /Northwind Logistics · Last run 2026-11-19 23:58 UTC/);
    assert.match(agent, /<td\b[^>]*hidden lg:table-cell[^>]*>Northwind Logistics<\/td>/);
    assert.match(agent, /<td\b[^>]*hidden lg:table-cell[^>]*>2026-11-19 23:58 UTC<\/td>/);
    assert.match(agent, /size-1\.5 rounded-full bg-current[\s\S]*?active<\/span>/);
  });

  test("AGT-2: active, inactive and failing badges all appear; only failing rows carry the red bar", () => {
    const out = load().render("agents");
    const status = { "A-01": "active", "A-02": "failing", "A-03": "active", "A-04": "inactive", "A-05": "failing", "A-06": "active" };
    for (const id of AGENT_IDS) {
      const { agent } = rowsFor(out, id);
      assert.match(agent, new RegExp('<span class="size-1\\.5 rounded-full bg-current" aria-hidden="true"></span>' + status[id] + "</span>"));
      assert.equal(firstCell(agent).includes(FAILING_BAR), status[id] === "failing", id);
    }
  });

  test("AGT-3/criterion 22: on load every panel is collapsed, inert and its chevron says so", () => {
    const out = load().render("agents");
    for (const id of AGENT_IDS) {
      const panel = out.match(new RegExp('<div id="skills-' + id + '"[^>]*>'))[0];
      assert.match(panel, /grid-rows-\[0fr\]/);
      assert.match(panel, /opacity-0/);
      assert.match(panel, /\binert\b/);
      assert.match(panel, /transition-all duration-300 ease-in-out motion-reduce:transition-none/);
      const chevron = out.match(new RegExp('<button type="button" data-action="toggle-skills" data-id="' + id + '"[^>]*>'))[0];
      assert.match(chevron, /aria-expanded="false"/);
      assert.match(chevron, new RegExp('aria-controls="skills-' + id + '"'));
      assert.doesNotMatch(chevron, /tabindex/);
    }
    assert.match(out, /aria-label="Skills for Atlas"/);
    assert.match(out, /aria-label="Skills for Forge"/);
    assert.doesNotMatch(out, /rotate-180/);
    assert.match(out, /transition-transform duration-300 motion-reduce:transition-none/);
  });

  test("AGT-3: the chevron comes before the ⋮ button in a w-24 right-aligned cell", () => {
    const { agent } = rowsFor(load().render("agents"), "A-03");
    const actionsCell = cells(agent).pop();
    assert.match(actionsCell, /w-24/);
    assert.match(actionsCell, /text-right/);
    assert.ok(agent.indexOf('data-action="toggle-skills" data-id="A-03" aria-expanded') < agent.indexOf('data-action="menu"'));
    assert.match(agent, /inline-flex items-center justify-end gap-1/);
  });

  test("AGT-3: the skills row lists tiles with name and tier on one line, in catalog order, no description", () => {
    const { skills } = rowsFor(load().render("agents"), "A-01");
    assert.match(skills, /<td colspan="5" class="p-0[^"]*">/);
    assert.match(skills, /pb-4 pl-15 pr-4 pt-1/);
    assert.match(skills, /Skills \(4\)/);
    assert.match(skills, /<ul class="mt-2 grid gap-2 md:grid-cols-2 xl:grid-cols-3">/);
    const tiles = [...skills.matchAll(/<li class="([^"]*)">([\s\S]*?)<\/li>/g)];
    assert.equal(tiles.length, 4);
    assert.deepEqual(
      tiles.map((t) => textOf(t[2])),
      ["Email Drafting Starter", "Scheduling Starter", "Document Summarization Pro", "Data Extraction Enterprise"]
    );
    for (const [, cls] of tiles) {
      for (const c of ["flex", "items-center", "justify-between", "border-l-4", "border-l-amber-500", "dark:border-l-amber-400", "dark:bg-stone-900"]) {
        assert.ok(cls.split(" ").includes(c), c);
      }
    }
    assert.doesNotMatch(skills, /Writes and replies to business emails/);
  });

  test("AGT-3: expanded state shows the panel, flips the chevron and shades both rows", () => {
    const page = load();
    page.expandedAgents.add("A-02");
    const out = page.render("agents");
    const { agent, skills } = rowsFor(out, "A-02");
    const panel = skills.match(/<div id="skills-A-02"[^>]*>/)[0];
    assert.match(panel, /grid-rows-\[1fr\]/);
    assert.match(panel, /opacity-100/);
    assert.doesNotMatch(panel, /\binert\b/);
    assert.match(agent, /aria-expanded="true"/);
    assert.match(agent, /rotate-180/);
    for (const row of [agent, skills]) assert.match(row.match(/<tr\b[^>]*>/)[0], /bg-stone-50 dark:bg-stone-800\/40/);
    assert.ok(firstCell(skills).includes(FAILING_BAR), "failing agent's open skills row has the bar");
    // The others stay collapsed.
    assert.match(rowsFor(out, "A-01").skills, /grid-rows-\[0fr\]/);
    assert.ok(!firstCell(rowsFor(page.render("agents"), "A-01").skills).includes(FAILING_BAR));
  });

  test("AGT-3: last-row corners move from the agent row to the skills row when it opens", () => {
    const page = load();
    let { agent, skills } = rowsFor(page.render("agents"), "A-06");
    let c = cells(agent);
    assert.match(c[0], /rounded-bl-xl/);
    assert.match(c[c.length - 1], /rounded-br-xl/);
    assert.doesNotMatch(firstCell(skills), /rounded-b-xl/);
    assert.doesNotMatch(rowsFor(page.render("agents"), "A-05").agent, /rounded-bl-xl/);

    page.expandedAgents.add("A-06");
    ({ agent, skills } = rowsFor(page.render("agents"), "A-06"));
    c = cells(agent);
    assert.doesNotMatch(c[0], /rounded-bl-xl/);
    assert.doesNotMatch(c[c.length - 1], /rounded-br-xl/);
    assert.match(firstCell(skills), /rounded-b-xl/);
  });

  test("AGT-3: an agent with no skills says so", () => {
    const page = load();
    page.store.agents[0].skills.length = 0;
    const { skills } = rowsFor(page.render("agents"), "A-01");
    assert.match(skills, /No skills enabled\./);
    assert.match(skills, /Skills \(0\)/);
    assert.doesNotMatch(skills, /<li\b/);
  });

  test("AGT-4/criterion 24: each ⋮ menu has exactly Configure and Delete", () => {
    const out = load().render("agents");
    for (const id of AGENT_IDS) {
      const menu = out.match(new RegExp('<div role="menu" id="menu-agent-' + id + '"[^>]*>([\\s\\S]*?)</div>'));
      assert.ok(menu, "menu for " + id);
      const items = [...menu[1].matchAll(/data-action="([a-z-]+)" data-id="([^"]+)"[^>]*>[\s\S]*?<\/svg>([^<]+)<\/button>/g)].map((m) => [m[1], m[2], m[3]]);
      assert.deepEqual(items, [
        ["configure-agent", id, "Configure"],
        ["delete-agent", id, "Delete"],
      ]);
      assert.match(menu[1], /data-action="delete-agent"[^>]*text-red-600 dark:text-red-400/);
    }
    assert.match(out, /aria-label="Actions for Atlas"/);
  });

  test("12.12: with every agent deleted the table shows No agents.", () => {
    const page = load();
    page.store.agents.length = 0;
    const out = page.render("agents");
    assert.match(out, /<td colspan="5"[^>]*>No agents\.<\/td>/);
  });

  test("AGT-5/criterion 25: Configure opens the prompt in a labelled textarea; Save keeps the edit", () => {
    const page = load();
    page.actions["configure-agent"]("A-05");
    const m = page.modal();
    assert.match(m, /<h3 id="modal-title"[^>]*>Configure Echo<\/h3>/);
    assert.match(m, /Owner: Lumen Retail · Status: failing/);
    assert.match(m, /<label for="system-prompt"[^>]*>System prompt<\/label>/);
    assert.match(m, /<textarea id="system-prompt" rows="10"[^>]*>You are Echo, the customer service agent for Lumen Retail&#39;s online store\.\n\nReply to customer emails/);
    assert.match(m, /focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-amber-400 dark:focus:ring-amber-400/);
    assert.match(m, /Changes are kept in memory until the page is reloaded\./);
    assert.match(m, /data-action="close-modal"[^>]*>Cancel<\/button>/);
    assert.match(m, /data-action="save-prompt" data-id="A-05"[^>]*>Save prompt<\/button>/);

    page.element("system-prompt").value = "Edited prompt";
    page.actions["save-prompt"]("A-05");
    assert.equal(page.store.agents[4].systemPrompt, "Edited prompt");
    page.actions["configure-agent"]("A-05");
    assert.match(page.modal(), /<textarea id="system-prompt"[^>]*>Edited prompt<\/textarea>/);
  });

  test("AGT-5: closing without Save leaves the stored prompt alone", () => {
    const page = load();
    const before = page.store.agents[0].systemPrompt;
    page.actions["configure-agent"]("A-01");
    page.element("system-prompt").value = "Not saved";
    assert.equal(page.store.agents[0].systemPrompt, before);
  });

  test("AGT-6/criterion 42: Delete asks first, then removes the agent and lowers skill counts", () => {
    const page = load();
    page.actions["delete-agent"]("A-01");
    const m = page.modal();
    assert.match(m, />Delete agent\?<\/h3>/);
    assert.match(m, /Atlas will be removed from Agent Management\. Its contracts and error history are kept\./);
    assert.equal(page.store.agents.length, 6, "nothing changes before confirming");

    page.modalState.onConfirm();
    assert.deepEqual([...page.store.agents.map((a) => a.id)], ["A-02", "A-03", "A-04", "A-05", "A-06"]);
    assert.deepEqual(["S-01", "S-02", "S-05", "S-06"].map(page.agentsEnabled), [3, 2, 1, 1]);
    assert.equal(page.store.contracts.filter((c) => c.agent === "Atlas").length, 1);
    assert.equal(page.store.errors.filter((e) => e.agent === "Atlas").length, 1);
    assert.doesNotMatch(page.render("agents"), /Atlas/);
  });
});

test.describe("Skills (SPECS §9)", () => {
  test("SKL-1/criterion 26: the explainer sits above the catalog with the spec's text", () => {
    const out = load().render("skills");
    assert.match(out, /rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500\/30 dark:bg-amber-500\/10/);
    assert.match(out, /<h3 class="text-sm font-semibold">What is a skill\?<\/h3>/);
    assert.ok(
      textOf(out).includes(
        "A skill is a packaged capability that can be enabled on an agent: the instructions, tools, and integrations it needs to do one kind of job, such as drafting emails or extracting data from documents. An agent can only do what its skills allow. Clients choose skills for each agent they rent, and each skill requires a minimum subscription tier."
      )
    );
    assert.ok(out.indexOf("What is a skill?") < out.indexOf("<article"));
  });

  test("SKL-2: six cards in catalog order with name, category, description and tier", () => {
    const out = load().render("skills");
    assert.match(out, /<ul class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">/);
    const cards = [...out.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map((m) => m[1]);
    assert.equal(cards.length, 6);
    const names = cards.map((c) => textOf(c.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)[1]));
    assert.deepEqual(names, ["Email Drafting", "Scheduling", "Ticket Triage", "Knowledge Base Q&amp;A", "Document Summarization", "Data Extraction"]);
    assert.match(cards[0], /Communication/);
    assert.match(cards[0], /line-clamp-2[^>]*>Writes and replies to business emails in the client&#39;s tone of voice\.</);
    const tiers = cards.map((c) => textOf(c.match(/<span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full[\s\S]*?<\/span>(?=\s*<\/div>)/)[0]));
    assert.deepEqual(tiers, ["Starter+", "Starter+", "Pro+", "Pro+", "Pro+", "Enterprise"]);
    const locks = cards.map((c) => /rounded-full[^"]*"[^>]*><svg[\s\S]*?M16\.5 10\.5V6\.75/.test(c));
    assert.deepEqual(locks, [false, false, true, true, true, true]);
    assert.doesNotMatch(out, /\$/, "no price anywhere in the section");
  });

  test("SKL-3/criterion 27: agents-enabled counts are 4, 3, 3, 3, 2, 2", () => {
    const out = load().render("skills");
    const counts = [...out.matchAll(/<span class="font-semibold">(\d+)<\/span>\s*(agents? enabled)/g)].map((m) => m[1] + " " + m[2]);
    assert.deepEqual(counts, ["4 agents enabled", "3 agents enabled", "3 agents enabled", "3 agents enabled", "2 agents enabled", "2 agents enabled"]);
  });

  test("SKL-3: one agent reads 'agent enabled'; zero agents is muted", () => {
    const page = load();
    page.store.agents.splice(0, 6, page.store.agents[0]); // keep only Atlas: S-01, S-02, S-05, S-06
    const out = page.render("skills");
    assert.match(out, /<span class="font-semibold">1<\/span>\s*agent enabled/);
    const triage = out.match(/<article\b[^>]*>(?:(?!<\/article>)[\s\S])*Ticket Triage[\s\S]*?<\/article>/)[0];
    assert.match(triage, /<p class="[^"]*text-stone-500 dark:text-stone-400[^"]*">[\s\S]*?0<\/span>\s*agents enabled/);
  });

  test("SKL-4/criterion 28: each ⋮ menu has View detail and Delete", () => {
    const out = load().render("skills");
    for (const id of ["S-01", "S-02", "S-03", "S-04", "S-05", "S-06"]) {
      const menu = out.match(new RegExp('<div role="menu" id="menu-skill-' + id + '"[^>]*>([\\s\\S]*?)</div>'));
      assert.ok(menu, "menu for " + id);
      const items = [...menu[1].matchAll(/data-action="([a-z-]+)" data-id="([^"]+)"[^>]*>[\s\S]*?<\/svg>([^<]+)<\/button>/g)].map((m) => [m[1], m[2], m[3]]);
      assert.deepEqual(items, [
        ["view-skill", id, "View detail"],
        ["delete-skill", id, "Delete"],
      ]);
    }
  });

  test("12.12: with every skill deleted the section shows No skills.", () => {
    const page = load();
    page.store.skills.length = 0;
    const out = page.render("skills");
    assert.match(out, /No skills\./);
    assert.doesNotMatch(out, /<article/);
    assert.match(out, /What is a skill\?/);
  });

  test("SKL-5/criterion 28: the detail modal shows description, tiers and agents, but no price or contracts", () => {
    const page = load();
    page.actions["view-skill"]("S-04");
    const m = page.modal();
    assert.match(m, /<h3 id="modal-title"[^>]*>Knowledge Base Q&amp;A<\/h3>/);
    assert.match(m, /Support skill/);
    assert.match(m, /Answers customer and employee questions using only the client&#39;s own knowledge base/);
    const dl = Object.fromEntries([...m.matchAll(/<dt\b[^>]*>([^<]*)<\/dt><dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map((x) => [x[1], textOf(x[2])]));
    assert.deepEqual(dl, { "Skill ID": "S-04", Category: "Support", "Minimum tier": "Pro", "Available on": "Pro, Enterprise", "Agents enabled": "3" });
    assert.match(m, /Enabled on/);
    const chips = [...m.matchAll(/rounded-md bg-stone-100[^>]*>([^<]+)<\/span>/g)].map((x) => x[1]);
    assert.deepEqual(chips, ["Beacon", "Cipher", "Forge"]);
    assert.doesNotMatch(m, /\$|C-10\d\d|contract/i);
    assert.match(m, /data-action="close-modal"[^>]*>Close<\/button>/);
  });

  test("SKL-5: Available on for each minimum tier; no agents reads No agents.", () => {
    const page = load();
    page.actions["view-skill"]("S-01");
    assert.match(page.modal(), /Starter, Pro, Enterprise/);
    page.actions["view-skill"]("S-06");
    assert.match(page.modal(), /<dd\b[^>]*>Enterprise<\/dd>/);
    page.store.agents.length = 0;
    page.actions["view-skill"]("S-06");
    assert.match(page.modal(), /No agents\./);
  });

  test("SKL-6/criterion 43: Delete asks first, then removes the skill from the catalog and from every agent", () => {
    const page = load();
    page.actions["delete-skill"]("S-01");
    const m = page.modal();
    assert.match(m, />Delete skill\?<\/h3>/);
    assert.match(m, /Email Drafting will be removed from the catalog and from every agent that has it\. Past contracts keep their records\./);
    assert.equal(page.store.skills.length, 6, "nothing changes before confirming");

    page.modalState.onConfirm();
    assert.deepEqual([...page.store.skills.map((s) => s.id)], ["S-02", "S-03", "S-04", "S-05", "S-06"]);
    for (const a of page.store.agents) assert.ok(!a.skills.includes("S-01"), a.name);
    assert.deepEqual([...page.store.agents[0].skills], ["S-02", "S-05", "S-06"]);
    assert.ok(page.store.contracts.some((c) => c.lines.some((l) => l.skillName === "Email Drafting")), "contracts keep the skill");
    const agentsOut = page.render("agents");
    assert.match(rowsFor(agentsOut, "A-01").skills, /Skills \(3\)/);
    assert.doesNotMatch(agentsOut, /Email Drafting/);
    assert.doesNotMatch(page.render("skills"), /Email Drafting/);
  });
});
