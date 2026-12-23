# 基本情報技術者試験（FE）学习笔记

用中文学 FE，术语保留日语原词，片假名附英文。先读详解，再做题；网站可以整站切换成日语。

**👉 [打开学习和刷题网站](https://guypearceovo.github.io/FE-Notebook/app/)**　·　[从「学习」页开始](https://guypearceovo.github.io/FE-Notebook/app/#learn)　·　[全部详解和小测目录](https://guypearceovo.github.io/FE-Notebook/)

## 网站能做什么

- **学习**：20 篇详解按章节排好，读完接着做对应的题，会记住读到哪一篇
- **刷题**：294 道题，可以按章练习、做不计时的模拟考（科目A / 科目B），答错的自动进错题本
- **背单词**：636 个术语，日语、英文、释义对照，按熟悉程度隔几天再出现
- **中文 / 日本語**：界面、详解、题目解析、术语释义一起切换

不用登录。记录存在浏览器里，换设备时用「记录」页的备份和恢复。想离线用，下载整个仓库后双击 `docs/app/index.html`。

## 章节

| 章 | 详解（网页） | 手写笔记 |
| :--- | :--- | :--- |
| 1 基础理论 | [基数・論理演算](https://guypearceovo.github.io/FE-Notebook/notes/01-1-number-logic.html)<br>[応用数学](https://guypearceovo.github.io/FE-Notebook/notes/01-2-applied-math.html)<br>[情報理論](https://guypearceovo.github.io/FE-Notebook/notes/01-3-information-theory.html) | [笔记](notes/01_FE-BinaryLogic/BinaryLogic.md) |
| 2 硬件 | [CPU・記憶・RAID](https://guypearceovo.github.io/FE-Notebook/notes/02-cpu-memory.html) | [笔记](notes/02_FE-Hardware/Hardware.md) |
| 3 操作系统 | [タスク管理](https://guypearceovo.github.io/FE-Notebook/notes/03-1-task.html)<br>[仮想記憶・ファイル](https://guypearceovo.github.io/FE-Notebook/notes/03-2-virtual-memory.html) | [笔记](notes/03_FE-Software/OS.md) |
| 4 数据库 | [関係モデル・正規化](https://guypearceovo.github.io/FE-Notebook/notes/04-1-relational-model.html)<br>[SQL・トランザクション](https://guypearceovo.github.io/FE-Notebook/notes/04-2-sql-transaction.html) | [笔记](notes/04_FE-DataBase/Database.md) |
| 5 网络 | [OSI・TCP/IP](https://guypearceovo.github.io/FE-Notebook/notes/05-1-osi-tcpip.html)<br>[IP・サブネット・無線](https://guypearceovo.github.io/FE-Notebook/notes/05-2-ip-address.html) | [笔记](notes/05_FE-Network/Network.md) |
| 6 信息安全 | [脅威・攻撃](https://guypearceovo.github.io/FE-Notebook/notes/06-1-attacks.html)<br>[暗号・認証](https://guypearceovo.github.io/FE-Notebook/notes/06-2-crypto-auth.html)<br>[ISMS・対策・法規](https://guypearceovo.github.io/FE-Notebook/notes/06-3-isms-measures.html) | [笔记](notes/06_FE-Security/Security.md) |
| 7 算法 | [データ構造・OOP・UML](https://guypearceovo.github.io/FE-Notebook/notes/07-data-structure-oop.html) | [笔记](notes/07_FE-Algorithm/Algorithm.md) |
| 8 系统构成 | [処理形態・仮想化](https://guypearceovo.github.io/FE-Notebook/notes/08-1-system-structure.html)<br>[稼働率・信頼性](https://guypearceovo.github.io/FE-Notebook/notes/08-2-reliability.html) | [笔记](notes/08_FE-SystemArchitecture/SystemArchitecture.md) |
| 9 软件开发 | [開発モデル・テスト](https://guypearceovo.github.io/FE-Notebook/notes/09-software-development.html) | [笔记](notes/09_FE-SoftwareDevelopment/SoftwareDevelopment.md) |
| 10 项目管理 | [工程・EVM・サービス管理・監査](https://guypearceovo.github.io/FE-Notebook/notes/10-management.html) | [笔记](notes/10_FE-ProjectManagement/ProjectManagement.md) |
| 11 经营战略 | [経営・マーケティング・技術戦略](https://guypearceovo.github.io/FE-Notebook/notes/11-1-strategy.html)<br>[会計・法務・標準化](https://guypearceovo.github.io/FE-Notebook/notes/11-2-company-law.html) | [笔记](notes/11_FE-Strategic/Strategic.md) |

科目B 的算法讲解放在各篇详解的末尾，网站「学习」页最下面有汇总。

## 仓库结构

```text
notes/              各章手写笔记（Markdown）和配图
docs/               网站，由 GitHub Pages 发布
├── app/            学习和刷题网站
│   └── data/       题库和术语，中日两版
├── notes/          详解，文件名是「章号-主题」
│   ├── ja/         详解的日语版
│   └── archive/    按日期命名的旧版详解，只留存，不再更新
├── quiz/           早期的每日闪卡和小测页
└── mistakes.html   小测页的错题记录
```

## 加题

在 `docs/app/data/more.js` 照已有格式加一行，中文和日语解析都要写。编号不能重复，也不要改已有的编号，做题记录是按编号保存的。

## 说明

题目来自自己整理的小测和按 IPA 考试大纲编写的练习，不是过去问。内容有出入时，以 [IPA 官方资料](https://www.ipa.go.jp/shiken/kubun/fe.html)为准。
