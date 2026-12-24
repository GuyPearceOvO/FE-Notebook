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
