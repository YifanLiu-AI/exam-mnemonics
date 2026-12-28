const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cards = require("../practice/src/questions.json");
const r = require("../practice/src/recall.cjs");

test("preserves the answer order printed in notes", () => {
  assert.deepEqual(cards[0].a, ["需求","扩充","先进","经济"]);
  for (const c of cards) {
    assert.equal(c.a.length, c.map.length);
    assert.deepEqual(c.map.map(x=>x.split(" → ")[1]).sort(), [...c.a].sort());
    assert.equal(r.result(c,c.a.join("、"),false).kind,"independent");
  }
});
test("a mnemonic may reorder a list", () => {
  assert.equal(r.check(cards[0],"需求、先进、扩充、经济").exact,true);
});
test("an ordered list with the right words in the wrong order", () => {
  const v = r.check(cards[1],cards[1].a.slice().reverse().join("；"));
  assert.equal(v.order,true);
  assert.equal(v.exact,false);
  assert.deepEqual(v.missing,[]);
});
test("two occurrences cannot substitute for a missing point", () => {
  const v = r.check(cards[0],"需求，需求\n先进; 经济");
  assert.deepEqual(v.missing,["扩充"]);
  assert.deepEqual(v.extra,["需求"]);
});
test("a close synonym is flagged for human review", () => {
  const v = r.check(cards[0],"需求、扩充、先进、便宜");
  assert.deepEqual(v.missing,["经济"]);
  assert.deepEqual(v.extra,["便宜"]);
});
test("separates recall, hints and reveal", () => {
  const a = cards[0].a.join(",");
  const rows = [[a,false],[a,true],["",false],["需求",true]]
    .map(([s,h],id)=>({id,...r.result(cards[0],s,h)}));
  assert.deepEqual(rows.map(x=>x.kind),["independent","hinted","seen","retry"]);
  assert.deepEqual(r.retry(rows),[1,2,3]);
});
test("reads custom cards and fullwidth fields", () => {
  const list = r.parse("  四季？｜春，夏，秋，冬|||顺序\r\n\nColor? | red, green | rg | story");
  assert.equal(list[0].ordered,true);
  assert.equal(list[1].ordered,false);
  assert.deepEqual(list[0].a,["春","夏","秋","冬"]);
  assert.equal(list[1].bridge,"story");
});
test("rejects malformed input with useful line numbers",()=>{
  for (const line of ["missing","|a","q||","q|a,a","q|a||story","q|a|||yes","q|a||||x"]) {
    assert.throws(()=>r.parse("good | a\n"+line), /第 2 行/);
  }
  assert.throws(()=>r.parse("q|a\nq|b"),/重复/);
  assert.throws(()=>r.parse(""), /200/);
  assert.throws(()=>r.parse("x".repeat(100001)),/太长/);
});
test("no invented questions in a partial group", () => {
  const ids = Array.from({length:9}, (_,i)=>i);
  assert.equal(r.chunk(ids,0).length,7);
  assert.deepEqual(r.chunk(ids,7),[7,8]);
});
test("page works as a local file without tracking or remote assets", () => {
  const html = fs.readFileSync(path.join(__dirname,"../practice/Recall.html"),"utf8");
  assert.doesNotMatch(html, /fetch\(|localStorage|<script[^>]+src=|innerHTML|sessionStorage|XMLHttpRequest/i);
});

// Run both scripts from the shipped file. The tiny view records exactly what a
// learner sees, with no browser extension or online test runner required.
function reader() {
  const vm = require("node:vm");
  const html = fs.readFileSync(path.join(__dirname,"../practice/Recall.html"),"utf8");
  function node() {
    return {
      value: "", textContent: "", children: [], hidden: false, open: false,
      replaceChildren(...items) { this.children=items; },
      append(...items) { this.children.push(...items); },
      showModal() { this.open=true; },
      close() { this.open=false; },
      setAttribute(key,value) { this[key]=value; },
      focus() { this.focused=true; },
    };
  }
  const fields=Object.fromEntries(Array.from(html.matchAll(/\bid="([^"]+)"/gu), m=>[m[1],node()]));
  const [questions,logic,controller]=Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gu),m=>m[1]);
  fields.questions.textContent=questions;
  const document={createElement:node, getElementById:id=>fields[id]};
  vm.runInNewContext(logic+"\n"+controller,{document});
  return fields;
}

test("an invalid import keeps the learner's current answer and offers a correction",()=>{
  const view=reader();
  view.answer.value="需求";
  view.edit.onclick();
  view.input.value="无答案";
  view.start.onclick();
  assert.equal(view.dialog.open,true);
  assert.match(view.invalid.textContent,/第 1 行/);
  assert.equal(view.answer.value,"需求");
  view.close.onclick();
  assert.equal(view.dialog.open,false);
});

test("retry distinguishes a prompted answer from an independent one",()=>{
  const v=reader();
  v.edit.onclick();
  v.input.value="颜色 | 红、绿、蓝 | 彩色 | 三束光 | 并列\n四季 | 春、夏、秋、冬 | | | 顺序";
  v.start.onclick();
  assert.equal(v.dialog.open,false);
  v.hint.onclick();
  v.answer.value="蓝、绿、红";
  v.grade.onclick();
  assert.equal(v.status.textContent,"提示后答全");
  v.next.onclick();
  v.answer.value="冬、秋、夏、春";
  v.grade.onclick();
  assert.match(v.comments.textContent,/先后顺序/);
  v.next.onclick();
  assert.equal(v.retry.textContent,"复测 2 题");
  v.retry.onclick();
  for(const answer of ["红、绿、蓝","春、夏、秋、冬"]){
    assert.equal(v["hint-box"].hidden,true);
    v.answer.value=answer;
    v.grade.onclick();
    v.next.onclick();
  }
  assert.match(v.summary.textContent,/2 \/ 2 题/);
  assert.equal(v.retry.hidden,true);
});

test("eight imported questions keep the last question after a retry",()=>{
  const v=reader();
  v.edit.onclick();
  v.input.value=Array.from({length:8},(_,i)=>"第"+(i+1)+"题 | 答案").join("\n");
  v.start.onclick();
  for(let i=0;i<7;i++) { v.reveal.onclick(); v.next.onclick(); }
  v.retry.onclick();
  for(let i=0;i<7;i++){ v.answer.value="答案"; v.grade.onclick(); v.next.onclick(); }
  assert.equal(v.continue.hidden,false);
  v.continue.onclick();
  assert.equal(v.q.textContent,"第8题");
  assert.equal(v.position.textContent,"1 / 1");
});

test("ordered steps can revisit a state without losing occurrences", () => {
  const [route] = r.parse("路线依次经过哪几站？ | 甲、乙、甲 | | | 顺序");
  assert.deepEqual(route.a, ["甲", "乙", "甲"]);
  assert.equal(r.check(route, "甲、乙、甲").exact, true);
  assert.equal(r.check(route, "甲、甲、乙").order, true);
  assert.deepEqual(r.check(route, "甲、乙").missing, ["甲"]);
  assert.deepEqual(r.check(route, "甲、乙、乙").extra, ["乙"]);
  assert.throws(() => r.parse("路线 | 甲、乙、甲 | | | 并列"), /重复/);
});

test("matching accepts equivalent widths while display keeps the original words", () => {
  const [card] = r.parse("原词 | Ⅰ级，Ａ组");
  assert.deepEqual(card.a, ["Ⅰ级", "Ａ组"]);
  assert.equal(r.check(card, "I级、A组").exact, true);
  assert.deepEqual(r.check(card, "A组").missing, ["Ⅰ级"]);
  const view = reader();
  view.edit.onclick();
  view.input.value = "原词 | Ⅰ级，Ａ组";
  view.start.onclick();
  view.reveal.onclick();
  assert.match(view.correct.textContent, /Ⅰ级、Ａ组/);
});

test("empty answers report a field error and keyboard focus follows the active question",()=>{
  const page=reader();
  page.grade.onclick();
  assert.equal(page.answer["aria-invalid"],"true");
  assert.ok(page.answer.focused);
  assert.ok(page.note.textContent);
  page.answer.oninput();
  assert.equal(page.answer["aria-invalid"],"false");
  assert.equal(page.note.textContent,"");
  page.reveal.onclick();
  assert.ok(page.next.focused);
  page.next.onclick();
  assert.ok(page.q.focused);
  page.edit.onclick();
  assert.ok(page.input.focused);
  page.close.onclick();
  assert.ok(page.edit.focused);
});

test("portable practice page keeps semantic controls in both color schemes",()=>{
  const html=fs.readFileSync(path.join(__dirname,"../practice/Recall.html"),"utf8");
  assert.match(html,/prefers-color-scheme: dark/);
  assert.match(html,/Source Han Serif CN/);
  assert.doesNotMatch(html,/<svg\b|<canvas\b|border-left:|placeholder=/i);
});
