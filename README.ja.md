# 基本情報技術者試験（FE）の学習ノートと問題集

[中文](README.md) | 日本語

英語名：Fundamental Information Technology Engineer Examination

基本情報技術者試験の解説、練習問題、用語集をまとめたサイトです。はじめて学ぶ人は最初から順に、ひととおり学んだ人は苦手な章だけ使えます。カタカナ語には英語の原語を付けています。

もともとは、中国語で学んだ知識を日本語の用語と結び付けるために、自分用に作ったものです。今は解説も問題の解説文も、日本語と中国語を切り替えて読めます。

**👉 [サイトを開く](https://guypearceovo.github.io/FE-Notebook/app/)**　無料、登録不要。スマホでもパソコンでも使えます。最初は中国語で表示されるので、右上の「日本語」を押してください。

![サイトの画面：章を選ぶ、解説を読む、問題を解く](docs/assets/readme-app-ja.png)

## できること

- **解説 20 本**：全 11 章。多くは「何のためのものか」と身近な例から始め、式や試験での問われ方はその後に説明します。第 2 章、第 3 章、第 8 章の 1 本目は早い時期に書いたもので、少し硬めです。
- **練習問題 294 問**：すべて解説付き。章ごとに解くことも、科目A・科目B の模試形式で解くこともできます。時間制限はありません。間違えた問題は自動で「間違い」に入り、その後 2 回続けて正解すると外れます。
- **用語 636 語**：日本語、英語、意味をセットで覚えられます。覚えた語は数日おきに、まだの語はその場でもう一度出ます。

## どこから始めるか

**はじめて学ぶ、またはほとんど忘れた**：[「学習」](https://guypearceovo.github.io/FE-Notebook/app/#learn)の 1 本目から読み、読み終えたらその範囲の問題を解きます。

**ひととおり学んだので弱点を知りたい**：[「模試」](https://guypearceovo.github.io/FE-Notebook/app/#exam)で 20 問のミニ模試を解き、間違いの多かった章に戻ります。

**用語を固めたい**：[「単語」](https://guypearceovo.github.io/FE-Notebook/app/#words)へ。

**科目B が不安**：[「学習」](https://guypearceovo.github.io/FE-Notebook/app/#learn)のいちばん下に科目B のまとめがあります。擬似言語がはじめてなら、[第 1 章の終わりにある記法の説明](https://guypearceovo.github.io/FE-Notebook/app/#read-01-1-number-logic~b)からどうぞ。

学習の記録は、お使いのブラウザの中だけに保存されます。閲覧データを消すと記録も消えます。別の端末に移すときは、[「記録」](https://guypearceovo.github.io/FE-Notebook/app/#log)でバックアップをコピーし、移行先で貼り付けて復元してください。

## 使う前に

**ここの問題は過去問ではありません。** ノートをまとめながら作った練習問題と、IPA のシラバスに合わせて補った問題です。公式機関や講師の確認は受けていないため、誤りがあるかもしれません。試験前には必ず本物の問題も解いてください。IPA の[公開問題](https://www.ipa.go.jp/shiken/mondai-kaiotu/sg_fe/koukai/index.html)や[基本情報技術者試験ドットコム](https://www.fe-siken.com/)があります。

出題範囲や試験の決まりは [IPA の公式ページ](https://www.ipa.go.jp/shiken/kubun/fe.html)が正です。誤りや分かりにくいところを見つけたら、[Issue](https://github.com/GuyPearceOvO/FE-Notebook/issues) で教えてください。日本語でかまいません。

## 章ごとに読む

| 章 | 解説 |
| :--- | :--- |
| 1 基礎理論 | [基数・論理演算](https://guypearceovo.github.io/FE-Notebook/notes/ja/01-1-number-logic.html)<br>[応用数学](https://guypearceovo.github.io/FE-Notebook/notes/ja/01-2-applied-math.html)<br>[情報理論](https://guypearceovo.github.io/FE-Notebook/notes/ja/01-3-information-theory.html) |
| 2 ハードウェア | [CPU・記憶・RAID](https://guypearceovo.github.io/FE-Notebook/notes/ja/02-cpu-memory.html) |
| 3 OS | [タスク管理](https://guypearceovo.github.io/FE-Notebook/notes/ja/03-1-task.html)<br>[仮想記憶・ファイル](https://guypearceovo.github.io/FE-Notebook/notes/ja/03-2-virtual-memory.html) |
| 4 データベース | [関係モデル・正規化](https://guypearceovo.github.io/FE-Notebook/notes/ja/04-1-relational-model.html)<br>[SQL・トランザクション](https://guypearceovo.github.io/FE-Notebook/notes/ja/04-2-sql-transaction.html) |
| 5 ネットワーク | [OSI・TCP/IP](https://guypearceovo.github.io/FE-Notebook/notes/ja/05-1-osi-tcpip.html)<br>[IP・サブネット・無線](https://guypearceovo.github.io/FE-Notebook/notes/ja/05-2-ip-address.html) |
| 6 セキュリティ | [脅威・攻撃](https://guypearceovo.github.io/FE-Notebook/notes/ja/06-1-attacks.html)<br>[暗号・認証](https://guypearceovo.github.io/FE-Notebook/notes/ja/06-2-crypto-auth.html)<br>[ISMS・対策・法規](https://guypearceovo.github.io/FE-Notebook/notes/ja/06-3-isms-measures.html) |
| 7 アルゴリズム | [データ構造・OOP・UML](https://guypearceovo.github.io/FE-Notebook/notes/ja/07-data-structure-oop.html) |
| 8 システム構成 | [処理形態・仮想化](https://guypearceovo.github.io/FE-Notebook/notes/ja/08-1-system-structure.html)<br>[稼働率・信頼性](https://guypearceovo.github.io/FE-Notebook/notes/ja/08-2-reliability.html) |
| 9 開発技術 | [開発モデル・テスト](https://guypearceovo.github.io/FE-Notebook/notes/ja/09-software-development.html) |
| 10 マネジメント | [工程・EVM・サービス管理・監査](https://guypearceovo.github.io/FE-Notebook/notes/ja/10-management.html) |
| 11 ストラテジ | [経営・マーケティング・技術戦略](https://guypearceovo.github.io/FE-Notebook/notes/ja/11-1-strategy.html)<br>[会計・法務・標準化](https://guypearceovo.github.io/FE-Notebook/notes/ja/11-2-company-law.html) |

このほか、最初に書いた手書きのノートが [`notes/`](notes) にあります（中国語のみ）。

## ダウンロード、問題の追加

**オフラインで使う**：ページ上部の Code → Download ZIP でダウンロードし、展開して `docs/app/index.html` をダブルクリックします。

**問題を追加する**：`docs/app/data/more.js` に、既存の形式に合わせて 1 行足します。解説は中国語と日本語の両方が必要です。番号は重複させず、既存の番号も変えないでください。学習の記録が番号で保存されているためです。

フォルダ構成は[中国語版 README](README.md) の末尾にあります。
