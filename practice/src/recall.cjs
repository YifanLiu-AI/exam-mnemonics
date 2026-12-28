"use strict";
const Recall = (() => {
  const MAX = 200;
  function split(s) {
    // Normalize for matching in key(), while preserving the supplied terms for display.
    return s.split(/[,，、､;；。｡\r\n]+/u).map(x => x.trim()).filter(Boolean);
  }
  function key(s) {
    return s.normalize("NFKC").trim().replace(/\s+/gu, " ");
  }
  function parse(source) {
    if (source.length > 100000) throw Error("题单太长，请分成几份练习。");
    const cards = [];
    const seen = new Set();
    source.split(/\r?\n/).forEach((line, index) => {
      if (!line.trim()) return;
      const [q, terms, cue="", bridge="", order="", ...extra] =
        line.split(/[|｜]/u).map(x => x.trim());
      const problem = message => { throw Error("第 " + (index + 1) + " 行，" + message); };
      if (!q || !terms || extra.length) problem("每题至少写上原题和答案，用 | 隔开。");
      if (seen.has(key(q))) problem("原题重复了。可以合并两份答案，或在题干里注明区别。");
      const a = split(terms);
      if (!a.length || a.length > 30) problem("每题请写 1 到 30 个答案要点。");
      if (order !== "顺序" && new Set(a.map(key)).size !== a.length) {
        problem("有重复的答案要点。流程中需要重复的步骤，请在最后一栏填写「顺序」。");
      }
      if (order && !["顺序", "并列"].includes(order)) problem("最后一栏填写「顺序」或「并列」。");
      if (bridge && !cue) problem("写故事前，先给出它要唤起的口诀。");
      seen.add(key(q));
      cards.push({q, a, cue, bridge, ordered: order === "顺序"});
    });
    if (!cards.length || cards.length > MAX) throw Error("请放入 1 到 " + MAX + " 道题。");
    return cards;
  }
  function check(card, answer) {
    const terms = split(answer);
    // A sequence may return to the same state. Match each occurrence once and
    // leave missing items in the teacher's original order, including repetitions.
    const missing = card.a.slice();
    const extra = [];
    for (const x of terms) {
      const target = key(x);
      const i = missing.findIndex(item => key(item) === target);
      if (i < 0) extra.push(x);
      else missing.splice(i, 1);
    }
    const order = !!card.ordered && !missing.length && !extra.length &&
      terms.some((x, i) => key(x) !== key(card.a[i]));
    return {missing, extra, order, exact: !missing.length && !extra.length && !order};
  }
  function result(card, answer, hinted) {
    const grade = check(card, answer);
    const kind = !split(answer).length ? "seen" :
      !grade.exact ? "retry" : hinted ? "hinted" : "independent";
    return {...grade, kind};
  }
  function retry(rows) {
    return rows.filter(row => row.kind !== "independent").map(row => row.id);
  }
  function chunk(indices, start) {
    return indices.slice(start, start + 7);
  }
  return Object.freeze({parse, check, result, retry, chunk});
})();
if (typeof module !== "undefined") module.exports = Recall;
