/* FE 复习页答题记录：保存在本浏览器 localStorage，不依赖任何服务器 */
(function () {
  var KEY = "fe-review-log-v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* 同一天同一题/同一术语只保留最后一次 */
  function latest(a) {
    var m = {};
    a.forEach(function (r) { var k = r.date + "|" + r.kind + "|" + (r.kind === "card" ? r.term : r.no); if (!m[k] || m[k].at <= r.at) m[k] = r; });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) {
      return x.date < y.date ? -1 : x.date > y.date ? 1 : String(x.kind).localeCompare(y.kind) || (parseInt(x.no) || 99) - (parseInt(y.no) || 99);
    });
  }
  function pick(date) { return latest(load()).filter(function (r) { return !date || r.date === date; }); }

  function toMarkdown(date) {
    var rs = pick(date), days = {};
    rs.forEach(function (r) { (days[r.date] = days[r.date] || []).push(r); });
    var out = ["# FE 错题导出（" + new Date().toLocaleString() + "）", ""];
    Object.keys(days).sort().forEach(function (d) {
      var q = days[d].filter(function (r) { return r.kind === "quiz" && !r.correct; });
      var c = days[d].filter(function (r) { return r.kind === "card"; });
      if (!q.length && !c.length) return;
      out.push("## " + d.slice(5).replace("-", "/"), "");
      if (q.length) {
        out.push("### 小测错题", "");
        q.forEach(function (r) {
          out.push("- **" + (r.no === "B1" ? "科目B" : "第" + r.no + "题") + "**：" + r.stem,
            "  - 我选：" + r.chosen + "　正确：" + r.answer,
            "  - 解析：" + r.explanation);
        });
        out.push("");
      }
      if (c.length) {
        out.push("### 闪卡不记得的术语", "");
        c.forEach(function (r) { out.push("- " + r.term + " — " + r.meaning); });
        out.push("");
      }
    });
    return out.join("\n");
  }
  function download(name, text, type) {
    var b = new Blob([text], { type: type || "text/plain" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function render(el, date) {
    var all = pick(date);
    var quiz = all.filter(function (r) { return r.kind === "quiz"; });
    var wrong = quiz.filter(function (r) { return !r.correct; });
    var cards = all.filter(function (r) { return r.kind === "card"; });
    var h = "<div class='fl-bar'>" +
      "<button data-a='md'>导出 Markdown</button> <button data-a='json'>导出 JSON（备份）</button> " +
      "<label class='fl-imp'><input type='file' accept='.json' hidden>导入 JSON</label> " +
      "<button data-a='clear'>" + (date ? "清空本页记录" : "清空全部记录") + "</button></div>";
    h += "<p class='fl-sum'>已答 " + quiz.length + " 题，答对 " + (quiz.length - wrong.length) + " 题；错题 " + wrong.length + "，不记得的术语 " + cards.length + "。</p>";
    if (!wrong.length && !cards.length) h += "<p class='fl-empty'>还没有错题记录。做题时答错、闪卡点「不记得」都会自动记在这里。</p>";
    var lastDay = "";
    wrong.forEach(function (r) {
      if (!date && r.date !== lastDay) { h += "<h3>" + esc(r.date) + "</h3>"; lastDay = r.date; }
      h += "<div class='fl-item'><b>" + (r.no === "B1" ? "科目B" : "第 " + esc(r.no) + " 题") + "</b> " + esc(r.stem) +
        "<br><span class='fl-ng'>我选：" + esc(r.chosen) + "</span>　<span class='fl-ok'>正确：" + esc(r.answer) + "</span>" +
        "<div class='fl-exp'>" + esc(r.explanation) + "</div></div>";
    });
    if (cards.length) {
      h += "<h3>不记得的术语</h3><table class='fl-t'><tr>" + (date ? "" : "<th>日期</th>") + "<th>术语</th><th>意思</th></tr>";
      cards.forEach(function (r) { h += "<tr>" + (date ? "" : "<td>" + esc(r.date.slice(5)) + "</td>") + "<td>" + esc(r.term) + "</td><td>" + esc(r.meaning) + "</td></tr>"; });
      h += "</table>";
    }
    el.innerHTML = h;
    el.querySelector("[data-a=md]").onclick = function () { download("FE错题" + (date ? "-" + date : "") + ".md", toMarkdown(date), "text/markdown"); };
    el.querySelector("[data-a=json]").onclick = function () { download("fe-review-log" + (date ? "-" + date : "") + ".json", JSON.stringify(load().filter(function (r) { return !date || r.date === date; }), null, 1), "application/json"); };
    el.querySelector("[data-a=clear]").onclick = function () {
      if (!window.confirm(date ? "清空 " + date + " 的答题记录？" : "清空所有答题记录？")) return;
      save(date ? load().filter(function (r) { return r.date !== date; }) : []); render(el, date);
    };
    el.querySelector(".fl-imp input").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () {
        try {
          var add = JSON.parse(rd.result), cur = load(), seen = {};
          cur.forEach(function (r) { seen[r.date + r.kind + r.no + r.term + r.at] = 1; });
          add.forEach(function (r) { if (r && r.date && !seen[r.date + r.kind + r.no + r.term + r.at]) cur.push(r); });
          save(cur); render(el, date);
        } catch (err) { alert("文件格式不对"); }
      };
      rd.readAsText(f);
    };
  }

  window.FELog = {
    ok: function () { try { localStorage.setItem("fe-t", "1"); localStorage.removeItem("fe-t"); return true; } catch (e) { return false; } },
    add: function (r) { var a = load(); a.push(r); return save(a); },
    render: render, toMarkdown: toMarkdown, all: load
  };
})();

