LAB.tune("06-2-key-count", {
  title: ["拖人数，看要准备多少把钥匙", "人数を動かして、必要な鍵の数を見る"],
  lead: ["先从 100 人拖到 5 人，再拖到 2 人，看哪种钥匙更多。", "まず 100 人から 5 人へ、次に 2 人へ動かして、どちらの鍵が多いかを見てください。"],
  inputs: [{ key: "n", label: ["互相通信的人数 n", "互いに通信する人数 n"], min: 2, max: 100, value: 100, show: v => v + " 人" }],
  view({ n }, L) {
    const a = n * (n - 1) / 2, b = 2 * n, top = Math.max(a, b), bar = (t, v, c) => `<div class="lab-bar"><span>${t}</span><i class="lab-${c}" style="width:${v / top * 100}%"></i><b>${v.toLocaleString("en")} ${L(["把", "個"])}</b></div>`;
    return bar("共通鍵暗号", a, 2) + bar("公開鍵暗号", b, 1);
  },
  say({ n }) {
    const a = n * (n - 1) / 2, b = 2 * n, f = z => z.toLocaleString("en"), c = `共通鍵暗号 ${n}×${n - 1}÷2 = <strong>${f(a)}</strong><br>公開鍵暗号 2×${n} = <strong>${b}</strong><br>`;
    return n < 5 ? [c + "人很少时，共通鍵暗号反而更少。", c + "人数がごく少ないうちは、共通鍵暗号のほうが少なく済みます。"]
      : n === 5 ? [c + "5 人时正好一样多。再多一个人，共通鍵暗号就超过去了。", c + "5 人でちょうど同じ数です。もう 1 人増えると、共通鍵暗号のほうが多くなります。"]
      : [c + `再来 1 个人，共通鍵暗号要多 ${n} 把（和每个人各配一把），公開鍵暗号只多 2 把。<strong>人越多差得越远。</strong>`, c + `もう 1 人増えると、共通鍵暗号では ${n} 個（全員と 1 個ずつ）増えますが、公開鍵暗号なら 2 個（1 組）だけです。<strong>人数が増えるほど差が開きます。</strong>`];
  }
});
LAB.steps("06-2-signature", {
  title: ["换一种情况，看签名对不对得上", "状況を変えて、署名の検証結果を見る"],
  lead: ["先走完「没人动过」，再换另外两种，看最后 A 和 B 还一不一样。", "まず「何も起きない」を最後まで進め、次にほかの 2 つに変えて、A と B が一致するかを見てください。"],
  inputs: [{ key: "c", label: ["中途发生了什么", "途中で起きること"], value: "ok", options: [["ok", ["没人动过", "何も起きない"]], ["mod", ["金额被改", "金額が改ざんされる"]], ["fake", ["别人冒充", "他人がなりすます"]]] }],
  steps({ c }, L) {
    const M = "PAY 100,000 YEN", M2 = c === "mod" ? "PAY 900,000 YEN" : M, H = "7d73", HB = c === "mod" ? "57f5" : H, HA = c === "fake" ? "????" : H, fake = c === "fake", same = HA === HB;
    const cell = (k, t) => `<span class="lab-cell lab-${k}">${t}</span>`, hv = "ハッシュ値";
    const P = m => cell(1, "平文 " + m), S = cell(2, L(fake ? ["署名（冒充者的）", "署名（なりすまし犯）"] : "署名"));
    const rows = [[L(fake ? ["冒充者这边", "なりすまし犯の側"] : ["发件人这边", "送信者の側"]), []], [L(["网上传的", "ネットワーク上"]), []], [L(["收件人这边", "受信者の側"]), []]], out = [];
    const snap = (i, html, say) => { rows[i][1].push(html); out.push({ say, view: rows.map(([t, x]) => `<p style="margin-bottom:4px"><strong>${t}</strong></p><div class="lab-cells" style="margin-bottom:12px">${x.join("") || cell(0, "—")}</div>`).join("") }); };
    snap(0, P(M), fake ? ["冒充者写了一份付款指示，想装成是发件人写的。", "なりすまし犯が支払の指示を書き、送信者が書いたように見せかけようとします。"] : ["发件人写好一份付款指示。这就是平文。", "送信者が支払の指示を書きました。これが平文です。"]);
    snap(0, cell(3, `${hv} ${H}`), ["用ハッシュ関数 (hash function) 把平文算成短短的「指纹」。这里只写前 4 位。", "平文をハッシュ関数 (hash function) に入れ、短い「指紋」を求めます。ここでは先頭の 4 けただけを示します。"]);
    snap(0, S, fake ? ["签名要用发件人的秘密鍵，可冒充者没有。<strong>只好用自己的秘密鍵</strong>加密ハッシュ値。", "署名には送信者の秘密鍵が必要ですが、なりすまし犯は持っていません。<strong>しかたなく自分の秘密鍵</strong>でハッシュ値を暗号化します。"] : ["用<strong>发件人的秘密鍵</strong>加密ハッシュ値，得到署名。这把钥匙只有发件人有。", "<strong>送信者の秘密鍵</strong>でハッシュ値を暗号化すると、署名になります。この鍵を持つのは送信者だけです。"]);
    snap(1, P(M2) + S, c === "mod" ? ["平文和署名一起发出。中途有人把 100,000 <strong>改成 900,000</strong>，但做不出新的署名，只能留着旧的。", "平文と署名を一緒に送ります。途中で 100,000 が <strong>900,000 に書き換えられました</strong>。新しい署名は作れないので、元の署名のままです。"] : ["平文和署名一起发出。平文没有加密，中途谁都看得到。", "平文と署名を一緒に送ります。平文は暗号化していないので、途中で誰でも読めます。"]);
    snap(2, cell(3, `A ${HA}`), fake ? ["收件人用<strong>发件人的公開鍵</strong>解署名。署名是用别的秘密鍵做的，钥匙不成对，解不出正确的ハッシュ値。", "受信者は<strong>送信者の公開鍵</strong>で署名を復号します。署名は別の秘密鍵で作られていて鍵が対にならず、正しいハッシュ値は出てきません。"] : ["收件人用<strong>发件人的公開鍵</strong>解开署名，得到ハッシュ値 A。这是发件人当时算的。", "受信者は<strong>送信者の公開鍵</strong>で署名を復号し、ハッシュ値 A を得ます。送信者が計算した値です。"]);
    snap(2, cell(3, `B ${HB}`), c === "mod" ? ["收件人把收到的平文自己算一次，得到 B。金额变了，<strong>算出来的值也完全变了</strong>。", "受信者は受け取った平文から自分でも計算し、B を得ます。金額が変わったので、<strong>値もまったく別のもの</strong>になりました。"] : ["收件人把收到的平文自己算一次，得到ハッシュ値 B。", "受信者は受け取った平文から自分でも計算し、ハッシュ値 B を得ます。"]);
    snap(2, cell(same ? 3 : 0, same ? "A = B 一致" : "A ≠ B 不一致"), {
      ok: ["A 和 B 一样，验证成功。<strong>确实是发件人发的，中途也没被改过。</strong>", "A と B が同じなので、検証は成功です。<strong>確かに送信者が送ったもので、途中で改ざんされていません。</strong>"],
      mod: ["A 和 B 不一样，验证失败。<strong>正文只改一个数字也会被发现。</strong>", "A と B が違うので、検証は失敗です。<strong>数字を 1 つ変えただけでも見つかります。</strong>"],
      fake: ["对不上，验证失败。<strong>没有发件人的秘密鍵，就做不出能通过验证的署名。</strong>", "一致しないので、検証は失敗です。<strong>送信者の秘密鍵がなければ、検証に通る署名は作れません。</strong>"] }[c]);
    return out;
  }
});
LAB.tune("06-2-threshold", {
  title: ["拖合格线，看两种错误怎么变", "合格ラインを動かして、2 種類の誤りを見る"],
  lead: ["本人和别人各刷了 10 次指纹，数字是相似度（示例数据）。先把合格线拖到 80，再拖到 55。", "本人と他人が 10 回ずつ指紋をかざしました。数字は類似度で、説明用の例です。合格ラインをまず 80 へ、次に 55 へ動かしてください。"],
  inputs: [{ key: "t", label: ["合格线（閾値, threshold）", "合格ライン（閾値, threshold）"], min: 0, max: 100, step: 5, value: 70, show: v => [v + " 分以上放行", v + " 点以上で受入れ"] }],
  view({ t }, L) {
    const me = [58, 66, 72, 76, 81, 84, 88, 91, 95, 98], ot = [12, 20, 27, 33, 41, 48, 55, 63, 69, 78];
    const row = (n, a, c) => `<p style="margin-bottom:4px"><strong>${L(n)}</strong></p><div class="lab-cells" style="margin-bottom:12px">${a.map(v => v >= t ? `<span class="lab-cell lab-${c}">${v}</span>` : `<span class="lab-cell lab-0">×${v}</span>`).join("")}</div>`;
    const bar = (n, v, c) => `<div class="lab-bar"><span>${n}</span><i class="lab-${c}" style="width:${v}%"></i><b>${v}%</b></div>`;
    return `<p>${L(["实线 = 放行，虚线和 × = 拒绝", "実線 = 受入れ、点線と × = 拒否"])}</p>` + row(["本人的 10 次", "本人の 10 回"], me, 3) + row(["别人的 10 次", "他人の 10 回"], ot, 2)
      + bar("本人拒否率<br>FRR", me.filter(v => v < t).length * 10, 3) + bar("他人受入率<br>FAR", ot.filter(v => v >= t).length * 10, 2);
  },
  say({ t }) {
    if (t === 0) return ["谁来都放行。本人不会被拒，但别人也全进来了。", "誰でも通します。本人は拒否されませんが、他人も全員入れてしまいます。"];
    if (t === 100) return ["谁来都拒绝。别人进不来，本人也进不去，等于没法用。", "誰も通しません。他人は入れませんが、本人も入れず、使いものになりません。"];
    if (t >= 80) return ["别人一个都进不来了，本人却常被拒。安全要求高的地方会往这边调。", "他人は 1 人も入れませんが、本人がよく拒否されます。高い安全性が必要な場所では、こちらに寄せます。"];
    if (t <= 55) return ["本人一次都没被拒，别人却混进来不少。方便了，但不安全。", "本人は 1 回も拒否されませんが、他人がかなり紛れ込みます。便利な代わりに安全ではありません。"];
    return ["58〜78 分这一段，本人和别人混在一起。<strong>线画在哪里都会错一些：一边少了，另一边就多。</strong>", "58〜78 点には本人と他人が混ざっています。<strong>どこに線を引いても誤りは残り、片方を減らすともう片方が増えます。</strong>"];
  }
});
LAB.custom("06-2-stack-queue", {
  title: ["同样放、同样取，看出来的顺序", "同じように入れて取り出し、出てくる順番を見る"],
  lead: ["A、B、C 已经放好了。先连取三次，再重来，试试取一个、放一个。", "A・B・C はもう入っています。まず 3 回続けて取り出し、次に最初からやり直して、取り出しと追加を交互に試してください。"],
  mount(el, L) {
    const cap = 5, all = "ABCDEFGH"; let n, st, qu, so, qo;
    el.innerHTML = `<div class="lab-row"><button type="button"></button><button type="button">${L(["两边各取出一个", "両方から 1 つ取り出す"])}</button><button type="button">${L(["重来", "最初から"])}</button></div><div></div><div class="lab-say" aria-live="polite" style="margin-bottom:0"></div>`;
    const [row, view, say] = el.children, [put, take, again] = row.children;
    const cells = (a, c, size) => `<div class="lab-cells" style="margin-bottom:8px">${Array.from({ length: size }, (_, i) => `<span class="lab-cell lab-${a[i] ? c : 0}">${a[i] || "·"}</span>`).join("")}</div>`;
    const part = (h, note, a, c, out) => `<p style="margin-bottom:2px"><strong>${h}</strong></p><p style="margin-bottom:4px;font-size:14px">${L(note)}</p>${cells(a, c, cap)}<p style="margin-bottom:14px">${L(["取出的顺序", "取り出した順番"])}：<strong>${out.join(" → ") || "—"}</strong></p>`;
    const show = msg => {
      const at = el.getRootNode().activeElement;
      view.innerHTML = part("スタック (stack)", ["右边是顶，只在右边放和取", "右端が一番上。出し入れは右端だけ"], st, 1, so) + part("キュー (queue)", ["左边是队头，从左边取、右边放", "左端が先頭。左から取り出し、右に入れる"], qu, 2, qo);
      say.innerHTML = L(msg); put.textContent = L(["两边都放入 ", "両方に入れる："]) + (all[n] || "—");
      put.disabled = n >= all.length || st.length >= cap; take.disabled = !st.length;
      if (at && row.contains(at) && at.disabled) [take, put].find(b => !b.disabled).focus({ preventScroll: true });
    };
    const reset = () => { n = 3; st = [..."ABC"]; qu = [..."ABC"]; so = []; qo = []; };
    put.onclick = () => { const x = all[n++]; st.push(x); qu.push(x); show([`${x} 放进来了。スタック放在顶上，キュー排到队尾，现在看起来一样。`, `${x} を入れました。スタックでは一番上、キューでは末尾です。入れただけでは同じに見えます。`]); };
    take.onclick = () => {
      const a = st.pop(), b = qu.shift(); so.push(a); qo.push(b);
      const f = !st.length;
      show([`スタック取出里面最晚放的 ${a}，キュー取出里面最早放的 ${b}。${f ? "<br>都取空了。<strong>キュー的取出顺序永远和放入顺序一样；スタック总是先出最晚放的。</strong>" : ""}`, `残っている中で、スタックからは一番後に入れた ${a}、キューからは一番先に入れた ${b} が出ました。${f ? "<br>どちらも空です。<strong>キューは必ず入れた順に出て、スタックは一番後に入れたものから出ます。</strong>" : ""}`]);
    };
    const first = ["按 A、B、C 的顺序放好了，两边内容一样。取一个看看。", "A・B・C の順に入れてあり、中身は同じです。1 つ取り出してみてください。"];
    again.onclick = () => { reset(); show(first); };
    reset(); show(first);
  }
});
