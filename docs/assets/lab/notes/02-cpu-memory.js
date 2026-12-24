LAB.tune("02-hit-rate", {
  title: ["拖命中率，看平均要等多久", "ヒット率を動かして、平均の待ち時間を見る"],
  lead: ["先把命中率从 90% 拖到 99%，再拖回 50%，看平均时间更靠近谁。", "ヒット率を 90% から 99% へ、次に 50% へ動かして、平均がどちらに近づくかを見てください。"],
  inputs: [
    { key: "h", label: ["命中率（ヒット率, hit rate）", "ヒット率 (hit rate)"], min: 0, max: 100, value: 90, show: v => v + "%" },
    { key: "m", label: ["主存（主記憶, main memory）的时间", "主記憶 (main memory) の時間"], min: 20, max: 100, step: 10, value: 60, show: v => v + " ns" }],
  view({ h, m }, L) {
    const t = (h * 10 + (100 - h) * m) / 100, bar = (n, v, c) => `<div class="lab-bar"><span>${n}</span><i class="lab-${c}" style="width:${v}%"></i><b>${+v.toFixed(1)} ns</b></div>`;
    return bar(L(["缓存", "キャッシュ"]), 10, 3) + bar(L(["主存", "主記憶"]), m, 2) + bar(L(["平均", "平均"]), t, 1);
  },
  say({ h, m }) {
    const t = +((h * 10 + (100 - h) * m) / 100).toFixed(1), f = `${h / 100}×10 + ${(100 - h) / 100}×${m} = <strong>${t} ns</strong>`;
    return [`${f}<br>100 次里有 ${h} 次在缓存找到，${100 - h} 次要去主存。`, `${f}<br>100 回のうち ${h} 回はキャッシュで見つかり、${100 - h} 回は主記憶まで取りに行きます。`];
  }
});
LAB.tune("02-pipeline", {
  title: ["换指令条数，看流水线能快几倍", "命令の数を変えて、何倍速くなるかを見る"],
  lead: ["先把条数从 4 换到 100，再换到 1，看快了几倍。这里假设中途没有停顿。", "命令数を 4 から 100 へ、次に 1 へ変えて、何倍速くなるかを見てください。途中で止まることはないものとします。"],
  inputs: [
    { key: "k", label: ["段数（ステージ, stage）", "段数（ステージ, stage）"], value: 3, options: [[3], [4], [5]] },
    { key: "n", label: ["指令条数", "命令数"], value: 4, options: [[1], [4], [10], [100]] }],
  view({ k, n }, L) {
    const S = { 3: "FDE", 4: "FDOE", 5: "FDOEW" }[k], all = k * n, t = k + n - 1;
    const name = { F: ["取指", "取出し"], D: ["译码", "解読"], O: ["取操作数", "オペランド取出し"], E: ["执行", "実行"], W: ["写回", "書込み"] };
    const at = (r, c, txt, cls = "") => `<span style="grid-area:${r}/${c};text-align:center;${cls ? "border-width:1px;border-style:solid;border-radius:3px;font-weight:600" : "color:var(--cds-text-secondary)"}" class="${cls}">${txt}</span>`;
    let g = "";
    if (n <= 10) {
      for (let c = 1; c <= t; c++) g += at(1, c + 1, c);
      for (let i = 0; i < n; i++) { g += at(i + 2, 1, i + 1); [...S].forEach((x, j) => g += at(i + 2, i + j + 2, x, "lab-1")); }
      g = `<p>${L(["横着是第几个时钟，竖着是第几条指令", "横は何クロック目か、縦は何番目の命令か"])}</p><div style="display:grid;grid-template-columns:20px repeat(${t},minmax(0,34px));gap:2px 1px;font-size:12px;line-height:20px;margin-bottom:8px">${g}</div><p style="font-size:13px">${[...S].map(x => `${x} = ${L(name[x])}`).join(L(["，", "、"]))}</p>`;
    } else g = `<p>${L([`${n} 条太多，格子画不下，直接比总时间。`, `${n} 命令はマス目に描ききれないので、合計時間だけを比べます。`])}</p>`;
    const bar = (nm, v, c) => `<div class="lab-bar"><span>${nm}</span><i class="lab-${c}" style="width:${v / all * 100}%"></i><b>${v}</b></div>`;
    return g + `<p style="margin-top:12px">${L(["总共要几个时钟（クロック, clock）：用和不用流水线（パイプライン, pipeline）", "合計クロック (clock) 数：パイプライン (pipeline) を使う場合と使わない場合"])}</p>` + bar(L(["用流水线", "使う"]), t, 1) + bar(L(["不用", "使わない"]), all, 2);
  },
  say({ k, n }) {
    const t = k + n - 1, x = k * n / t, v = +x.toFixed(2), near = Math.abs(v - x) > 1e-9, f = `${k} + (${n} − 1) = <strong>${t}</strong>`;
    if (n === 1) return [`用流水线：${f}；不用：${k} × 1 = ${k}。<br>只有 1 条时没有别的指令可以重叠，一点也没变快。`, `使う場合：${f}、使わない場合：${k} × 1 = ${k}。<br>1 命令だけでは重ねる相手がいないので、速くなりません。`];
    const z = n === 100 ? [`条数越多，越接近段数 ${k} 倍，但不会超过它。`, `命令が多いほど段数の ${k} 倍に近づきますが、超えることはありません。`]
      : [`第 1 条要 ${k} 个时钟，之后每个时钟做完 1 条。`, `最初の命令に ${k} クロック、その後は 1 クロックごとに 1 命令ずつ終わります。`];
    return [`用流水线：${f}；不用：${k} × ${n} = ${k * n}。速度${near ? "约" : ""}是原来的 ${v} 倍。<br>${z[0]}`, `使う場合：${f}、使わない場合：${k} × ${n} = ${k * n}。速さは${near ? "約" : ""} ${v} 倍です。<br>${z[1]}`];
  }
});
LAB.tune("02-raid", {
  title: ["弄坏硬盘，看数据还能不能读", "ディスクを壊して、データが読めるかを見る"],
  lead: ["先选「D1」坏，把四种 RAID 都点一遍。再换成坏两块，看谁还撑得住。", "まず「D1」を壊して、4 つの RAID を順に選んでください。次に 2 台壊して、どれが耐えられるかを見ます。"],
  inputs: [
    { key: "r", label: ["RAID 级别", "RAID レベル"], value: 0, options: [[0, "RAID0"], [1, "RAID1"], [5, "RAID5"], [6, "RAID6"]] },
    { key: "b", label: ["坏掉的硬盘", "壊れたディスク"], value: "", options: [["", ["没有", "なし"]], ["1", "D1"], ["12", "D1 + D2"], ["13", "D1 + D3"]] }],
  // 四块盘的摆法和正文的图一样；一行是一个条带
  rows: { 0: ["A1 A2 A3 A4", "A5 A6 A7 A8", "A9 A10 A11 A12"], 1: ["A1 A1' A2 A2'", "A3 A3' A4 A4'", "A5 A5' A6 A6'"], 5: ["A1 A2 A3 P1", "B1 P2 B2 B3", "P3 C1 C2 C3"], 6: ["A1 A2 P1 Q1", "B1 P2 Q2 B2", "Q3 P3 C1 C2"] },
  // 返回每个数据块还能不能读
  read({ r, b }) {
    return this.rows[r].flatMap(row => {
      const c = row.split(" "), dead = i => b.includes(i + 1), down = c.filter((_, i) => dead(i)).length;
      return c.flatMap((x, i) => /[PQ']/.test(x) ? [] : [[x, !dead(i) || (r === 1 ? !dead(i + 1) : down <= { 0: 0, 5: 1, 6: 2 }[r])]]);
    });
  },
  view(s, L) {
    const { r, b } = s, box = (x, ok) => { const c = !ok ? 0 : /[PQ]/.test(x) ? 2 : /'/.test(x) ? 3 : 1; return `<span class="lab-cell lab-${c}">${x}${ok ? "" : " ✕"}</span>`; };
    const cols = [0, 1, 2, 3].map(i => { const ok = !b.includes(i + 1); return `<div style="display:grid;gap:4px;text-align:center"><b>D${i + 1}${ok ? "" : L([" 坏", " 故障"])}</b>${this.rows[r].map(w => box(w.split(" ")[i], ok)).join("")}</div>`; }).join("");
    const key = { 0: ["全是数据，没有备份", "すべてデータで、控えはありません"], 1: ["带 ' 的是镜像（ミラー, mirror），也就是副本", "' 付きはミラー (mirror)、つまり写しです"], 5: ["P 是校验块（パリティ, parity）", "P はパリティ (parity) です"], 6: ["P 和 Q 是两份校验块（パリティ, parity）", "P と Q は 2 種類のパリティ (parity) です"] }[r];
    const data = this.read(s);
    return `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:420px">${cols}</div><p style="margin-top:8px;font-size:13px">${L(key)}${L(["。可用容量 ", "。使える容量は "])}${data.length * 2 / 3}TB${L(["（4 块 × 2TB）", "（4 台 × 2TB）"])}</p><p style="margin-top:12px">${L(["还能读出来的数据", "読み出せるデータ"])}</p><div class="lab-cells">${data.map(([x, ok]) => box(x, ok)).join("")}</div>`;
  },
  say({ r, b }) {
    if (!b) return ["四块盘都好，数据当然都能读。现在弄坏一块试试。", "4 台とも正常なので、すべて読めます。まず 1 台壊してみてください。"];
    const two = b.length > 1;
    if (r === 0) return [`<strong>读不了。</strong>${two ? "坏的盘更多，缺的块也更多。" : "每一行都缺了一块，又没有备份，文件拼不完整。"}<br>RAID0 坏一块就等于全丢。`, `<strong>読めません。</strong>${two ? "壊れた台数が増え、欠けるブロックも増えました。" : "どの行も 1 ブロック欠け、控えもないので、ファイルが元に戻りません。"}<br>RAID0 は 1 台壊れただけで全体を失います。`];
    if (r === 1) return b === "12" ? ["<strong>读不了。</strong>D1 和 D2 是同一组，原件和副本一起没了。<br>同样坏两块，换成 D1 + D3 再看。", "<strong>読めません。</strong>D1 と D2 は同じ組なので、元のデータと写しが同時に失われました。<br>同じ 2 台でも、D1 + D3 ならどうなるか見てください。"]
      : two ? ["<strong>还能读。</strong>D1 和 D3 不在同一组，副本在 D2 和 D4。<br>RAID1 坏两块时，要看坏的是不是同一组。", "<strong>読めます。</strong>D1 と D3 は別の組で、写しが D2 と D4 に残っています。<br>RAID1 で 2 台壊れたときは、同じ組かどうかで決まります。"]
      : ["<strong>还能读。</strong>D1 的内容在 D2 有一模一样的副本，直接读 D2。<br>代价是容量只剩一半。", "<strong>読めます。</strong>D1 と同じ内容が D2 にあるので、D2 を読みます。<br>その代わり、使える容量は半分になります。"];
    if (r === 5) return two ? ["<strong>读不了。</strong>每行只有一份校验，一行缺两块就算不回来。<br>RAID5 最多坏 1 块。", "<strong>読めません。</strong>パリティは各行に 1 つだけなので、1 行で 2 ブロック欠けると計算で戻せません。<br>RAID5 が耐えられるのは 1 台までです。"]
      : ["<strong>还能读。</strong>A1 可以用同一行的 A2、A3、P1 做 XOR 算回来，B1 也一样。<br>第三行丢的是校验块 P3，数据本来就没少。", "<strong>読めます。</strong>A1 は同じ行の A2・A3・P1 の XOR で計算し直せます。B1 も同様です。<br>3 行目で失われたのはパリティの P3 なので、データは欠けていません。"];
    return two ? ["<strong>还能读。</strong>每行有 P、Q 两份校验，缺两块也能算回来。<br>四种里只有 RAID6 坏任意两块都没事。", "<strong>読めます。</strong>各行に P と Q の 2 つがあるので、2 ブロック欠けても計算で戻せます。<br>4 つのうち、どの 2 台が壊れても耐えられるのは RAID6 だけです。"]
      : ["<strong>还能读。</strong>A1 和 B1 用同一行剩下的块就能算回来。<br>这时再坏一块也撑得住，换成坏两块看看。", "<strong>読めます。</strong>A1 と B1 は、同じ行に残ったブロックから計算で戻せます。<br>もう 1 台壊れても耐えられます。2 台の場合も見てください。"];
  }
});
