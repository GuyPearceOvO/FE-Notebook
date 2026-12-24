LAB.steps("04-2-sql-order", {
  title: ["按执行顺序走一句 SQL，看表怎么变小", "SQL を実行順に進めて、表が小さくなる様子を見る"],
  lead: ["用 1.3 的查询，最后加了一行 ORDER BY。先走一遍，再加上 WHERE 重走，看营业部的平均怎么变。", "1.3 の問合せに ORDER BY を足したものです。まず一度進め、次に WHERE を加えて、営業の平均がどう変わるかを見てください。"],
  inputs: [{ key: "w", label: ["WHERE 給与 >= 35", "WHERE 給与 >= 35"], value: false, options: [[false, ["不写", "書かない"]], [true, ["写上", "書く"]]] }],
  steps({ w }, L) {
    const D = [[1, "佐藤", "営業", 30], [2, "鈴木", "営業", 40], [3, "高橋", "開発", 50], [4, "田中", "開発", 35], [5, "伊藤", "総務", 28]];
    const lines = [["SELECT", "部署, AVG(給与)"], ["FROM", "社員"], ...(w ? [["WHERE", "給与 &gt;= 35"]] : []), ["GROUP BY", "部署"], ["HAVING", "AVG(給与) &gt;= 35"], ["ORDER BY", "AVG(給与) DESC"]];
    const order = ["FROM", ...(w ? ["WHERE"] : []), "GROUP BY", "HAVING", "SELECT", "ORDER BY"];
    const sql = now => `<div style="margin:0 0 12px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px">${lines.map(([k, r]) => { const i = order.indexOf(k); return `<div class="${i === now ? "lab-1" : ""}" style="padding:2px 8px;border-left-width:4px;border-left-style:solid;${i === now ? "" : "border-left-color:transparent"}">${i <= now ? `<b>${i + 1}.</b> ` : ""}${i === now ? `<b>${k}</b>` : k} ${r}</div>`; }).join("")}</div>`;
    const tb = (head, rows) => `<table style="display:table;margin:0"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(([cls, r]) => `<tr>${r.map(c => `<td class="lab-${cls}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const keep = L(["留下", "残す"]), drop = L(["去掉", "除く"]), avg = r => r.reduce((a, x) => a + x[3], 0) / r.length;
    const live = w ? D.filter(r => r[3] >= 35) : D, G = ["営業", "開発", "総務"].map(d => [d, live.filter(r => r[2] === d)]).filter(g => g[1].length), pass = G.filter(g => avg(g[1]) >= 35);
    const emp = [L(["社員番号", "社員番号"]), "氏名", "部署", "給与"], out = [];
    out.push([tb(emp, D.map(r => ["", r])), ["先看 FROM，不是 SELECT。把整张社員表拿来，5 行。", "最初は SELECT ではなく FROM です。社員表を丸ごと用意します。5行あります。"]]);
    if (w) out.push([tb(["氏名", "部署", "給与", "WHERE"], D.map(r => [r[3] >= 35 ? 3 : 0, [r[1], r[2], r[3], r[3] >= 35 ? keep : drop]])), ["一行一行看工资，低于 35 的佐藤、伊藤去掉，剩 3 行。这时还没分组，所以不能写 AVG。", "1行ずつ給与を見て、35 未満の佐藤と伊藤を除き、3行が残ります。まだグループがないので、ここに AVG は書けません。"]]);
    out.push([tb(["部署", L(["这一堆的給与", "グループ内の給与"])], G.map(([d, r]) => ["", [d, r.map(x => `${x[1]} ${x[3]}`).join("、")]])),
      w ? ["剩下的行按部署分成 2 堆。総務已经没有人，这一堆就不存在了。", "残った行を部署ごとに分けると、2つのグループになります。総務は誰も残っていないので、グループ自体ができません。"] : ["按部署分成 3 堆。从这里开始，一堆算一个整体。", "部署ごとに3つのグループに分けます。ここから先は、グループを1つのまとまりとして扱います。"]]);
    out.push([tb(["部署", "AVG(給与)", "HAVING"], G.map(([d, r]) => { const a = avg(r); return [a >= 35 ? 3 : 0, [d, r.length > 1 ? `(${r.map(x => x[3]).join(" + ")}) ÷ ${r.length} = ${a}` : a, a >= 35 ? keep : drop]]; })),
      w ? ["每堆算平均，再看够不够 35。两堆都留下。注意営業是 40，因为佐藤的 30 早就被 WHERE 去掉了。", "グループごとに平均を出し、35 以上かを見ます。どちらも残ります。佐藤の 30 は WHERE で除かれているので、営業の平均は 40 です。"] : ["每堆算平均，不到 35 的総務整堆去掉。佐藤只有 30，但営業整堆的平均够 35，所以他还算在里面。", "グループごとに平均を出し、35 未満の総務をグループごと除きます。佐藤は 30 ですが、営業全体の平均は 35 なので、計算に含まれたままです。"]]);
    const res = pass.map(([d, r]) => ["", [d, avg(r)]]);
    out.push([tb(["部署", "AVG(給与)"], res), ["写在最前面的 SELECT，到这里才执行：决定只显示哪几列。", "先頭に書いた SELECT は、ここでようやく実行されます。表示する列を決めます。"]]);
    out.push([tb(["部署", "AVG(給与)"], [...res].sort((a, b) => b[1][1] - a[1][1])),
      w ? ["最后从大到小排好。営業的平均从 35 变成了 40：<strong>同样写 35，WHERE 去掉的是人，HAVING 去掉的是整堆。</strong>", "最後に大きい順に並べます。営業の平均は 35 から 40 に変わりました。<strong>同じ 35 でも、WHERE は行を除き、HAVING はグループごと除きます。</strong>"] : ["最后从大到小排好。接着把上面的 WHERE 换成「写上」，再走一遍，比较営業的平均。", "最後に大きい順に並べます。続いて上の WHERE を「書く」に変えてもう一度進め、営業の平均を比べてください。"]]);
    return out.map(([v, say], i) => ({ view: sql(i) + v, say }));
  }
});
LAB.steps("04-2-deadlock", {
  title: ["换个加锁顺序，看还会不会卡死", "ロックの順序を変えて、止まるかどうかを見る"],
  lead: ["先看两边顺序相反时怎么卡住，再把 T2 改成「先 A 后 B」走一遍。", "まず順序が逆のときに止まる様子を見て、次に T2 を「A → B」に変えて進めてください。"],
  inputs: [{ key: "same", label: ["T2 的加锁顺序（T1 固定先 A 后 B）", "T2 のロック (lock) の順序（T1 は常に A → B）"], value: false, options: [[false, ["先 B 后 A", "B → A"]], [true, ["先 A 后 B", "A → B"]]] }],
  steps({ same }, L) {
    const cls = { T1: 1, T2: 2 };
    // 每一步：[A 被谁锁住, 谁在等 A, B 被谁锁住, 谁在等 B, T1 状态, T2 状态, 说明, 要不要标出环]
    const S = { idle: ["还没拿锁", "ロックなし"], a: ["拿着 A", "A をロック中"], b: ["拿着 B", "B をロック中"], ab: ["拿着 A 和 B", "A と B をロック中"], awb: ["拿着 A，在等 B", "A をロック中、B を待つ"], bwa: ["拿着 B，在等 A", "B をロック中、A を待つ"], wa: ["在等 A，手里没有锁", "A を待つ（ロックなし）"], back: ["已回滚，锁放开了", "ロールバック済み"], ok: ["已提交，锁放开了", "コミット済み"] };
    const view = ([aH, aW, bH, bW, t1, t2, , ring]) => {
      const cell = (t, none) => t ? `<span class="lab-cell lab-${cls[t]}">${t}</span>` : `<span class="lab-cell lab-0">${none}</span>`, no = L(["没有", "なし"]);
      const box = (n, h, q) => `<div style="flex:1 1 45%;border:1.5px solid var(--cds-chart-axis);border-radius:6px;padding:8px 10px"><b>${L(["数据", "データ"])} ${n}</b><div style="display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;margin-top:6px"><span>${L(["锁住它的", "ロック中"])}</span>${cell(h, no)}<span>${L(["在等它的", "待っている"])}</span>${cell(q, no)}</div></div>`;
      const st = (t, k) => `<div style="display:flex;gap:10px;align-items:center;margin-top:8px"><span class="lab-cell lab-${cls[t]}">${t}</span><span>${L(S[k])}</span></div>`;
      return `<div style="display:flex;flex-wrap:wrap;gap:8px">${box("A", aH, aW)}${box("B", bH, bW)}</div>${st("T1", t1)}${st("T2", t2)}<p style="margin:10px 0 0">${ring ? `<b>T1 → B → T2 → A → T1</b>` : L(["没有形成环", "輪はできていない"])}</p>`;
    };
    const list = same ? [
      ["", "", "", "", "idle", "idle", ["两个事务都要用 A 和 B。这次 T1、T2 都按先 A 后 B 的顺序拿锁。", "どちらも A と B を使います。今回は T1 も T2 も A → B の順にロックします。"]],
      ["T1", "", "", "", "a", "idle", ["T1 先锁住 A。", "T1 が A をロックします。"]],
      ["T1", "T2", "", "", "a", "wa", ["T2 也得先拿 A，拿不到，只能等。关键在这里：它手里什么锁都没有，不会挡住 T1。", "T2 もまず A が必要ですが、空いていないので待ちます。大事なのは、T2 が何もロックしておらず、T1 の邪魔をしない点です。"]],
      ["T1", "T2", "T1", "", "ab", "wa", ["B 没人用，T1 顺利拿到。", "B は誰も使っていないので、T1 はすぐにロックできます。"]],
      ["", "T2", "", "", "ok", "wa", ["T1 做完并提交，把 A 和 B 都放开。", "T1 は処理を終えてコミット (commit) し、A と B のロックを外します。"]],
      ["T2", "", "", "", "ok", "a", ["A 空出来了，轮到 T2 锁住 A。", "A が空いたので、T2 が A をロックします。"]],
      ["T2", "", "T2", "", "ok", "ab", ["接着拿到 B，T2 也能做完。<strong>大家按同一个顺序拿锁，只会排队，不会互相卡死。</strong>", "続けて B もロックでき、T2 も最後まで進めます。<strong>全員が同じ順序でロックすれば、順番待ちはあっても、互いに止まることはありません。</strong>"]]
    ] : [
      ["", "", "", "", "idle", "idle", ["两个事务都要用 A 和 B。T1 打算先锁 A，T2 打算先锁 B。", "どちらも A と B を使います。T1 は A から、T2 は B からロックします。"]],
      ["T1", "", "", "", "a", "idle", ["T1 锁住 A。", "T1 が A をロックします。"]],
      ["T1", "", "T2", "", "a", "b", ["T2 锁住 B。到这里两边都很顺利。", "T2 が B をロックします。ここまではどちらも順調です。"]],
      ["T1", "", "T2", "T1", "awb", "b", ["T1 接下来要 B，但 B 在 T2 手里，只能等。A 它不会放开。", "T1 は次に B が必要ですが、T2 がロック中なので待ちます。A は持ったままです。"]],
      ["T1", "T2", "T2", "T1", "awb", "bwa", ["T2 接下来要 A，A 又在 T1 手里，也只能等。顺着箭头走一圈回到了自己，这就是死锁（デッドロック, deadlock），再等多久都不会动。", "T2 は次に A が必要ですが、T1 がロック中なので待ちます。矢印をたどると一周して元に戻ります。これがデッドロック (deadlock) で、いくら待っても進みません。"], 1],
      ["T1", "", "", "T1", "awb", "back", ["数据库发现了这个环，挑 T2 回滚：它做过的修改撤销，B 也放开。环断了。", "データベースが輪を見つけ、T2 を選んでロールバック (rollback) します。T2 の変更は取り消され、B のロックも外れて、輪が切れます。"]],
      ["T1", "", "T1", "", "ab", "back", ["T1 拿到 B，可以做完了。T2 之后从头再来。接着把上面的顺序换成「先 A 后 B」，看看环还会不会出现。", "T1 が B をロックでき、最後まで進めます。T2 は後でやり直します。続いて上の順序を「A → B」に変え、輪ができるかを確かめてください。"]]];
    return list.map(x => ({ view: view(x), say: x[6] }));
  }
});
LAB.tune("04-2-recovery", {
  title: ["移动检查点和故障，看每个事务要怎么处理", "チェックポイントと障害の時刻を動かして、処理の違いを見る"],
  lead: ["先把故障时刻拖到最右边，看 T4、T5 怎么变。再把检查点拖到最左边，看 T1。", "まず障害の時刻を右端まで動かし、T4 と T5 の変化を見てください。次にチェックポイントを左端へ動かし、T1 を見ます。"],
  inputs: [
    { key: "c", label: ["检查点（チェックポイント, checkpoint）", "チェックポイント (checkpoint)"], min: 2, max: 14, value: 12, show: v => [`时刻 ${v}`, `時刻 ${v}`] },
    { key: "f", label: ["故障发生", "障害発生"], min: 15, max: 30, value: 25, show: v => [`时刻 ${v}`, `時刻 ${v}`] }],
  // 开始和提交的时刻照正文的图；提交都放在 .5，不会和滑块的整数撞在一起
  tx: [["T1", 1.5, 8.5], ["T2", 5, 17.5], ["T3", 14.5, 21.5], ["T4", 7, 26.5], ["T5", 18.5, 28.5]],
  kind3: ([, a, e], c, f) => a >= f ? "none" : e > f ? "back" : e > c ? "fwd" : "skip",
  view({ c, f }, L) {
    const pc = v => v / 31 * 100, K = { none: [0, ["还没开始", "開始前"]], skip: [0, ["不用处理", "処理不要"]], fwd: [1, ["前滚", "ロールフォワード"]], back: [2, ["回滚", "ロールバック"]] };
    const v = (x, solid) => `<span style="position:absolute;left:${pc(x)}%;top:-5px;bottom:-5px;border-left:2px ${solid ? "solid" : "dashed"} var(--cds-text-primary)"></span>`;
    const g = "display:grid;grid-template-columns:26px minmax(0,1fr) 104px;gap:8px;align-items:center";
    // 标签可以伸到右边的结果栏上方，位置按中间那一栏（总宽减去两侧 146px）算
    const head = (x, t, b) => `<div style="position:relative;height:20px;font-size:13px"><span style="position:absolute;white-space:nowrap;line-height:20px;padding-left:5px;border-left:2px ${b} var(--cds-text-primary);left:calc(34px + (100% - 146px) * ${x / 31})">${t}</span></div>`;
    return head(c, L(["检查点", "チェックポイント"]), "dashed") + head(f, L(["故障", "障害"]), "solid") + this.tx.map(t => {
      const [n, a, e] = t, k = this.kind3(t, c, f), end = Math.min(e, f);
      return `<div style="${g};min-height:42px"><b>${n}</b><span style="position:relative;height:18px">${k === "none" ? "" : `<span class="lab-${K[k][0]}" style="position:absolute;left:${pc(a)}%;width:${pc(end - a)}%;top:0;bottom:0;border-width:1.5px;border-style:${k === "fwd" ? "solid" : "dashed"};border-radius:4px;${K[k][0] ? "" : "border-color:var(--cds-chart-axis)"}"></span>${e < f ? `<span style="position:absolute;left:${pc(e)}%;top:3px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--cds-text-primary)"></span>` : ""}`}${v(c)}${v(f, 1)}</span><span class="lab-cell lab-${K[k][0]}" style="font-size:11.5px;height:32px;padding:0;white-space:nowrap">${L(K[k][1])}</span></div>`;
    }).join("") + `<p style="margin:8px 0 0;font-size:13px">${L(["● = 提交（コミット, commit）", "● = コミット (commit)"])}</p>`;
  },
  say({ c, f }) {
    const by = k => this.tx.filter(t => this.kind3(t, c, f) === k).map(t => t[0]), F = by("fwd"), B = by("back"), j = (a, s) => a.join(s);
    const zh = `前滚（ロールフォワード, roll forward）：${j(F, "、") || "没有"}。回滚（ロールバック, rollback）：${j(B, "、") || "没有"}。<br>`, ja = `ロールフォワード (roll forward)：${j(F, "・") || "なし"}。ロールバック (rollback)：${j(B, "・") || "なし"}。<br>`;
    const t = F.includes("T1") ? ["检查点比 T1 的提交还早，存档时 T1 的修改没存全，所以 T1 也要重做。", "チェックポイントが T1 のコミットより前なので、T1 の変更はまだ全部は書き込まれていません。T1 もやり直しが必要です。"]
      : !B.length ? ["故障前全都提交了，所以没有要撤销的。<strong>提交了就重做，没提交就撤销，和什么时候开始无关。</strong>", "障害の前にすべてコミットしたので、取り消すものはありません。<strong>コミット済みならやり直し、未コミットなら取り消し。いつ始まったかは関係ありません。</strong>"]
      : ["T1 在检查点前就提交了，修改已经写进磁盘。其余的只看一件事：故障前有没有走到 ●。", "T1 はチェックポイントより前にコミットし、書込みも済んでいます。残りは、障害の前に ● まで進んだかどうかだけを見ます。"];
    return [zh + t[0], ja + t[1]];
  }
});
LAB.steps("04-2-merge", {
  title: ["只比两段的开头，看怎么合成一段", "先頭どうしだけを比べて、1つにまとめる"],
  lead: ["用正文例子里最后一次合并的两段。先想想该拿哪个，再点「下一步」。", "マージソート (merge sort) の最後の併合です。次にどちらを取るかを考えてから「次へ」を押してください。"],
  steps(s, L) {
    const a = [1, 3, 5, 8], b = [2, 4, 7, 9], c = [], out = []; let i = 0, j = 0, n = 0;
    const row = (name, arr, k, cls) => `<p style="margin:0 0 4px">${name}</p><div class="lab-cells" style="margin-bottom:10px">${arr.map((v, x) => `<span class="lab-cell lab-${x < k ? 0 : cls}"${x === k ? ' style="outline:2px solid var(--cds-text-primary);outline-offset:-4px"' : ""}>${x < k ? "·" : v}</span>`).join("")}</div>`;
    const snap = say => out.push({ say, view: row(L(["左段（粗框 = 现在的开头）", "左（太枠 = 今の先頭）"]), a, i, 1) + row(L(["右段", "右"]), b, j, 2) + `<p style="margin:0 0 4px">${L(["结果", "結果"])}</p><div class="lab-cells">${Array.from({ length: 8 }, (_, x) => c[x] ? `<span class="lab-cell lab-${c[x][1]}">${c[x][0]}</span>` : `<span class="lab-cell lab-0">·</span>`).join("")}</div>` });
    snap(["左右两段各自都排好了，所以整体最小的数，一定是两个开头里的一个。", "左右はそれぞれ整列済みです。だから全体の最小値は、必ずどちらかの先頭にあります。"]);
    while (i < 4 && j < 4) {
      const x = a[i], y = b[j], l = x <= y; n++;
      if (l) { c.push([x, 1]); i++; } else { c.push([y, 2]); j++; }
      snap([`第 ${n} 次比较：${x} 和 ${y}，${l ? x : y} 小，从${l ? "左" : "右"}段拿走。${i === 4 ? "左段空了。" : ""}`, `比較 ${n} 回目：${x} と ${y} では ${l ? x : y} が小さいので、${l ? "左" : "右"}から取ります。${i === 4 ? "左は空になりました。" : ""}`]);
    }
    const rest = b.slice(j); while (j < 4) c.push([b[j++], 2]);
    snap([`右段剩下的 ${rest.join("、")} 不用再比，直接接到后面。<strong>合 8 个数只比了 ${n} 次</strong>，因为每次只看两个开头。`, `右に残った ${rest.join("、")} は、比べずにそのまま後ろにつなげます。先頭どうししか見ないので、<strong>8個をまとめるのに比較は ${n} 回</strong>で済みました。`]);
    return out;
  }
});
