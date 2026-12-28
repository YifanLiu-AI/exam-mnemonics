const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const cards = require("../practice/src/questions.json");
const recall = require("../practice/src/recall.cjs");

const read = file => readFileSync(path.resolve(__dirname, "..", file), "utf8");
const examples = read("references/examples.md");
const cases = read("references/recall-cases.md");

test("the skill name, default prompt and install instruction agree", () => {
  const skill = read("SKILL.md");
  const name = skill.match(/^---\nname: ([\w-]+)\n/u)[1];
  assert.equal(name, "exam-mnemonics");
  assert.ok(read("agents/openai.yaml").includes("$" + name));
  assert.ok(read("README.md").includes("npx skills add YifanLiu-AI/" + name + " --skill " + name));
  for (const file of ["references/examples.md", "references/recall-cases.md"]) {
    assert.ok(skill.includes("](" + file + ")"));
  }
});

test("the supplied cues recover each original term in both directions", () => {
  for (const card of cards) {
    const pairs = card.map.map(line => line.split(" → "));
    assert.equal(pairs.map(([cue]) => cue).join(""), card.cue);
    assert.deepEqual(pairs.map(([, term]) => term).sort(), [...card.a].sort());
    if (card.ordered) assert.deepEqual(pairs.map(([, term]) => term), card.a);
    assert.ok(examples.includes(card.cue) || cases.includes(card.cue));
    assert.ok(card.bridge.length > 0);
  }
});

test("the documented lesson preserves original list order independently of cue order", () => {
  const lesson = read("docs/REPRODUCE.md").match(/```text\n([\s\S]*?)\n```/u)[1];
  const imported = recall.parse(lesson);
  assert.equal(imported.length, cards.length);
  for (const [index, item] of imported.entries()) {
    const original = cards[index];
    assert.equal(item.q, original.q);
    assert.deepEqual(item.a, original.a);
    assert.equal(item.cue, original.cue);
    assert.equal(item.ordered, original.ordered);
    const fromCue = original.map.map(line => line.split(" → ")[1]).join("、");
    assert.equal(recall.check(item, fromCue).exact, true);
  }
});

test("an approved cue can receive a different bridge without changing the answer", () => {
  const question = cards[0];
  const bridge = "药店要选软件，许仙却递来一张扩井图。";
  const [changed] = recall.parse([question.q, question.a.join("、"), question.cue, bridge, "并列"].join("|"));
  assert.equal(changed.cue, question.cue);
  assert.deepEqual(changed.a, question.a);
  assert.notEqual(changed.bridge, question.bridge);
  assert.deepEqual(recall.check(changed, "需求、扩充、先进").missing, ["经济"]);
});

test("a similar stem or a shortened term cannot replace the required concept", () => {
  const structure = cards.find(card => card.cue === "远处泳馆");
  const other = "软件、硬件、人、数据、过程";
  assert.deepEqual(recall.check(structure, other).missing, structure.a);
  const answer = "信息源、信息处理器、信息用户、信息管理";
  assert.deepEqual(recall.check(structure, answer).missing, ["信息管理者"]);
});
