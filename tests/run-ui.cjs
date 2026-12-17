// 运行页面交互测试：NODE_PATH=$(npm root -g) node tests/run-ui.cjs
// 需要本机已安装 Playwright 与 Chromium；不依赖外部服务，自己起一个临时静态服务器。
const http = require("http");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".md": "text/markdown; charset=utf-8"
};

const SITE_URL = process.env.SITE_URL || "";
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); res.end("forbidden"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end("not found"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
});

(async () => {
  let baseUrl = SITE_URL;
  if (!baseUrl) {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  }
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  await page.goto(baseUrl.replace(/\/$/, "") + "/", { waitUntil: "domcontentloaded" });

  const mod = await import(pathToFileURL(path.join(__dirname, "ui.interact.mjs")).href);
  let result = { pass: 0, fail: 0, log: [] };
  try {
    result = await mod.default(page);
  } catch (e) {
    result.fail += 1;
    result.log.push("FAIL - 测试中断: " + e.message.split("\n")[0]);
  }
  console.log(result.log.join("\n"));
  console.log(`\n${result.pass} passed, ${result.fail} failed, console/page errors: ${errors.length}`);
  if (errors.length) console.log(errors.join("\n"));
  await browser.close();
  server.close();
  process.exit(result.fail || errors.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  try { server.close(); } catch (_) {}
  process.exit(1);
});
