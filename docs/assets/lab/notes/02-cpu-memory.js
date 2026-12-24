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
