LAB.tune("03-2-offset", {
  title: ["换页大小，看地址从哪里切开", "ページサイズを変えて、アドレスの切れ目を見る"],
  lead: ["地址还是上面的 0x3A7C，写成 16 位二进制。先从 4KB 换到 8KB，再换到 1KB，看分界线往哪边移。", "アドレスは上と同じ 0x3A7C を 2 進数 16 桁で表したものです。4KB から 8KB、次に 1KB へ変えて、切れ目がどちらへ動くかを見てください。"],
  inputs: [{ key: "k", label: ["页大小", "ページサイズ"], value: 12, options: [[10, "1KB"], [11, "2KB"], [12, "4KB"], [13, "8KB"]] }],
  view({ k }, L) {
    const a = 0x3A7C, bits = a.toString(2).padStart(16, "0"), hex = v => "0x" + v.toString(16).toUpperCase();
    const cells = (s, c) => `<div class="lab-cells">${[...s].map(b => `<span class="lab-cell lab-${c}" style="min-width:26px;padding:0">${b}</span>`).join("")}</div>`;
    return `<p style="margin-bottom:4px">${L([`ページ番号（页号）：高 ${16 - k} 位 = <b>${a >> k}</b>`, `ページ番号：上位 ${16 - k} ビット = <b>${a >> k}</b>`])}</p>${cells(bits.slice(0, 16 - k), 1)}
      <p style="margin:12px 0 4px">${L([`オフセット (offset)：低 ${k} 位 = <b>${hex(a & (1 << k) - 1)}</b>`, `オフセット (offset)：下位 ${k} ビット = <b>${hex(a & (1 << k) - 1)}</b>`])}</p>${cells(bits.slice(16 - k), 2)}`;
  },
  say({ k }) {
    const b = 1 << k, kb = b / 1024;
    return [`${kb}KB = ${b} 字节 = 2<sup>${k}</sup>，所以低 <strong>${k}</strong> 位是页内偏移。<br>页每大一倍，偏移多 1 位，页号少 1 位。`, `${kb}KB = ${b} バイト = 2<sup>${k}</sup> なので、下位 <strong>${k}</strong> ビットがオフセットです。<br>ページサイズが 2 倍になるごとに、オフセットは 1 ビット増え、ページ番号は 1 ビット減ります。`];
  }
});
LAB.steps("03-2-replace", {
  title: ["一页页访问，看谁被换出去", "ページを順に参照して、追い出されるページを見る"],
  lead: ["参照列和上面一样。先用 FIFO 走到底，再换 LRU，重点看第 4 次访问「1」之后，1 排在哪里。", "参照列は上と同じです。まず FIFO で最後まで進め、次に LRU に変えて、4 番目の「1」の後に 1 がどこに並ぶかを比べてください。"],
  inputs: [
    { key: "m", label: ["换出方式", "置換え方式"], value: "FIFO", options: [["FIFO"], ["LRU"]] },
    { key: "n", label: ["ページ枠 (page frame) 数", "ページ枠 (page frame) の数"], value: 3, options: [[3], [4]] }],
  steps({ m, n }, L) {
    const R = [1, 2, 3, 1, 4, 2, 5, 1], lru = m === "LRU", mem = [], res = [], out = []; let F = 0;
    const snap = (say, now, cls, gone) => out.push({ say, view: `<p style="margin-bottom:4px">${L(["参照列（F = 缺页 ページフォールト (page fault)，○ = 命中）", "参照列（F = ページフォールト (page fault)、○ = ヒット (hit)）"])}</p>
      <div class="lab-cells">${R.map((p, i) => `<span class="lab-cell ${i < res.length ? "lab-" + (res[i] === "F" ? 2 : 3) : "lab-0"}" style="min-width:32px;height:48px;padding:0;line-height:1.3;text-align:center${i === res.length - 1 ? ";outline:2px solid currentColor" : ""}"><span>${p}<br>${res[i] || "·"}</span></span>`).join("")}</div>
      <p style="margin:12px 0 4px">${L(["主存（最左边最先被换出）", "主記憶（左端が次に追い出される）"])}</p>
      <div class="lab-cells">${Array.from({ length: n }, (_, i) => i < mem.length ? `<span class="lab-cell${mem[i] === now ? " lab-" + cls : ""}">${mem[i]}</span>` : `<span class="lab-cell lab-0">${L(["空", "空き"])}</span>`).join("")}</div>
      <p style="margin:12px 0 4px">${L(["这一步换出", "追い出したページ"])}</p><div class="lab-cells"><span class="lab-cell lab-0">${gone ?? L(["无", "なし"])}</span></div>` });
    snap([`主存有 ${n} 个空位，还没访问任何页。`, `主記憶には空きが ${n} 個あり、まだどのページも参照していません。`]);
    for (const p of R) {
      const at = mem.indexOf(p);
      if (at >= 0) {
        res.push("○");
        if (lru) { mem.splice(at, 1); mem.push(p); }
        snap(lru ? [`${p} 在主存里，命中。LRU 看「最后一次用是什么时候」，所以 ${p} 移到最右边。`, `${p} は主記憶にあるのでヒット。LRU は最後に使った時刻を見るので、${p} は右端へ移ります。`]
          : [`${p} 在主存里，命中。FIFO 只看谁先进来，所以顺序不变。`, `${p} は主記憶にあるのでヒット。FIFO は読み込んだ順だけを見るので、並びは変わりません。`], p, 3);
        continue;
      }
      res.push("F"); F++;
      const gone = mem.length === n ? mem.shift() : undefined; mem.push(p);
      snap(gone === undefined ? [`${p} 不在主存，缺页。还有空位，直接放进来。缺页共 ${F} 次。`, `${p} は主記憶にないのでページフォールト。空きがあるので、そのまま読み込みます。ここまで ${F} 回。`]
        : [`${p} 不在主存，缺页。没有空位，换出${lru ? "最久没用的" : "最早进来的"} ${gone}。缺页共 ${F} 次。`, `${p} は主記憶にないのでページフォールト。空きがないので、${lru ? "最も長く使われていない" : "最も前に読み込んだ"} ${gone} を追い出します。ここまで ${F} 回。`], p, 2, gone);
    }
    const last = out[out.length - 1], tip = n === 3
      ? lru ? ["这组参照列里 LRU 反而比 FIFO 多 1 次，因为换出的 2 马上又要用。", "この参照列では LRU のほうが FIFO より 1 回多くなります。追い出した 2 がすぐにまた必要になるからです。"]
        : ["访问 4 的时候，刚用过的 1 照样被换出，因为它进来得最早。换成 LRU 比一比。", "4 を参照したとき、使ったばかりの 1 が追い出されました。最初に読み込んだページだからです。LRU に変えて比べてみてください。"]
      : lru ? ["4 个ページ枠时是 LRU 更少（FIFO 6 次）。哪种更好，要看参照列和枠数。", "ページ枠が 4 個なら LRU のほうが少なくなります（FIFO は 6 回）。どちらが良いかは、参照列と枠の数で変わります。"]
        : ["多给 1 个ページ枠，FIFO 还是 6 次。枠多了，缺页不一定变少。", "ページ枠を 1 個増やしても、FIFO は 6 回のままです。枠を増やせば必ず減るとは限りません。"];
    last.say = [`${last.say[0].replace(/缺页共 \d+ 次。/, "")}<br>${m} 缺页共 <strong>${F} 次</strong>。${tip[0]}`, `${last.say[1].replace(/ここまで \d+ 回。/, "")}<br>${m} は合計 <strong>${F} 回</strong>。${tip[1]}`];
    return out;
  }
});
LAB.steps("03-2-backup", {
  title: ["每天备份，出故障后一份份装回去", "毎日バックアップを取り、障害の後に 1 つずつ戻す"],
  lead: ["先用差分走到底，再换成増分，数一数恢复时用了几份。然后把故障改到周五再比一次。", "まず差分で最後まで進め、次に増分に変えて、復元に何個使うかを数えます。その後、障害を金曜に変えてもう一度比べてください。"],
  inputs: [
    { key: "m", label: ["周一起每天用", "月曜からの方式"], value: "d", options: [["f", ["フル (full)", "フル (full)"]], ["d", ["差分 (differential)", "差分 (differential)"]], ["i", ["増分 (incremental)", "増分 (incremental)"]]] },
    { key: "n", label: ["哪天早上出故障", "障害が起きる朝"], value: 3, options: [[2, ["周三", "水曜"]], [3, ["周四", "木曜"]], [4, ["周五", "金曜"]]] }],
  steps({ m, n }, L) {
    const zh = ["周日", "周一", "周二", "周三", "周四", "周五"], ja = ["日曜", "月曜", "火曜", "水曜", "木曜", "金曜"], sh = i => L([zh[i].slice(1), ja[i][0]]), upto = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const has = d => !d || m === "f" ? upto(0, d) : m === "d" ? upto(1, d) : [d], out = [], used = [], back = new Set(); let made = -1, broken = false;
    const cell = (i, on = true) => `<span class="lab-cell lab-${on ? i ? 2 : 1 : 0}" style="min-width:32px">${sh(i)}</span>`;
    const snap = say => out.push({ say, view: `<p style="margin-bottom:6px">${L(["每天的备份里装了哪几天的数据", "各日のバックアップに入っているデータ"])}</p>${upto(0, n).map(d => `<div style="display:grid;grid-template-columns:3em minmax(0,1fr) 4em;gap:8px;align-items:center;margin:0 0 4px"><span>${L([zh[d], ja[d]])}</span><div class="lab-cells">${d <= made ? has(d).map(i => cell(i)).join("") : `<span class="lab-cell lab-0">${L(["还没做", "まだ"])}</span>`}</div><b>${used.includes(d) ? L([`第 ${used.indexOf(d) + 1} 份`, `${used.indexOf(d) + 1} 個目`]) : ""}</b></div>`).join("")}
      <p style="margin:12px 0 6px">${L(broken ? ["已经恢复的数据", "復元できたデータ"] : ["磁盘上的数据", "ディスク上のデータ"])}</p><div class="lab-cells">${upto(0, n).map(i => cell(i, broken ? back.has(i) : i <= made)).join("")}</div>` });
    for (const d of upto(0, n)) {
      made = d;
      snap(!d ? ["周日做一次全量备份，到周日为止的数据全在里面。", "日曜にフルバックアップを取ります。日曜までのデータがすべて入ります。"]
        : m === "f" ? [`${zh[d]}又做全量，把到今天为止的数据全部再存一遍。`, `${ja[d]}もフルバックアップです。今日までのデータをすべて保存し直します。`]
        : m === "d" ? [`${zh[d]}做差分，存的是「周日全量以后」的全部变更，一共 ${d} 天。`, `${ja[d]}は差分です。「日曜のフル以降」の変更をすべて保存するので、${d} 日分になります。`]
        : [`${zh[d]}做増分，只存「上一次备份以后」的变更，也就是当天这 1 天。`, `${ja[d]}は増分です。「前回のバックアップ以降」の変更だけなので、当日の 1 日分です。`]);
    }
    broken = true;
    snap([`${zh[n + 1]}早上磁盘坏了，数据全没了。要恢复到${zh[n]}晚上。`, `${ja[n + 1]}の朝にディスクが壊れ、データがすべて失われました。${ja[n]}の夜の状態に戻します。`]);
    const need = m === "f" ? [n] : m === "d" ? [0, n] : upto(0, n);
    for (const d of need) {
      used.push(d); has(d).forEach(i => back.add(i));
      snap(m === "f" ? [`装回${zh[n]}的全量，一次就齐了。`, `${ja[n]}のフルを戻すと、1 回ですべてそろいます。`]
        : !d ? ["先装回周日的全量，回到周日的状态。", "まず日曜のフルを戻し、日曜の状態にします。"]
        : m === "d" ? [`再装${zh[n]}的差分。前面几天的变更都在里面，中间的不用装。`, `次に${ja[n]}の差分を戻します。それまでの変更がすべて入っているので、途中の差分は不要です。`]
        : [`接着装${zh[d]}的増分，补上${zh[d]}这一天。`, `続けて${ja[d]}の増分を戻し、${ja[d]}の分を加えます。`]);
    }
    const last = out[out.length - 1], c = need.length;
    last.say = m === "f" ? [`${last.say[0]}<br>一共 <strong>${c} 份</strong>。恢复最省事，代价是每天都要存全部。`, `${last.say[1]}<br>使ったのは <strong>${c} 個</strong>。復元は最も簡単ですが、毎日すべてを保存する必要があります。`]
      : m === "d" ? [`${last.say[0]}<br>一共 <strong>${c} 份</strong>。故障晚几天也是 ${c} 份，只是差分会越来越大。`, `${last.say[1]}<br>使ったのは <strong>${c} 個</strong>。障害が遅くなっても ${c} 個のままですが、差分は日ごとに大きくなります。`]
      : [`${last.say[0]}<br>一共 <strong>${c} 份</strong>，要按顺序装，缺一份就补不齐。故障每晚一天就多一份。`, `${last.say[1]}<br>使ったのは <strong>${c} 個</strong>。順番に戻し、1 つでも欠けるとそろいません。障害が 1 日遅れるごとに 1 個増えます。`];
    return out;
  }
});
