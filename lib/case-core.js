// 案例证据分级与复现计划（无依赖，浏览器和 Node 都能用）
(function (root) {
  var W = { b: 20, p: 10, n: 15, i: 20, f: 10, h: 15, q: 10 }; // 权重是建议值
  var LABEL = { b: "有前后基线", p: "写明测量期", n: "写明样本或规模", i: "有独立来源", f: "披露失败或教训", h: "写明人工参与和异常处理", q: "给出单个案例的具体量化结果" };
  var DOMAINS = ["客服", "设计", "营销", "招聘", "采购", "财务", "教育", "制造", "知识管理", "宣传"];
  function score(ev) { var s = 0; for (var k in W) if (ev && ev[k]) s += W[k]; return s; }
  function grade(ev) {
    var s = score(ev);
    if (s >= 70) return { s: s, g: "A", text: "证据较强" };
    if (s >= 45) return { s: s, g: "B", text: "有数字，缺测量细节" };
    if (s >= 25) return { s: s, g: "C", text: "弱证据" };
    return { s: s, g: "D", text: "只有结果数字，流程和测量细节都缺" };
  }
  function missing(ev) { var m = []; for (var k in W) if (!ev || !ev[k]) m.push(LABEL[k]); return m; }
  function isPromo(c) { return c.dom === "宣传"; }
  function filter(list, q) {
    q = q || {};
    return list.filter(function (c) {
      if (q.dom && q.dom.length && q.dom.indexOf(c.dom) < 0) return false;
      if (q.grade && q.grade.length && q.grade.indexOf(grade(c.ev).g) < 0) return false;
      if (q.rep && c.rep !== q.rep) return false;
      if (q.hidePromo && isPromo(c)) return false;
      if (q.kw) {
        var t = [c.org, c.dom, c.before, c.steps, c.model, c.exc, c.save, c.fail, c.stack].join(" ").toLowerCase();
        var ks = q.kw.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < ks.length; i++) if (t.indexOf(ks[i]) < 0) return false;
      }
      return true;
    }).sort(function (a, b) {
      var r = { "高": 0, "中": 1, "低": 2 };
      if (q.sort === "rep") return (r[a.rep] - r[b.rep]) || (score(b.ev) - score(a.ev));
      return score(b.ev) - score(a.ev) || a.id.localeCompare(b.id);
    });
  }
  function csvCell(v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function toCSV(list) {
    var head = ["编号", "组织", "领域", "原工作方式", "自动化步骤", "模型", "人工参与", "异常处理", "投入成本", "节省效果", "失败或教训", "证据分", "等级", "小团队复现度", "缺的证据", "来源"];
    var rows = list.map(function (c) {
      var g = grade(c.ev);
      return [c.id, c.org, c.dom, c.before, c.steps, c.model, c.human, c.exc, c.cost, c.save, c.fail, g.s, g.g, c.rep, missing(c.ev).join("；"), c.verify || (c.user ? "用户自填" : "用户 Grok 对话，未独立核验")].map(csvCell).join(",");
    });
    return "\ufeff" + head.join(",") + "\n" + rows.join("\n") + "\n";
  }
  function plan(c, days) {
    days = days || 7;
    var g = grade(c.ev);
    var L = [];
    L.push("# 复现计划：" + c.org + "（" + c.dom + "）");
    L.push("");
    L.push("- 证据等级：" + g.g + "（" + g.s + " 分，" + g.text + "）");
    L.push("- 原案例效果（未核验）：" + c.save);
    L.push("- 建议技术栈：" + c.stack);
    L.push("");
    L.push("## 先量基线（第 1 天）");
    L.push("- 选 20 件最近的真实任务，记录：每件用时（分钟）、出错件数、返工次数。");
    L.push("- 没有基线就不要宣称节省了多少时间。");
    L.push("");
    L.push("## 窄范围试点（第 2–" + Math.max(3, days - 2) + " 天）");
    L.push("- 只自动化一步：" + (c.steps || "高频、规则清楚的那一步"));
    L.push("- 每件输出都留日志：输入、输出、置信度或命中规则、耗时。");
    L.push("");
    L.push("## 三条出口必须都有");
    L.push("- 正常：自动完成，抽检 10%。");
    L.push("- 超时：超过建议值 60 秒没结果，标记并转人工，不要无限重试。");
    L.push("- 人工退回：审核人打回时写原因，原因进周复盘清单。");
    L.push("");
    L.push("## 第 " + days + " 天复盘");
    L.push("- 对比基线：用时、错误率、返工次数、人工审核时间。");
    L.push("- 原案例没写的证据，复现时自己补：" + (missing(c.ev).join("、") || "无"));
    L.push("- 失败教训（原案例）：" + (c.fail || "未披露"));
    L.push("");
    L.push("> 数字来源：用户 Grok 对话，未独立核验。阈值均为建议值。");
    return L.join("\n");
  }
  var api = { W: W, LABEL: LABEL, DOMAINS: DOMAINS, score: score, grade: grade, missing: missing, isPromo: isPromo, filter: filter, toCSV: toCSV, plan: plan };
  if (typeof module !== "undefined") module.exports = api; else root.CaseCore = api;
})(this);
