"use strict";
{
const CH = [null,
  ["基础理论", "二进制、逻辑运算、概率、信息论", "01_FE-BinaryLogic/BinaryLogic.md"],
  ["硬件", "CPU、缓存、RAID、输入输出", "02_FE-Hardware/Harware.md"],
  ["操作系统", "任务、调度、虚拟内存、文件", "03_FE-Software/OS.md"],
  ["数据库", "规范化、SQL、事务、恢复", "04_FE-DataBase/Database.md"],
  ["网络", "OSI、TCP/IP、子网、无线", "05_FE-Network/Network.md"],
  ["信息安全", "攻击、加密、签名、ISMS、法规", "06_FE-Security/Security.md"],
  ["算法", "数据结构、排序、查找、面向对象", "07_FE-Algorithm/Algorithm.md"],
  ["系统构成", "冗余、云、稼働率、可靠性设计", "08_FE-SystemArchitecture/SystemArchitecture.md"],
  ["软件开发", "开发模型、测试、模块设计", "09_FE-SoftwareDevelopment/SoftwareDevelopment.md"],
  ["项目管理", "工期、估算、SLA、审计", "10_FE-ProjectManagement/ProjectManagement.md"],
  ["经营战略", "战略工具、财务计算、法务", "11_FE-Strategic/Strategic.md"],
  ["科目B", "伪代码追踪、空欄補充、安全场景", ""]];
const LINES = [["テクノロジ系", "var(--blue)"], ["マネジメント系", "var(--amber)"], ["ストラテジ系", "var(--green)"], ["科目B", "var(--red)"]];
const lineOf = c => c <= 9 ? 0 : c === 10 ? 1 : c === 11 ? 2 : 3;
const color = c => LINES[lineOf(c)][1];
const KANA = ["ア", "イ", "ウ", "エ"];
const GAPS = [0, 1, 3, 7, 14, 30, 60];           // 单词卡：第 n 级隔几天再出现
const OUT_AFTER = 2;                              // 连对几次移出错题本
const Q = window.FE_DATA.q, C = window.FE_DATA.c;
const qById = new Map(Q.map(q => [q.id, q])), cById = new Map(C.map(c => [c.id, c]));
const inClaude = /claude/.test(location.hostname) || !/^(https?|file):$/.test(location.protocol);
const SITE = inClaude ? "https://guypearceovo.github.io/FE-Notebook/" : "../";
const REPO = "https://github.com/GuyPearceOvO/FE-Notebook/blob/main/";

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

/* ── 存档：只在本浏览器 ── */
const KEY = "fe-drill-v1";
const fresh = () => ({ v: 1, q: {}, c: {}, fav: [], note: {}, days: {}, exams: [], run: null, legacy: 0, pref: {} });
let S = fresh(), canSave = true;
const obj = x => x && typeof x === "object" && !Array.isArray(x);
const clean = x => {
  if (!obj(x) || x.v !== 1) return null;
  const s = { ...fresh(), ...x };
  for (const k of ["q", "c", "note", "days", "pref"]) if (!obj(s[k])) s[k] = {};
  for (const k of ["fav", "exams"]) if (!Array.isArray(s[k])) s[k] = [];
  s.fav = s.fav.filter(id => qById.has(id));
  s.exams = s.exams.filter(e => obj(e) && Array.isArray(e.by));
  const r = s.run;
  if (!obj(r) || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every(id => qById.has(id)) || !obj(r.ans) || !(r.i >= 0 && r.i < r.ids.length)) s.run = null;
  return s;
};
try { const t = localStorage.getItem(KEY); if (t) S = clean(JSON.parse(t)) || fresh(); else localStorage.setItem(KEY, JSON.stringify(S)); } catch { canSave = false; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } warn(); };
const warn = () => { const w = document.getElementById("warn"); w.hidden = canSave; w.textContent = "这个浏览器不让网页保存数据，关掉页面后做题记录会丢。可在「记录」页复制备份。"; };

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
const NAV = [["home", "线路图"], ["words", "单词"], ["exam", "模拟考"], ["book", "错题本"], ["search", "搜索"], ["log", "记录"]];
const drawNav = cur => {
  const n = book().length;
  document.getElementById("nav").innerHTML = NAV.map(([k, t]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${t}${k === "book" && n ? `<b>${n}</b>` : ""}</a>`).join("");
};
const go = h => { if (location.hash === "#" + h) route(); else location.hash = h; };

/* ── 首页 ── */
let mapWatch = null;
const drawMap = el => {
  const W = el.clientWidth;
  if (W < 700) {
    el.innerHTML = `<ol class="stops">${CH.slice(1).map((c, i) => { const s = stat(i + 1); return `<li><a href="#ch-${i + 1}" style="--c:${color(i + 1)}"><b class="n">${i === 11 ? "B" : i + 1}</b><span class="name">${c[0]}</span><span class="mute small">${s.done} / ${s.all}</span></a></li>`; }).join("")}</ol>`;
    return;
  }
  const pad = 78, y = [54, 214], dx = (W - pad * 2) / 5, H = 304;
  const X = i => i < 6 ? pad + dx * i : pad + dx * (11 - i), Y = i => y[i < 6 ? 0 : 1];
  let s = "";
  for (let i = 0; i < 11; i++) {
    const d = i === 5 ? `M${X(5)} ${y[0]}h22l26 26v${y[1] - y[0] - 52}l-26 26h-22` : `M${X(i)} ${Y(i)}H${X(i + 1)}`;
    s += `<path d="${d}" fill="none" style="stroke:${color(i + 2)}" stroke-width="14"/>`;
  }
  for (let i = 0; i < 12; i++) {
    const t = stat(i + 1), r = 25, L = 2 * Math.PI * r, p = t.done / t.all;
    s += `<a href="#ch-${i + 1}" aria-label="${CH[i + 1][0]}，做过 ${t.done} 题，共 ${t.all} 题"><circle class="disc" cx="${X(i)}" cy="${Y(i)}" r="${r}" style="fill:var(--bg);stroke:var(--line)" stroke-width="7"/>
      <circle cx="${X(i)}" cy="${Y(i)}" r="${r}" fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-dasharray="${L * p} ${L}" transform="rotate(-90 ${X(i)} ${Y(i)})"/>
      <text x="${X(i)}" y="${Y(i) + 6}" text-anchor="middle" font-size="18" font-weight="800">${i === 11 ? "B" : i + 1}</text>
      <text x="${X(i)}" y="${Y(i) + 54}" text-anchor="middle" font-size="17" font-weight="700">${CH[i + 1][0]}</text>
      <text x="${X(i)}" y="${Y(i) + 74}" text-anchor="middle" font-size="14" style="fill:var(--mute)">${t.done} / ${t.all}</text></a>`;
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
};
const home = () => {
  const r = S.run, due = dueCards().length, bad = book().length, left = Q.filter(q => !rec(q.id)).length;
  app.innerHTML = `${r ? `<div class="resume"><span>「${esc(r.title)}」做到第 ${r.i + 1} / ${r.ids.length} 题</span><span class="row"><button id="drop">放弃</button><button class="main" id="cont">继续</button></span></div>` : ""}
    <h1>选一站开始刷</h1>
    <p class="mute">${Q.length} 道题，${C.length} 个术语。站名旁的数字是做过的题数。</p>
    <div id="map"></div>
    <div class="keys">${LINES.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>
    <div class="acts">
      <button id="mix"><strong>随手 10 题</strong><span>先出错题，再出没做过的（还剩 ${left}）</span></button>
      <a href="#words"><strong>背单词</strong><span>${due ? `${due} 张今天该复习` : "日语、英文、中文对照"}</span></a>
      <a href="#book"><strong>错题本</strong><span>${bad ? `${bad} 题，连对 ${OUT_AFTER} 次移出` : "答错的题会自动进来"}</span></a>
      <a href="#exam"><strong>模拟考</strong><span>不计时，交卷后看解析</span></a>
    </div>`;
  const el = $("#map"); mapWatch = new ResizeObserver(() => drawMap(el)); mapWatch.observe(el); drawMap(el);
  $("#mix").onclick = () => {
    const a = Q.filter(q => q.k === "A"), bad = shuffle(a.filter(q => inBook(q.id))).slice(0, 4), un = shuffle(a.filter(q => !rec(q.id)));
    const rest = shuffle(a.filter(q => rec(q.id) && !inBook(q.id)));
    start("随手 10 题", shuffle([...bad, ...[...un, ...rest].slice(0, 10 - bad.length)]));
  };
  if (r) { $("#cont").onclick = () => go("quiz"); $("#drop").onclick = () => { S.run = null; save(); home(); }; }
};

/* ── 章节 ── */
const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join("")}</div>`;
const bindSeg = (id, fn) => $("#" + id).onclick = e => { const b = e.target.closest("button"); if (!b) return; for (const x of $("#" + id).children) x.setAttribute("aria-pressed", x === b); fn(b.dataset.v); };
const qItem = q => { const r = rec(q.id); return `<li><button class="item" data-q="${q.id}"><span class="t">${esc(q.title || plain(q.q))}</span><span class="small ${!r ? "mute" : r.ok ? "good" : "bad"}">${!r ? "没做过" : r.ok ? "对" : "错"}</span></button></li>`; };
const bindItems = () => app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => start("单题", [qById.get(b.dataset.q)]));
const chapter = n => {
  const all = Q.filter(q => q.ch === n), s = stat(n), days = [...new Set(all.map(q => q.day).filter(Boolean))];
  let num = S.pref.num || "10", scope = "all";
  const pick = () => all.filter(q => scope === "new" ? !rec(q.id) : scope === "bad" ? inBook(q.id) : true);
  app.innerHTML = `<p><a href="#home">← 线路图</a></p><h1 style="border-bottom:10px solid ${color(n)};padding-bottom:10px">${n < 12 ? n + " " : ""}${CH[n][0]}</h1>
    <p>${CH[n][1]}。共 ${s.all} 题，做过 ${s.done}，最近一次答对 ${s.ok}，错题本里 ${s.bad}。</p>
    <div class="field"><span>出哪些题</span>${seg("scope", [["all", `全部 ${s.all}`], ["new", `没做过 ${s.all - s.done}`], ["bad", `错题 ${s.bad}`]], scope)}</div>
    <div class="field"><span>一次做几题</span>${seg("num", [["5", "5"], ["10", "10"], ["20", "20"], ["999", "全做"]], num)}</div>
    <div class="row"><button class="main" id="go">开始练习</button>${C.some(c => c.ch === n) ? `<button id="cards">背本章单词</button>` : ""}</div>
    <p id="none" class="bad" hidden>这个范围里没有题，换一个范围。</p>
    <h2>先看讲解</h2>
    <ul>${CH[n][2] ? `<li><a href="${REPO + CH[n][2]}" target="_blank" rel="noopener">第 ${n} 章笔记</a></li>` : ""}${days.map(d => `<li><a href="${SITE}notes/${d}.html" target="_blank" rel="noopener">${+d.slice(5, 7)}/${+d.slice(8)} 知识点详解</a></li>`).join("")}</ul>
    <h2>题目一览</h2><ol class="list">${all.map(qItem).join("")}</ol>`;
  bindSeg("scope", v => { scope = v; $("#none").hidden = true; });
  bindSeg("num", v => { num = v; S.pref.num = v; save(); });
  $("#go").onclick = () => { const p = pick(); if (!p.length) { $("#none").hidden = false; return; } start(CH[n][0], [...shuffle(p.filter(q => !rec(q.id))), ...shuffle(p.filter(q => rec(q.id)))].slice(0, +num)); };
  if ($("#cards")) $("#cards").onclick = () => { S.pref.wch = n; save(); go("words"); };
  bindItems();
};

/* ── 做题 ── */
const start = (title, qs, exam = "") => { S.run = { title, ids: qs.map(q => q.id), i: 0, ans: {}, exam, flag: {}, from: location.hash.slice(1) || "home" }; save(); go("quiz"); };
const optRows = (q, chosen, reveal) => q.o.map((o, i) => {
  const c = reveal ? (i === q.a ? "ok" : i === chosen ? "ng" : "") : i === chosen ? "sel" : "";
  const t = reveal ? (i === q.a ? "✓ 正确" : i === chosen ? "✗ 你选的" : "") : "";
  return `<button class="opt ${c}" data-i="${i}"${reveal ? " disabled" : ""}><b>${KANA[i]}</b><span>${o}</span><em>${t}</em></button>`;
}).join("");
const wordLi = c => `<li><b>${esc(c.jp)}</b><small lang="en">${esc(c.en)}</small><br>${c.zh}</li>`;
const explain = (q, chosen) => {
  const ts = termsOf(q);
  return `<div class="exp"><h3 class="${chosen === q.a ? "good" : "bad"}">${chosen === q.a ? "答对了" : chosen == null ? `没作答，答案是 ${KANA[q.a]}` : `答案是 ${KANA[q.a]}`}</h3><div>${q.e}</div>
    ${ts.length ? `<details open><summary>题里的术语</summary><ul class="terms">${ts.map(wordLi).join("")}</ul></details>` : ""}
    <details${S.note[q.id] ? " open" : ""}><summary>我的笔记</summary><textarea id="note" rows="3" aria-label="我的笔记" placeholder="写一句自己的理解，自动保存">${esc(S.note[q.id])}</textarea></details>
    <p class="small">${q.day ? `<a href="${SITE}notes/${q.day}.html" target="_blank" rel="noopener">看这天的知识点详解</a>` : CH[q.ch][2] ? `<a href="${REPO + CH[q.ch][2]}" target="_blank" rel="noopener">看第 ${q.ch} 章笔记</a>` : ""}</p></div>`;
};
const bindNote = q => { const t = $("#note"); if (t) t.oninput = () => { if (t.value.trim()) S.note[q.id] = t.value; else delete S.note[q.id]; save(); }; };
const favText = q => S.fav.includes(q.id) ? "★ 已收藏" : "☆ 收藏";
const bindFav = q => { const b = $("#fav"); b.onclick = () => { S.fav = S.fav.includes(q.id) ? S.fav.filter(x => x !== q.id) : [...S.fav, q.id]; save(); b.textContent = favText(q); }; };
const quiz = () => {
  const r = S.run; if (!r) return go("home");
  const q = qById.get(r.ids[r.i]), chosen = r.ans[q.id], done = chosen != null, last = r.i === r.ids.length - 1, nDone = Object.keys(r.ans).length;
  const reveal = !r.exam && done;
  app.innerHTML = `<div class="quiz"><div class="qhead"><span class="mute">${esc(r.title)}　${r.i + 1} / ${r.ids.length}</span><button class="txt" id="quit">${r.exam ? "暂停，回首页" : "退出"}</button></div>
    <div class="bar"><i style="width:${(r.exam ? nDone : r.i + (done ? 1 : 0)) / r.ids.length * 100}%"></i></div>
    <div class="stem">${q.q}</div><div id="opts">${optRows(q, chosen, reveal)}</div>
    ${reveal ? explain(q, chosen) : ""}
    <div class="foot">${r.exam
      ? `<button id="prev"${r.i ? "" : " disabled"}>上一题</button><button id="flag">${r.flag[q.id] ? "取消标记" : "标记，回头再看"}</button>${last ? "" : `<button class="main push" id="next">下一题</button>`}`
      : `<button id="fav">${favText(q)}</button>${reveal && chosen === q.a && !inBook(q.id) ? `<button id="guess">蒙对的，加入错题本</button>` : ""}${done ? `<button class="main push" id="next">${last ? "看结果" : "下一题"}</button>` : ""}`}</div>
    ${r.exam ? `<h2>答题卡</h2><p class="mute small">黑色是已答，黄线是标记。已答 ${nDone} / ${r.ids.length}。</p><div class="pal">${r.ids.map((id, i) => `<button data-j="${i}" class="${r.ans[id] != null ? "done " : ""}${r.flag[id] ? "flag " : ""}${i === r.i ? "cur" : ""}" aria-label="第 ${i + 1} 题">${i + 1}</button>`).join("")}</div>
      <div class="row"><button class="main" id="hand">交卷</button><span id="sure" class="bad"></span></div>`
      : `<p class="mute small kbd">键盘：1〜4 选择，Enter 下一题</p>`}</div>`;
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
    $("#hand").onclick = () => { const n = r.ids.length - Object.keys(r.ans).length; if (n && !armed) { armed = true; $("#sure").textContent = `还有 ${n} 题没答，会按答错算。再点一次就交卷。`; return; } finish(); };
  } else {
    bindFav(q); bindNote(q);
    if ($("#guess")) $("#guess").onclick = e => { const x = S.q[q.id]; x.m = 1; x.st = 0; save(); drawNav(""); e.target.textContent = "已加入错题本"; e.target.disabled = true; };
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
  const ok = r.ids.filter(id => r.ans[id] === qById.get(id).a), ng = r.ids.filter(id => r.ans[id] !== qById.get(id).a), p = pct(ok.length, r.ids.length);
  const chs = [...new Set(r.ids.map(id => qById.get(id).ch))].sort((a, b) => a - b);
  app.innerHTML = `<h1>${esc(r.title)}</h1><div class="score">${p}<small>%　${ok.length} / ${r.ids.length} 题</small></div>
    ${r.exam ? `<p>${p >= 60 ? "过了 60% 这条参考线。" : "离 60% 参考线还差 " + (Math.ceil(r.ids.length * .6) - ok.length) + " 题。"}<span class="mute">正式考试按 IRT 评分，这里只是正确率。</span></p>` : ""}
    ${chs.length > 1 ? `<div class="bars">${chs.map(c => { const a = r.ids.filter(id => qById.get(id).ch === c), k = a.filter(id => ok.includes(id)).length; return `<span>${CH[c][0]}</span><i style="--c:${color(c)}"><u style="width:${pct(k, a.length)}%"></u></i><span>${k} / ${a.length}</span>`; }).join("")}</div>` : ""}
    <div class="foot">${ng.length ? `<button class="main" id="again">重做错的 ${ng.length} 题</button>` : ""}<a class="btn" href="#home">回线路图</a></div>
    ${ng.length ? `<h2>错题解析</h2><ol class="list">${ng.map(id => { const q = qById.get(id); return `<li><details><summary>${esc((q.title || plain(q.q)).slice(0, 80))}</summary><div class="stem">${q.q}</div>${optRows(q, r.ans[id], true)}<div class="exp">${q.e}</div></details></li>`; }).join("")}</ol>` : "<p>全对。</p>"}`;
  if ($("#again")) $("#again").onclick = () => start("重做错题", ng.map(id => qById.get(id)));
};

/* ── 模拟考 ── */
const exam = () => {
  app.innerHTML = `<h1>模拟考</h1><p>不计时，中途可以关掉，回来接着做。交卷后统一看解析，答错的进错题本。</p>
    <div class="acts">
      <button data-m="mini"><strong>小卷 20 题</strong><span>科目A，各章按比例抽</span></button>
      <button data-m="full"><strong>科目A 全卷 60 题</strong><span>技术 41、管理 7、战略 12</span></button>
      <button data-m="b"><strong>科目B 全卷 20 题</strong><span>算法 16、安全 4，和正式考试一样的配比</span></button>
      <button data-m="weak"><strong>薄弱 20 题</strong><span>错题和正确率低的章节优先</span></button>
    </div><p id="hold" class="bad" hidden></p>
    <h2>考过的卷子</h2>${S.exams.length ? `<div class="tw"><table><tr><th>日期</th><th>卷子</th><th>正确率</th><th>题数</th></tr>${S.exams.map(e => `<tr><td>${esc(e.d)}</td><td>${esc(e.t)}</td><td>${pct(+e.ok, +e.n)}%</td><td>${+e.ok} / ${+e.n}</td></tr>`).join("")}</table></div>` : "<p class='mute'>还没有。先做一份小卷试试。</p>"}`;
  const take = (f, n) => { const a = shuffle(Q.filter(q => q.k === "A" && f(q))); return a.sort((x, y) => !!rec(x.id) - !!rec(y.id)).slice(0, n); };
  const tech = n => { const by = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => take(q => q.ch === c, 99)), out = []; for (let k = 0; out.length < n; k++) for (const c of shuffle([...by.keys()])) if (by[c][k] && out.length < n) out.push(by[c][k]); return out.sort((a, b) => a.ch - b.ch); };
  let armed = "";
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    if (S.run && armed !== m) { armed = m; $("#hold").hidden = false; $("#hold").textContent = `「${S.run.title}」还没做完，开新卷会丢掉它。再点一次确认。`; return; }
    if (m === "full") start("科目A 全卷", [...tech(41), ...take(q => q.ch === 10, 7), ...take(q => q.ch === 11, 12)], m);
    if (m === "mini") start("科目A 小卷", [...tech(14), ...take(q => q.ch === 10, 2), ...take(q => q.ch === 11, 4)], m);
    if (m === "b") { const B = Q.filter(q => q.k === "B"), sec = q => /1209|xb-0[345]/.test(q.id); start("科目B 全卷", [...shuffle(B.filter(q => !sec(q))).slice(0, 16), ...shuffle(B.filter(sec)).slice(0, 4)], m); }
    if (m === "weak") { const w = c => { const s = stat(c); return s.done ? s.ok / s.done : .5; }; const rate = CH.map((_, c) => c ? w(c) : 1); start("薄弱 20 题", shuffle(Q.filter(q => q.k === "A")).sort((a, b) => inBook(b.id) - inBook(a.id) || rate[a.ch] - rate[b.ch]).slice(0, 20), m); }
  });
};

/* ── 单词 ── */
let deck = null;
const words = () => {
  const n = S.pref.wch || 0, dir = S.pref.dir || "jp";
  const pool = C.filter(c => !n || c.ch === n), due = pool.filter(c => S.c[c.id] && S.c[c.id].due <= day()), un = pool.filter(c => !S.c[c.id]);
  if (deck) return card();
  app.innerHTML = `<h1>背单词</h1><p>翻面后按熟悉程度选，认识的会隔 1、3、7、14 天再出现，不认识的当场再来一遍。</p>
    <div class="field"><span>范围</span><select id="wch"><option value="0">全部章节（${C.length}）</option>${CH.slice(1, 12).map((c, i) => `<option value="${i + 1}"${n === i + 1 ? " selected" : ""}>${i + 1} ${c[0]}（${C.filter(x => x.ch === i + 1).length}）</option>`).join("")}</select></div>
    <div class="field"><span>正面显示</span>${seg("dir", [["jp", "日语"], ["zh", "中文"]], dir)}</div>
    <div class="row"><button class="main" id="new"${un.length ? "" : " disabled"}>学 20 个新词（剩 ${un.length}）</button><button id="due"${due.length ? "" : " disabled"}>复习到期的 ${due.length} 个</button></div>
    <h2>词表</h2><ul class="list">${pool.slice(0, n ? 999 : 60).map(c => `<li class="word"><span><b>${esc(c.jp)}</b><small lang="en">${esc(c.en)}</small></span><span>${c.zh}</span></li>`).join("")}</ul>
    ${!n && C.length > 60 ? "<p class='mute'>这里只列前 60 个。选一个章节看全部，或用搜索查。</p>" : ""}`;
  $("#wch").onchange = e => { S.pref.wch = +e.target.value; save(); words(); };
  bindSeg("dir", v => { S.pref.dir = v; save(); });
  $("#new").onclick = () => { deck = { ids: (n ? un : shuffle(un)).slice(0, 20).map(c => c.id), i: 0, back: false, ok: 0, seen: new Set() }; card(); };
  $("#due").onclick = () => { deck = { ids: shuffle(due).slice(0, 50).map(c => c.id), i: 0, back: false, ok: 0, seen: new Set() }; card(); };
};
const card = () => {
  const d = deck, dir = S.pref.dir || "jp";
  if (d.i >= d.ids.length) {
    app.innerHTML = `<div class="quiz"><h1>这组背完了</h1><p>过了 ${d.seen.size} 个词，一次就认识的有 ${d.ok} 个。</p><div class="row"><button class="main" id="more">再来一组</button><a class="btn" href="#home">回线路图</a></div></div>`;
    deck = null; $("#more").onclick = () => words(); return;
  }
  const c = cById.get(d.ids[d.i]), front = dir === "jp" ? `<span class="jp" lang="ja">${esc(bare(c.jp))}</span>` : `<span class="zh">${c.zh}</span>`;
  app.innerHTML = `<div class="quiz"><div class="qhead"><span class="mute">${CH[c.ch][0]}　${d.i + 1} / ${d.ids.length}</span><button class="txt" id="quit">结束</button></div>
    <div class="bar"><i style="width:${d.i / d.ids.length * 100}%"></i></div>
    <button class="flip" id="flip">${d.back ? `<span class="jp" lang="ja">${esc(c.jp)}</span><span class="en" lang="en">${esc(c.en)}</span><span class="zh">${c.zh}</span>` : `${front}<span class="mute small">点一下翻面</span>`}</button>
    ${d.back ? `<div class="three"><button data-g="0">不认识<small>等下再来</small></button><button data-g="1">模糊<small>明天</small></button><button class="main" data-g="2">认识<small>${GAPS[Math.min((S.c[c.id]?.b || 0) + 1, 6)]} 天后</small></button></div>` : ""}
    <p class="mute small kbd" style="margin-top:14px">键盘：空格翻面，1 不认识，2 模糊，3 认识</p></div>`;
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
  const L = { bad: book(), fav: S.fav.map(id => qById.get(id)), note: Object.keys(S.note).map(id => qById.get(id)).filter(Boolean) }, cur = L[tab];
  app.innerHTML = `<h1>错题本</h1><div class="field">${seg("tab", [["bad", `错题 ${L.bad.length}`], ["fav", `收藏 ${L.fav.length}`], ["note", `笔记 ${L.note.length}`]], tab)}</div>
    ${cur.length ? `<div class="row"><button class="main" id="redo">全部重做（${cur.length} 题）</button>${cur.length > 10 ? `<button id="ten">抽 10 题</button>` : ""}</div>` : `<p>${{ bad: "没有错题。答错的题、标成「蒙对」的题会出现在这里。", fav: "还没有收藏。做题时点「☆ 收藏」。", note: "还没有笔记。答完题后可以写。" }[tab]}</p>`}
    ${[...new Set(cur.map(q => q.ch))].sort((a, b) => a - b).map(c => `<h2>${CH[c][0]}</h2><ul class="list">${cur.filter(q => q.ch === c).map(q => tab === "note" ? qItem(q).replace("</span><span", `<br><span class="mute">${esc(S.note[q.id])}</span></span><span`) : qItem(q)).join("")}</ul>`).join("")}`;
  bindSeg("tab", v => { tab = v; bookPage(); });
  const nm = { bad: "错题", fav: "收藏", note: "有笔记的题" }[tab];
  if ($("#redo")) $("#redo").onclick = () => start(nm, shuffle(cur));
  if ($("#ten")) $("#ten").onclick = () => start(nm, shuffle(cur).slice(0, 10));
  bindItems();
};

/* ── 搜索 ── */
let term = "", index = null;
const search = () => {
  app.innerHTML = `<h1>搜索</h1><p class="mute">日语、英文、中文都能搜，查题目、解析和术语。</p><input id="kw" type="search" placeholder="例：正規化、deadlock、死锁" aria-label="搜索关键词" value="${esc(term)}"><div id="res"></div>`;
  index ||= { q: Q.map(q => [q, plain(q.q + " " + q.o.join(" ") + " " + q.e + " " + (q.title || "")).toLowerCase()]), c: C.map(c => [c, plain(`${esc(c.jp)} ${esc(c.en)} ${c.zh}`).toLowerCase()]) };
  const run = () => {
    const ks = term.toLowerCase().split(/\s+/).filter(Boolean), el = $("#res"); if (!ks.length) { el.innerHTML = ""; return; }
    const f = a => a.filter(([, t]) => ks.every(k => t.includes(k))).map(x => x[0]), cs = f(index.c), qs = f(index.q);
    const cut = (n, m) => n > m ? `（${n}，显示前 ${m}）` : `（${n}）`;
    el.innerHTML = !cs.length && !qs.length ? "<p style='margin-top:18px'>没找到。换个说法，或只打前两个字。</p>" :
      `${cs.length ? `<h2>术语${cut(cs.length, 30)}</h2><ul class="list">${cs.slice(0, 30).map(c => `<li class="word"><span><b>${esc(c.jp)}</b><small lang="en">${esc(c.en)}</small></span><span>${c.zh}</span></li>`).join("")}</ul>` : ""}
       ${qs.length ? `<h2>题目${cut(qs.length, 40)}</h2><ul class="list">${qs.slice(0, 40).map(qItem).join("")}</ul>` : ""}`;
    bindItems();
  };
  $("#kw").oninput = e => { term = e.target.value; run(); };
  run(); $("#kw").focus({ preventScroll: true });
};

/* ── 记录与备份 ── */
const log = () => {
  const ds = Object.values(S.days), n = ds.reduce((s, d) => s + (+d.n || 0), 0), r = ds.reduce((s, d) => s + (+d.r || 0), 0);
  const cells = [], d0 = new Date(); d0.setDate(d0.getDate() - 7 * 15 - (d0.getDay() + 6) % 7);
  for (const d = new Date(d0); day(d) <= day(); d.setDate(d.getDate() + 1)) { const x = S.days[day(d)], v = x ? x.n + x.c : 0; cells.push(`<i data-l="${v ? v < 10 ? 1 : v < 30 ? 2 : 3 : 0}" title="${day(d)}：${x ? `${+x.n} 题，${+x.c} 词` : "没刷"}"></i>`); }
  app.innerHTML = `<h1>记录</h1>
    <div class="nums"><div><b>${n}</b><span>累计答题</span></div><div><b>${pct(r, n)}%</b><span>总正确率</span></div><div><b>${Object.keys(S.c).length}</b><span>背过的词</span></div><div><b>${ds.filter(d => d.n + d.c).length}</b><span>刷过的天数</span></div></div>
    <h2>最近 16 周</h2><div class="tw"><div class="cal">${cells.join("")}</div></div>
    <h2>各章最近一次的正确率</h2><div class="bars">${CH.slice(1).map((c, i) => { const s = stat(i + 1); return `<span>${c[0]}</span><i style="--c:${color(i + 1)}"><u style="width:${pct(s.ok, s.done)}%"></u></i><span>${s.done ? pct(s.ok, s.done) + "%" : "没做过"}</span>`; }).join("")}</div>
    <h2>备份和换设备</h2><p>记录只存在这个浏览器里。换电脑时，把备份文字复制过去，粘到下面再点「恢复」。</p>
    <div class="row"><button id="copy">复制备份</button>${inClaude ? "" : `<button id="file">下载备份文件</button>`}<span id="msg" role="status"></span></div>
    <div class="field" style="margin-top:14px"><label for="paste"><b>粘贴备份文字</b></label><textarea id="paste" rows="3"></textarea></div>
    <div class="row"><button id="load">恢复（覆盖现在的记录）</button><button id="wipe" class="txt bad">清空全部记录</button></div>`;
  const msg = t => $("#msg").textContent = t;
  $("#copy").onclick = async () => { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); msg("已复制"); } catch { $("#paste").value = t; $("#paste").select(); msg("自动复制失败，文字已放进下面的框，请手动复制"); } };
  if ($("#file")) $("#file").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `fe-drill-${day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $("#load").onclick = () => { let x = null; try { x = clean(JSON.parse($("#paste").value)); } catch { /* 下面提示 */ } if (!x) return msg("这不是有效的备份文字，没有改动记录"); S = x; save(); log(); drawNav("log"); $("#msg").textContent = "已恢复"; };
  let armed = false;
  $("#wipe").onclick = e => { if (!armed) { armed = true; e.target.textContent = "再点一次，清空后找不回来"; return; } S = { ...fresh(), legacy: 1 }; save(); log(); drawNav("log"); };
};

/* ── 路由和键盘 ── */
const route = () => {
  mapWatch?.disconnect(); mapWatch = null;
  const h = location.hash.slice(1) || "home", m = h.match(/^ch-(\d+)$/), ch = m && CH[+m[1]] ? +m[1] : 0;
  if (h !== "words") deck = null;
  drawNav(ch ? "home" : h);
  if (ch) chapter(ch); else ({ quiz, result, exam, words, book: bookPage, search, log }[h] || home)();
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
warn(); route();
}
