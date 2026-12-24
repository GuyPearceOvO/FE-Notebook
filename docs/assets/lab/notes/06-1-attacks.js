LAB.choose("06-1-first-step", {
  title: ["中毒了，先做哪一步", "感染したら、最初に何をするか"],
  lead: ["每种做法都点开看看，比较一下病毒和证据各会怎样。", "それぞれ押してみて、ウイルスと証拠がどうなるかを比べてください。"],
  rounds: [{
    ask: ["公司电脑连着内网，屏幕上突然弹出「文件已加密，付款解锁」。这时你先……", "社内ネットワークにつながった PC に、突然「ファイルを暗号化した。解除してほしければ支払え」と表示されました。最初にすることは……"],
    options: [
      { t: ["拔网线，关掉 Wi-Fi", "LAN ケーブルを抜き、Wi-Fi を切る"], r: ["病毒传不到别的电脑，这台机器上的痕迹也还在。接着报告管理员。<strong>这就是该先做的一步。</strong>", "ほかの PC へ広がらず、この PC に残った手掛かりも消えません。続いて管理者に報告します。<strong>最初にすべきことはこれです。</strong>"] },
      { t: ["马上关机", "すぐに電源を切る"], r: ["传播是停了，但内存里的内容一断电就没了，之后很难查清病毒怎么进来的。", "広がりは止まりますが、メモリの内容は電源を切ると消えるため、侵入経路を調べにくくなります。"] },
      { t: ["自己把可疑文件删掉", "怪しいファイルを自分で消す"], r: ["网还连着，病毒可能正在往别的电脑传。删掉的文件又恰好是调查要用的证据。", "ネットワークにつながったままなので、ほかの PC へ広がるおそれがあります。消したファイルは調査に必要な証拠でもあります。"] },
      { t: ["先写邮件报告管理员", "まず管理者にメールで報告する"], r: ["报告是对的，但写邮件这几分钟里网还连着。先断网，再报告。", "報告は必要ですが、メールを書いている間もネットワークにつながっています。切り離しが先、報告はその次です。"] }]
  }]
});
LAB.tune("06-1-sqli", {
  title: ["换输入和写法，看 SQL 变成什么样", "入力と書き方を変えて、SQL がどう変わるかを見る"],
  lead: ["现在是攻击者的输入。先看橙色部分跑到了哪里，再把写法换成占位符比一比。", "今は攻撃者の入力です。オレンジの部分がどこに入ったかを見てから、書き方をプレースホルダに変えて比べてください。"],
  inputs: [
    { key: "who", label: ["登录框里填", "ログイン欄の入力"], value: "atk", options: [["ok", ["本人，密码正确", "本人（正しいパスワード）"]], ["ng", ["本人，密码打错", "本人（パスワードの打ち間違い）"]], ["atk", ["攻击者的输入", "攻撃者の入力"]]] },
    { key: "how", label: ["程序的写法", "プログラムの書き方"], value: "cat", options: [["cat", ["直接拼接", "そのまま連結"]], ["ph", ["占位符（プレースホルダ, placeholder）", "プレースホルダ (placeholder)"]]] }],
  view({ who, how }, L) {
    const id = who === "atk" ? "' OR '1'='1' --" : "taro", pw = { ok: "Kx7#pQ", ng: "Kx7#pO", atk: "abc" }[who], hit = who === "ok" || (who === "atk" && how === "cat");
    const m = (c, t) => `<span class="lab-${c}" style="border-width:1.5px;${c ? "border-style:solid;" : ""}border-radius:4px;padding:1px 4px;-webkit-box-decoration-break:clone;box-decoration-break:clone">${t}</span>`;
    const box = h => `<p style="font-family:ui-monospace,Consolas,monospace;line-height:2;overflow-wrap:anywhere">${h}</p>`, cap = t => `<p><strong>${L(t)}</strong></p>`;
    const sql = how === "ph" ? "SELECT * FROM users WHERE id=? AND pw=?"
      : `SELECT * FROM users WHERE id='${m(2, id)}` + (who === "atk" ? m(0, `' AND pw='${pw}'`) : `' AND pw='${m(2, pw)}'`);
    return cap(["数据库收到的 SQL（橙色 = 输入的内容）", "データベースに届く SQL（オレンジ = 入力した内容）"]) + box(sql)
      + (how === "ph" ? cap(["另外送来的数据", "別に届くデータ"]) + box(`id → ${m(2, id)}<br>pw → ${m(2, pw)}`) : who === "atk" ? `<p>${L(["虚线框里的部分成了注释，不会执行。", "点線の部分はコメントになり、実行されません。"])}</p>` : "")
      + `<div class="lab-cells"><span class="lab-cell lab-${hit ? 1 : 0}">${L(hit ? ["结果：登录成功", "結果：ログイン成功"] : ["结果：登录失败", "結果：ログイン失敗"])}</span></div>`;
  },
  say({ who, how }) {
    if (who === "ok") return ["ID 和密码都对得上，正常登录。两种写法结果一样，所以平时看不出哪种有漏洞。", "ID もパスワードも一致し、普通にログインできます。どちらの書き方でも同じ結果なので、ふだんは脆弱性に気付けません。"];
    if (who === "ng") return ["密码对不上，登录失败。两种写法都一样。", "パスワードが一致せず、ログインできません。どちらの書き方でも同じです。"];
    return how === "cat"
      ? ["第一个单引号提前结束了 id，后面的 <code>OR '1'='1'</code> 就成了命令的一部分。它永远成立，查密码的部分又被注释掉，<strong>不用密码也能登录</strong>。", "最初の引用符で id が閉じ、続く <code>OR '1'='1'</code> が命令の一部になりました。この条件は常に真で、パスワードの確認もコメントになるため、<strong>パスワードなしでログインできます</strong>。"]
      : ["SQL 的形状早就定好了，整串输入只当成一个 ID 去找。没有人叫这个名字，登录失败。<strong>输入始终是数据，变不成命令。</strong>", "SQL の形は先に決まっていて、入力は丸ごと一つの ID として探されます。そんな ID はないので失敗します。<strong>入力はデータのままで、命令にはなりません。</strong>"];
  }
});
LAB.steps("06-1-list-insert", {
  title: ["换插入顺序，看链表会不会断", "追加の順番を変えて、リストが切れるかを見る"],
  lead: ["要把 C 插到 B 后面，也就是 p = B、q = C。先按 ①→② 走完，再换成 ②→① 走一遍。", "B の後ろに C を追加します。p = B、q = C です。まず ①→② で最後まで進め、次に ②→① でも進めてください。"],
  inputs: [{ key: "o", label: ["顺序", "順番"], value: 0, options: [[0, "①→②"], [1, "②→①"]] }],
  steps({ o }, L) {
    const X = { A: [8, 30], B: [118, 30], D: [262, 30], C: [190, 118] }, W = 66, H = 34;
    const T = (x, y, t, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" fill="var(--cds-text-primary)">${t}</text>`;
    const path = { AB: "M74 47H114", BD: "M184 47H258", BC: "M166 64L200 114", CD: "M246 118L280 68", CC: "M256 126C300 112 300 160 260 146" };
    const snap = (links, hot, gone, walk, say) => {
      const lost = !walk.includes("D");
      const arrow = (k, old) => `<path d="${path[k]}" fill="none" stroke="var(${k === hot ? "--cds-chart-categorical-2" : "--cds-text-primary"})" stroke-width="${k === hot ? 3 : 1.5}" ${old ? 'stroke-dasharray="4 4" opacity=".55"' : `marker-end="url(#lab-06-1-${k === hot ? "h" : "a"})"`}/>`;
      const mk = (id, c) => `<marker id="lab-06-1-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(${c})"/></marker>`;
      const node = k => { const [x, y] = X[k], c = k === "C" ? 3 : 1, off = k === "D" && lost; return `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="5" fill="var(--cds-chart-categorical-${c})" fill-opacity="${off ? 0 : .15}" stroke="var(--cds-chart-${off ? "axis" : "categorical-" + c})" stroke-width="1.5" ${off ? 'stroke-dasharray="4 4"' : ""}/>` + T(x + W / 2, y + 22, `<tspan font-weight="700">${k}</tspan>`); };
      const svg = `<svg viewBox="0 0 336 178" style="max-width:470px" role="img" aria-label="${links.map(k => k[0] + "→" + k[1]).join(", ")}"><defs>${mk("a", "--cds-text-primary")}${mk("h", "--cds-chart-categorical-2")}</defs>${T(151, 20, "p")}${T(223, 172, "q")}${lost ? T(295, 20, L(["找不到了", "行方不明"])) : ""}${"ABDC".split("").map(node).join("")}${gone ? arrow(gone, 1) : ""}${links.map(k => arrow(k)).join("")}</svg>`;
      return { say, view: svg + `<p style="margin-top:8px">${L(["从 listHead 一个个走下去，会经过", "listHead から順にたどると"])}</p><div class="lab-cells">${walk.split("").map(k => `<span class="lab-cell lab-${k === "C" ? 3 : k === "…" ? 0 : 1}">${k}</span>`).join("")}</div>` };
    };
    const start = snap(["AB", "BD"], "", "", "ABD", ["C 刚做好，它的 next 还是未定義。现在的链表是 A、B、D。", "C は作ったばかりで、next は未定義です。今のリストは A・B・D です。"]);
    return o ? [start,
      snap(["AB", "BC"], "BC", "BD", "ABC", ["先做 ② <code>p.next ← q</code>：B 改指 C。原来只有 B 知道 D 在哪，现在<strong>没有人指向 D 了</strong>。", "先に ② <code>p.next ← q</code>：B の指す先が C に変わります。D の場所を知っていたのは B だけなので、<strong>D を指すものがなくなりました</strong>。"]),
      snap(["AB", "BC", "CC"], "CC", "", "ABCCC…", ["再做 ① <code>q.next ← p.next</code>：可 p.next 已经是 C，<strong>C 就指向了自己</strong>。往下走会一直绕在 C，D 也找不回来。", "次に ① <code>q.next ← p.next</code>：p.next はもう C なので、<strong>C が自分自身を指します</strong>。たどると C から抜け出せず、D も取り戻せません。"])]
      : [start,
      snap(["AB", "BD", "CD"], "CD", "", "ABD", ["① <code>q.next ← p.next</code>：C 抄下 B 的 next，也指向 D。B 还没动，链表照旧。", "① <code>q.next ← p.next</code>：C が B の next を写し、同じ D を指します。B はまだ変わらず、リストは元のままです。"]),
      snap(["AB", "BC", "CD"], "BC", "BD", "ABCD", ["② <code>p.next ← q</code>：B 改指 C，C 就接进来了。D 的位置已经记在 C 里，<strong>所以旧箭头断开也没关系</strong>。", "② <code>p.next ← q</code>：B の指す先を C に変えると、C がつながります。D の場所は C が覚えているので、<strong>元の矢印が切れても困りません</strong>。"])];
  }
});
