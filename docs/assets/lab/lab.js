/* 详解里的「动手试试」公共组件。各篇的内容写在 notes/<详解文件名>.js，用 LAB.steps / LAB.tune / LAB.choose / LAB.custom 登记。
   直接打开详解页：页尾的 <script src=".../lab.js" data-note="<文件名>"> 自己启动。
   网站阅读页：app.js 把详解放进 shadow DOM 后调用 LAB.mount(root, 文件名, 语言)。 */
(() => {
  if (window.LAB) return;
  const BASE = new URL(".", document.currentScript.src).href, defs = {}, loading = {};
  const CSS = `
[data-lab]:not(:empty){margin:22px 0;border:2px solid var(--cds-chart-categorical-1);border-radius:8px;padding:14px 16px;color:var(--cds-text-primary);line-height:1.65}
[data-lab] *{box-sizing:border-box;min-width:0}
.lab-h{margin:0 0 4px;font-size:17px;font-weight:700}.lab-h small{font-size:13px;font-weight:600;color:var(--cds-chart-categorical-1);margin-right:8px}
.lab-lead{margin:0 0 12px;font-size:15px;color:var(--cds-text-secondary)}
.lab-row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:0 0 12px}
.lab-row>span{font-size:14px;font-weight:600}
[data-lab] button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:6px 14px;border:1.5px solid var(--cds-chart-axis);border-radius:6px;background:none;color:inherit;cursor:pointer}
[data-lab] button:hover:not(:disabled,.lab-main,[aria-pressed=true]){background:var(--cds-chart-reference-tint)}
[data-lab] button[aria-pressed=true],[data-lab] button.lab-main{background:var(--cds-text-primary);color:var(--cds-chart-reference-tint);border-color:var(--cds-text-primary)}
[data-lab] button:disabled{opacity:.4;cursor:default}
[data-lab] :focus-visible{outline:3px solid var(--cds-chart-categorical-1);outline-offset:2px}
.lab-range{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;margin:0 0 6px;font-size:14px;font-weight:600}
.lab-range output{font-variant-numeric:tabular-nums}
.lab-range input{grid-column:1/-1;width:100%;height:36px;margin:0;accent-color:var(--cds-chart-categorical-1);cursor:pointer}
.lab-say{margin:12px 0;padding:8px 12px;background:var(--cds-chart-reference-tint);border-radius:6px;font-size:15px;min-height:3.3em}
.lab-view{font-size:15px;overflow-x:auto}.lab-view svg{display:block;width:100%;max-width:620px;height:auto;margin:0 auto}
.lab-view p{margin:0 0 8px}
.lab-n{margin-left:auto;font-size:14px;color:var(--cds-text-secondary);font-variant-numeric:tabular-nums}
.lab-opts{display:grid;gap:8px;margin:0 0 12px}[data-lab] .lab-opts button{text-align:left;font-weight:400;padding:9px 14px}
.lab-cells{display:flex;flex-wrap:wrap;gap:4px}
.lab-cell{min-width:38px;height:38px;padding:0 6px;display:grid;place-items:center;border:1.5px solid var(--cds-chart-axis);border-radius:5px;font-weight:600;font-variant-numeric:tabular-nums}
.lab-1{border-color:var(--cds-chart-categorical-1);background:color-mix(in srgb,var(--cds-chart-categorical-1) 15%,transparent)}
.lab-2{border-color:var(--cds-chart-categorical-2);background:color-mix(in srgb,var(--cds-chart-categorical-2) 15%,transparent)}
.lab-3{border-color:var(--cds-chart-categorical-3);background:color-mix(in srgb,var(--cds-chart-categorical-3) 15%,transparent)}
.lab-0{border-style:dashed;color:var(--cds-text-secondary);font-weight:400}
.lab-bar{display:grid;grid-template-columns:7.5em minmax(0,1fr) auto;gap:10px;align-items:center;margin:0 0 6px;font-size:14px}
.lab-bar i{display:block;height:16px;border-radius:3px;border-width:1.5px;border-style:solid;min-width:3px;transition:width .15s}
@media(prefers-reduced-motion:reduce){.lab-bar i{transition:none}}
@media(max-width:480px){.lab-row>span:first-child{width:100%}.lab-cells{gap:3px}.lab-cell{min-width:33px;padding:0 4px}[data-lab]:not(:empty){padding:12px}.lab-bar{grid-template-columns:5.5em minmax(0,1fr) auto}}`;
  // 文字写成 ["中文","日本語"]；纯数字或两种语言一样时可以直接写字符串
  const pick = (t, ja) => Array.isArray(t) ? t[ja ? 1 : 0] : t ?? "";
  const put = (id, d) => { if (defs[id]) console.error("[lab] 编号重复：" + id); defs[id] = d; };

  /* 可调的项目：{key,label,options:[[值,文字]…],value} 画成一排按钮；{key,label,min,max,step,value,show(v)} 画成滑块 */
  const inputs = (box, list, L, s, on) => (list || []).forEach(f => {
    s[f.key] = f.value;
    const w = document.createElement("div");
    if (f.options) {
      w.className = "lab-row"; w.setAttribute("role", "group"); w.setAttribute("aria-label", L(f.label));
      w.innerHTML = `<span>${L(f.label)}</span>` + f.options.map(([v, t], i) => `<button type="button" data-i="${i}" aria-pressed="${v === f.value}">${L(t ?? String(v))}</button>`).join("");
      w.onclick = e => { const b = e.target.closest("button"); if (!b) return; s[f.key] = f.options[b.dataset.i][0]; w.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); on(); };
    } else {
      const show = v => f.show ? L(f.show(v)) : String(v);
      w.innerHTML = `<label class="lab-range"><span>${L(f.label)}</span><output>${show(f.value)}</output><input type="range" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${f.value}"></label>`;
      const r = w.querySelector("input"); r.setAttribute("aria-valuetext", show(f.value));
      r.oninput = () => { s[f.key] = +r.value; w.querySelector("output").textContent = show(+r.value); r.setAttribute("aria-valuetext", show(+r.value)); on(); };
    }
    box.append(w);
  });
  const add = (el, cls, live) => { const d = document.createElement("div"); d.className = cls; if (live) d.setAttribute("aria-live", "polite"); el.append(d); return d; };

  const draw = {
    /* 一步步走：steps(s, L) 返回 [{view: html, say: 文字}…] */
    steps(el, d, L) {
      const s = {}; let i = 0, list;
      const top = add(el, ""), view = add(el, "lab-view"), say = add(el, "lab-say", 1), row = add(el, "lab-row");
      row.style.margin = "0";
      row.innerHTML = `<button type="button">${L(["上一步", "戻る"])}</button><button type="button" class="lab-main">${L(["下一步", "次へ"])}</button><button type="button">${L(["重来", "最初から"])}</button><span class="lab-n"></span>`;
      const [prev, next, again] = row.children;
      const show = () => {
        view.innerHTML = list[i].view; say.innerHTML = L(list[i].say); row.lastChild.textContent = `${i + 1} / ${list.length}`;
        prev.disabled = again.disabled = !i; next.disabled = i === list.length - 1;
      };
      const go = n => { i = n; show(); if (row.getRootNode().activeElement?.disabled || !row.getRootNode().activeElement) (next.disabled ? prev : next).focus({ preventScroll: true }); };
      const reset = () => { i = 0; list = d.steps(s, L); show(); };
      inputs(top, d.inputs, L, s, reset);
      prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1); again.onclick = () => go(0);
      reset();
    },
    /* 调数字看结果：view(s, L) 返回 html，say(s, L) 返回一句话 */
    tune(el, d, L) {
      const s = {}, top = add(el, ""), view = add(el, "lab-view"), say = add(el, "lab-say", 1);
      say.style.marginBottom = 0;
      const show = () => { view.innerHTML = d.view(s, L); say.innerHTML = L(d.say(s, L)); };
      inputs(top, d.inputs, L, s, show); show();
    },
    /* 选一个做法看后果：rounds [{ask, options:[{t, r}]}]。每个选项都能点开看，不计分 */
    choose(el, d, L) {
      let i = 0;
      const ask = add(el, "lab-view"), opts = add(el, "lab-opts"), say = add(el, "lab-say", 1), row = add(el, "lab-row");
      row.style.margin = "0";
      row.innerHTML = `<button type="button">${L(["上一个", "前へ"])}</button><button type="button" class="lab-main">${L(["下一个", "次へ"])}</button><span class="lab-n"></span>`;
      const [prev, next] = row.children; row.hidden = d.rounds.length < 2; if (row.hidden) row.style.display = "none";
      const show = () => {
        const r = d.rounds[i];
        ask.innerHTML = `<p>${L(r.ask)}</p>`;
        opts.innerHTML = r.options.map((o, k) => `<button type="button" data-k="${k}" aria-pressed="false">${L(o.t)}</button>`).join("");
        say.innerHTML = L(["点一个，看会发生什么。都可以点开看。", "一つ選ぶと、その結果が出ます。全部試しても構いません。"]);
        row.lastChild.textContent = `${i + 1} / ${d.rounds.length}`; prev.disabled = !i; next.disabled = i === d.rounds.length - 1;
      };
      opts.onclick = e => { const b = e.target.closest("button"); if (!b) return; [...opts.children].forEach(x => x.setAttribute("aria-pressed", x === b)); say.innerHTML = L(d.rounds[i].options[b.dataset.k].r); };
      prev.onclick = () => { i--; show(); }; next.onclick = () => { i++; show(); }; show();
    },
    /* 前三种都不合适时才用：mount(el, L) 自己画 */
    custom(el, d, L) { d.mount(add(el, "lab-view"), L); }
  };

  const LAB = window.LAB = {
    ids: () => Object.keys(defs),
    async mount(root, note, lang) {
      const slots = [...root.querySelectorAll("[data-lab]")]; if (!slots.length) return;
      await (loading[note] ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = `${BASE}notes/${note}.js`; s.onload = ok; s.onerror = no; document.head.append(s); })).catch(() => { delete loading[note]; });
      const ja = lang === "ja", L = t => pick(t, ja), st = document.createElement("style"); st.textContent = CSS; (root.head || root).append(st);
      for (const el of slots) {
        const d = defs[el.dataset.lab];
        if (!d) { console.error("[lab] 没有登记：" + el.dataset.lab); continue; }
        try {
          el.innerHTML = `<p class="lab-h"><small>${L(["动手试试", "やってみよう"])}</small>${L(d.title)}</p><p class="lab-lead">${L(d.lead)}</p>`;
          el.setAttribute("role", "group"); el.setAttribute("aria-label", L(d.title));
          draw[d.kind](el, d, L);
        } catch (e) { console.error("[lab] " + el.dataset.lab, e); el.replaceChildren(); }
      }
    }
  };
  for (const k of Object.keys(draw)) LAB[k] = (id, d) => put(id, { ...d, kind: k });

  const me = document.currentScript;
  if (me.dataset.note) { const go = () => LAB.mount(document, me.dataset.note, document.documentElement.lang); document.readyState === "loading" ? addEventListener("DOMContentLoaded", go) : go(); }
})();
