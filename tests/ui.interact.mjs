// 页面交互测试（Playwright 调用），返回 { pass, fail, log }
export default async function (page) {
  const log = [];
  let pass = 0, fail = 0;
  const ok = (name, cond, extra = "") => {
    if (cond) { pass++; log.push("ok - " + name); }
    else { fail++; log.push("FAIL - " + name + (extra ? " :: " + extra : "")); }
  };
  const count = async () => page.$$eval("#list li.stop", (l) => l.length);
  const scrollTo = async (sel) => page.evaluate((s) => {
    document.documentElement.style.scrollBehavior = "auto";
    const el = document.querySelector(s);
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 52);
  }, sel);

  await page.waitForSelector("#list li.stop");
  ok("初始列出 29 条", (await count()) === 29);
  ok("初始详情已填充", (await page.textContent("#detail")).includes("缺的证据"));

  await page.click('#domChips button[data-d="财务"]');
  ok("选财务后只剩财务案例", (await page.$$eval("#list li.stop .stop-title p", (l) => l.every((x) => x.textContent.startsWith("财务")))) && (await count()) === 2);
  await page.click("#resetFilters");
  await page.click('#repSeg button[data-rep="高"]');
  ok("复现度 高 筛出 10 条", (await count()) === 10);
  await page.click("#resetFilters");
  await page.click("label.switch");
  ok("隐藏宣传后 26 条", (await count()) === 26);
  await page.fill("#kw", "发票");
  ok("关键词 发票 命中 Deliveroo", (await count()) >= 1 && (await page.textContent("#list")).includes("Deliveroo"));
  await page.fill("#kw", "zzzz不存在");
  ok("无结果时显示提示", (await page.textContent("#list")).includes("没有符合条件"));
  await page.fill("#kw", "");
  await page.click("label.switch");
  ok("清空后回到 29 条", (await count()) === 29);

  await page.click("#list li.stop >> nth=1");
  ok("点卡片切换详情", (await page.textContent("#detail")).includes("JPMorgan"));
  await page.click("#mkPlan");
  const plan = await page.textContent("#planOut");
  ok("生成复现计划含三条出口", ["正常", "超时", "人工退回"].every((k) => plan.includes(k)));

  await scrollTo("#addCard");
  await page.click("#addCard summary");
  await page.click("#addForm button[type=submit]");
  ok("空组织名时提示", (await page.textContent("#liveGrade")).includes("先填"));
  await page.fill("input[name=org]", "测试公司 A");
  for (const k of ["b", "p", "n", "i", "h"]) await page.check("input[name=ev_" + k + "]");
  ok("实时等级显示 A", (await page.textContent("#liveGrade")).includes("A"));
  await page.click("#addForm button[type=submit]");
  await page.waitForTimeout(250);
  ok("登记后列表多 1 条", (await count()) === 30);
  ok("登记后存进 localStorage", (await page.evaluate(() => JSON.parse(localStorage.getItem("chat09-user-cases") || "[]").length)) === 1);
  ok("登记后自动选中新案例", (await page.textContent("#detail")).includes("测试公司 A"));
  await page.click("#delCase");
  await page.waitForTimeout(150);
  ok("删除自填案例", (await count()) === 29);

  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#csv")]);
  ok("CSV 能下载", (await dl.suggestedFilename()).endsWith(".csv"));

  await scrollTo("#terrain");
  await page.waitForTimeout(700);
  await page.hover('#terrainPlot .tdot[data-id="C11"]');
  ok("地形图悬停更新摘要", (await page.textContent("#terrainSpot")).includes("Deliveroo"));
  await page.click('#terrainPlot .tdot[data-id="C11"]');
  await page.waitForTimeout(700);
  ok("点地形图圆点选中案例", (await page.textContent("#detail")).includes("Deliveroo"));

  await scrollTo("#rubric");
  await page.waitForTimeout(500);
  ok("标尺初始预选 45 分", (await page.textContent("#calcScore")) === "45");
  await page.click('#rubricList .rub-row[data-k="b"]');
  ok("取消一项后变为 25 分", (await page.textContent("#calcScore")) === "25");
  await page.click("#rubricReset");
  ok("清空后 0 分", (await page.textContent("#calcScore")) === "0");
  for (const k of ["b", "p", "n", "i", "f", "h", "q"]) await page.click(`#rubricList .rub-row[data-k="${k}"]`);
  ok("全选后 100 分", (await page.textContent("#calcScore")) === "100");

  await scrollTo("#repos");
  await page.waitForTimeout(500);
  ok("前三名卡片 3 张", (await page.$$eval("#repoPodium .podium-card", (l) => l.length)) === 3);
  ok("仓库列表 18 行", (await page.$$eval("#repoList .repo-row", (l) => l.length)) === 18);
  await page.click('#repoCats button[data-cat="文档处理"]');
  ok("文档处理筛出 5 个仓库", (await page.$$eval("#repoList .repo-row", (l) => l.length)) === 5);
  await page.click('#repoCats button[data-cat="全部"]');
  await page.click('#repoSort button[data-rsort="stars"]');
  ok("按 Star 排序后 n8n 第一", (await page.textContent("#repoList .repo-row >> nth=0")).includes("n8n"));

  await scrollTo("#flow");
  await page.waitForTimeout(500);
  await page.click("#replayFlow");
  ok("重播流程触发动画类", await page.evaluate(() => document.querySelector("#flowStage").classList.contains("is-playing")));

  return { pass, fail, log };
}
