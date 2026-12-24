LAB.steps("03-1-rr", {
  title: ["换个时间片，看谁先做完", "タイムクォンタムを変えて、終わる順番を見る"],
  lead: ["还是上面的 A、B、C 三个任务。选一个时间片，一步步看 CPU 给了谁、谁回到队尾。", "タスクは上と同じ A・B・C です。タイムクォンタムを選んで、CPU が誰に渡り、誰が最後尾へ回るかを一歩ずつ見ます。"],
  inputs: [{ key: "q", label: ["时间片（タイムクォンタム, time quantum）", "タイムクォンタム (time quantum)"], value: 2, options: [[1], [2], [3], [4]] }],
  steps({ q }, L) {
    const T = { A: [0, 4], B: [1, 3], C: [2, 1] }, left = { A: 4, B: 3, C: 1 }, end = {}, cls = { A: 1, B: 2, C: 3 };
    let t = 0, line = [], ready = ["A"], came = new Set("A"); const out = [];
    const arrive = to => { for (const k of "BC") if (!came.has(k) && T[k][0] <= to) { came.add(k); ready.push(k); } };
    const cell = (k, txt = k) => `<span class="lab-cell lab-${cls[k] ?? 0}">${txt}</span>`;
    const snap = say => out.push({
      say, view: `<p>${L(["CPU 时间线，一格是 1", "CPU の時間軸（1 マス = 1）"])}</p><div class="lab-cells">${Array.from({ length: 8 }, (_, i) => line[i] ? cell(line[i]) : cell("", "·")).join("")}</div>
        <p style="margin-top:12px">${L(["就绪队列（左边先上）", "実行可能の列（左が先頭）"])}</p><div class="lab-cells">${ready.length ? ready.map(k => cell(k, `${k} ${L(["剩", "残り"])}${left[k]}`)).join("") : cell("", L(["空", "なし"]))}</div>` });
    snap(["时刻 0，只有 A 到了。", "時刻 0。到着しているのは A だけです。"]);
    while (ready.length) {
      const k = ready.shift(), run = Math.min(q, left[k]), from = t;
      line.push(...Array(run).fill(k)); t += run; left[k] -= run;
      const before = ready.length; arrive(t); const nw = ready.slice(before);
      const zh = nw.length ? `期间 ${nw.join("、")} 到达，排进队列。` : "", ja = nw.length ? `その間に ${nw.join("・")} が到着し、列に並びます。` : "";
      if (left[k]) { ready.push(k); snap([`${k} 跑了 ${run}（时刻 ${from}〜${t}）。${zh}${k} 还剩 ${left[k]}，${ready.length > 1 ? "回到队尾" : "队里没有别人，接着跑"}。`, `${k} が ${run} だけ実行（時刻 ${from}〜${t}）。${ja}${k} は残り ${left[k]} なので、${ready.length > 1 ? "最後尾へ回ります" : "ほかに誰もおらず、続けて実行します"}。`]); }
      else { end[k] = t; snap([`${k} 跑了 ${run}（时刻 ${from}〜${t}），做完了。${zh}TAT = ${t} − ${T[k][0]} = ${t - T[k][0]}。`, `${k} が ${run} だけ実行（時刻 ${from}〜${t}）して終了。${ja}TAT = ${t} − ${T[k][0]} = ${t - T[k][0]}。`]); }
    }
    const tat = ["A", "B", "C"].map(k => end[k] - T[k][0]), sum = tat.reduce((a, b) => a + b), avg = (sum / 3).toFixed(2), last = out[out.length - 1];
    const fc = q >= 4;
    last.say = [`${last.say[0]}<br>平均 TAT = (${tat.join(" + ")}) ÷ 3 ≈ <strong>${avg}</strong>。${fc ? "时间片长到每个任务一次就能跑完，结果和到着順一模一样。" : "换个时间片再走一遍，比一比 C 什么时候做完。"}`, `${last.say[1]}<br>平均 TAT = (${tat.join(" + ")}) ÷ 3 ≈ <strong>${avg}</strong>。${fc ? "どのタスクも 1 回で終わる長さなので、到着順と同じ結果になります。" : "別の値でもう一度進めて、C がいつ終わるかを比べてみてください。"}`];
    return out;
  }
});
LAB.steps("03-1-pv", {
  title: ["做 P 和 V，看 S 怎么变、谁在等", "P と V を進めて、S の値と待つタスクを見る"],
  lead: ["先用初始值 1 走到底，再换成 2，看能同时进去几个任务。", "まず初期値 1 で最後まで進め、次に 2 に変えて、同時に何個のタスクが使えるかを見てください。"],
  inputs: [{ key: "n", label: ["セマフォ (semaphore) S 的初始值", "セマフォ (semaphore) S の初期値"], value: 1, options: [[1], [2]] }],
  steps({ n }, L) {
    const all = ["A", "B", "C"].slice(0, n + 1), cls = { A: 1, B: 2, C: 3 }, out = [];
    let S = n, use = [], wait = [], done = [];
    const row = (name, list) => `<p style="margin:12px 0 4px">${L(name)}</p><div class="lab-cells">${list.length ? list.map(k => `<span class="lab-cell lab-${cls[k]}">${k}</span>`).join("") : `<span class="lab-cell lab-0">${L(["空", "なし"])}</span>`}</div>`;
    const snap = say => out.push({ say, view: `<div class="lab-cells"><span class="lab-cell">S = ${String(S).replace("-", "−")}</span></div>` + row(["正在使用共享资源", "共有資源を使用中"], use) + row(["待ち状態（在等）", "待ち状態"], wait) + row(["用完了", "使い終わった"], done) });
    snap([`S = ${n}，意思是还能进 ${n} 个任务。${all.join("、")} 都想用同一个资源。`, `S = ${n} は、あと ${n} 個のタスクが使えるという意味です。${all.join("・")} が同じ資源を使おうとしています。`]);
    for (const k of all) {
      S--;
      if (S >= 0) { use.push(k); snap([`${k} 做 P（申请）：S 减 1，变成 ${S}。没有小于 0，${k} 可以进去用。`, `${k} が P（要求）：S は 1 減って ${S}。0 より小さくないので、${k} は使い始めます。`]); }
      else { wait.push(k); snap([`${k} 做 P（申请）：S 减 1，变成 −${-S}。小于 0，${k} 进待ち状態。`, `${k} が P（要求）：S は 1 減って −${-S}。0 より小さいので、${k} は待ち状態に入ります。`]); }
    }
    while (use.length) {
      const k = use.shift(), w = wait.shift(); S++; done.push(k);
      if (w) { use.push(w); snap([`${k} 用完，做 V（释放）：S 加 1，变成 ${S}。有人在等，叫醒 ${w}，换 ${w} 进去用。`, `${k} が使い終わって V（解放）：S は 1 増えて ${S}。待っている ${w} を起こし、${w} が使い始めます。`]); }
      else snap([`${k} 用完，做 V（释放）：S 加 1，变成 ${S}。没有人在等，不用叫醒谁。`, `${k} が使い終わって V（解放）：S は 1 増えて ${S}。待っているタスクはないので、誰も起こしません。`]);
    }
    const last = out[out.length - 1];
    last.say = [`${last.say[0]}<br>S 回到了初始值 ${n}。<strong>初始值是几，就最多几个任务同时用。</strong>`, `${last.say[1]}<br>S は初期値の ${n} に戻りました。<strong>同時に使えるタスクの数は、初期値で決まります。</strong>`];
    return out;
  }
});
LAB.steps("03-1-recursion", {
  title: ["一次次调用 g，看调用树怎么长出来", "g の呼出しを 1 回ずつ進めて、木が育つ順番を見る"],
  lead: ["用上面的函数 g。每按一次「下一步」就多一次调用，注意右边那半棵树什么时候才开始。", "上の関数 g を使います。「次へ」を押すたびに呼出しが 1 回増えます。右側の枝がいつ始まるかに注目してください。"],
  inputs: [{ key: "x", label: ["最开始调用", "最初の呼出し"], value: 5, options: [[3, "g(3)"], [4, "g(4)"], [5, "g(5)"]] }],
  steps({ x }, L) {
    // 先建好整棵树：叶子从左到右排，父节点放在两个孩子中间
    const nodes = []; let leaf = 0;
    const build = (v, d) => {
      const n = { v, d, no: nodes.length + 1 }; nodes.push(n);
      if (v <= 2) { n.val = v; n.end = n.no; n.px = 32 + 64 * leaf++; }
      else { n.kids = [build(v - 1, d + 1), build(v - 2, d + 1)]; n.val = n.kids[0].val + n.kids[1].val; n.end = n.kids[1].end; n.px = (n.kids[0].px + n.kids[1].px) / 2; }
      return n;
    };
    const root = build(x, 0), W = leaf * 64, H = 64 * (x - 1) - 18, out = [];
    const view = t => {
      const line = n => (n.kids || []).map(k => k.no <= t ? `<line x1="${n.px}" y1="${n.d * 64 + 45}" x2="${k.px}" y2="${k.d * 64 + 1}" stroke="var(--cds-chart-axis)" stroke-width="1.5"/>` : "").join("");
      const box = n => {
        const c = `var(--cds-chart-categorical-${n.end <= t ? 3 : 2})`;
        return `<g><rect x="${n.px - 29}" y="${n.d * 64 + 1}" width="58" height="44" rx="5" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="${n.no === t ? 3 : 1.5}"/><text x="${n.px}" y="${n.d * 64 + 19}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">g(${n.v})</text><text x="${n.px}" y="${n.d * 64 + 37}" text-anchor="middle" font-size="13" fill="currentColor">${n.end <= t ? "= " + n.val : L(["等结果", "計算中"])}</text></g>`;
      };
      const on = nodes.filter(n => n.no <= t);
      return `<div class="lab-cells" style="margin-bottom:10px"><span class="lab-cell">cnt = ${t}</span></div>
        <svg viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.15}px" role="img" aria-label="${L(["调用树", "呼出しの木"])}">${on.map(line).join("")}${on.map(box).join("")}</svg>
        <p style="margin:12px 0 4px">${L(["调用顺序", "呼出しの順番"])}</p><div class="lab-cells">${on.length ? on.map(n => `<span class="lab-cell">g(${n.v})</span>`).join("") : `<span class="lab-cell lab-0">${L(["还没有", "まだなし"])}</span>`}</div>`;
    };
    out.push({ view: view(0), say: [`还没调用，cnt = 0。`, `まだ呼び出していないので、cnt = 0 です。`] });
    nodes.forEach((n, i) => {
      const t = i + 1;
      if (n.kids) return out.push({ view: view(t), say: [`调用 g(${n.v})，cnt 变成 ${t}。${n.v} 比 2 大，要先等 g(${n.v - 1}) 的结果。`, `g(${n.v}) を呼び出し、cnt は ${t}。${n.v} は 2 より大きいので、まず g(${n.v - 1}) の結果を待ちます。`] });
      // 这次返回后，跟着一起算完的上层调用（从下往上）
      const up = nodes.filter(m => m.kids && m.end === t).reverse(), sum = up.map(m => `g(${m.v}) = ${m.kids[0].val} + ${m.kids[1].val} = ${m.val}`);
      const nx = nodes[t], par = nx && nodes.find(m => m.kids?.includes(nx));
      out.push({ view: view(t), say: [
        `调用 g(${n.v})，cnt 变成 ${t}，直接返回 ${n.v}。${sum.length ? `于是 ${sum.join("，")}。` : ""}${nx ? `接着轮到 g(${par.v}) 右边的 g(${nx.v})。` : `<br>结果是 <strong>${root.val}</strong>，一共调用 <strong>${t}</strong> 次，正好是树上的格子数。左边整棵算完，才轮到右边。`}`,
        `g(${n.v}) を呼び出し、cnt は ${t}。すぐに ${n.v} を返します。${sum.length ? `これで ${sum.join("、")} と決まります。` : ""}${nx ? `次は g(${par.v}) の右側、g(${nx.v}) の番です。` : `<br>戻り値は <strong>${root.val}</strong>、呼出しは全部で <strong>${t}</strong> 回で、木の節の数と同じです。左側をすべて計算し終えてから、右側に進みます。`}`] });
    });
    return out;
  }
});
