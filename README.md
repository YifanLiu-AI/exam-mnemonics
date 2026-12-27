# 考点带背 · exam-mnemonics

**记得「许仙扩井」，考卷上该写哪四个词？** 把题目和标准答案交给助手，编一句能从题干想起来的口诀。再合上书试一遍，看看自己还漏了哪一项。

[![练习检查](https://github.com/YifanLiu-AI/exam-mnemonics/actions/workflows/practice.yml/badge.svg)](https://github.com/YifanLiu-AI/exam-mnemonics/actions/workflows/practice.yml)
[![浏览器离线练习](docs/badges/practice.svg)](practice/Recall.html)
[![每组最多七题](docs/badges/group.svg)](#换成自己的题)

**[下载闭卷练习页](https://github.com/YifanLiu-AI/exam-mnemonics/raw/refs/heads/main/practice/Recall.html)** · [安装技能](#和助手一起编口诀) · [看真实的带背案例](references/recall-cases.md)

## 试着漏答一次

下载 `Recall.html`，双击打开就能练。内置四道示例题，页面可以断网使用。

1. 第一题问「选择软件时，要考虑哪四项原则？」试着填入 `需求、扩充、先进`。
2. 点「核对答案」，页面会标出漏写的「经济」。想不起来也可以先看口诀。
3. 答完一组，点「复测」。用过提示、看过答案、还没答全的题会再来一次。

![练习页中只写了三个要点，核对后提示漏写经济，并给出口诀与四个词的对应关系](docs/practice.png)

## 换成自己的题

点「换成我的题」，把下面几行一起粘进去。最简单的题只要 **原题 | 答案要点** 两栏。

```text
三原色光有哪些？ | 红、绿、蓝
一年四季依次是什么？ | 春、夏、秋、冬 | | | 顺序
选择软件时，要考虑哪四项原则？ | 需求、扩充、先进、经济 | 许仙扩井 | 许仙给药店选软件，怎么跑去挖井了？ | 并列
```

每行一题。后面三栏依次是口诀、联想故事和顺序要求。并列项可以换序，流程和层级在最后加「顺序」。分隔要点可以用顿号或逗号。

一次最多导入 200 题，每组最多 7 题。练习页按原词核对，适合考前默写。遇到同义表达，可以请助手结合课本判断。页面不上传题单，刷新后进度会重置，请另存好原题。

## 和助手一起编口诀

在支持 Agent Skills 的工具里安装这个技能。

```bash
npx skills add YifanLiu-AI/exam-mnemonics --skill exam-mnemonics
```

把这段话发给助手试试。

> 用 $exam-mnemonics 帮我记软件选择的四项原则。标准答案是需求、扩充、先进、经济。请给我一句短口诀，用故事把它和题干连起来，最后给我一行能贴进闭卷练习页的题单。

**许仙扩井。** 许仙给药店选软件，突然扛着铁锹往井边跑。白娘子追着问：“让你选软件，你怎么扩起井来了？”

| 线索 | 许 | 仙 | 扩 | 井 |
| --- | --- | --- | --- | --- |
| 原词 | 需求 | 先进 | 扩充 | 经济 |

记得口诀却想不起是哪道题？让助手保留这四个字，把故事开头换成原题里的场景。也可以看看[安全系统工程的四个题干联想](references/examples.md#安全系统工程的四个题干联想)。

## 修改和验证

[技能规则](SKILL.md)和[示例库](references/examples.md)决定助手怎么带背。练习页可以单独使用。修改 [题目](practice/src/questions.json)、[核对规则](practice/src/recall.cjs)或[界面](practice/src/page.html)后，在仓库根目录用 Node.js 24 生成并检查成品，无需安装任何包。

```bash
node scripts/build.mjs
node scripts/build.mjs --check
node --test tests/recall.test.cjs
```

[交互代码](practice/src/app.js) · [练习规则与验收用例](docs/PRD.md)

