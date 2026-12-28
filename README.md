# exam-mnemonics · 短口诀与考点联想

**把一串考点编成几个顺口的字，再用一句小故事，让你看到原题就能想起它。**

[![技能与练习检查](https://github.com/YifanLiu-AI/exam-mnemonics/actions/workflows/practice.yml/badge.svg)](https://github.com/YifanLiu-AI/exam-mnemonics/actions/workflows/practice.yml)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-exam--mnemonics-245675)](SKILL.md)
[![离线练习](docs/badges/practice.svg)](docs/REPRODUCE.md#导入练习页)

[安装技能](#安装技能) · [口诀样例](references/examples.md) · [带背案例](references/recall-cases.md) · [复现与测试](docs/REPRODUCE.md)

## 试记一道题

**选择软件时，要考虑哪四项原则？**

课本上的四个词是「需求、扩充、先进、经济」。先记四个字。

### 许仙扩井

许仙给药店选软件，突然扛起铁锹往井边跑。白娘子追着问：“让你选软件，你怎么扩起井来了？”

| 口诀 | 许 | 仙 | 扩 | 井 |
| --- | --- | --- | --- | --- |
| 想到 | 需 | 先 | 扩 | 经 |
| 写在卷面上 | 需求 | 先进 | 扩充 | 经济 |

白娘子那句“选软件”帮你认出题目。四个字帮你写出原词。这道题的四项原则是并列的，所以口诀可以把「先进」放到「扩充」前面。

## 安装技能

在支持 Agent Skills 的助手里安装。

```bash
npx skills add YifanLiu-AI/exam-mnemonics --skill exam-mnemonics
```

把下面这句话发给助手。换成自己的题时，一起贴上原题号、题干和标准答案。

> 用 $exam-mnemonics 帮我记软件选择的四项原则。标准答案是需求、扩充、先进、经济。先给一句短口诀，再用一个小故事把它和原题连起来，最后告诉我每个字能想起哪个词。

想换一种记法，可以让助手给两个版本试背。已经挑好的口诀可以一直保留，只改想不起来的那一处。

## 遇到不能换序的题

**信息系统的层次结构从高到低依次是什么？**

记住 **长官做事**。长官从顶楼走到底楼，先定方向，再管进度，接着安排作业，最后处理日常事务。

| 从高到低 | 长 | 官 | 做 | 事 |
| --- | --- | --- | --- | --- |
| 原词 | 战略管理 | 管理控制 | 作业管理 | 事务处理 |

「长」让人想到长远战略，「官」近「管」，「做」近「作」。这次顺序也是考点。若题目还问每一层的职责，需要另外还原职责。

## 背到一半卡住了

| 你遇到的情况 | 可以直接这样说 |
| --- | --- |
| 口诀记住了，却对不上题号 | “保留许仙扩井，只换故事，让我看到选软件就能想到它。” |
| 两道题总是串起来 | “把概念结构的四个部分和信息系统的五个组成部分放在一起，先找题干里能区分它们的词。” |
| 知道意思，默写总少两个字 | “我写了信息用户和信息管理，帮我查哪个词没写全，再把那个字单独考我。” |
| 想闭卷试一次 | “每组七题，只出原题和原来的空格。等我答完再核对，隔几题重考漏项。” |

[从「远处泳馆」到「软硬兼施」](references/recall-cases.md)里有易混题和修改过程。想看更长的例子，可以翻到[安全系统工程的四个题干联想](references/examples.md#安全系统工程的四个题干联想)。

## 可选的闭卷练习页

[下载 Recall.html](https://github.com/YifanLiu-AI/exam-mnemonics/raw/refs/heads/main/practice/Recall.html)，双击打开就能试背四道示例题。也可以让助手把已经编好的题整理成[可粘贴的题单](docs/REPRODUCE.md#导入练习页)。练习页按原词核对，关页后不保留进度。

[技能规则](SKILL.md) · [需求与验收](docs/PRD.md) · [本地构建和测试](docs/REPRODUCE.md#本地构建和测试)
