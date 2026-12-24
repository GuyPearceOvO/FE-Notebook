LAB.steps("04-1-normalize", {
  title: ["一步步拆表，看哪些字不用再重复写", "表を順に分けて、くり返しが消える様子を見る"],
  lead: ["用的是第 4 节那张订单表。点「下一步」，留意「山田商事」和「ペン」各写了几遍。", "第4節の注文の表を使います。「次へ」を押しながら、「山田商事」と「ペン」が何回書かれているかに注目してください。"],
  steps(s, L) {
    // 列：[列名, 颜色]。蓝 = 订单，橙 = 商品，绿 = 顾客；数量两边都不属于，不上色
    const C = { o: ["受注番号", 1], p: ["商品番号", 2], pn: ["商品名", 2], q: ["数量", ""], c: ["顧客番号", 3], cn: ["顧客名", 3] };
    const R = [{ o: "1001", p: "P1", pn: "ペン", q: "3", c: "C7", cn: "山田商事" }, { o: "1001", p: "P2", pn: "ノート", q: "5", c: "C7", cn: "山田商事" }, { o: "1002", p: "P1", pn: "ペン", q: "2", c: "C9", cn: "中村商店" }];
    const td = "padding:5px 4px;font-size:13px;overflow-wrap:anywhere";
    const table = (name, keys, cols, { rows, move = [], edit } = {}) => {
      rows ||= R.map(r => cols.map(c => r[c])).filter((r, i, a) => a.findIndex(x => x + "" === r + "") === i);
      return `<div style="flex:1 1 ${cols.length > 3 ? 100 : 40}%"><b>${name}</b><table style="display:table;table-layout:fixed;margin:4px 0 0"><thead><tr>${cols.map(c => `<th class="lab-${C[c][1]}" style="${td}">${keys.includes(c) ? `<u>${C[c][0]}</u>` : C[c][0]}${move.includes(c) ? `<br>${L(["↓要搬走", "↓移す"])}` : ""}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td class="lab-${C[cols[i]][1]}" style="${td}">${edit && v === edit[0] ? `<s>${v}</s><br><b>${edit[1]}</b>` : v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    const page = (nf, ...t) => `<p><b>${nf}</b>　${L(["下划线 = 主キー (primary key)", "下線 = 主キー (primary key)"])}</p><div style="display:flex;flex-wrap:wrap;gap:12px">${t.join("")}</div>`;
    const all = ["o", "p", "pn", "q", "c", "cn"], key = ["o", "p"], N0 = L(["非正規形", "非正規形"]), N = n => `第${n}正規形`;
    const item = table("商品", ["p"], ["p", "pn"]), line = table("受注明細", key, ["o", "p", "q"]), order = table("受注", ["o"], ["o", "c"]);
    return [
      { view: page(N0, table("受注", ["o"], all, { rows: [["1001", "P1<br>P2", "ペン<br>ノート", "3<br>5", "C7", "山田商事"], ["1002", "P1", "ペン", "2", "C9", "中村商店"]] })),
        say: ["1001 这张订单买了两种商品，都塞在同一行里。一个格子只能放一个值，所以先把它展开。", "注文 1001 は商品が2種類あり、1行に詰め込まれています。1マスに入れる値は1つだけなので、まず展開します。"] },
      { view: page(N(1), table("受注明細", key, all)),
        say: ["每种商品占一行。单看受注番号会重复，要加上商品番号才能确定一行，所以主キー是这两列合起来。", "1商品で1行になりました。受注番号だけでは重複するので、商品番号と合わせた2列が主キーです。"] },
      { view: page(N(1), table("受注明細", key, all, { move: ["pn"] })),
        say: ["看橙色：知道 P1 就知道是ペン，和哪张订单无关。只靠主キー的一部分就能定，这是部分関数従属。", "オレンジの列を見ます。P1 と分かればペンに決まり、どの注文かは関係ありません。主キーの一部だけで決まる、部分関数従属です。"] },
      { view: page(N(1), table("受注明細", key, ["o", "p", "q", "c", "cn"]), item),
        say: ["商品名搬到「商品」表，「ペン」从两遍变成一遍。商品番号要留在原表，靠它才能查回商品名。", "商品名を「商品」表に移すと、「ペン」は2回から1回になります。商品番号は元の表にも残し、商品名を調べる手掛かりにします。"] },
      { view: page(N(1), table("受注明細", key, ["o", "p", "q", "c", "cn"], { move: ["c", "cn"] }), item),
        say: ["绿色也一样：知道受注番号，就知道是哪位顾客，和买了什么商品无关。这也是部分関数従属。", "緑の列も同じです。受注番号が分かれば顧客が決まり、商品は関係ありません。これも部分関数従属です。"] },
      { view: page(N(2), table("受注", ["o"], ["o", "c", "cn"]), line, item),
        say: ["搬到「受注」表，部分関数従属就没有了。受注明細只剩数量，它要两列主キー都知道才能定。", "「受注」表に移すと、部分関数従属はなくなります。受注明細に残った数量は、主キーの2列がそろって初めて決まります。"] },
      { view: page(N(2), table("受注", ["o"], ["o", "c", "cn"], { move: ["cn"] }), line, item),
        say: ["再看受注表：受注番号 → 顧客番号 → 顧客名，像接力一样，这是推移関数従属。山田商事再下一单，名字又得再写一遍。", "受注表には 受注番号 → 顧客番号 → 顧客名 という中継ぎがあります。推移関数従属です。山田商事がまた注文すると、名前をもう一度書くことになります。"] },
      { view: page(N(3), order, table("顧客", ["c"], ["c", "cn"]), line, item),
        say: ["顧客名搬到「顧客」表，一张表变成四张。每个名字都只写一遍。", "顧客名を「顧客」表に移すと、1つの表が4つになりました。どの名前も1回しか書かれていません。"] },
      { view: page(N(3), order, table("顧客", ["c"], ["c", "cn"], { edit: ["山田商事", "山田物産"] }), line, item),
        say: ["试着给山田商事改名：只改这一格就够了。第 1 正規形时要改两行，漏一行就前后矛盾。<strong>拆表就是为了这个。</strong>", "山田商事の社名を変えてみます。直すのはこの1マスだけです。第1正規形では2行直す必要があり、片方を忘れると食い違いました。<strong>表を分けるのはこのためです。</strong>"] }];
  }
});
LAB.steps("04-1-bubble", {
  title: ["每次比相邻两张，看最大的怎么跑到右边", "隣どうしを比べて、最大値が右端へ動く様子を見る"],
  lead: ["先用正文的 [5, 3, 8, 1] 走一遍，再换成已经排好的 [1, 3, 5, 8]，看比较次数会不会变少。", "まず本文の [5, 3, 8, 1] で進めてください。次に整列済みの [1, 3, 5, 8] に変えて、比較回数が減るかどうかを見ます。"],
  inputs: [{ key: "k", label: ["开始时的顺序", "最初の並び"], value: "5381", options: [["5381", "5, 3, 8, 1"], ["1358", "1, 3, 5, 8"], ["8531", "8, 5, 3, 1"]] }],
  steps({ k }, L) {
    const a = [...k].map(Number), n = a.length, out = []; let cmp = 0, swp = 0;
    const row = (name, arr, pair, done) => `<p style="margin:0 0 4px">${name}</p><div class="lab-cells" style="margin-bottom:10px">${arr.map((v, i) => `<span class="lab-cell lab-${i >= done ? 1 : pair.includes(i) ? 2 : ""}" style="height:auto;min-height:52px;min-width:56px;text-align:center;line-height:1.3"><span>${v}<br><small style="font-weight:400">${i >= done ? L(["已就位", "確定"]) : pair.includes(i) ? L(["比较", "比較"]) : "　"}</small></span></span>`).join("")}</div>`;
    const cnt = () => `<p style="margin:0">${L([`比较 ${cmp} 次，交换 ${swp} 次`, `比較 ${cmp} 回、交換 ${swp} 回`])}</p>`;
    out.push({ view: row(L(["现在", "現在"]), a, [], n) .replaceAll(L(["已就位", "確定"]), "　").replaceAll("lab-1", "") + cnt(), say: ["还没开始。バブルソート (bubble sort) 从最左边的两张比起，左边大就互换。", "まだ始めていません。バブルソート (bubble sort) は左端の2枚から比べ、左が大きければ入れ替えます。"] });
    for (let i = n - 1; i > 0; i--) for (let j = 0; j < i; j++) {
      const was = [...a], [x, y] = [a[j], a[j + 1]], sw = x > y, last = j === i - 1; cmp++;
      if (sw) { swp++; [a[j], a[j + 1]] = [y, x]; }
      const pass = n - i, fin = last && i === 1, done = fin ? 0 : last ? i : i + 1;
      let zh = `第 ${pass} 趟：${x} 和 ${y} 比，${sw ? "左边大，互换" : "左边不大，不动"}。`, ja = `${pass} 回目：${x} と ${y} を比べます。${sw ? "左が大きいので入れ替えます" : "左のほうが小さいので、そのままです"}。`;
      if (fin) { zh += `排完了，一共比了 ${cmp} 次，交换 ${swp} 次。<strong>不管开始时是什么顺序，4 个数都要比 3 + 2 + 1 = 6 次</strong>，变的只有交换次数。`; ja += `これで完了です。比較は ${cmp} 回、交換は ${swp} 回でした。<strong>最初の並びに関係なく、4個なら比較は必ず 3 + 2 + 1 = 6 回</strong>で、変わるのは交換回数だけです。`; }
      else if (last) { zh += `这一趟走完，${a[i]} 就位，下一趟不用再管它。`; ja += `この回は終わりです。${a[i]} の位置が決まったので、次の回からは見なくて構いません。`; }
      out.push({ view: row(L(["比较前", "比べる前"]), was, [j, j + 1], i + 1) + row(L(["比较后", "比べた後"]), a, last ? [j] : [j, j + 1], done) + cnt(), say: [zh, ja] });
    }
    return out;
  }
});
