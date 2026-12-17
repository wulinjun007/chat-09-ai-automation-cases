# 去 AI 味检查：扫描 index.html 的可见正文与 report.md，输出问题计数和样例
# 用法：python3 iterations/deai_check.py [站点目录]
import re, sys, json, html as H
from html.parser import HTMLParser

D = sys.argv[1] if len(sys.argv) > 1 else "."
rep = open(D + "/report.md", encoding="utf-8").read()
page = open(D + "/index.html", encoding="utf-8").read()
issues = {}

def add(k, sample):
    issues.setdefault(k, []).append(sample.strip()[:90])

class Blocks(HTMLParser):
    SKIP = {"script", "style", "svg", "code", "pre", "template", "noscript"}
    BLOCK = {"p", "li", "dd", "h1", "h2", "h3", "h4", "figcaption", "summary", "blockquote"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.stack = []
        self.blocks = []
        self.imgs = []
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag in self.SKIP:
            self.skip += 1
            return
        if "id" in d:
            self.ids.add(d["id"])
        if tag == "img":
            self.imgs.append(d)
        if tag in self.BLOCK and self.skip == 0:
            self.stack.append([tag, []])
    def handle_endtag(self, tag):
        if tag in self.SKIP:
            self.skip = max(0, self.skip - 1)
            return
        if tag in self.BLOCK and self.stack and self.stack[-1][0] == tag:
            t, buf = self.stack.pop()
            txt = re.sub(r"\s+", " ", "".join(buf)).strip()
            if txt:
                self.blocks.append((t, txt))
    def handle_data(self, data):
        if self.skip == 0:
            for item in self.stack:
                item[1].append(data)

p = Blocks()
p.feed(page)

BANNED = ["赋能", "助力", "一站式", "全方位", "无缝", "打造", "极致", "颠覆", "重塑", "深度融合", "闭环生态", "抓手", "底层逻辑", "值得注意的是", "总而言之", "综上所述", "不仅", "而且", "让我们", "在当今", "飞速发展", "至关重要", "毋庸置疑", "强大的", "轻松", "完美"]
for w in BANNED:
    for m in re.finditer(w, rep):
        add("报告套话:" + w, rep[max(0, m.start() - 15): m.end() + 15])
    for tag, txt in p.blocks:
        for m in re.finditer(w, txt):
            add("页面套话:" + w, txt[max(0, m.start() - 15): m.end() + 15])
for m in re.finditer(r"[！!]", rep):
    add("报告感叹号", rep[max(0, m.start() - 20): m.end()])
for tag, txt in p.blocks:
    if re.search(r"[！!]", txt):
        add("页面感叹号", txt)
    if "——" in txt:
        add("页面破折号", txt)
for m in re.finditer(r"——", rep):
    add("报告破折号", rep[max(0, m.start() - 15): m.end() + 15])
for para in rep.split("\n"):
    if para.startswith("|") or para.startswith("<"):
        continue
    for s in re.split(r"[。；]", para):
        if len(s) > 110:
            add("报告长句>110字", s)
for tag, txt in p.blocks:
    if tag not in ("p", "li", "dd", "blockquote"):
        continue
    for s in re.split(r"[。；]", txt):
        if len(s) > 110:
            add("页面长句>110字", s)
for img in p.imgs:
    if "alt" not in img or not img.get("alt", "").strip():
        add("图片缺 alt", str(img)[:80])
for ph in ["待线上验证", "待运行", "待测量", "待检查", "部署后核对"]:
    if ph in page:
        add("验证占位未更新", ph)
for sid in ["cases", "terrain", "rubric", "repos", "flow", "principles", "lenses", "scale", "risks", "models", "method", "verify"]:
    if sid not in p.ids:
        add("缺少区块", sid)
for m in re.finditer(r"\b(leverage|seamless|robust|empower|cutting-edge|delve)\b", rep, re.I):
    add("英文套话", m.group(0))
for m in re.finditer(r"(\d+(?:\.\d+)?)\s*(元|万元|美元)", rep):
    ctx = rep[max(0, m.start() - 60): m.end() + 60]
    if not re.search(r"建议值|未独立核验|来源|自报|未核验|示例|虚构|对话", ctx):
        add("金额无来源/建议值标注", ctx)
heads = re.findall(r"^## (\d\d)", rep, re.M)
if heads != [f"{i:02d}" for i in range(1, 11)]:
    add("报告十节顺序不对", ",".join(heads))
if "验证" not in rep.strip().split("\n## ")[-1].split("\n")[0]:
    add("验证不在报告最后一节", "")
if re.search(r"1[3-9]\d{9}", rep + page):
    add("疑似手机号", "")
# 旧版地铁图/三张 AI 图说明不应再出现在页面上
for stale in ["地铁线路图", "AI 生成"]:
    if stale in page:
        add("旧版残留:" + stale, stale)

out = {k: len(v) for k, v in issues.items()}
print(json.dumps({"total": sum(out.values()), "counts": out, "samples": {k: v[:3] for k, v in issues.items()}}, ensure_ascii=False, indent=1))
sys.exit(1 if sum(out.values()) else 0)
