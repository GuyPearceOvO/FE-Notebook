# 用中文准备基本情報技術者試験（FE）

中文 | [日本語](README.ja.md)

日本基本情报技术者考试（也译作基本信息技术工程师考试），英文名 Fundamental Information Technology Engineer Examination。

这里是一套用中文写的 FE 学习资料，有详解、有题、有单词。第一次学可以从头看；以前学过、只是对不上日语术语的，也能直接拿来对照，术语都保留了日语原词，片假名后面附英文。

我自己属于后一种：概念是用中文学的，换成日语常常对不上号，所以做了这套东西。

**👉 [打开就能用](https://guypearceovo.github.io/FE-Notebook/app/)**，免费，不用注册，手机和电脑都行。

![网站截图：选章节、看详解、做题看解析](docs/assets/readme-app.png)

## 里面有什么

- **20 篇详解**，覆盖 11 章。大部分先讲这东西是干嘛的，举个生活里的例子，再讲公式和考法，忘光了也能从头看。第 2、3 章和第 8 章第一篇写得早，讲得比较硬，要慢点看。
- **294 道题**，每题都有解析。可以一章一章刷，也可以做科目A、科目B 的模拟卷，不计时。答错的会自动进错题本，之后连着答对两次才移出去。
- **636 个术语**，日语、英文、中文对着背。认识的隔几天再出现，不认识的当场再来一遍。
- **中日切换**，点右上角就行，详解和解析也会跟着变。临考前切成日语再过一遍，正好适应题面。

## 怎么用

**没学过，或者忘得差不多了**：从[「学习」页](https://guypearceovo.github.io/FE-Notebook/app/#learn)第一篇开始，读完一篇就做对应的题。

**有基础，想查漏补缺**：先去[「模拟考」](https://guypearceovo.github.io/FE-Notebook/app/#exam)做一份 20 题的小卷，哪章错得多就回去看哪章。

**概念都懂，就是看不懂日语**：直接去[「单词」](https://guypearceovo.github.io/FE-Notebook/app/#words)背术语。

**主要怕科目B**：[「学习」页](https://guypearceovo.github.io/FE-Notebook/app/#learn)最下面有科目B 的汇总。没见过擬似言語的话，先看[第 1 章末尾的写法说明](https://guypearceovo.github.io/FE-Notebook/app/#read-01-1-number-logic~b)。

做题记录只存在你自己的浏览器里，清浏览器数据会一起清掉。想换设备，去[「记录」页](https://guypearceovo.github.io/FE-Notebook/app/#log)复制备份，到新设备上粘贴恢复。

## 用之前先知道

**这里的题不是过去问。** 都是整理笔记时编的练习，还有对照 IPA 考试大纲补的题，没有经过官方或老师审核，可能有错。考前一定要再刷真题，IPA 官网有[公开问题](https://www.ipa.go.jp/shiken/mondai-kaiotu/sg_fe/koukai/index.html)，也可以去[基本情報技術者試験ドットコム](https://www.fe-siken.com/)。

考试范围和规则以 [IPA 官网](https://www.ipa.go.jp/shiken/kubun/fe.html)为准。发现哪里写错了，或者哪段没看懂，欢迎[提 Issue](https://github.com/GuyPearceOvO/FE-Notebook/issues)，写中文就行。

## 按章节看

只想看某一章，从这里点进去。手写笔记是最早的版本，后来才整理成详解。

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

## 想下载，或者自己改

**离线用**：点页面上方的 Code → Download ZIP，解压后双击 `docs/app/index.html`。

**加题**：在 `docs/app/data/more.js` 照已有格式加一行，中文和日语解析都要写。编号不能重复，已有的编号也别改，做题记录是按编号存的。

<details>
<summary>仓库结构</summary>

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

</details>
