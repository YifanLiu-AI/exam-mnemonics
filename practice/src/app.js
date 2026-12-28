(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const samples = JSON.parse($("questions").textContent);
  const labels = {independent: "独立答全", hinted: "提示后答全", seen: "看过答案", retry: "还需核对"};
  let ready = false;
  let cards, name, deck, cursor, group, index, answers, hinted, repeated, original;
  function start(input, title) {
    cards = input;
    name = title;
    deck = cards.map((_, i) => i);
    cursor = 0;
    groupStart();
  }
  function groupStart() {
    original = Recall.chunk(deck, cursor);
    begin(original, false);
  }
  function begin(ids, again) {
    group = ids;
    repeated = again;
    index = 0;
    answers = [];
    display();
  }
  function dots() {
    $("dots").replaceChildren(...group.map((_, i) => {
      const node = document.createElement("i");
      if (answers[i]) node.className = answers[i].kind === "independent" ? "ok" : "partial";
      else if (i === index) node.className = "current";
      return node;
    }));
  }
  function display() {
    const card = cards[group[index]];
    hinted = false;
    $("done").hidden = true;
    $("question").hidden = false;
    $("deck").textContent = name + (deck.length > 7 ? " · 第 " + (1 + cursor / 7) + " 组" : "") + (repeated ? " · 复测" : "");
    $("position").textContent = (index + 1) + " / " + group.length;
    $("q").textContent = card.q;
    $("answer").value = "";
    $("answer").setAttribute("aria-invalid", "false");
    $("answer").readOnly = false;
    $("actions").hidden = false;
    $("hint").hidden = !card.cue;
    $("feedback").hidden = $("hint-box").hidden = $("next").hidden = true;
    for (const id of ["note","status","comments","mapping","cue","bridge","correct"]) $(id).textContent = "";
    dots();
    if (ready) $("q").focus();
    ready = true;
  }
  function hint() {
    const card = cards[group[index]];
    if (!card.cue || hinted || $("actions").hidden) return;
    hinted = true;
    $("cue").textContent = card.cue;
    $("bridge").textContent = card.bridge;
    $("hint-box").hidden = false;
    $("hint").hidden = true;
    $("answer").focus();
  }
  function grade(reveal) {
    if ($("actions").hidden) return;
    const id = group[index];
    const card = cards[id];
    const a = reveal ? "" : $("answer").value;
    const r = Recall.result(card, a, hinted);
    if (!reveal && r.kind === "seen") {
      $("note").textContent = "答案为空，至少需要一个要点。";
      $("answer").setAttribute("aria-invalid", "true");
      $("answer").focus();
      return;
    }
    $("note").textContent = "";
    $("answer").setAttribute("aria-invalid", "false");
    answers.push({id, kind:r.kind});
    $("answer").readOnly = true;
    $("actions").hidden = true;
    const comments = [];
    if (!reveal) {
      if (r.missing.length) comments.push("漏写原词「" + r.missing.join("、") + "」");
      if (r.extra.length) comments.push("请核对「" + r.extra.join("、") + "」");
      if (r.order) comments.push("要点完整，先后顺序有误。");
    }
    $("feedback").className = r.exact ? "good" : "bad";
    $("status").textContent = labels[r.kind];
    $("comments").textContent = comments.join("　");
    $("correct").textContent = "原答案　" + card.a.join(card.ordered ? " → " : "、");
    $("mapping").textContent = card.map ? card.map.join("　") : "";
    if (card.cue) {
      $("cue").textContent = card.cue;
      $("bridge").textContent = card.bridge;
      $("hint-box").hidden = false;
    }
    $("feedback").hidden = false;
    $("next").hidden = false;
    $("next").textContent = index + 1 === group.length ? "查看本组结果" : "下一题";
    $("next").focus();
    dots();
  }
  function finish() {
    $("question").hidden = true;
    $("done").hidden = false;
    const review = Recall.retry(answers);
    $("summary").textContent = (repeated ? "这次复测" : "这一组") + "独立答全 " +
      (group.length - review.length) + " / " + group.length + " 题";
    $("results").textContent = review.length
      ? "待复测 " + review.length + " 题"
      : "无待复测题";
    $("attempts").replaceChildren(...answers.map(({id,kind}) => {
      const li = document.createElement("li");
      li.className = "row";
      const title = document.createElement("span");
      title.textContent = cards[id].q;
      const status = document.createElement("small");
      status.textContent = labels[kind];
      li.append(title, status);
      return li;
    }));
    $("retry").hidden = !review.length;
    $("retry").textContent = "复测 " + review.length + " 题";
    $("continue").hidden = cursor + 7 >= deck.length;
    $("again").textContent = deck.length > 7 ? "重练本组" : "从头练习";
    $("summary").focus();
  }
  $("answer").oninput = () => {
    $("note").textContent = "";
    $("answer").setAttribute("aria-invalid", "false");
  };
  $("grade").onclick = () => grade(false);
  $("reveal").onclick = () => grade(true);
  $("hint").onclick = hint;
  $("next").onclick = () => {
    if ($("next").hidden || $("question").hidden) return;
    if (++index < group.length) display();
    else finish();
  };
  $("retry").onclick = () => begin(Recall.retry(answers), true);
  $("continue").onclick = () => { cursor += 7; groupStart(); };
  $("again").onclick = () => begin(original,false);
  function clearProblem() {
    $("input").setAttribute("aria-invalid","false");
    $("invalid").textContent = "";
  }
  $("edit").onclick = () => {
    clearProblem();
    $("dialog").showModal();
    $("input").focus();
  };
  $("input").oninput = clearProblem;
  $("close").onclick = () => { $("dialog").close(); $("edit").focus(); };
  $("start").onclick = () => {
    try {
      const input = Recall.parse($("input").value);
      $("dialog").close();
      start(input,"我的题单");
    } catch(error) {
      $("input").setAttribute("aria-invalid","true");
      $("invalid").textContent = error.message;
      $("input").focus();
    }
  };
  $("sample").onclick = () => { $("dialog").close(); start(samples,"示例题单"); };
  start(samples,"示例题单");
})();
