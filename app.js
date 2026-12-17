(function () {
  var C = window.CaseCore, base = window.CASES.slice();
  var KEY = "chat09-user-cases";
  var user = [];
  try { user = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { user = []; }
  var state = { dom: [], grade: [], rep: "", kw: "", hidePromo: false, sort: "score", sel: null };
  var $ = function (s) { return document.querySelector(s); };
  function all() { return base.concat(user); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function chips() {
    $("#domChips").classList.toggle("has-sel", state.dom.length > 0);
    $("#domChips").innerHTML = C.DOMAINS.map(function (d) {
      var n = all().filter(function (c) { return c.dom === d; }).length;
      return '<button type="button" class="chip line-' + C.DOMAINS.indexOf(d) + (state.dom.indexOf(d) >= 0 ? " on" : "") + '" data-d="' + d + '" aria-pressed="' + (state.dom.indexOf(d) >= 0) + '">' + d + ' <b>' + n + '</b></button>';
    }).join("");
  }
  function render() {
    chips();
    var list = C.filter(all(), state);
    $("#count").textContent = list.length + " / " + all().length + " 个案例";
    if (!list.length) { $("#list").innerHTML = '<li class="empty">没有符合条件的案例。去掉一个筛选条件试试。</li>'; }
    else $("#list").innerHTML = list.map(function (c) {
      var g = C.grade(c.ev);
      return '<li class="stop' + (state.sel === c.id ? " sel" : "") + '" data-id="' + c.id + '" tabindex="0"><span class="dot line-' + C.DOMAINS.indexOf(c.dom) + '"></span><span class="nm">' + esc(c.org) + '</span><span class="meta">' + esc(c.dom) + ' · 复现度 ' + esc(c.rep) + (c.user ? " · 自填" : "") + '</span><span class="g g' + g.g + '">' + g.g + ' ' + g.s + '</span></li>';
    }).join("");
    detail();
  }
  function detail() {
    var c = all().filter(function (x) { return x.id === state.sel; })[0];
    if (!c) {
      var dist = { A: 0, B: 0, C: 0, D: 0 }; C.filter(all(), state).forEach(function (x) { dist[C.grade(x.ev).g]++; });
      $("#detail").innerHTML = '<p class="hint">点左边任意一站，看这个案例的原流程、人工环节和缺的证据。</p><p class="dist">当前筛选里：' + ["A", "B", "C", "D"].map(function (g) { return '<span class="g g' + g + '">' + g + '</span> ' + dist[g] + ' 条'; }).join("　") + '</p><p class="hint">A 证据较强；B 有数字但缺测量细节；C 弱证据；D 只有结果数字。所有数字都还没独立核验。</p>'; return;
    }
    var g = C.grade(c.ev);
    var rows = [["原工作方式", c.before], ["自动化步骤", c.steps], ["模型", c.model], ["人工参与", c.human], ["异常处理", c.exc], ["投入成本", c.cost], ["节省效果", c.save], ["失败或教训", c.fail], ["可复现做法", c.stack]];
    $("#detail").innerHTML = '<h4>' + esc(c.org) + ' <span class="g g' + g.g + '">' + g.g + ' · ' + g.s + ' 分</span></h4><p class="src">' + esc(c.verify || (c.user ? "你自己登记的案例" : "来源：用户 Grok 对话，未独立核验")) + '</p><dl>' + rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + '</dl><p class="miss"><b>缺的证据：</b>' + (C.missing(c.ev).join("、") || "无") + '</p><div class="row"><button type="button" id="mkPlan">生成 7 天复现计划</button>' + (c.user ? '<button type="button" id="delCase" class="ghost">删除这条自填案例</button>' : "") + '</div><pre id="planOut" hidden></pre><div class="row" id="planBtns" hidden><button type="button" id="cpPlan">复制</button><button type="button" id="dlPlan" class="ghost">下载 .md</button></div>';
  }
  function dl(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button,li.stop"); if (!t) return;
    if (t.dataset.d) { var d = t.dataset.d, i = state.dom.indexOf(d); if (i >= 0) state.dom.splice(i, 1); else state.dom.push(d); render(); }
    else if (t.classList.contains("stop")) { state.sel = t.dataset.id; render(); }
    else if (t.dataset.gr) { var g = t.dataset.gr, j = state.grade.indexOf(g); if (j >= 0) state.grade.splice(j, 1); else state.grade.push(g); t.classList.toggle("on"); t.setAttribute("aria-pressed", j < 0); render(); }
    else if (t.id === "mkPlan") { var c = all().filter(function (x) { return x.id === state.sel; })[0]; var p = $("#planOut"); p.textContent = C.plan(c, 7); p.hidden = false; $("#planBtns").hidden = false; }
    else if (t.id === "cpPlan") { navigator.clipboard && navigator.clipboard.writeText($("#planOut").textContent).then(function () { t.textContent = "已复制"; setTimeout(function () { t.textContent = "复制"; }, 1200); }); }
    else if (t.id === "dlPlan") dl("复现计划-" + state.sel + ".md", $("#planOut").textContent, "text/markdown");
    else if (t.id === "delCase") { user = user.filter(function (x) { return x.id !== state.sel; }); localStorage.setItem(KEY, JSON.stringify(user)); state.sel = null; render(); }
    else if (t.id === "csv") dl("ai-automation-cases.csv", C.toCSV(C.filter(all(), state)), "text/csv");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList && e.target.classList.contains("stop")) { state.sel = e.target.dataset.id; render(); } });
  $("#kw").addEventListener("input", function (e) { state.kw = e.target.value; render(); });
  $("#rep").addEventListener("change", function (e) { state.rep = e.target.value; render(); });
  $("#sort").addEventListener("change", function (e) { state.sort = e.target.value; render(); });
  $("#hidePromo").addEventListener("change", function (e) { state.hidePromo = e.target.checked; render(); });
  // 新案例登记
  var form = $("#addForm");
  function formEv() { var ev = {}; ["b", "p", "n", "i", "f", "h", "q"].forEach(function (k) { ev[k] = form.elements["ev_" + k].checked ? 1 : 0; }); return ev; }
  function live() { var g = C.grade(formEv()); $("#liveGrade").innerHTML = '登记后等级：<span class="g g' + g.g + '">' + g.g + " · " + g.s + " 分</span> " + g.text + ""; }
  form.addEventListener("change", live);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, org = f.org.value.trim();
    if (!org) { $("#liveGrade").textContent = "先填组织或项目名。"; f.org.focus(); return; }
    var c = { id: "U" + String(Date.now()).slice(-6), org: org, dom: f.dom.value, before: f.before.value.trim() || "未写", steps: f.steps.value.trim() || "未写", model: f.model.value.trim() || "未写", human: f.human.value, exc: f.exc.value.trim() || "未写", cost: f.cost.value.trim() || "未写", save: f.save.value.trim() || "未写", fail: f.fail.value.trim() || "未写", ev: formEv(), rep: f.rep.value, stack: f.stack.value.trim() || "未写", user: 1 };
    user.push(c); localStorage.setItem(KEY, JSON.stringify(user)); state.sel = c.id; form.reset(); live(); render();
    document.getElementById("list").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  live(); render();
})();
