// 页面交互测试（Playwright 调用），返回 {pass, fail, log}
export default async function (page) {
  const log = []; let pass = 0, fail = 0;
  const ok = (n, c) => { if (c) { pass++; log.push("ok - " + n); } else { fail++; log.push("FAIL - " + n); } };
  const count = async () => page.$$eval("#list li.stop", l => l.length);
  ok("初始列出 29 站", (await count()) === 29);
  await page.click('#domChips button[data-d="财务"]');
  ok("选财务线后只剩财务案例", (await page.$$eval("#list li.stop .meta", l => l.every(x => x.textContent.startsWith("财务")))) && (await count()) >= 2);
  await page.click('#domChips button[data-d="财务"]');
  await page.check("#hidePromo"); ok("隐藏宣传后 26 站", (await count()) === 26);
  await page.fill("#kw", "发票"); ok("关键词 发票 命中 Deliveroo", (await count()) >= 1 && (await page.textContent("#list")).includes("Deliveroo"));
  await page.fill("#kw", "zzzz不存在"); ok("无结果时显示提示", (await page.textContent("#list")).includes("没有符合条件"));
  await page.fill("#kw", "");
  await page.click("#list li.stop >> nth=0");
  ok("点站点出现详情", (await page.textContent("#detail")).includes("缺的证据"));
  await page.click("#mkPlan");
  const plan = await page.textContent("#planOut");
  ok("生成复现计划含三条出口", ["正常", "超时", "人工退回"].every(k => plan.includes(k)));
  await page.click("summary");
  await page.click('#addForm button[type=submit]');
  ok("空组织名时提示", (await page.textContent("#liveGrade")).includes("先填"));
  await page.fill('input[name=org]', "测试公司 A");
  for (const k of ["b", "p", "n", "i", "h"]) await page.check('input[name=ev_' + k + ']');
  ok("实时等级显示 A", (await page.textContent("#liveGrade")).includes("A"));
  await page.click('#addForm button[type=submit]');
  ok("登记后列表多 1 条", (await count()) === 27);
  ok("登记后存进 localStorage", (await page.evaluate(() => JSON.parse(localStorage.getItem("chat09-user-cases") || "[]").length)) === 1);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#csv")]);
  ok("CSV 能下载", (await dl.suggestedFilename()).endsWith(".csv"));
  await page.click("#delCase"); ok("删除自填案例", (await count()) === 26);
  return { pass, fail, log };
}
