{ // 一行一个：左边名字，右边内容。c 是颜色编号，0 是空位
const row = (c, name, txt) => `<div class="lab-cell lab-${c}" style="height:auto;min-height:40px;margin:0 0 4px;padding:5px 10px;display:flex;justify-content:space-between;gap:12px"><span>${name}</span><span style="font-weight:400;text-align:right">${txt}</span></div>`;

LAB.tune("05-2-prefix", {
  title: ["挪动分界线，看子网变大变小", "境界線を動かして、サブネットの大きさを見る"],
  lead: ["先把前缀从 /26 拖到 /27，再拖到 /24，看主机位和可用台数怎么变。然后换个 IP，看它落在哪一块。", "まず /26 を /27 に、次に /24 に動かして、ホスト部と使える台数の変化を見ます。そのあと IP を変えて、どの範囲に入るかを見てください。"],
  inputs: [
    { key: "p", label: ["网络部的位数（/ 后面的数）", "ネットワーク部のビット数（/ の後の数）"], min: 24, max: 30, value: 26, show: v => "/" + v },
    { key: "d", label: ["IP 地址的第 4 段", "IP の第 4 オクテット"], min: 0, max: 255, value: 130, show: v => "192.168.1." + v }],
  view({ p, d }, L) {
    const size = 2 ** (32 - p), net = d - d % size, n = p - 24;
    const bits = (name, v, note = "") => `<p style="margin:8px 0 3px">${name}：<strong>${v}</strong>${note}</p><div class="lab-cells" style="flex-wrap:nowrap;max-width:360px">${v.toString(2).padStart(8, "0").split("").map((b, i) => `<span class="lab-cell lab-${i < n ? 1 : 2}" style="flex:1;min-width:0;padding:0;height:32px">${b}</span>`).join("")}</div>`;
    return `<p>${L([`第 4 段的 8 位：${n ? `左边 ${n} 位（蓝）是网络部，右边` : "全部"} ${8 - n} 位（橙）是主机部`, `第 4 オクテットの 8 ビット：${n ? `左の ${n} ビット（青）がネットワーク部、右の` : "全部の"} ${8 - n} ビット（オレンジ）がホスト部`])}</p>`
      + bits(L(["IP 地址", "IP アドレス"]), d) + bits(L(["子网掩码（サブネットマスク, subnet mask）", "サブネットマスク (subnet mask)"]), 256 - size) + bits(L(["网络地址（ネットワークアドレス, network address）", "ネットワークアドレス (network address)"]), net, L(["，主机部全 0", "、ホスト部は全 0"])) + bits(L(["广播地址（ブロードキャストアドレス, broadcast address）", "ブロードキャストアドレス (broadcast address)"]), net + size - 1, L(["，主机部全 1", "、ホスト部は全 1"]));
  },
  say({ p, d }) {
    const h = 32 - p, size = 2 ** h, net = d - d % size, end = net + size - 1, f = `2<sup>${h}</sup> − 2 = <strong>${size - 2}`;
    const zh = d === net ? `.${d} 正好是网络地址，不能分给机器。` : d === end ? `.${d} 正好是广播地址，不能分给机器。` : `能分给机器的是 .${net + 1}〜.${end - 1}。`;
    const ja = d === net ? `.${d} はネットワークアドレスなので、機器には割り当てられません。` : d === end ? `.${d} はブロードキャストアドレスなので、機器には割り当てられません。` : `機器に割り当てられるのは .${net + 1}〜.${end - 1} です。`;
    return [`可用主机数 ${f} 台</strong>。${zh}<br>${p === 30 ? "主机位只剩 2 位，4 个地址里能用的只有 2 个。" : "网络部每多 1 位，一个子网的地址数就少一半。"}`, `使えるホスト数は ${f} 台</strong>。${ja}<br>${p === 30 ? "ホスト部は 2 ビットだけで、4 個のうち使えるのは 2 個です。" : "ネットワーク部が 1 ビット増えるたびに、サブネット 1 つのアドレス数は半分になります。"}`];
  }
});

LAB.steps("05-2-napt", {
  title: ["跟着包走，看路由器怎么认出是谁的回信", "パケットを追って、ルータが返信の宛先を見分ける様子を見る"],
  lead: ["电脑和手机同时访问同一台服务器，而且碰巧都用 50001 端口。一步步看转换表里记了什么。", "パソコンとスマートフォンが同じサーバに同時にアクセスし、ポートも偶然同じ 50001 です。変換表に何が記録されるかを一歩ずつ見てください。"],
  steps(s, L) {
    const PC = "192.168.1.10:50001", PH = "192.168.1.11:50001", G = "198.51.100.7:", W = "203.0.113.5:80", name = { 1: ["电脑", "パソコン"], 2: ["手机", "スマートフォン"] };
    const cell = (c, t) => `<span class="lab-cell lab-${c}" style="height:auto;min-height:46px;text-align:center;font-size:14px">${t.replace(":", "<br>:")}</span>`;
    const snap = (c, where, from, to, rows, say) => ({
      say, view: `<p>${L(["现在的包：", "いまのパケット："])}<strong>${L(name[c])}${L(["的，", "の通信、"])}${L(where)}</strong></p>${row(c, L(["发件人", "送信元"]), from)}${row(c, L(["收件人", "宛先"]), to)}
        <p style="margin-top:12px">${L(["路由器的转换表", "ルータの変換表"])}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px"><span>${L(["家里（私有）", "内側 (private)"])}</span><span>${L(["外面（公网）", "外側 (global)"])}</span>${[[1, PC, G + 60001], [2, PH, G + 60002]].map(([k, a, b]) => k <= rows ? cell(k, a) + cell(k, b) : cell(0, L(["空", "なし"])) + cell(0, L(["空", "なし"]))).join("")}</div>`
    });
    const inn = ["在家里", "家の中"], ext = ["在互联网上", "インターネット上"];
    return [
      snap(1, inn, PC, W, 0, ["电脑发出一个包，发件人写的是私有地址。这个地址在互联网上不通用。", "パソコンがパケットを送ります。送信元はプライベートアドレスで、インターネットでは通用しません。"]),
      snap(1, ext, G + 60001, W, 1, ["路由器把发件人改成自己的公网 IP，端口改成 60001，并在表里记下这一对。", "ルータは送信元を自分のグローバル IP に、ポートを 60001 に書き換え、この組を表に記録します。"]),
      snap(2, inn, PH, W, 1, ["手机也发了一个包。端口碰巧也是 50001，和电脑一样。", "スマートフォンもパケットを送ります。ポートは偶然、パソコンと同じ 50001 です。"]),
      snap(2, ext, G + 60002, W, 2, ["公网 IP 还是同一个，但路由器给它另一个端口 60002，两边就不会混了。", "グローバル IP は同じですが、ルータは別のポート 60002 を割り当てます。これで混ざりません。"]),
      snap(1, ext, W, G + 60001, 2, ["服务器回信了。它只知道寄给 198.51.100.7 的 60001 端口，不知道后面是哪台设备。", "サーバから返信が来ます。サーバに分かるのは 198.51.100.7 のポート 60001 だけで、その先の機器は分かりません。"]),
      snap(1, inn, W, PC, 2, ["路由器用 60001 查表，查到是电脑，把收件人换回 192.168.1.10:50001。", "ルータは 60001 で表を引き、パソコン宛てだと分かるので、宛先を 192.168.1.10:50001 に戻します。"]),
      snap(2, ext, W, G + 60002, 2, ["给手机的回信也到了。收件人的 IP 和刚才一样，只有端口不同。", "スマートフォンへの返信も届きます。宛先の IP は先ほどと同じで、違うのはポートだけです。"]),
      snap(2, inn, W, PH, 2, ["查 60002，换回手机的地址。<br><strong>公网 IP 只有一个，靠端口号才分得清是谁的回信。只换 IP 的 NAT 做不到这一点。</strong>", "60002 で表を引き、スマートフォンのアドレスに戻します。<br><strong>グローバル IP は 1 つなので、見分ける手掛かりはポート番号です。IP だけを変換する NAT では、これができません。</strong>"])
    ];
  }
});

LAB.steps("05-2-dns", {
  title: ["问一个域名，看谁回答了什么", "ドメイン名を尋ねて、誰が何を答えるかを見る"],
  lead: ["先走一遍「第一次问」，再切到「刚问过」，比较少问了几台服务器。", "まず「初めて」で最後まで進め、次に「さっき尋ねた」に切り替えて、尋ねるサーバが何台減るかを比べてください。"],
  inputs: [{ key: "hit", label: ["这个名字", "この名前を"], value: 0, options: [[0, ["第一次问", "初めて尋ねる"]], [1, ["刚问过", "さっき尋ねた"]]] }],
  steps({ hit }, L) {
    const IP = "203.0.113.80", say = ["还没问到", "未問合せ"];
    // t：五台机器各自右边的字，空着就是还没轮到；now：这一步在说话的
    const snap = (t, now, text) => ({
      say: text, view: `<p>${L(["要查的名字：", "調べる名前："])}<strong>www.example.co.jp</strong></p>` + [["你的电脑", "自分の PC"], ["缓存服务器", "キャッシュサーバ"], ["ルートサーバ (root server)", "ルートサーバ (root server)"], ["jp 的服务器", "jp のサーバ"], ["example.co.jp 的服务器", "example.co.jp のサーバ"]]
        .map((n, i) => row(!t[i] ? 0 : t[i][0].includes(IP) ? 3 : now.includes(i) ? 1 : "", L(n), L(t[i] || say))).join("")
    });
    const ask = ["IP 是多少？", "IP は？"], work = ["替你去问", "代わりに問合せ中"], root = ["去问 jp", "jp へ"], jp = ["去问 example.co.jp", "example.co.jp へ"], ans = [IP, IP], keep = [`存着 ${IP}`, `控え ${IP}`];
    if (hit) return [
      snap([ask, keep], [0], ["① 电脑还是只问缓存服务器（キャッシュサーバ, cache server）。上次的答案它还存着。", "① PC が尋ねる相手は、今回もキャッシュサーバ (cache server) だけです。前回の答えが控えに残っています。"]),
      snap([ans, keep], [0, 1], ["缓存服务器直接回答，后面三台都不用问。<br><strong>有缓存时，又快，又不给上面的服务器添负担。</strong>存着的答案有期限，过期了要重新问。", "キャッシュサーバがすぐに答え、残りの 3 台には尋ねません。<br><strong>控えがあれば速く、上位のサーバの負担も減ります。</strong>控えには期限があり、切れたら尋ね直します。"])];
    return [
      snap([ask, work], [0, 1], ["① 电脑问缓存服务器（キャッシュサーバ, cache server）。它没有答案，接下来由它一层层去问。", "① PC がキャッシュサーバ (cache server) に尋ねます。答えを持っていないので、ここからはキャッシュサーバが順に尋ねます。"]),
      snap([ask, work, root], [1, 2], ["② 先问根。根不知道 IP，只告诉它 jp 归谁管。", "② まずルートに尋ねます。ルートは IP を知らず、jp の担当がどこかだけを教えます。"]),
      snap([ask, work, root, jp], [1, 3], ["③ 再问 jp。它也不知道 IP，只告诉它 example.co.jp 归谁管。", "③ 次に jp に尋ねます。ここも IP は知らず、example.co.jp の担当がどこかだけを教えます。"]),
      snap([ask, work, root, jp, ans], [1, 4], ["④ 最后问 example.co.jp 的権威 DNS サーバ (authoritative DNS server)。记录存在这里，终于拿到 IP。", "④ 最後に example.co.jp の権威 DNS サーバ (authoritative DNS server) に尋ねます。情報はここにあり、IP が分かりました。"]),
      snap([ans, keep, root, jp, ans], [0, 1], ["⑤ 缓存服务器把 IP 告诉电脑，自己也存一份。<br><strong>电脑从头到尾只问了一次，跑腿的都是缓存服务器。</strong>", "⑤ キャッシュサーバが IP を PC に伝え、自分でも控えを残します。<br><strong>PC が尋ねたのは 1 回だけで、順に尋ねて回ったのはキャッシュサーバです。</strong>"])
    ];
  }
});

LAB.steps("05-2-search", {
  title: ["一格格比，看 i 和 j 怎么动", "1 文字ずつ比べて、i と j の動きを見る"],
  lead: ["先用 ABC 走一遍，看不一样时 pat 怎么往右挪。再换成 ABD，看找不到时会怎样。", "まず ABC で進めて、不一致のとき pat がどう右へずれるかを見ます。次に ABD に変えて、見つからない場合を見てください。"],
  inputs: [{ key: "pat", label: ["要找的 pat", "探す pat"], value: "ABC", options: [["ABC"], ["CAB"], ["ABD"]] }],
  steps({ pat }, L) {
    const text = "ABABCAB", m = pat.length, last = text.length - m + 1, out = []; let cmp = 0;
    const grid = h => `<div style="display:grid;grid-template-columns:repeat(${text.length},minmax(0,1fr));gap:4px;max-width:380px;text-align:center">${h}</div>`;
    const cell = (c, t) => `<span class="lab-cell lab-${c}" style="min-width:0;padding:0">${t}</span>`;
    // ok：已经对上的字数；bad：第几个字不一样（没有就是 0）
    const snap = (i, j, ok, bad, say) => {
      const c = k => k <= ok ? 3 : k === bad ? 2 : "", at = x => x - i + 1;
      out.push({
        say, view: `<p>${L(["上排 text，下排 pat。✓ 一样，✗ 不一样", "上が text、下が pat。✓ は一致、✗ は不一致"])}</p>`
          + grid([...text].map((_, x) => `<small>${x + 1}</small>`).join("") + [...text].map((t, x) => cell(at(x + 1) > 0 ? c(at(x + 1)) : "", t)).join("")
            + [...text].map((_, x) => { const k = at(x + 1); return k < 1 || k > m ? "<span></span>" : cell(c(k), pat[k - 1] + (k <= ok ? "✓" : k === bad ? "✗" : "")); }).join(""))
          + `<p style="margin:10px 0 0"><strong>i = ${i}，j = ${j}</strong></p>`
      });
    };
    for (let i = 1; i <= last; i++) {
      let j = 1;
      while (j <= m) {
        const x = i + j - 1, t = text[x - 1], p = pat[j - 1]; cmp++;
        if (t !== p) {
          const end = i === last;
          snap(i, j, j - 1, j, [`text[${x}] 是 ${t}，pat[${j}] 是 ${p}，不一样。${end ? `i 已经到上限 ${last}，不能再挪了。` : `下一步 pat 往右挪一格，j 从 1 重来。`}`, `text[${x}] は ${t}、pat[${j}] は ${p} で不一致です。${end ? `i は終値の ${last} なので、もうずらせません。` : `次は pat を右へ 1 つずらし、j を 1 に戻します。`}`]);
          break;
        }
        snap(i, j, j, 0, [`text[${x}] 和 pat[${j}] 都是 ${t}，一样。${j < m ? "接着比下一个字。" : "pat 的字全比完了。"}`, `text[${x}] と pat[${j}] はどちらも ${t} で一致です。${j < m ? "次の文字を比べます。" : "pat の文字をすべて比べ終わりました。"}`]);
        j++;
      }
      if (j > m) {
        snap(i, j, m, 0, [`j 变成 ${j}，超过了 pat 的长度 ${m}，说明全对上了。<strong>返回 i，也就是 ${i}。</strong><br>一共比较了 ${cmp} 次。`, `j が ${j} になり、pat の長さ ${m} を超えました。すべて一致したので、<strong>i の値 ${i} を返します。</strong><br>比較は全部で ${cmp} 回でした。`]);
        return out;
      }
    }
    const e = out[out.length - 1];
    e.say = [`${e.say[0]}<br><strong>没找到，返回 −1。</strong>一共比较了 ${cmp} 次。`, `${e.say[1]}<br><strong>見つからないので −1 を返します。</strong>比較は全部で ${cmp} 回でした。`];
    return out;
  }
});
}
