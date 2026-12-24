LAB.steps("10-cpm", {
  title: ["一格一格填，算出关键路径", "1 マスずつ埋めて、クリティカルパス (critical path) を出す"],
  lead: ["还是上面的 A〜F 六个作业。先点到第 5 步，看 14 天怎么来的；再点到最后，看哪几个点上下两格相同。", "作業は上と同じ A〜F です。まず 5 番目まで進めて 14 日の出し方を、続けて最後まで進めて、上下の数字が同じになる点を見てください。"],
  steps(s, L) {
    // 节点：[圆心 x, 圆心 y, 双格左上角 y]；边：[作业, 天数, 起点, 终点, 文字 x, 文字 y]
    const P = { 1: [22, 120, 64], 2: [92, 120, 64], 3: [166, 75, 19], 4: [166, 165, 183], 5: [240, 120, 64], 6: [314, 120, 64] };
    const E = [["A", 3, 1, 2, 57, 112], ["B", 4, 2, 3, 124, 88], ["C", 2, 2, 4, 122, 160], ["D", 5, 3, 5, 208, 88], ["E", 6, 4, 5, 210, 160], ["F", 2, 5, 6, 277, 112]];
    const pic = (early, late, node, row, use, done) => {
      const edge = ([k, d, a, b, x, y]) => {
        const [x1, y1] = P[a], [x2, y2] = P[b], n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n * 14, uy = (y2 - y1) / n * 14;
        const c = done && "ABDF".includes(k) ? 2 : use.includes(k) ? 1 : 0, col = c ? `var(--cds-chart-categorical-${c})` : "var(--cds-chart-axis)";
        return `<path d="M${x1 + ux} ${y1 + uy}L${x2 - ux} ${y2 - uy}" fill="none" stroke="${col}" stroke-width="${c ? 3.2 : 1.6}" marker-end="url(#lab10-ar)"/><text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="600" fill="${c ? col : "var(--cds-text-primary)"}">${k} ${d}</text>`;
      };
      const box = (i, v, r) => {
        const [x, , y] = P[i], c = done && early[i] === late[i] ? 2 : +i === node && r === row ? 1 : 0, col = c ? `var(--cds-chart-categorical-${c})` : "var(--cds-chart-axis)";
        return `<rect x="${x - 17}" y="${y + r * 19}" width="34" height="19" fill="${c ? col : "none"}" fill-opacity=".15" stroke="${col}" stroke-width="${c ? 2 : 1}"${v == null ? ' stroke-dasharray="3 3"' : ""}/><text x="${x}" y="${y + r * 19 + 14.5}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--cds-text-primary)">${v ?? ""}</text>`;
      };
      return `<p>${L(["上格 = 最早，下格 = 最晚", "上 = 最早、下 = 最遅"])}</p><svg viewBox="0 0 336 228" role="img" aria-label="${L(["六个节点的箭线图", "六つの結合点のアローダイアグラム"])}"><defs><marker id="lab10-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${E.map(edge).join("")}${Object.keys(P).map(i => `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="13" fill="none" stroke="var(--cds-chart-axis)" stroke-width="1.5"/><text x="${P[i][0]}" y="${P[i][1] + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--cds-text-primary)">${i}</text>${box(i, early[i], 0)}${box(i, late[i], 1)}`).join("")}</svg>`;
    };
    const early = { 1: 0 }, late = {}, out = [];
    const snap = (node, row, use, say, done) => out.push({ view: pic({ ...early }, { ...late }, node, row, use, done), say });
    const fwd = (n, v, use, say) => { early[n] = v; snap(n, 0, use, say); }, back = (n, v, use, say) => { late[n] = v; snap(n, 1, use, say); };
    fwd(2, 3, "A", ["往前算。节点 1 从 0 开始，A 要 3 天：0 + 3 = <strong>3</strong>。", "前から足します。結合点 1 は 0 から始まり、A に 3 日かかるので 0 + 3 = <strong>3</strong> です。"]);
    fwd(3, 7, "B", ["只有 B 通到节点 3：3 + 4 = <strong>7</strong>。", "結合点 3 に入るのは B だけなので、3 + 4 = <strong>7</strong> です。"]);
    fwd(4, 5, "C", ["只有 C 通到节点 4：3 + 2 = <strong>5</strong>。", "結合点 4 に入るのは C だけなので、3 + 2 = <strong>5</strong> です。"]);
    fwd(5, 12, "DE", ["两条路汇合：D 这边 7 + 5 = 12，E 这边 5 + 6 = 11。两边都做完才能往下，所以取大的 <strong>12</strong>。", "二つの道が合流します。D 側は 7 + 5 = 12、E 側は 5 + 6 = 11。両方そろうまで進めないので、大きい <strong>12</strong> を取ります。"]);
    fwd(6, 14, "F", ["12 + 2 = <strong>14</strong>。整个项目最快 14 天做完。", "12 + 2 = <strong>14</strong>。全体は最短 14 日で終わります。"]);
    back(6, 14, "", ["现在往回算「最晚什么时候到也不耽误」。终点不能超过 14 天，下格就填 <strong>14</strong>。", "次は後ろから、「遅くともいつまでなら全体が遅れないか」を出します。終点は 14 日を超えられないので、下も <strong>14</strong> です。"]);
    back(5, 12, "F", ["F 要 2 天：14 − 2 = <strong>12</strong>。", "F に 2 日かかるので、14 − 2 = <strong>12</strong> です。"]);
    back(4, 6, "E", ["E 要 6 天：12 − 6 = <strong>6</strong>。上格是 5，所以这里能晚 1 天。", "E に 6 日かかるので、12 − 6 = <strong>6</strong> です。上は 5 なので、ここは 1 日遅れても間に合います。"]);
    back(3, 7, "D", ["D 要 5 天：12 − 5 = <strong>7</strong>。和上格一样，一天都不能晚。", "D に 5 日かかるので、12 − 5 = <strong>7</strong> です。上と同じなので、1 日も遅れられません。"]);
    back(2, 3, "BC", ["两条路分叉：B 这边 7 − 4 = 3，C 这边 6 − 2 = 4。要让两边都来得及，取小的 <strong>3</strong>。", "二つの道に分かれます。B 側は 7 − 4 = 3、C 側は 6 − 2 = 4。両方に間に合わせるため、小さい <strong>3</strong> を取ります。"]);
    back(1, 0, "A", ["3 − 3 = <strong>0</strong>，回到起点，全部填完了。", "3 − 3 = <strong>0</strong>。始点に戻り、全部埋まりました。"]);
    snap(0, 0, "", ["上下相同的点是 1、2、3、5、6，连起来就是关键路径（クリティカルパス, critical path）<strong>A → B → D → F</strong>。这条路上晚一天，整体就晚一天。", "上下が同じ点は 1・2・3・5・6 です。つなぐとクリティカルパスの <strong>A → B → D → F</strong> になります。この道が 1 日遅れると、全体も 1 日遅れます。"], true);
    return out;
  }
});
LAB.tune("10-shorten", {
  title: ["缩短 D 和 E，看总工期少几天", "D と E を縮めて、全体が何日減るかを見る"],
  lead: ["先把 D 从 5 天拖到 2 天，看总工期少了几天。再把 E 拖到 4 天。最后把 D 拖回 5 天，看 E 还有没有用。", "まず D を 5 日から 2 日にして、全体が何日減るかを見ます。次に E を 4 日にします。最後に D を 5 日へ戻し、E の短縮が効いているかを見てください。"],
  inputs: [
    { key: "d", label: ["D 的天数", "D の日数"], min: 1, max: 5, value: 5, show: v => [`${v} 天`, `${v} 日`] },
    { key: "e", label: ["E 的天数", "E の日数"], min: 1, max: 6, value: 6, show: v => [`${v} 天`, `${v} 日`] }],
  view({ d, e }, L) {
    const p = 9 + d, q = 7 + e, u = L([" 天", " 日"]);
    const bar = (n, v, c) => `<div class="lab-bar"><span>${n}</span><i class="lab-${c}" style="width:${v / 14 * 100}%"></i><b>${v}${u}</b></div>`;
    return `<p>${L(["A 3 天、B 4 天、C 2 天、F 2 天不变", "A 3 日・B 4 日・C 2 日・F 2 日はそのまま"])}</p>` + bar("A→B→D→F", p, 2) + bar("A→C→E→F", q, 1) + bar(L(["总工期", "全体"]), Math.max(p, q), 3);
  },
  say({ d, e }) {
    const p = 9 + d, q = 7 + e, t = Math.max(p, q), cut = 14 - t, k = p > q ? "A → B → D → F" : "A → C → E → F";
    const spent = 5 - d + 6 - e;
    const zh = [`总工期看最长的路：<strong>${t} 天</strong>${cut ? `，比原来少 ${cut} 天` : ""}。`], ja = [`全体は一番長い道で決まり、<strong>${t} 日</strong>です${cut ? `（元より ${cut} 日短縮）` : ""}。`];
    if (p === q) { zh.push("两条路一样长，都是关键路径。想再缩短，D 和 E 要一起缩。"); ja.push("二つの道が同じ長さで、どちらもクリティカルパス (critical path) です。さらに縮めるには、D と E の両方を縮める必要があります。"); }
    else {
      zh.push(`关键路径是 ${k}。`); ja.push(`クリティカルパス (critical path) は ${k} です。`);
      if (!cut && spent) { zh.push("缩短的作业不在这条路上，总工期一天也没少。"); ja.push("縮めた作業はこの道にないため、全体は 1 日も減りません。"); }
      else if (q > p) { zh.push("它换成了另一条路，再缩短 D 也没用，要缩短 E。"); ja.push("別の道に入れ替わったので、D をさらに縮めても効果はなく、縮めるなら E です。"); }
      else { zh.push("要缩短 D 才有用，缩短 E 没用。"); ja.push("効果があるのは D の短縮で、E を縮めても変わりません。"); }
    }
    return [zh.join(""), ja.join("")];
  }
});
LAB.tune("10-evm", {
  title: ["改进度和花费，看 SV 和 CV 的正负", "進み具合と費用を変えて、SV と CV の符号を見る"],
  lead: ["第 5 天，按计划该刷完 5 面。先把刷完的面数从 4 拖到 7，再把花费拖到 8 万，看哪个数变成负的。", "5 日目、計画では 5 面終わっているはずです。まず塗り終えた面を 4 から 7 へ、次に使った額を 8 万円へ動かして、どの値が負になるかを見てください。"],
  inputs: [
    { key: "ev", label: ["实际刷完", "塗り終えた面"], min: 1, max: 10, value: 4, show: v => [`${v} 面`, `${v} 面`] },
    { key: "ac", label: ["实际花了", "使った額"], min: 1, max: 10, value: 6, show: v => [`${v} 万`, `${v} 万円`] }],
  view({ ev, ac }, L) {
    const bar = (n, v, c) => `<div class="lab-bar"><span>${n}</span><i class="lab-${c}" style="width:${v * 10}%"></i><b>${v}${L([" 万", " 万円"])}</b></div>`;
    return bar(L(["PV 计划", "PV 計画"]), 5, 3) + bar(L(["EV 干完的", "EV 出来高"]), ev, 1) + bar(L(["AC 花掉的", "AC 実費"]), ac, 2);
  },
  say({ ev, ac }) {
    const m = v => v < 0 ? "−" + -v : v ? "+" + v : "0", sv = ev - 5, cv = ev - ac, r = v => +v.toFixed(2);
    const f = `SV = ${ev} − 5 = <strong>${m(sv)}</strong>，CV = ${ev} − ${ac} = <strong>${m(cv)}</strong>`;
    const S = sv < 0 ? ["进度落后", "予定より遅れ"] : sv ? ["进度超前", "予定より先行"] : ["进度刚好", "予定どおり"];
    const C = cv < 0 ? ["超支", "予算超過"] : cv ? ["省了钱", "予算内"] : ["花费刚好", "費用は計画どおり"];
    const eac = +(10 * ac / ev).toFixed(1);
    return [`${f}<br>${S[0]}，${C[0]}。SPI = ${r(ev / 5)}，CPI = ${r(ev / ac)}。${ev === 10 ? `10 面全刷完了，一共花了 ${ac} 万。` : `照这样刷完 10 面，要花 10 × ${ac} ÷ ${ev} ≈ ${eac} 万。`}`.replace("≈", 100 * ac % ev ? "≈" : "="),
      `${f.replace("，", "、")}<br>${S[1]}、${C[1]}です。SPI = ${r(ev / 5)}、CPI = ${r(ev / ac)}。${ev === 10 ? `10 面すべて終わり、合計 ${ac} 万円でした。` : `この調子で 10 面を塗り終えると、10 × ${ac} ÷ ${ev} ≈ ${eac} 万円かかります。`}`.replace("≈", 100 * ac % ev ? "≈" : "=")];
  }
});
LAB.tune("10-rpo-rto", {
  title: ["改备份间隔和恢复用时，看目标守不守得住", "バックアップ (backup) の間隔と復旧の時間を変えて、目標を守れるか見る"],
  lead: ["假设目标是 RPO 24 小时、RTO 8 小时。先把备份改成每 48 小时一次，再改成每 6 小时；然后把恢复用时拖过 8 小时。", "目標を RPO 24 時間、RTO 8 時間とします。まずバックアップを 48 時間ごと、次に 6 時間ごとに変え、その後、復旧にかかる時間を 8 時間より長くしてみてください。"],
  inputs: [
    { key: "b", label: ["每隔多久备份一次", "バックアップの間隔"], value: 24, options: [[48, ["48 小时", "48 時間"]], [24, ["24 小时", "24 時間"]], [6, ["6 小时", "6 時間"]], [1, ["1 小时", "1 時間"]]] },
    { key: "r", label: ["恢复要花多久", "復旧にかかる時間"], min: 1, max: 24, value: 4, show: v => [`${v} 小时`, `${v} 時間`] }],
  view({ b, r }, L) {
    const X = 216, k = 4.2, rect = (x, w, c) => `<rect x="${x}" y="24" width="${w}" height="30" fill="var(--cds-chart-categorical-${c})" fill-opacity=".25" stroke="var(--cds-chart-categorical-${c})" stroke-width="1.5"/>`;
    const t = (x, y, a, s, w = 400) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="13.5" font-weight="${w}" fill="var(--cds-text-primary)">${s}</text>`;
    const goal = (x, s) => `<path d="M${x} 20V68" stroke="var(--cds-text-primary)" stroke-width="1.6" stroke-dasharray="4 3"/>` + t(x, 83, "middle", s);
    return `<p style="display:flex;justify-content:space-between;gap:12px;max-width:620px;margin:0 auto 6px"><b>${L([`最多丢 ${b} 小时的数据`, `失うデータ 最大 ${b} 時間分`])}</b><b>${L([`停 ${r} 小时`, `停止 ${r} 時間`])}</b></p><svg viewBox="0 0 336 90" role="img" aria-label="${L([`最多丢 ${b} 小时数据，停 ${r} 小时`, `失うデータは最大 ${b} 時間分、停止は ${r} 時間`])}">${rect(X - b * k, b * k, 2)}${rect(X, r * k, 1)}<path d="M${X} 19V62" stroke="var(--cds-text-primary)" stroke-width="2.5"/>${t(X, 14, "middle", L(["故障", "障害"]), 700)}${goal(X - 24 * k, "RPO 24")}${goal(X + 8 * k, "RTO 8")}</svg>`;
  },
  say({ b, r }) {
    const p = b <= 24, q = r <= 8;
    return [`最坏是在下次备份之前出事，丢 ${b} 小时的数据：RPO <strong>${p ? "守住了" : "没守住"}</strong>。停 ${r} 小时：RTO <strong>${q ? "守住了" : "没守住"}</strong>。<br>${!p && q ? "恢复再快，没备份的数据也回不来。要守 RPO，就得备份得更勤。" : p && !q ? "备份再勤，也不会让恢复变快。要守 RTO，得靠备用设备或演练。" : p ? "RPO 靠备份间隔，RTO 靠恢复速度，两个分开管。" : "两边要分别想办法：备份更勤，恢复更快。"}`,
      `最悪の場合、次のバックアップの直前に障害が起き、${b} 時間分のデータを失います。RPO は<strong>${p ? "守れます" : "守れません"}</strong>。停止は ${r} 時間で、RTO は<strong>${q ? "守れます" : "守れません"}</strong>。<br>${!p && q ? "復旧が速くても、バックアップしていないデータは戻りません。RPO を守るには間隔を短くします。" : p && !q ? "バックアップを増やしても、復旧は速くなりません。RTO を守るには予備の機器や訓練が必要です。" : p ? "RPO はバックアップの間隔、RTO は復旧の速さで決まり、別々に考えます。" : "それぞれに対策が要ります。間隔を短くし、復旧も速くします。"}`];
  }
});
