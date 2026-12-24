{
LAB.steps("01-3-huffman", {
  title: ["每次并最小的两个，看编码怎么长出来", "小さい二つを順にまとめて、符号ができる様子を見る"],
  lead: ["先用上面的 40、30、20、10 走到底。再换成「四个一样多」，看还能不能省。", "まず上と同じ 40・30・20・10 で最後まで進めてください。次に「4 つとも同じ」に変えて、短くなるかを見ます。"],
  inputs: [{ key: "k", label: ["A、B、C、D 各出现多少 %", "A・B・C・D の出現率 (%)"], value: 0, options: [[0, "40・30・20・10"], [1, ["四个一样多", "4 つとも同じ"]], [2, "70・10・10・10"]] }],
  steps({ k }, L) {
    const P = [[40, 30, 20, 10], [25, 25, 25, 25], [70, 10, 10, 10]][k], code = { A: "", B: "", C: "", D: "" }, out = [];
    const nodes = P.map((p, i) => ({ n: "ABCD"[i], p, x: 40 + 80 * i, y: 178 })), edges = [];
    let now = [...nodes];
    const svg = (hot = [], neu) => `<svg viewBox="0 0 320 224" style="max-width:440px" role="img" aria-label="${L(["合并到现在的树", "ここまでの木"])}" font-size="13" text-anchor="middle" fill="var(--cds-text-primary)">` +
      edges.map(([a, b, d]) => { const mx = (a.x + b.x) / 2 + (d ? 9 : -9), my = (a.y + b.y) / 2 + 4; return `<path d="M${a.x} ${a.y + 13}L${b.x} ${b.y - 13}" stroke="var(--cds-chart-axis)" stroke-width="1.5"/><text x="${mx}" y="${my}" font-weight="700">${d}</text>`; }).join("") +
      nodes.map(o => { const c = o === neu ? 1 : hot.includes(o) ? 2 : 0, leaf = o.n.length === 1; return `<rect x="${o.x - 29}" y="${o.y - 13}" width="58" height="26" rx="5" fill="var(--cds-chart-reference-tint)" stroke="var(--cds-chart-${c ? "categorical-" + c : "axis"})" stroke-width="${c ? 2.5 : 1.25}"/><text x="${o.x}" y="${o.y + 5}" font-weight="600">${leaf ? o.n + " " : ""}${o.p}%</text>${leaf ? `<text x="${o.x}" y="${o.y + 34}" font-weight="700" font-size="14">${code[o.n] || "–"}</text>` : ""}`; }).join("") + "</svg>";
    const snap = (say, hot, neu) => out.push({ view: svg(hot, neu), say });
    const nm = o => `${o.n}（${o.p}%）`;
    snap(["四个字各自一堆。最下面一行是编码，现在还是空的。", "4 文字がそれぞれ一つの山です。いちばん下が符号で、まだ空です。"]);
    for (let t = 1; now.length > 1; t++) {
      // 一样大时先取靠后的，和正文的合并顺序一致
      const [a, b] = [...now].sort((p, q) => p.p - q.p || q.n.localeCompare(p.n)).slice(0, 2).sort((p, q) => p.n.localeCompare(q.n));
      snap([`现在最小的两个是 ${nm(a)}和 ${nm(b)}。`, `いま最も小さい二つは ${nm(a)}と ${nm(b)}です。`], [a, b]);
      const m = { n: a.n + b.n, p: a.p + b.p, x: (a.x + b.x) / 2, y: 178 - 52 * t };
      nodes.push(m); edges.push([m, a, 0], [m, b, 1]); now = now.filter(o => o !== a && o !== b).concat(m);
      for (const c of a.n) code[c] = "0" + code[c]; for (const c of b.n) code[c] = "1" + code[c];
      snap([`并成 ${m.p}%。左边 ${a.n} 的编码最前面添 0，右边 ${b.n} 的添 1。`, `まとめて ${m.p}% にします。左の ${a.n} は符号の先頭に 0、右の ${b.n} は 1 を付けます。`], [], m);
    }
    const f = P.map((p, i) => `${p / 100}×${code["ABCD"[i]].length}`).join(" + "), avg = P.reduce((s, p, i) => s + p * code["ABCD"[i]].length, 0) / 100;
    const c = [["比固定 2 位短一点：常用的 A 只要 1 位。", "固定の 2 ビットより少し短くなります。よく出る A が 1 ビットで済むからです。"], ["和固定 2 位一样，一点没省。出现次数差不多时，这个办法没用。", "固定の 2 ビットと同じで、短くなりません。出現率に差がないと効果がありません。"], ["比固定 2 位省了四分之一。出现次数差得越多，省得越多。", "固定の 2 ビットより 4 分の 1 短くなりました。出現率の差が大きいほど短くなります。"]][k];
    snap([`平均符号長 = ${f} = <strong>${avg} ビット (bit)</strong><br>${c[0]}`, `平均符号長 = ${f} = <strong>${avg} ビット (bit)</strong><br>${c[1]}`]);
    return out;
  }
});

LAB.custom("01-3-parity", {
  title: ["翻几格，看校验位能不能抓到", "マスを反転して、パリティ (parity) で見つかるかを試す"],
  lead: ["现在和上图一样，第 2 行第 2 列传错了。先在同一行再翻一格；再凑成一个长方形的四个角。", "いまは上の図と同じで、2 行 2 列目が誤っています。まず同じ行でもう 1 マス反転し、次に長方形の四隅になるように反転してみてください。"],
  mount(el, L) {
    const O = [[1, 0, 1, 0], [0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0]], F = O.map(r => r.map(() => 0));
    F[1][1] = 1;
    const mark = `<span class="lab-cell" style="min-width:0;height:44px;padding:0;font-size:13px"></span>`;
    el.innerHTML = `<p>${L(["点一格就翻转 0 和 1。涂满的是你翻过的格，最右列和最下行是校验位（パリティ, parity）", "押すと 0 と 1 が入れ替わります。塗りつぶしが反転したマス、右端の列と下端の行がパリティです"])}</p>
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:340px;margin:0 0 12px">${O.map((r, i) => r.map((_, j) => `<button type="button" data-c="${i}${j}" style="padding:0;${i === 3 || j === 3 ? "border-style:dashed" : ""}"></button>`).join("") + mark).join("")}${mark.repeat(4)}</div>
      <div class="lab-row"><button type="button" data-all>${L(["全部改对", "すべて正しい状態に戻す"])}</button></div><div class="lab-say" aria-live="polite" style="margin-bottom:0"></div>`;
    const bs = [...el.querySelectorAll("[data-c]")], ms = [...el.querySelectorAll(".lab-cell")], say = el.querySelector(".lab-say");
    const show = () => {
      const odd = a => a.reduce((x, y) => x + y) % 2, V = O.map((r, i) => r.map((v, j) => v ^ F[i][j]));
      const R = V.map(odd), C = [0, 1, 2, 3].map(j => odd(V.map(r => r[j]))), n = F.flat().reduce((x, y) => x + y);
      bs.forEach(b => { const [i, j] = b.dataset.c; b.textContent = V[i][j]; b.setAttribute("aria-pressed", !!F[i][j]); b.setAttribute("aria-label", L([`第 ${+i + 1} 行第 ${+j + 1} 列，${V[i][j]}`, `${+i + 1} 行 ${+j + 1} 列目、${V[i][j]}`])); });
      [...R, ...C].forEach((x, i) => { ms[i].className = "lab-cell lab-" + (x ? 2 : 0); ms[i].textContent = x ? L(["✗ 奇数", "✗ 奇数"]) : "✓"; });
      const l = a => a.flatMap((x, i) => x ? [i + 1] : []), r = l(R), c = l(C);
      const T = !n ? ["每行每列 1 的个数都是偶数，没有错。", "どの行と列も 1 の個数が偶数で、誤りはありません。"] :
        !r.length && !c.length ? [`明明翻了 ${n} 格，每行每列却都是偶数。<strong>这种错发现不了。</strong>`, `${n} マス反転したのに、どの行と列も偶数のままです。<strong>この誤りは見つけられません。</strong>`] :
        r.length === 1 && c.length === 1 ? (n === 1 ? [`第 ${r} 行和第 ${c} 列不对，错的就是交叉的那一格，翻回来就改好了。<strong>只错 1 位时能改正。</strong>`, `${r} 行目と ${c} 列目が合いません。交わるマスが誤りなので、反転すれば直ります。<strong>誤りが 1 ビットなら訂正できます。</strong>`] :
          [`错了 ${n} 格，看起来却像只有第 ${r} 行第 ${c} 列错了。照着改也改不对。`, `誤りは ${n} マスなのに、${r} 行 ${c} 列目だけの誤りに見えます。そのとおりに直しても正しくなりません。`]) :
        !r.length ? [`第 ${c.join("、")} 列不对，但每一行都对得上，不知道错在哪一行。<strong>能发现，改不了。</strong>`, `${c.join("・")} 列目が合いませんが、行はすべて合うので、どの行の誤りか分かりません。<strong>検出はできても訂正はできません。</strong>`] :
        !c.length ? [`第 ${r.join("、")} 行不对，但每一列都对得上，不知道错在哪一列。<strong>能发现，改不了。</strong>`, `${r.join("・")} 行目が合いませんが、列はすべて合うので、どの列の誤りか分かりません。<strong>検出はできても訂正はできません。</strong>`] :
        [`第 ${r.join("、")} 行、第 ${c.join("、")} 列不对。交叉的格子不止一个，定不下来是哪几格。<strong>能发现，改不了。</strong>`, `${r.join("・")} 行目と ${c.join("・")} 列目が合いません。交わるマスが複数あり、どれが誤りか決まりません。<strong>検出はできても訂正はできません。</strong>`];
      say.innerHTML = L(T);
    };
    bs.forEach(b => b.onclick = () => { const [i, j] = b.dataset.c; F[i][j] ^= 1; show(); });
    el.querySelector("[data-all]").onclick = () => { F.forEach(r => r.fill(0)); show(); };
    show();
  }
});

LAB.steps("01-3-rpn", {
  title: ["读一个字，看那摞盘子怎么变", "一つ読むごとに、スタック (stack) がどう変わるかを見る"],
  lead: ["先走完上面的 5 3 2 × ＋ 4 －。再换 8 2 ÷，注意先拿下来的数放在哪一边。", "まず上と同じ 5 3 2 × ＋ 4 － を最後まで進めてください。次に 8 2 ÷ に変えて、先に取り出した数がどちら側に入るかを見ます。"],
  inputs: [{ key: "e", label: ["算式", "式"], value: "5 3 2 × ＋ 4 －", options: [["5 3 2 × ＋ 4 －"], ["5 3 ＋ 2 ×"], ["8 2 ÷"]] }],
  steps({ e }, L) {
    const T = e.split(" "), st = [], out = [], cell = (v, c) => `<span class="lab-cell lab-${c}">${v}</span>`;
    const snap = (at, say, side = "") => out.push({ say, view: `<p>${L(["算式，绿色是正在读的字", "式（緑がいま読んでいる文字）"])}</p><div class="lab-cells">${T.map((t, i) => i === at ? cell(t, 3) : `<span class="lab-cell">${t}</span>`).join("")}</div>
      <div style="display:grid;grid-template-columns:3fr 2fr;gap:8px;margin-top:12px"><div><p>${L(["盘子（スタック, stack）", "スタック"])}</p><div style="display:flex;flex-direction:column-reverse;gap:4px;height:122px;width:90px;border-bottom:3px solid var(--cds-chart-axis);padding-bottom:4px">${st.map(([v, c]) => cell(v, c)).join("")}</div></div><div>${side}</div></div>` });
    snap(-1, ["从左往右读。读到数就放上去，读到运算符就拿下最上面两个来算。", "左から順に読みます。数は上に積み、演算子なら上の二つを取り出して計算します。"]);
    T.forEach((t, i) => {
      if (/\d/.test(t)) { st.push([+t, 1]); snap(i, [`${t} 是数，放到最上面。`, `${t} は数なので、いちばん上に積みます。`]); return; }
      const [b, cb] = st.pop(), [a, ca] = st.pop(), r = { "×": a * b, "＋": a + b, "－": a - b, "÷": a / b }[t];
      snap(i, [`${t} 是运算符，拿下两个。先拿的 ${b} 放右边，后拿的 ${a} 放左边。`, `${t} は演算子なので二つ取り出します。先に取った ${b} が右、後に取った ${a} が左です。`],
        `<p>${L(["拿下来的两个", "取り出した二つ"])}</p><div class="lab-cells" style="align-items:center">${cell(a, ca)}<b>${t}</b>${cell(b, cb)}</div>`);
      st.push([r, 2]);
      const end = i === T.length - 1, zh = `${a} ${t} ${b} = ${r}，把 ${r} 放回去。`, ja = `${a} ${t} ${b} = ${r}。${r} を積み直します。`;
      const c = !end ? ["", ""] : e[0] === "8" ? ["是 8 ÷ 2，不是 2 ÷ 8。减法和除法最怕左右放反。", "8 ÷ 2 であって、2 ÷ 8 ではありません。引き算と割り算では左右を逆にしないよう注意します。"] : T.length > 5 ? ["也就是 5 ＋ 3 × 2 － 4。", "つまり 5 ＋ 3 × 2 － 4 です。"] : ["也就是 (5 ＋ 3) × 2。没写括号，照样先算了加法。", "つまり (5 ＋ 3) × 2 です。括弧がなくても、足し算が先に計算されます。"];
      snap(i, end ? [`${zh}<br>读完了，剩下的 <strong>${r}</strong> 就是答案，${c[0]}`, `${ja}<br>読み終わって残った <strong>${r}</strong> が答えです。${c[1]}`] : [zh, ja]);
    });
    return out;
  }
});
}
