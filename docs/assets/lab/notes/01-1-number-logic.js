{ // 用一层大括号包住：网站阅读页会把几篇的脚本载入同一个页面，避免变量重名
const G = "display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;max-width:400px;margin:0 0 10px";
const row = (bits, cls = () => "") => `<div style="${G}">${[...bits].map((b, i) => `<span class="lab-cell ${cls(i)}" style="min-width:0;padding:0">${b}</span>`).join("")}</div>`;
const b8 = n => n.toString(2).padStart(8, "0"), sp = b => b.slice(0, 4) + " " + b.slice(4);

LAB.custom("01-1-bits", {
  title: ["点开关，看这串 0 和 1 是多少", "スイッチを押して、0 と 1 の並びがいくつになるかを見る"],
  lead: ["现在是上面的 1011，前面补了两个 0。先把 16 那一位打开，看总数多了多少；再关掉最右边的 1。", "いまは上の 1011 で、左に 0 を 2 つ足してあります。まず 16 の桁を 1 にして、合計がいくつ増えるかを見てください。次に右端を 0 にします。"],
  mount(el, L) {
    const W = [32, 16, 8, 4, 2, 1], on = [0, 0, 1, 0, 1, 1];
    el.innerHTML = `<p>${L(["上面是每一位的面值（重み, weight），下面点一下就在 0 和 1 之间切换", "上は各桁の重み (weight)、下は押すたびに 0 と 1 が入れ替わります"])}</p>
      <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;max-width:400px;text-align:center">${W.map(w => `<span>${w}</span>`).join("")}${W.map((w, i) => `<button type="button" data-i="${i}" style="padding:0;font-size:18px"></button>`).join("")}</div>
      <div class="lab-say" aria-live="polite" style="margin-bottom:0"></div>`;
    const bs = [...el.querySelectorAll("button")], say = el.querySelector(".lab-say");
    const show = () => {
      bs.forEach((b, i) => { b.textContent = on[i]; b.setAttribute("aria-pressed", !!on[i]); b.setAttribute("aria-label", L([`面值 ${W[i]} 的位，现在是 ${on[i]}`, `重み ${W[i]} の桁、いまは ${on[i]}`])); });
      const p = W.filter((_, i) => on[i]), n = p.reduce((a, b) => a + b, 0), f = p.length > 1 ? `${p.join(" + ")} = ` : "";
      say.innerHTML = `${on.join("")} → ${f}<strong>${n}</strong><br>` + L(
        n === 0 ? ["一张都没拿，就是 0。", "どの桁も使っていないので 0 です。"] :
        n === 63 ? ["6 位全是 1，最大只到 63。想写 64，就得在左边再添一位。", "6 桁すべてが 1 で、最大の 63 です。64 を書くには左にもう 1 桁必要です。"] :
        on[5] ? ["最右边是 1，所以是奇数：只有这一位的面值是奇数。", "右端が 1 なので奇数です。重みが奇数なのはこの桁だけです。"] :
        ["最右边是 0，所以是偶数：其他面值全是偶数。", "右端が 0 なので偶数です。ほかの桁の重みはすべて偶数です。"]);
    };
    bs.forEach((b, i) => b.onclick = () => { on[i] ^= 1; show(); }); show();
  }
});

LAB.steps("01-1-complement", {
  title: ["走一遍「取反加 1」，看正数怎么变负数", "「反転して 1 を足す」を進めて、負の数になる様子を見る"],
  lead: ["先用 20 走一遍，看「取反」和「加 1」各改了哪几位。再换成 0，看会不会多出一个「−0」。", "まず 20 で進めて、「反転」と「1 を足す」でどの桁が変わるかを見てください。次に 0 に変えて、「−0」ができるかを確かめます。"],
  inputs: [{ key: "x", label: ["原来的数", "もとの数"], value: 20, options: [[20], [5], [0]] }],
  steps({ x }, L) {
    const a = b8(x), inv = b8(255 - x), r = b8((256 - x) % 256), ones = inv.length - inv.replace(/1+$/, "").length, out = [];
    const R1 = `<p>${L(["原来的数", "もとの数"])} ${x}</p>${row(a, () => "lab-1")}`, R2 = `<p>${L(["每一位取反", "全桁を反転"])}</p>${row(inv, () => "lab-2")}`, R3 = `<p>${L(["再加 1", "1 を足す"])}</p>${row(r, () => "lab-3")}`;
    out.push({ view: R1, say: [`先把 ${x} 写成 8 位二进制：${sp(a)}。`, `まず ${x} を 8 ビット (bit) の 2 進数で書きます。${sp(a)} です。`] });
    out.push({ view: R1 + R2, say: ["0 变 1，1 变 0。到这里还只是 1 の補数。", "0 は 1 に、1 は 0 にします。ここまでは 1 の補数です。"] });
    out.push({ view: R1 + R2 + R3, say: !x ?
      ["8 个 1 再加 1，一路进位变成 1 0000 0000。只有 8 位，最前面的 1 放不下，扔掉。", "1 が 8 個並んだ数に 1 を足すと、繰り上がりが続いて 1 0000 0000 になります。8 ビットに入らない先頭の 1 は捨てます。"] :
      ones ? [`右边连着的 ${ones} 个 1 逢 2 进位，变成 0；进到左边那个 0，它变成 1。得到 <strong>${sp(r)}</strong>，就是 −${x}。`, `右端に続く ${ones} 個の 1 は繰り上がって 0 になり、その左の 0 が 1 になります。<strong>${sp(r)}</strong>、これが −${x} です。`] :
      [`最右边是 0，加 1 只改这一位。得到 <strong>${sp(r)}</strong>，就是 −${x}。`, `右端が 0 なので、変わるのはこの桁だけです。<strong>${sp(r)}</strong>、これが −${x} です。`] });
    out.push({ view: `<p>${L(["原来的数", "もとの数"])} ${x}</p>${row(a, () => "lab-1")}<p>＋ ${L(["刚求出的数", "求めた数"])}</p>${row(r, () => "lab-3")}<p>＝ ${L([x ? "相加，多出的进位 1 扔掉" : "相加", x ? "足した結果（あふれた 1 は捨てる）" : "足した結果"])}</p>${row("00000000")}`,
      say: x ? [`验算：${x} + (−${x}) 用普通加法就得到 0。所以减法可以直接当加法算。`, `確かめ：${x} + (−${x}) は普通の足し算で 0 になります。だから引き算を足し算で計算できます。`] :
        ["0 取反加 1 还是 0000 0000，没有另一个「−0」。所以 2 の補数里 0 只有一个。", "0 は反転して 1 を足しても 0000 0000 で、別の「−0」はできません。2 の補数では 0 は一つだけです。"] });
    return out;
  }
});

LAB.tune("01-1-mask", {
  title: ["换运算和遮挡纸，看哪几位变了", "演算とマスク (mask) を変えて、どの桁が変わるかを見る"],
  lead: ["还是上面的数据 10110110。先依次点 AND、OR、XOR，再把遮挡纸换成高 4 位。", "データは上と同じ 10110110 です。まず AND、OR、XOR を順に押し、次にマスクを上位 4 桁に変えてください。"],
  inputs: [
    { key: "op", label: ["运算", "演算"], value: "AND", options: [["AND"], ["OR"], ["XOR"]] },
    { key: "m", label: ["遮挡纸（マスク, mask）里是 1 的位", "マスクで 1 にする桁"], value: 15, options: [[15, ["低 4 位", "下位 4 桁"]], [240, ["高 4 位", "上位 4 桁"]], [1, ["最右 1 位", "右端だけ"]]] }],
  view({ op, m }, L) {
    const d = 182, r = op === "AND" ? d & m : op === "OR" ? d | m : d ^ m, k = b8(m), hit = i => k[i] === "1" ? "lab-2" : "";
    return `<p>${L(["数据", "データ"])}</p>${row(b8(d))}<p>${L(["遮挡纸（橙色 = 1 的位）", "マスク（橙色 = 1 の桁）"])}</p>${row(k, i => hit(i) || "lab-0")}<p>${op} ${L(["的结果", "の結果"])}</p>${row(b8(r), hit)}`;
  },
  say({ op, m }) {
    const z = { 15: "低 4 位", 240: "高 4 位", 1: "最右 1 位" }[m], j = { 15: "下位 4 桁", 240: "上位 4 桁", 1: "右端の桁" }[m];
    if (op === "AND") return [`<strong>取出${z}</strong>：橙色的位照抄，其余全变 0。${m === 1 ? "结果是 0，说明原数是偶数。" : ""}`, `<strong>${j}を取り出す</strong>：橙色の桁はそのまま、残りはすべて 0 になります。${m === 1 ? "結果が 0 なので、もとの数は偶数です。" : ""}`];
    if (op === "OR") return [`<strong>${z}变成 1</strong>：橙色的位不管原来是什么都变 1，其余不动。`, `<strong>${j}を 1 にする</strong>：橙色の桁はもとの値に関係なく 1 になり、残りは変わりません。`];
    return [`<strong>${z}反转</strong>：橙色的位 0 变 1、1 变 0，其余不动。拿结果再 XOR 一次，又变回原来的数据。`, `<strong>${j}を反転する</strong>：橙色の桁は 0 と 1 が入れ替わり、残りは変わりません。結果をもう一度 XOR すると、もとのデータに戻ります。`];
  }
});
}
