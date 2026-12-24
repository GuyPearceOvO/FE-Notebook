"use strict";
{
/* ── 语言：界面、解析、术语释义、详解一起切换。S.pref.lang 存选择，默认中文 ── */
const lang = () => S.pref.lang === "ja" ? "ja" : "zh";
const L = (zh, ja) => lang() === "ja" ? ja : zh;

// 中文名、中文说明、日语名、日语说明
const CH = [null,
  ["基础理论", "二进制、逻辑运算、概率、信息论", "基礎理論", "2 進数、論理演算、確率、情報理論"],
  ["硬件", "CPU、缓存、RAID、输入输出", "ハードウェア", "CPU、キャッシュ、RAID、入出力"],
  ["操作系统", "任务、调度、虚拟内存、文件", "OS", "タスク、スケジューリング、仮想記憶、ファイル"],
  ["数据库", "规范化、SQL、事务、恢复", "データベース", "正規化、SQL、トランザクション、障害回復"],
  ["网络", "OSI、TCP/IP、子网、无线", "ネットワーク", "OSI、TCP/IP、サブネット、無線"],
  ["信息安全", "攻击、加密、签名、ISMS、法规", "セキュリティ", "攻撃、暗号、署名、ISMS、法規"],
  ["算法", "数据结构、排序、查找、面向对象", "アルゴリズム", "データ構造、整列、探索、オブジェクト指向"],
  ["系统构成", "冗余、云、稼働率、可靠性设计", "システム構成", "冗長化、クラウド、稼働率、信頼性設計"],
  ["软件开发", "开发模型、测试、模块设计", "開発技術", "開発モデル、テスト、モジュール設計"],
  ["项目管理", "工期、估算、SLA、审计", "マネジメント", "工程、見積り、SLA、監査"],
  ["经营战略", "战略工具、财务计算、法务", "ストラテジ", "経営戦略、会計、法務"],
  ["科目B", "伪代码追踪、空欄補充、安全场景", "科目B", "擬似言語のトレース、空欄補充、セキュリティ"]];
const chName = n => L(CH[n][0], CH[n][2]);
const LINES = [["テクノロジ系", "var(--blue)"], ["マネジメント系", "var(--amber)"], ["ストラテジ系", "var(--green)"], ["科目B", "var(--red)"]];
const lineOf = c => c <= 9 ? 0 : c === 10 ? 1 : c === 11 ? 2 : 3;
const color = c => LINES[lineOf(c)][1];
/* 详解：文件名、章、对应小测的日期（题目的 day）、标题、末尾的科目B 小节。顺序就是学习顺序 */
const NOTES = [
  ["01-1-number-logic", 1, "2026-11-24", "基数変換・補数・論理演算・誤差", "擬似言語の記法"],
  ["01-2-applied-math", 1, "2026-11-25", "応用数学（確率・統計・待ち行列）", "トレース"],
  ["01-3-information-theory", 1, "2026-11-26", "情報理論・誤り検出・言語理論"],
  ["02-cpu-memory", 2, "2026-11-27", "CPU・記憶階層・RAID・入出力"],
  ["03-1-task", 3, "2026-11-28", "タスク管理・スケジューリング・割込み", "関数・再帰のトレース"],
  ["03-2-virtual-memory", 3, "2026-11-29", "仮想記憶・ファイル管理・マルチメディア"],
  ["04-1-relational-model", 4, "2026-12-02", "関係モデル・キー・正規化", "基本整列"],
  ["04-2-sql-transaction", 4, "2026-12-03", "SQL・トランザクション・障害回復", "高速整列"],
  ["05-1-osi-tcpip", 5, "2026-12-04", "OSI 参照モデル・TCP/IP・プロトコル", "再帰"],
  ["05-2-ip-address", 5, "2026-12-05", "IP アドレス・サブネット・NAT・DNS・無線 LAN", "文字列処理"],
  ["06-1-attacks", 6, "2026-12-07", "脅威・マルウェア・攻撃手法", "連結リスト"],
  ["06-2-crypto-auth", 6, "2026-12-08", "暗号・デジタル署名・PKI・認証", "スタック・キュー"],
  ["06-3-isms-measures", 6, "2026-12-09", "ISMS・リスク対応・対策・法規", "情報セキュリティ"],
  ["07-data-structure-oop", 7, "2026-12-06", "データ構造・ハッシュ・オブジェクト指向・UML"],
  ["08-1-system-structure", 8, "2026-11-30", "処理形態・冗長化・仮想化・クラウド", "線形探索・二分探索"],
  ["08-2-reliability", 8, "2026-12-01", "RASIS・稼働率・信頼性設計", "計算量"],
  ["09-software-development", 9, "", "開発モデル・モジュール設計・テスト・構成管理"],
  ["10-management", 10, "", "工程・見積り・EVM・サービス管理・監査"],
  ["11-1-strategy", 11, "", "経営戦略・マーケティング・技術戦略・クラウド"],
  ["11-2-company-law", 11, "", "組織・会計・データ分析・法務・標準化"]
].map(([file, ch, day, name, b]) => ({ file, ch, day, name, b }));
const KANA = ["ア", "イ", "ウ", "エ"];
const GAPS = [0, 1, 3, 7, 14, 30, 60];           // 单词卡：第 n 级隔几天再出现
const OUT_AFTER = 2;                              // 连对几次移出错题本
const Q = window.FE_DATA.q, C = window.FE_DATA.c, JA = window.FE_JA || { q: {}, c: {} };
const qById = new Map(Q.map(q => [q.id, q])), cById = new Map(C.map(c => [c.id, c]));
const inClaude = /claude/.test(location.hostname) || !/^(https?|file):$/.test(location.protocol);
const ROOT = inClaude ? "" : "../";               // 预览版把 notes/ 和 assets/ 放在自己目录里
const canRead = location.protocol !== "file:";    // 双击打开时浏览器不让网页读旁边的文件，改为直接打开详解页

/* 题目字段和术语释义：日语模式先取日语版，没有就用原文 */
const qt = (q, k) => lang() === "ja" && JA.q[q.id]?.[k] || q[k];
const mean = c => lang() === "ja" && JA.c[c.id] || c.zh;

/* ── 小工具 ── */
const app = document.getElementById("app");
const $ = (s, r = app) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plain = h => { const d = new DOMParser().parseFromString(h.replace(/<br>|<\/(p|td|th|tr|pre)>/g, " $&"), "text/html"); return d.body.textContent.replace(/\s+/g, " ").trim(); };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return day(d); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bare = jp => jp.replace(/（[^）]*）/g, "").trim();
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

/* 练习名存中文，显示时再翻译，这样切换语言后旧记录也跟着变 */
const TITLES = { "随手 10 题": "おまかせ 10 問", "单题": "1 問だけ", "重做错题": "間違いの解き直し", "错题": "間違い", "收藏": "お気に入り", "有笔记的题": "メモのある問題", "科目A 小卷": "科目A ミニ模試", "科目A 全卷": "科目A 模試", "科目B 全卷": "科目B 模試", "薄弱 20 题": "苦手 20 問" };
const showTitle = t => { if (lang() !== "ja") return t; const n = CH.findIndex(c => c && c[0] === t); return n > 0 ? CH[n][2] : TITLES[t] || t; };

/* ── 存档：只在本浏览器 ── */
const KEY = "fe-drill-v1";
const fresh = () => ({ v: 1, q: {}, c: {}, fav: [], note: {}, read: {}, days: {}, exams: [], run: null, legacy: 0, pref: {} });
let S = fresh(), canSave = true;
const obj = x => x && typeof x === "object" && !Array.isArray(x);
const clean = x => {
  if (!obj(x) || x.v !== 1) return null;
  const s = { ...fresh(), ...x };
  for (const k of ["q", "c", "note", "read", "days", "pref"]) if (!obj(s[k])) s[k] = {};
  for (const k of ["fav", "exams"]) if (!Array.isArray(s[k])) s[k] = [];
  s.fav = s.fav.filter(id => qById.has(id));
  s.exams = s.exams.filter(e => obj(e) && Array.isArray(e.by));
  const r = s.run;
  if (!obj(r) || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every(id => qById.has(id)) || !obj(r.ans) || !(r.i >= 0 && r.i < r.ids.length)) s.run = null;
  return s;
};
try { const t = localStorage.getItem(KEY); if (t) S = clean(JSON.parse(t)) || fresh(); else localStorage.setItem(KEY, JSON.stringify(S)); } catch { canSave = false; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } warn(); };
const warn = () => { const w = document.getElementById("warn"); w.hidden = canSave; w.textContent = L("这个浏览器不让网页保存数据，关掉页面后做题记录会丢。可在「记录」页复制备份。", "このブラウザではデータを保存できません。ページを閉じると記録が消えます。「記録」でバックアップをコピーできます。"); };

/* 接上旧的每日小测页的错题（同一网站下的 localStorage），只导入一次 */
if (!S.legacy) {
  try {
    for (const r of JSON.parse(localStorage.getItem("fe-review-log-v1") || "[]")) {
      const d = String(r.date).slice(5).replace("-", "");
      if (r.kind === "quiz" && !r.correct) { const id = r.no === "B1" ? "b" + d : `a${d}-${r.no}`; if (qById.has(id) && !S.q[id]) S.q[id] = { n: 1, r: 0, st: 0, ok: 0, m: 1, t: String(r.date) }; }
      if (r.kind === "card") { const t = bare(String(r.term).split("\n")[0]); const c = C.find(c => bare(c.jp) === t); if (c && !S.c[c.id]) S.c[c.id] = { b: 0, due: day() }; }
    }
  } catch { /* 旧记录坏了就跳过 */ }
  S.legacy = 1; save();
}
const today = () => S.days[day()] ||= { n: 0, r: 0, c: 0 };
const rec = id => S.q[id];
const inBook = id => !!S.q[id]?.m;
const mark = (id, ok) => {
  const x = S.q[id] ||= { n: 0, r: 0, st: 0 };
  x.n++; x.ok = ok ? 1 : 0; x.t = day();
  if (ok) { x.r++; x.st++; if (x.m && x.st >= OUT_AFTER) delete x.m; } else { x.st = 0; x.m = 1; }
  const t = today(); t.n++; if (ok) t.r++;
};
const book = () => Q.filter(q => inBook(q.id));
const dueCards = () => C.filter(c => S.c[c.id] && S.c[c.id].due <= day());
const stat = ch => { const a = Q.filter(q => q.ch === ch); return { all: a.length, done: a.filter(q => rec(q.id)).length, ok: a.filter(q => rec(q.id)?.ok).length, bad: a.filter(q => inBook(q.id)).length }; };

/* 题目里出现的术语 → 术语卡 */
const keys = C.map(c => [c, bare(c.jp).split(/\s*[\/・]\s*/).filter(k => k.length >= 3 || /^[一-龥]{2}$/.test(k) && k !== "関係" && k !== "選択")]);
const termsOf = q => {
  const s = plain(q.q + " " + q.o.join(" ")), hit = [];
  for (const [c, ks] of keys) for (const k of ks) if (s.includes(k)) { hit.push([k, c]); break; }
  const seen = new Set();
  return hit.sort((a, b) => (b[1].ch === q.ch) - (a[1].ch === q.ch) || b[0].length - a[0].length)
    .filter(([k], i, all) => { if (seen.has(k) || all.slice(0, i).some(x => x[0].includes(k))) return false; seen.add(k); return true; }).slice(0, 6).map(x => x[1]);
};

/* ── 导航 ── */
const NAV = [["home", "线路图", "路線図"], ["learn", "学习", "学習"], ["words", "单词", "単語"], ["exam", "模拟考", "模試"], ["book", "错题本", "間違い"], ["search", "搜索", "検索"], ["log", "记录", "記録"]];
const drawNav = cur => {
  const n = book().length;
  document.getElementById("nav").innerHTML = NAV.map(([k, zh, ja]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${L(zh, ja)}${k === "book" && n ? `<b>${n}</b>` : ""}</a>`).join("");
};
const drawLang = () => {
  document.documentElement.lang = L("zh-CN", "ja");
  document.getElementById("nav").setAttribute("aria-label", L("主导航", "メニュー"));
  const el = document.getElementById("lang");
  el.setAttribute("aria-label", L("界面语言", "表示言語"));
  for (const b of el.children) b.setAttribute("aria-pressed", b.dataset.lang === lang());
  warn();
};
document.getElementById("lang").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.lang === lang()) return; S.pref.lang = b.dataset.lang; save(); drawLang(); const y = scrollY; route(); scrollTo(0, y); };
const go = h => { if (location.hash === "#" + h) route(); else location.hash = h; };

/* ── 首页 ── */
let mapWatch = null;
const drawMap = el => {
  const W = el.clientWidth;
  if (W < 700) {
    el.innerHTML = `<ol class="stops">${CH.slice(1).map((c, i) => { const s = stat(i + 1); return `<li><a href="#ch-${i + 1}" style="--c:${color(i + 1)}"><b class="n">${i === 11 ? "B" : i + 1}</b><span class="name">${chName(i + 1)}</span><span class="mute small">${s.done} / ${s.all}</span></a></li>`; }).join("")}</ol>`;
    return;
  }
  const pad = 88, y = [54, 214], dx = (W - pad * 2) / 5, H = 304;
  const X = i => i < 6 ? pad + dx * i : pad + dx * (11 - i), Y = i => y[i < 6 ? 0 : 1];
  let s = "";
  for (let i = 0; i < 11; i++) {
    const d = i === 5 ? `M${X(5)} ${y[0]}h36l26 26v${y[1] - y[0] - 52}l-26 26h-36` : `M${X(i)} ${Y(i)}H${X(i + 1)}`;
    s += `<path d="${d}" fill="none" style="stroke:${color(i + 2)}" stroke-width="14"/>`;
  }
  for (let i = 0; i < 12; i++) {
    const t = stat(i + 1), r = 25, len = 2 * Math.PI * r, p = t.done / t.all;
    s += `<a href="#ch-${i + 1}" aria-label="${L(`${CH[i + 1][0]}，做过 ${t.done} 题，共 ${t.all} 题`, `${CH[i + 1][2]}、${t.all} 問中 ${t.done} 問に解答済み`)}"><circle class="disc" cx="${X(i)}" cy="${Y(i)}" r="${r}" style="fill:var(--bg);stroke:var(--line)" stroke-width="7"/>
      <circle cx="${X(i)}" cy="${Y(i)}" r="${r}" fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-dasharray="${len * p} ${len}" transform="rotate(-90 ${X(i)} ${Y(i)})"/>
      <text x="${X(i)}" y="${Y(i) + 6}" text-anchor="middle" font-size="18" font-weight="800">${i === 11 ? "B" : i + 1}</text>
      <text x="${X(i)}" y="${Y(i) + 54}" text-anchor="middle" font-size="17" font-weight="700">${chName(i + 1)}</text>
      <text x="${X(i)}" y="${Y(i) + 74}" text-anchor="middle" font-size="14" style="fill:var(--mute)">${t.done} / ${t.all}</text></a>`;
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
};
const home = () => {
  const r = S.run, due = dueCards().length, bad = book().length, left = Q.filter(q => !rec(q.id)).length, nRead = NOTES.filter(n => S.read[n.file]).length;
  app.innerHTML = `${r ? `<div class="resume"><span>${L(`「${esc(r.title)}」做到第 ${r.i + 1} / ${r.ids.length} 题`, `「${esc(showTitle(r.title))}」は ${r.i + 1} / ${r.ids.length} 問目まで`)}</span><span class="row"><button id="drop">${L("放弃", "やめる")}</button><button class="main" id="cont">${L("继续", "続ける")}</button></span></div>` : ""}
    <h1>${L("选一站开始", "駅を選んで始める")}</h1>
    <p class="mute">${L(`每一站是一章，先读详解再做题，或者直接做题。站名旁的数字是做过的题数，一共 ${Q.length} 题。`, `一駅が一章です。解説を読んでからでも、すぐ解き始めてもかまいません。数字は解いた問題数で、全部で ${Q.length} 問あります。`)}</p>
    <div id="map"></div>
    <div class="keys">${LINES.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>
    <div class="acts five">
      <a href="#learn"><strong>${L("学习", "学習")}</strong><span>${nRead ? L(`详解读完 ${nRead} / ${NOTES.length} 篇`, `解説 ${nRead} / ${NOTES.length} 本を読了`) : L(`没学过就从这里开始，${NOTES.length} 篇详解`, `初めての人はここから。解説 ${NOTES.length} 本`)}</span></a>
      <button id="mix"><strong>${L("随手 10 题", "おまかせ 10 問")}</strong><span>${L(`先出错题，再出没做过的（还剩 ${left}）`, `間違えた問題と、まだ解いていない問題（残り ${left}）から`)}</span></button>
      <a href="#words"><strong>${L("背单词", "単語")}</strong><span>${due ? L(`${due} 张今天该复习`, `今日の復習は ${due} 枚`) : L(`${C.length} 个术语，日英中对照`, `用語 ${C.length} 語、英語と意味つき`)}</span></a>
      <a href="#book"><strong>${L("错题本", "間違いノート")}</strong><span>${bad ? L(`${bad} 题，连对 ${OUT_AFTER} 次移出`, `${bad} 問。続けて ${OUT_AFTER} 回正解で外れます`) : L("答错的题会自动进来", "間違えた問題が自動で入ります")}</span></a>
      <a href="#exam"><strong>${L("模拟考", "模試")}</strong><span>${L("不计时，交卷后看解析", "時間制限なし。提出後に解説")}</span></a>
    </div>`;
  const el = $("#map"); mapWatch = new ResizeObserver(() => drawMap(el)); mapWatch.observe(el); drawMap(el);
  $("#mix").onclick = () => {
    const a = Q.filter(q => q.k === "A"), bad = shuffle(a.filter(q => inBook(q.id))).slice(0, 4), un = shuffle(a.filter(q => !rec(q.id)));
    const rest = shuffle(a.filter(q => rec(q.id) && !inBook(q.id)));
    start("随手 10 题", shuffle([...bad, ...[...un, ...rest].slice(0, 10 - bad.length)]));
  };
  if (r) { $("#cont").onclick = () => go("quiz"); $("#drop").onclick = () => { S.run = null; save(); home(); }; }
};

/* ── 学习：详解目录和阅读页 ── */
const noteUrl = n => `${ROOT}notes/${lang() === "ja" ? "ja/" : ""}${n.file}.html`;
const noteHref = n => canRead ? `#read-${n.file}` : noteUrl(n);
const setRead = (n, on) => { if (on) S.read[n.file] = day(); else delete S.read[n.file]; save(); };
const noteLi = (n, name = n.name) => { const on = !!S.read[n.file]; return `<li><a href="${noteHref(n)}">${name}</a><button type="button" class="tick" data-read="${n.file}" aria-pressed="${on}">${on ? L("✓ 已读", "✓ 読了") : L("标为已读", "読了にする")}</button></li>`; };
const bindReads = again => app.querySelectorAll("[data-read]").forEach(b => b.onclick = () => { const n = NOTES.find(n => n.file === b.dataset.read); setRead(n, !S.read[n.file]); again(); app.querySelector(`[data-read="${n.file}"]`)?.focus({ preventScroll: true }); });
const learn = () => {
  const done = NOTES.filter(n => S.read[n.file]).length, next = NOTES.find(n => !S.read[n.file]);
  app.innerHTML = `<h1>${L("学习", "学習")}</h1>
    <p>${L("没学过就从这里开始。按顺序读详解，读完一篇接着做对应的题。", "初めての人はここから。解説を順に読み、一つ読み終えたら対応する問題を解きます。")}</p>
    <div class="row">${next ? `<a class="btn main" href="${noteHref(next)}">${done ? L("接着读", "続きを読む") : L("从第一篇开始", "最初から読む")}</a>` : ""}<span class="mute">${next ? `${chName(next.ch)}：${next.name}` : L("全部读完了。", "全て読み終わりました。")}</span></div>
    <div class="bar" style="max-width:680px" role="img" aria-label="${done} / ${NOTES.length}"><i style="width:${done / NOTES.length * 100}%"></i></div>
    ${CH.slice(1).map((c, i) => {
      const n = i + 1, list = n === 12 ? NOTES.filter(x => x.b) : NOTES.filter(x => x.ch === n), s = stat(n);
      return `<section class="unit" style="--c:${color(n)}"><div class="uh"><h2>${n < 12 ? n + " " : ""}${chName(n)}</h2><a class="btn" href="#ch-${n}">${L("做题", "問題を解く")}<small>${s.done} / ${s.all}</small></a></div>
        ${n === 12 ? `<p class="mute small">${L("算法题的讲解分散在下面几篇的末尾，按这个顺序读。", "アルゴリズムの説明は、次の解説の終わりにあります。この順に読んでください。")}</p><ul class="notes b">${list.map(x => `<li><a href="${noteHref(x)}${canRead ? "~b" : ""}">${x.b}</a><span class="mute small">${chName(x.ch)}</span></li>`).join("")}</ul>` : `<ul class="notes">${list.map(x => noteLi(x)).join("")}</ul>`}</section>`;
    }).join("")}`;
  bindReads(() => { const y = scrollY; learn(); scrollTo(0, y); });
};
const read = async (n, toB) => {
  const url = noteUrl(n), here = location.hash, i = NOTES.indexOf(n), nx = NOTES[i + 1], own = Q.filter(q => n.day ? q.day === n.day : q.ch === n.ch);
  app.innerHTML = `<div class="reader"><p><a href="#learn">${L("← 学习目录", "← 学習の目次")}</a></p><div id="body"><p class="mute">${L("载入中…", "読み込み中…")}</p></div>
    <div class="foot"><button class="main" id="doit">${L(`读完了，做${n.day ? "这篇" : "本章"}的题（${own.length}）`, `読み終えたら${n.day ? "この解説" : "この章"}の問題へ（${own.length}）`)}</button><button id="tick"></button></div>
    ${nx ? `<p>${L("下一篇：", "次の解説：")}<a href="${noteHref(nx)}" id="nx">${chName(nx.ch)}：${nx.name}</a></p>` : ""}</div>`;
  const tick = () => { const on = !!S.read[n.file]; $("#tick").textContent = on ? L("✓ 已读", "✓ 読了") : L("标为已读", "読了にする"); $("#tick").setAttribute("aria-pressed", on); };
  tick();
  $("#tick").onclick = () => { setRead(n, !S.read[n.file]); tick(); };
  $("#doit").onclick = () => { setRead(n, true); start(CH[n.ch][0], shuffle(own)); };
  if (nx) $("#nx").addEventListener("click", () => setRead(n, true));
  let html;
  try { const r = await fetch(url); if (!r.ok) throw 0; html = await r.text(); } catch { html = ""; }
  if (location.hash !== here || !$("#body")) return;
  if (!html) { $("#body").innerHTML = `<p>${L("没能载入这篇详解。", "解説を読み込めませんでした。")}<a href="${url}">${L("直接打开这一页", "ページを直接開く")}</a></p>`; return; }
  // 详解页自带样式，放进 shadow DOM 里，和网站的样式互不影响
  const d = new DOMParser().parseFromString(html, "text/html"), katex = `${ROOT}assets/katex/katex.min.css`;
  if (!document.querySelector("link[data-katex]")) document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="${katex}" data-katex>`);
  d.querySelectorAll(".top,script").forEach(x => x.remove());
  const th = document.documentElement.dataset.theme;
  const css = [...d.querySelectorAll("style")].map(s => s.textContent).join("\n").replace(/:root/g, ":host").replace(/html\{[^}]*\}/g, "").replace(/body\{[^}]*\}/g, "")
    .replace(/@media\s*\(prefers-color-scheme:\s*dark\)/g, th === "dark" ? "@media all" : th === "light" ? "@media not all" : "$&");
  const host = document.createElement("div"); host.lang = lang(); $("#body").replaceChildren(host);
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<link rel="stylesheet" href="${katex}"><style>${css}
    :host{display:block;color:var(--ink);line-height:1.75}a{color:var(--blue)}h1{font-size:clamp(26px,3.6vw,36px);line-height:1.25;font-weight:800;margin:0 0 14px}h2{font-size:22px;border-bottom:3px solid var(--ink)}td,th{font-size:15px}code{overflow-wrap:anywhere}[id],h2{scroll-margin-top:110px}</style>${d.body.innerHTML}`;
  root.addEventListener("click", e => {
    const a = e.target.closest("a[href]"), h = a?.getAttribute("href"); if (!a) return;
    if (h.startsWith("#")) { e.preventDefault(); root.getElementById(decodeURIComponent(h.slice(1)))?.scrollIntoView({ block: "start" }); }
  });
  root.querySelectorAll('a[href^="http"]').forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
  // 详解里的「动手试试」：脚本不会随 innerHTML 运行，由公共组件来画
  if (root.querySelector("[data-lab]")) {
    if (!window.LAB) await new Promise(ok => { const s = document.createElement("script"); s.src = `${ROOT}assets/lab/lab.js`; s.onload = s.onerror = ok; document.head.append(s); });
    await window.LAB?.mount(root, n.file, lang());
  }
  if (toB) [...root.querySelectorAll("h2")].find(h => /科目\s?B/.test(h.textContent))?.scrollIntoView({ block: "start" });
};

/* ── 章节 ── */
const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join("")}</div>`;
const bindSeg = (id, fn) => $("#" + id).onclick = e => { const b = e.target.closest("button"); if (!b) return; for (const x of $("#" + id).children) x.setAttribute("aria-pressed", x === b); fn(b.dataset.v); };
const qHead = q => esc(qt(q, "title") || plain(qt(q, "q")));
const qItem = q => { const r = rec(q.id); return `<li><button class="item" data-q="${q.id}"><span class="t">${qHead(q)}</span><span class="small ${!r ? "mute" : r.ok ? "good" : "bad"}">${!r ? L("没做过", "未解答") : r.ok ? L("对", "正解") : L("错", "不正解")}</span></button></li>`; };
const bindItems = () => app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => start("单题", [qById.get(b.dataset.q)]));
const chapter = n => {
  const all = Q.filter(q => q.ch === n), s = stat(n), notes = n === 12 ? NOTES.filter(x => x.b) : NOTES.filter(x => x.ch === n);
  let num = S.pref.num || "10", scope = "all";
  const pick = () => all.filter(q => scope === "new" ? !rec(q.id) : scope === "bad" ? inBook(q.id) : true);
  app.innerHTML = `<p><a href="#home">${L("← 线路图", "← 路線図")}</a></p><h1 style="border-bottom:10px solid ${color(n)};padding-bottom:10px">${n < 12 ? n + " " : ""}${chName(n)}</h1>
    <p>${L(CH[n][1], CH[n][3])}。</p>
    <h2>${L("先看详解", "解説を読む")}</h2>
    ${n === 12 ? `<ul class="notes b">${notes.map(x => `<li><a href="${noteHref(x)}${canRead ? "~b" : ""}">${x.b}</a><span class="mute small">${chName(x.ch)}</span></li>`).join("")}</ul>` : `<ul class="notes">${notes.map(x => noteLi(x)).join("")}</ul>`}
    <h2>${L("做题", "問題を解く")}</h2>
    <p class="mute">${L(`共 ${s.all} 题，做过 ${s.done}，最近一次答对 ${s.ok}，错题本里 ${s.bad}。`, `全 ${s.all} 問のうち解答済み ${s.done}、直近の正解 ${s.ok}、間違いノート ${s.bad}。`)}</p>
    <div class="field"><span>${L("出哪些题", "出題範囲")}</span>${seg("scope", [["all", `${L("全部", "全て")} ${s.all}`], ["new", `${L("没做过", "未解答")} ${s.all - s.done}`], ["bad", `${L("错题", "間違い")} ${s.bad}`]], scope)}</div>
    <div class="field"><span>${L("一次做几题", "一度に解く数")}</span>${seg("num", [["5", "5"], ["10", "10"], ["20", "20"], ["999", L("全做", "全部")]], num)}</div>
    <div class="row"><button class="main" id="go">${L("开始练习", "始める")}</button>${C.some(c => c.ch === n) ? `<button id="cards">${L("背本章单词", "この章の単語")}</button>` : ""}</div>
    <p id="none" class="bad" hidden>${L("这个范围里没有题，换一个范围。", "この範囲には問題がありません。別の範囲を選んでください。")}</p>
    <h2>${L("题目一览", "問題の一覧")}</h2><ol class="list">${all.map(qItem).join("")}</ol>`;
  bindSeg("scope", v => { scope = v; $("#none").hidden = true; });
  bindSeg("num", v => { num = v; S.pref.num = v; save(); });
  $("#go").onclick = () => { const p = pick(); if (!p.length) { $("#none").hidden = false; return; } start(CH[n][0], [...shuffle(p.filter(q => !rec(q.id))), ...shuffle(p.filter(q => rec(q.id)))].slice(0, +num)); };
  if ($("#cards")) $("#cards").onclick = () => { S.pref.wch = n; save(); go("words"); };
  bindReads(() => { const y = scrollY; chapter(n); scrollTo(0, y); }); bindItems();
};

/* ── 做题 ── */
const start = (title, qs, exam = "") => { S.run = { title, ids: qs.map(q => q.id), i: 0, ans: {}, exam, flag: {}, from: location.hash.slice(1) || "home" }; save(); go("quiz"); };
const optRows = (q, chosen, reveal) => qt(q, "o").map((o, i) => {
  const c = reveal ? (i === q.a ? "ok" : i === chosen ? "ng" : "") : i === chosen ? "sel" : "";
  const t = reveal ? (i === q.a ? L("✓ 正确", "✓ 正解") : i === chosen ? L("✗ 你选的", "✗ あなたの解答") : "") : "";
  return `<button class="opt ${c}" data-i="${i}"${reveal ? " disabled" : ""}><b>${KANA[i]}</b><span>${o}</span><em>${t}</em></button>`;
}).join("");
const wordLi = c => `<li><b>${esc(c.jp)}</b><small lang="en">${esc(c.en)}</small><br>${mean(c)}</li>`;
const notesOf = q => { const a = NOTES.filter(n => q.day ? n.day === q.day : n.ch === q.ch); return a.length ? a : NOTES.filter(n => n.ch === q.ch); };
const explain = (q, chosen) => {
  const ts = termsOf(q), ns = notesOf(q);
  return `<div class="exp"><h3 class="${chosen === q.a ? "good" : "bad"}">${chosen === q.a ? L("答对了", "正解") : chosen == null ? L(`没作答，答案是 ${KANA[q.a]}`, `未解答。正解は ${KANA[q.a]}`) : L(`答案是 ${KANA[q.a]}`, `正解は ${KANA[q.a]}`)}</h3><div>${qt(q, "e")}</div>
    ${ts.length ? `<details open><summary>${L("题里的术语", "問題に出てくる用語")}</summary><ul class="terms">${ts.map(wordLi).join("")}</ul></details>` : ""}
    <details${S.note[q.id] ? " open" : ""}><summary>${L("我的笔记", "自分のメモ")}</summary><textarea id="note" rows="3" aria-label="${L("我的笔记", "自分のメモ")}" placeholder="${L("写一句自己的理解，自动保存", "自分の言葉で一言。自動で保存されます")}">${esc(S.note[q.id])}</textarea></details>
    ${ns.length ? `<p class="small">${L("看详解：", "解説を読む：")}${ns.map(n => `<a href="${noteHref(n)}">${n.name}</a>`).join("、")}</p>` : ""}</div>`;
};
const bindNote = q => { const t = $("#note"); if (t) t.oninput = () => { if (t.value.trim()) S.note[q.id] = t.value; else delete S.note[q.id]; save(); }; };
const favText = q => S.fav.includes(q.id) ? L("★ 已收藏", "★ お気に入り済み") : L("☆ 收藏", "☆ お気に入り");
const bindFav = q => { const b = $("#fav"); b.onclick = () => { S.fav = S.fav.includes(q.id) ? S.fav.filter(x => x !== q.id) : [...S.fav, q.id]; save(); b.textContent = favText(q); }; };
const quiz = () => {
  const r = S.run; if (!r) return go("home");
  const q = qById.get(r.ids[r.i]), chosen = r.ans[q.id], done = chosen != null, last = r.i === r.ids.length - 1, nDone = Object.keys(r.ans).length;
  const reveal = !r.exam && done;
  app.innerHTML = `<div class="quiz"><div class="qhead"><span class="mute">${esc(showTitle(r.title))}　${r.i + 1} / ${r.ids.length}</span><button class="txt" id="quit">${r.exam ? L("暂停，回首页", "中断して戻る") : L("退出", "終了")}</button></div>
    <div class="bar"><i style="width:${(r.exam ? nDone : r.i + (done ? 1 : 0)) / r.ids.length * 100}%"></i></div>
    <div class="stem">${qt(q, "q")}</div><div id="opts">${optRows(q, chosen, reveal)}</div>
    ${reveal ? explain(q, chosen) : ""}
    <div class="foot">${r.exam
      ? `<button id="prev"${r.i ? "" : " disabled"}>${L("上一题", "前へ")}</button><button id="flag">${r.flag[q.id] ? L("取消标记", "印を外す") : L("标记，回头再看", "後で見直す")}</button>${last ? "" : `<button class="main push" id="next">${L("下一题", "次へ")}</button>`}`
      : `<button id="fav">${favText(q)}</button>${reveal && chosen === q.a && !inBook(q.id) ? `<button id="guess">${L("蒙对的，加入错题本", "勘で正解。間違いノートへ")}</button>` : ""}${done ? `<button class="main push" id="next">${last ? L("看结果", "結果を見る") : L("下一题", "次へ")}</button>` : ""}`}</div>
    ${r.exam ? `<h2>${L("答题卡", "解答状況")}</h2><p class="mute small">${L(`黑色是已答，黄线是标记。已答 ${nDone} / ${r.ids.length}。`, `塗りつぶしは解答済み、黄色の線は見直し。解答済み ${nDone} / ${r.ids.length}。`)}</p><div class="pal">${r.ids.map((id, i) => `<button data-j="${i}" class="${r.ans[id] != null ? "done " : ""}${r.flag[id] ? "flag " : ""}${i === r.i ? "cur" : ""}" aria-label="${L(`第 ${i + 1} 题`, `問 ${i + 1}`)}">${i + 1}</button>`).join("")}</div>
      <div class="row"><button class="main" id="hand">${L("交卷", "提出する")}</button><span id="sure" class="bad"></span></div>`
      : `<p class="mute small kbd">${L("键盘：1〜4 选择，Enter 下一题", "キーボード：1〜4 で解答、Enter で次へ")}</p>`}</div>`;
  const move = i => { r.i = i; save(); quiz(); scrollTo(0, 0); };
  $("#opts").onclick = e => {
    const b = e.target.closest(".opt"); if (!b || reveal) return;
    const i = +b.dataset.i; r.ans[q.id] = i;
    if (!r.exam) mark(q.id, i === q.a);
    save(); quiz(); drawNav("");
    if (!r.exam) $("#next").focus({ preventScroll: true });
  };
  $("#quit").onclick = () => { if (!r.exam) { const f = r.from; if (!nDone) S.run = null; save(); go(f === "quiz" || f === "result" ? "home" : f); } else go("home"); };
  if ($("#next")) $("#next").onclick = () => last ? finish() : move(r.i + 1);
  if (r.exam) {
    $("#prev").onclick = () => move(r.i - 1);
    $("#flag").onclick = () => { if (r.flag[q.id]) delete r.flag[q.id]; else r.flag[q.id] = 1; save(); quiz(); };
    app.querySelectorAll("[data-j]").forEach(b => b.onclick = () => move(+b.dataset.j));
    let armed = false;
    $("#hand").onclick = () => { const n = r.ids.length - Object.keys(r.ans).length; if (n && !armed) { armed = true; $("#sure").textContent = L(`还有 ${n} 题没答，会按答错算。再点一次就交卷。`, `未解答が ${n} 問あり、不正解になります。もう一度押すと提出します。`); return; } finish(); };
  } else {
    bindFav(q); bindNote(q);
    if ($("#guess")) $("#guess").onclick = e => { const x = S.q[q.id]; x.m = 1; x.st = 0; save(); drawNav(""); e.target.textContent = L("已加入错题本", "間違いノートに追加済み"); e.target.disabled = true; };
  }
};
let lastRun = null;
const finish = () => {
  const r = S.run; if (!r) return;
  if (r.exam) {
    r.ids.forEach(id => mark(id, r.ans[id] === qById.get(id).a));
    const by = [0, 1, 2, 3].map(l => { const a = r.ids.filter(id => lineOf(qById.get(id).ch) === l); return [a.filter(id => r.ans[id] === qById.get(id).a).length, a.length]; });
    S.exams.unshift({ d: day(), t: r.title, ok: by.reduce((s, x) => s + x[0], 0), n: r.ids.length, by }); S.exams.length = Math.min(S.exams.length, 50);
  }
  lastRun = r; S.run = null; save(); go("result");
};
const result = () => {
  const r = lastRun; if (!r) return go("home");
  const ok = r.ids.filter(id => r.ans[id] === qById.get(id).a), ng = r.ids.filter(id => r.ans[id] !== qById.get(id).a), p = pct(ok.length, r.ids.length), lack = Math.ceil(r.ids.length * .6) - ok.length;
  const chs = [...new Set(r.ids.map(id => qById.get(id).ch))].sort((a, b) => a - b);
  app.innerHTML = `<h1>${esc(showTitle(r.title))}</h1><div class="score">${p}<small>%　${ok.length} / ${r.ids.length} ${L("题", "問")}</small></div>
    ${r.exam ? `<p>${lack <= 0 ? L("过了 60% 这条参考线。", "目安の 60% に届きました。") : L(`离 60% 参考线还差 ${lack} 题。`, `目安の 60% まであと ${lack} 問。`)}<span class="mute">${L("正式考试按 IRT 评分，这里只是正确率。", "本番は IRT で採点されます。ここでは正答率だけを示しています。")}</span></p>` : ""}
    ${chs.length > 1 ? `<div class="bars">${chs.map(c => { const a = r.ids.filter(id => qById.get(id).ch === c), k = a.filter(id => ok.includes(id)).length; return `<span>${chName(c)}</span><i style="--c:${color(c)}"><u style="width:${pct(k, a.length)}%"></u></i><span>${k} / ${a.length}</span>`; }).join("")}</div>` : ""}
    <div class="foot">${ng.length ? `<button class="main" id="again">${L(`重做错的 ${ng.length} 题`, `間違えた ${ng.length} 問を解き直す`)}</button>` : ""}<a class="btn" href="#home">${L("回线路图", "路線図へ")}</a></div>
    ${ng.length ? `<h2>${L("错题解析", "間違えた問題の解説")}</h2><ol class="list">${ng.map(id => { const q = qById.get(id); return `<li><details><summary>${esc((qt(q, "title") || plain(qt(q, "q"))).slice(0, 80))}</summary><div class="stem">${qt(q, "q")}</div>${optRows(q, r.ans[id], true)}<div class="exp">${qt(q, "e")}</div></details></li>`; }).join("")}</ol>` : `<p>${L("全对。", "全問正解です。")}</p>`}`;
  if ($("#again")) $("#again").onclick = () => start("重做错题", ng.map(id => qById.get(id)));
};

/* ── 模拟考 ── */
const exam = () => {
  app.innerHTML = `<h1>${L("模拟考", "模試")}</h1><p>${L("不计时，中途可以关掉，回来接着做。交卷后统一看解析，答错的进错题本。", "時間制限はなく、途中で閉じても続きから解けます。解説は提出後に表示し、間違えた問題は間違いノートに入ります。")}</p>
    <div class="acts">
      <button data-m="mini"><strong>${L("小卷 20 题", "ミニ模試 20 問")}</strong><span>${L("科目A，各章按比例抽", "科目A。各章から比率に応じて出題")}</span></button>
      <button data-m="full"><strong>${L("科目A 全卷 60 题", "科目A 60 問")}</strong><span>${L("技术 41、管理 7、战略 12", "テクノロジ 41、マネジメント 7、ストラテジ 12")}</span></button>
      <button data-m="b"><strong>${L("科目B 全卷 20 题", "科目B 20 問")}</strong><span>${L("算法 16、安全 4，和正式考试一样的配比", "アルゴリズム 16、セキュリティ 4。本番と同じ配分")}</span></button>
      <button data-m="weak"><strong>${L("薄弱 20 题", "苦手 20 問")}</strong><span>${L("错题和正确率低的章节优先", "間違えた問題と、正答率の低い章を優先")}</span></button>
    </div><p id="hold" class="bad" hidden></p>
    <h2>${L("考过的卷子", "これまでの模試")}</h2>${S.exams.length ? `<div class="tw"><table><tr>${L(["日期", "卷子", "正确率", "题数"], ["日付", "模試", "正答率", "正解数"]).map(t => `<th>${t}</th>`).join("")}</tr>${S.exams.map(e => `<tr><td>${esc(e.d)}</td><td>${esc(showTitle(e.t))}</td><td>${pct(+e.ok, +e.n)}%</td><td>${+e.ok} / ${+e.n}</td></tr>`).join("")}</table></div>` : `<p class="mute">${L("还没有。先做一份小卷试试。", "まだありません。ミニ模試から試してみてください。")}</p>`}`;
  const take = (f, n) => { const a = shuffle(Q.filter(q => q.k === "A" && f(q))); return a.sort((x, y) => !!rec(x.id) - !!rec(y.id)).slice(0, n); };
  const tech = n => { const by = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => take(q => q.ch === c, 99)), out = []; for (let k = 0; out.length < n; k++) for (const c of shuffle([...by.keys()])) if (by[c][k] && out.length < n) out.push(by[c][k]); return out.sort((a, b) => a.ch - b.ch); };
  let armed = "";
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    if (S.run && armed !== m) { armed = m; $("#hold").hidden = false; $("#hold").textContent = L(`「${S.run.title}」还没做完，开新卷会丢掉它。再点一次确认。`, `「${showTitle(S.run.title)}」が途中です。新しく始めると消えます。よければもう一度押してください。`); return; }
    if (m === "full") start("科目A 全卷", [...tech(41), ...take(q => q.ch === 10, 7), ...take(q => q.ch === 11, 12)], m);
    if (m === "mini") start("科目A 小卷", [...tech(14), ...take(q => q.ch === 10, 2), ...take(q => q.ch === 11, 4)], m);
    if (m === "b") { const B = Q.filter(q => q.k === "B"), sec = q => /1209|xb-0[345]/.test(q.id); start("科目B 全卷", [...shuffle(B.filter(q => !sec(q))).slice(0, 16), ...shuffle(B.filter(sec)).slice(0, 4)], m); }
    if (m === "weak") { const w = c => { const s = stat(c); return s.done ? s.ok / s.done : .5; }; const rate = CH.map((_, c) => c ? w(c) : 1); start("薄弱 20 题", shuffle(Q.filter(q => q.k === "A")).sort((a, b) => inBook(b.id) - inBook(a.id) || rate[a.ch] - rate[b.ch]).slice(0, 20), m); }
  });
};

/* ── 单词 ── */
let deck = null;
const cardLi = c => `<li class="word"><span><b>${esc(c.jp)}</b><small lang="en">${esc(c.en)}</small></span><span>${mean(c)}</span></li>`;
const words = () => {
  const n = S.pref.wch || 0, dir = S.pref.dir || "jp";
  const pool = C.filter(c => !n || c.ch === n), due = pool.filter(c => S.c[c.id] && S.c[c.id].due <= day()), un = pool.filter(c => !S.c[c.id]);
  if (deck) return card();
  app.innerHTML = `<h1>${L("背单词", "単語")}</h1><p>${L("翻面后按熟悉程度选，认识的会隔 1、3、7、14 天再出现，不认识的当场再来一遍。", "裏返したら、覚えている度合いを選びます。覚えていた語は 1、3、7、14 日後に、覚えていない語はすぐにもう一度出ます。")}</p>
    <div class="field"><span>${L("范围", "範囲")}</span><select id="wch"><option value="0">${L("全部章节", "全ての章")}（${C.length}）</option>${CH.slice(1, 12).map((c, i) => `<option value="${i + 1}"${n === i + 1 ? " selected" : ""}>${i + 1} ${chName(i + 1)}（${C.filter(x => x.ch === i + 1).length}）</option>`).join("")}</select></div>
    <div class="field"><span>${L("正面显示", "表に出すもの")}</span>${seg("dir", [["jp", L("日语", "用語")], ["zh", L("中文", "意味")]], dir)}</div>
    <div class="row"><button class="main" id="new"${un.length ? "" : " disabled"}>${L(`学 20 个新词（剩 ${un.length}）`, `新しい 20 語（残り ${un.length}）`)}</button><button id="due"${due.length ? "" : " disabled"}>${L(`复习到期的 ${due.length} 个`, `復習する ${due.length} 語`)}</button></div>
    <h2>${L("词表", "用語の一覧")}</h2><ul class="list">${pool.slice(0, n ? 999 : 60).map(cardLi).join("")}</ul>
    ${!n && C.length > 60 ? `<p class="mute">${L("这里只列前 60 个。选一个章节看全部，或用搜索查。", "ここでは最初の 60 語だけを表示しています。章を選ぶと全て見られます。検索もできます。")}</p>` : ""}`;
  $("#wch").onchange = e => { S.pref.wch = +e.target.value; save(); words(); };
  bindSeg("dir", v => { S.pref.dir = v; save(); });
  $("#new").onclick = () => { deck = { ids: (n ? un : shuffle(un)).slice(0, 20).map(c => c.id), i: 0, back: false, ok: 0, seen: new Set() }; card(); };
  $("#due").onclick = () => { deck = { ids: shuffle(due).slice(0, 50).map(c => c.id), i: 0, back: false, ok: 0, seen: new Set() }; card(); };
};
const card = () => {
  const d = deck, dir = S.pref.dir || "jp";
  if (d.i >= d.ids.length) {
    app.innerHTML = `<div class="quiz"><h1>${L("这组背完了", "この組は終わりです")}</h1><p>${L(`过了 ${d.seen.size} 个词，一次就认识的有 ${d.ok} 个。`, `${d.seen.size} 語のうち、一度で覚えていたのは ${d.ok} 語です。`)}</p><div class="row"><button class="main" id="more">${L("再来一组", "もう一組")}</button><a class="btn" href="#home">${L("回线路图", "路線図へ")}</a></div></div>`;
    deck = null; $("#more").onclick = () => words(); return;
  }
  const c = cById.get(d.ids[d.i]), front = dir === "jp" ? `<span class="jp" lang="ja">${esc(bare(c.jp))}</span>` : `<span class="zh">${mean(c)}</span>`, gap = GAPS[Math.min((S.c[c.id]?.b || 0) + 1, 6)];
  app.innerHTML = `<div class="quiz"><div class="qhead"><span class="mute">${chName(c.ch)}　${d.i + 1} / ${d.ids.length}</span><button class="txt" id="quit">${L("结束", "終了")}</button></div>
    <div class="bar"><i style="width:${d.i / d.ids.length * 100}%"></i></div>
    <button class="flip" id="flip">${d.back ? `<span class="jp" lang="ja">${esc(c.jp)}</span><span class="en" lang="en">${esc(c.en)}</span><span class="zh">${mean(c)}</span>` : `${front}<span class="mute small">${L("点一下翻面", "タップで裏返す")}</span>`}</button>
    ${d.back ? `<div class="three"><button data-g="0">${L("不认识", "分からない")}<small>${L("等下再来", "後でもう一度")}</small></button><button data-g="1">${L("模糊", "あいまい")}<small>${L("明天", "明日")}</small></button><button class="main" data-g="2">${L("认识", "覚えていた")}<small>${L(`${gap} 天后`, `${gap} 日後`)}</small></button></div>` : ""}
    <p class="mute small kbd" style="margin-top:14px">${L("键盘：空格翻面，1 不认识，2 模糊，3 认识", "キーボード：スペースで裏返す、1 分からない、2 あいまい、3 覚えていた")}</p></div>`;
  $("#flip").onclick = () => { d.back = !d.back; card(); $("#flip").focus({ preventScroll: true }); };
  $("#quit").onclick = () => { deck = null; words(); };
  app.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
    const g = +b.dataset.g, x = S.c[c.id] ||= { b: 0 }, again = d.seen.has(c.id);
    if (g === 2 && !again) d.ok++;
    if (!again) today().c++;
    d.seen.add(c.id);
    // 本组里先答过「不认识」的，后来认识也只排到明天
    if (g === 0) { x.b = 0; x.due = day(); d.ids.push(c.id); } else if (g === 1 || again) { x.b = Math.min(x.b, 1); x.due = addDays(1); } else { x.b = Math.min(x.b + 1, 6); x.due = addDays(GAPS[x.b]); }
    d.i++; d.back = false; save(); card();
  });
};

/* ── 错题本 / 收藏 / 笔记 ── */
let tab = "bad";
const bookPage = () => {
  const lists = { bad: book(), fav: S.fav.map(id => qById.get(id)), note: Object.keys(S.note).map(id => qById.get(id)).filter(Boolean) }, cur = lists[tab];
  const empty = { bad: L("没有错题。答错的题、标成「蒙对」的题会出现在这里。", "間違えた問題はありません。間違えた問題と「勘で正解」にした問題がここに入ります。"), fav: L("还没有收藏。做题时点「☆ 收藏」。", "まだありません。問題の画面で「☆ お気に入り」を押してください。"), note: L("还没有笔记。答完题后可以写。", "まだありません。解答した後に書けます。") }[tab];
  app.innerHTML = `<h1>${L("错题本", "間違いノート")}</h1><div class="field">${seg("tab", [["bad", `${L("错题", "間違い")} ${lists.bad.length}`], ["fav", `${L("收藏", "お気に入り")} ${lists.fav.length}`], ["note", `${L("笔记", "メモ")} ${lists.note.length}`]], tab)}</div>
    ${cur.length ? `<div class="row"><button class="main" id="redo">${L(`全部重做（${cur.length} 题）`, `全て解き直す（${cur.length} 問）`)}</button>${cur.length > 10 ? `<button id="ten">${L("抽 10 题", "10 問だけ")}</button>` : ""}</div>` : `<p>${empty}</p>`}
    ${[...new Set(cur.map(q => q.ch))].sort((a, b) => a - b).map(c => `<h2>${chName(c)}</h2><ul class="list">${cur.filter(q => q.ch === c).map(q => tab === "note" ? qItem(q).replace("</span><span", `<br><span class="mute">${esc(S.note[q.id])}</span></span><span`) : qItem(q)).join("")}</ul>`).join("")}`;
  bindSeg("tab", v => { tab = v; bookPage(); });
  const nm = { bad: "错题", fav: "收藏", note: "有笔记的题" }[tab];
  if ($("#redo")) $("#redo").onclick = () => start(nm, shuffle(cur));
  if ($("#ten")) $("#ten").onclick = () => start(nm, shuffle(cur).slice(0, 10));
  bindItems();
};

/* ── 搜索：中日两版的文字都能搜到 ── */
let term = "", index = null;
const search = () => {
  app.innerHTML = `<h1>${L("搜索", "検索")}</h1><p class="mute">${L("日语、英文、中文都能搜，查详解标题、题目、解析和术语。", "日本語、英語、中国語で、解説の題名、問題、解答の説明、用語を探せます。")}</p><input id="kw" type="search" placeholder="${L("例：正規化、deadlock、死锁", "例：正規化、deadlock")}" aria-label="${L("搜索关键词", "検索する言葉")}" value="${esc(term)}"><div id="res"></div>`;
  index ||= {
    q: Q.map(q => { const j = JA.q[q.id] || {}; return [q, plain([q.q, ...q.o, q.e, q.title || "", j.q || "", j.e || "", j.title || ""].join(" ")).toLowerCase()]; }),
    c: C.map(c => [c, plain(`${esc(c.jp)} ${esc(c.en)} ${c.zh} ${JA.c[c.id] || ""}`).toLowerCase()]),
    n: NOTES.map(n => [n, `${n.name} ${n.b || ""} ${CH[n.ch][0]} ${CH[n.ch][2]}`.toLowerCase()])
  };
  const run = () => {
    const ks = term.toLowerCase().split(/\s+/).filter(Boolean), el = $("#res"); if (!ks.length) { el.innerHTML = ""; return; }
    const f = a => a.filter(([, t]) => ks.every(k => t.includes(k))).map(x => x[0]), cs = f(index.c), qs = f(index.q), ns = f(index.n);
    const cut = (n, m) => n > m ? L(`（${n}，显示前 ${m}）`, `（${n} 件中 ${m} 件を表示）`) : `（${n}）`;
    el.innerHTML = !cs.length && !qs.length && !ns.length ? `<p style="margin-top:18px">${L("没找到。换个说法，或只打前两个字。", "見つかりません。別の言い方か、最初の 2 文字だけで試してください。")}</p>` :
      `${ns.length ? `<h2>${L("详解", "解説")}${cut(ns.length, 99)}</h2><ul class="notes">${ns.map(n => `<li><a href="${noteHref(n)}">${n.name}</a><span class="mute small">${chName(n.ch)}</span></li>`).join("")}</ul>` : ""}
       ${cs.length ? `<h2>${L("术语", "用語")}${cut(cs.length, 30)}</h2><ul class="list">${cs.slice(0, 30).map(cardLi).join("")}</ul>` : ""}
       ${qs.length ? `<h2>${L("题目", "問題")}${cut(qs.length, 40)}</h2><ul class="list">${qs.slice(0, 40).map(qItem).join("")}</ul>` : ""}`;
    bindItems();
  };
  $("#kw").oninput = e => { term = e.target.value; run(); };
  run(); $("#kw").focus({ preventScroll: true });
};

/* ── 记录与备份 ── */
const log = () => {
  const ds = Object.values(S.days), n = ds.reduce((s, d) => s + (+d.n || 0), 0), r = ds.reduce((s, d) => s + (+d.r || 0), 0);
  const cells = [], d0 = new Date(); d0.setDate(d0.getDate() - 7 * 15 - (d0.getDay() + 6) % 7);
  for (const d = new Date(d0); day(d) <= day(); d.setDate(d.getDate() + 1)) { const x = S.days[day(d)], v = x ? x.n + x.c : 0; cells.push(`<i data-l="${v ? v < 10 ? 1 : v < 30 ? 2 : 3 : 0}" title="${day(d)}：${x ? L(`${+x.n} 题，${+x.c} 词`, `${+x.n} 問、${+x.c} 語`) : L("没刷", "なし")}"></i>`); }
  app.innerHTML = `<h1>${L("记录", "記録")}</h1>
    <div class="nums"><div><b>${n}</b><span>${L("累计答题", "解いた数")}</span></div><div><b>${pct(r, n)}%</b><span>${L("总正确率", "正答率")}</span></div><div><b>${NOTES.filter(n => S.read[n.file]).length}</b><span>${L("读完的详解", "読んだ解説")}</span></div><div><b>${Object.keys(S.c).length}</b><span>${L("背过的词", "学んだ単語")}</span></div><div><b>${ds.filter(d => d.n + d.c).length}</b><span>${L("刷过的天数", "取り組んだ日数")}</span></div></div>
    <h2>${L("最近 16 周", "最近 16 週")}</h2><div class="tw"><div class="cal">${cells.join("")}</div></div>
    <h2>${L("各章最近一次的正确率", "章ごとの直近の正答率")}</h2><div class="bars">${CH.slice(1).map((c, i) => { const s = stat(i + 1); return `<span>${chName(i + 1)}</span><i style="--c:${color(i + 1)}"><u style="width:${pct(s.ok, s.done)}%"></u></i><span>${s.done ? pct(s.ok, s.done) + "%" : L("没做过", "未解答")}</span>`; }).join("")}</div>
    <h2>${L("备份和换设备", "バックアップと機種変更")}</h2><p>${L("记录只存在这个浏览器里。换电脑时，把备份文字复制过去，粘到下面再点「恢复」。", "記録はこのブラウザにだけ保存されます。別の端末では、コピーした文字を下に貼り付けて「復元」を押してください。")}</p>
    <div class="row"><button id="copy">${L("复制备份", "バックアップをコピー")}</button>${inClaude ? "" : `<button id="file">${L("下载备份文件", "ファイルに保存")}</button>`}<span id="msg" role="status"></span></div>
    <div class="field" style="margin-top:14px"><label for="paste"><b>${L("粘贴备份文字", "バックアップを貼り付け")}</b></label><textarea id="paste" rows="3"></textarea></div>
    <div class="row"><button id="load">${L("恢复（覆盖现在的记录）", "復元（今の記録に上書き）")}</button><button id="wipe" class="txt bad">${L("清空全部记录", "記録を全て消す")}</button></div>`;
  const msg = t => $("#msg").textContent = t;
  $("#copy").onclick = async () => { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); msg(L("已复制", "コピーしました")); } catch { $("#paste").value = t; $("#paste").select(); msg(L("自动复制失败，文字已放进下面的框，请手动复制", "コピーできませんでした。下の欄の文字を手動でコピーしてください")); } };
  if ($("#file")) $("#file").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `fe-drill-${day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $("#load").onclick = () => { let x = null; try { x = clean(JSON.parse($("#paste").value)); } catch { /* 下面提示 */ } if (!x) return msg(L("这不是有效的备份文字，没有改动记录", "バックアップの文字として読めません。記録は変えていません")); S = x; save(); drawLang(); log(); drawNav("log"); $("#msg").textContent = L("已恢复", "復元しました"); };
  let armed = false;
  $("#wipe").onclick = e => { if (!armed) { armed = true; e.target.textContent = L("再点一次，清空后找不回来", "もう一度押すと消えます。元に戻せません"); return; } S = { ...fresh(), legacy: 1, pref: { lang: lang() } }; save(); log(); drawNav("log"); };
};

/* ── 路由和键盘 ── */
const route = () => {
  mapWatch?.disconnect(); mapWatch = null;
  const h = location.hash.slice(1) || "home", m = h.match(/^ch-(\d+)$/), ch = m && CH[+m[1]] ? +m[1] : 0;
  const rd = h.match(/^read-([\w-]+)(~b)?$/), note = rd && NOTES.find(n => n.file === rd[1]);
  if (h !== "words") deck = null;
  document.title = L("FE 刷题本", "FE ドリル"); document.querySelector(".logo").textContent = document.title;
  drawNav(ch ? "home" : note ? "learn" : h);
  if (ch) chapter(ch); else if (note) read(note, !!rd[2]); else ({ learn, quiz, result, exam, words, book: bookPage, search, log }[h] || home)();
  scrollTo(0, 0);
};
addEventListener("hashchange", route);
addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const h = location.hash.slice(1), n = "1234".indexOf(e.key);
  if (h === "quiz") {
    if (n >= 0) $(`.opt[data-i="${n}"]:not(:disabled)`)?.click();
    else if (e.key === "Enter" && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName)) $("#next")?.click();
  } else if (h === "words" && deck) {
    if (e.key === " ") { e.preventDefault(); $("#flip")?.click(); } else if (n >= 0) $(`[data-g="${n}"]`)?.click();
  }
});
addEventListener("storage", e => { if (e.key === KEY && e.newValue) { try { S = clean(JSON.parse(e.newValue)) || S; } catch { /* 忽略 */ } } });
drawLang(); route();
}

