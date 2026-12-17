(function () {
  'use strict';

  var C = window.CaseCore;
  var baseCases = (window.CASES || []).slice();
  var repos = (window.REPOS || []).slice();
  if (!C || !baseCases.length) return;

  var KEY = 'chat09-user-cases';
  var userCases = [];
  try {
    var stored = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(stored)) userCases = stored.filter(function (c) { return c && c.id && c.org; });
  } catch (e) { userCases = []; }

  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function motionOK() { return !reduceMotion.matches; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }

  var DOMAIN_ICONS = {
    '客服': 'headset', '设计': 'pen', '营销': 'megaphone', '招聘': 'users', '采购': 'cart',
    '财务': 'receipt', '教育': 'book', '制造': 'factory', '知识管理': 'stack', '宣传': 'quote'
  };
  var CHECKS = [
    { k: 'b', short: '基线', label: '有前后基线', desc: '自动化前后各量过一次，能对比', w: 20 },
    { k: 'p', short: '测量', label: '写明测量期', desc: '说明观察了多久，不是一次性演示', w: 10 },
    { k: 'n', short: '规模', label: '写明样本或规模', desc: '有多少件、多少人、多少单', w: 15 },
    { k: 'i', short: '独立', label: '有独立来源', desc: '不是只有厂商或公司自述', w: 20 },
    { k: 'f', short: '失败', label: '披露失败或教训', desc: '写了踩过的坑或回退', w: 10 },
    { k: 'h', short: '人工异常', label: '写明人工参与和异常处理', desc: '谁兜底、什么情况转人工', w: 15 },
    { k: 'q', short: '量化', label: '给出单个案例的具体量化结果', desc: '有具体数字，不是聚合百分比', w: 10 }
  ];
  var GRADE_DESC = {
    A: { range: '70–100 分', short: '证据较强', desc: '有基线、量化结果和人工异常说明，适合直接引用或复现。' },
    B: { range: '45–69 分', short: '有数字，缺测量细节', desc: '有数字但缺测量期或独立来源，引用前要先补核验。' },
    C: { range: '25–44 分', short: '弱证据', desc: '能当线索，不能当结论。' },
    D: { range: '0–24 分', short: '只有结果数字', desc: '流程和测量细节都缺；3 条宣传材料单列。' }
  };
  var GRADE_DOT = { A: '#30d158', B: '#2997ff', C: '#ff9f0a', D: '#636366' };
  var GRADE_ARC = { A: '#30d158', B: '#0071e3', C: '#ff9500', D: '#8e8e93' };
  var SCORE_MAX = { fit: 40, collab: 30, trace: 20, lic: 10 };
  var SCORE_LABEL = { fit: '适配', collab: '协同', trace: '追踪恢复', lic: '维护许可' };

  function domIdx(dom) { var i = C.DOMAINS.indexOf(dom); return i < 0 ? 9 : i; }
  function domClass(dom) { return 'dom-' + domIdx(dom); }
  function domainIcon(dom) { return DOMAIN_ICONS[dom] || 'stack'; }
  function allCases() { return baseCases.concat(userCases); }
  function formatStars(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    if (n >= 1e5) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
    if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
    return n.toLocaleString('en-US');
  }
  function checkedCount(c) { return CHECKS.filter(function (ch) { return c.ev && c.ev[ch.k]; }).length; }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 600);
  }
  function persistUser() {
    try { localStorage.setItem(KEY, JSON.stringify(userCases)); } catch (e) { /* 隐私模式下不保存 */ }
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $('#nav');
    var menuBtn = $('#menuBtn');
    var menu = $('#mobileMenu');
    if (!nav || !menuBtn || !menu) return;
    function setMenu(open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? '关闭目录' : '打开目录');
    }
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

    var links = $$('#navLinks a');
    var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    var ticking = false;
    function update() {
      ticking = false;
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
      var current = '';
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= 130) current = sec.id;
      });
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Hero snapshot ---------- */
  function initHero() {
    var ringEl = $('#heroRing');
    var legendEl = $('#heroLegend');
    var covEl = $('#coverageBars');
    if (!ringEl || !legendEl || !covEl) return;

    var counts = { A: 0, B: 0, C: 0, D: 0 };
    baseCases.forEach(function (c) { counts[C.grade(c.ev).g]++; });
    var total = baseCases.length;
    var R = 56;
    var CIRC = 2 * Math.PI * R;
    var gap = 4;
    var offset = 0;
    var segs = ['A', 'B', 'C', 'D'].map(function (g) {
      var n = counts[g];
      if (!n) return '';
      var len = n / total * CIRC;
      var dash = Math.max(0, len - gap);
      var seg = '<circle cx="70" cy="70" r="56" fill="none" stroke="' + GRADE_DOT[g] + '" stroke-width="13" stroke-dasharray="' + dash.toFixed(2) + ' ' + (CIRC - dash).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 70 70)"></circle>';
      offset += len;
      return seg;
    }).join('');
    ringEl.innerHTML = '<svg viewBox="0 0 140 140" aria-hidden="true">' +
      '<circle cx="70" cy="70" r="56" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="13"></circle>' + segs +
      '</svg><div class="ring-center"><b>' + total + '</b><span>条记录</span></div>';

    legendEl.innerHTML = ['A', 'B', 'C', 'D'].map(function (g) {
      return '<div class="rl-row"><i class="rl-dot" style="background:' + GRADE_DOT[g] + '"></i><span class="rl-grade">' + g + '</span><span class="rl-name">' + GRADE_DESC[g].short + '</span><span class="rl-count">' + counts[g] + '</span></div>';
    }).join('');

    covEl.innerHTML = CHECKS.map(function (ch) {
      var n = baseCases.filter(function (c) { return c.ev && c.ev[ch.k]; }).length;
      var h = 8 + Math.round(n / total * 44);
      var color = n <= 5 ? '#ff9f0a' : n <= 14 ? '#64d2ff' : '#2997ff';
      return '<div class="cov-col" title="' + esc(ch.label) + '：' + n + ' / ' + total + ' 条"><b class="cov-val">' + n + '</b><span class="cov-track"><i class="cov-bar" style="--h:' + h + ';--c:' + color + '"></i></span><span class="cov-label">' + ch.short + '</span></div>';
    }).join('');
  }

  /* ---------- Domain strip ---------- */
  function initDomainStrip() {
    var strip = $('#domainStrip');
    if (!strip) return;
    strip.innerHTML = C.DOMAINS.map(function (d) {
      var list = baseCases.filter(function (c) { return c.dom === d; });
      var avg = list.length ? Math.round(list.reduce(function (a, c) { return a + C.score(c.ev); }, 0) / list.length) : 0;
      var note = d === '宣传' ? list.length + ' 条 · 单独放在支线' : list.length + ' 条 · 均分 ' + avg;
      return '<button type="button" class="domain-tile ' + domClass(d) + '" data-d="' + esc(d) + '">' +
        '<span class="domain-icon">' + icon(domainIcon(d)) + '</span>' +
        '<b>' + (d === '宣传' ? '宣传材料' : esc(d)) + '</b>' +
        '<em>' + esc(note) + '</em>' +
        '<span class="domain-meter"><i style="width:' + Math.max(4, avg) + '%"></i></span>' +
        '</button>';
    }).join('');
    strip.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-d]');
      if (btn) jumpToFilter({ dom: btn.dataset.d });
    });
  }

  /* ---------- Case explorer ---------- */
  var state = { dom: [], grade: [], rep: '', kw: '', hidePromo: false, sort: 'score', sel: null };
  var listEl, detailEl, inspectorEl, backdropEl, sheetClose, countEl, domChips, gradeSeg, repSeg, sortSeg, kwEl, hidePromoEl;

  function resetState() {
    state.dom = [];
    state.grade = [];
    state.rep = '';
    state.kw = '';
    state.hidePromo = false;
    state.sort = 'score';
    state.sel = null;
  }
  function syncControls() {
    if (kwEl && kwEl.value !== state.kw) kwEl.value = state.kw;
    if (hidePromoEl && hidePromoEl.checked !== state.hidePromo) hidePromoEl.checked = state.hidePromo;
  }
  function renderChips() {
    if (!domChips) return;
    var counts = {};
    allCases().forEach(function (c) { counts[c.dom] = (counts[c.dom] || 0) + 1; });
    domChips.innerHTML = C.DOMAINS.map(function (d) {
      var on = state.dom.indexOf(d) >= 0;
      return '<button type="button" class="chip ' + domClass(d) + (on ? ' on' : '') + '" data-d="' + esc(d) + '" aria-pressed="' + on + '"><i></i>' + (d === '宣传' ? '宣传材料' : esc(d)) + ' <b>' + (counts[d] || 0) + '</b></button>';
    }).join('');
  }
  function updateSegs() {
    if (gradeSeg) {
      $$('button', gradeSeg).forEach(function (b) {
        var on = b.dataset.gr === (state.grade[0] || '');
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (repSeg) {
      $$('button', repSeg).forEach(function (b) {
        var on = b.dataset.rep === state.rep;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    if (sortSeg) {
      $$('button', sortSeg).forEach(function (b) {
        var on = b.dataset.sort === state.sort;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
  }
  function caseCard(c) {
    var g = C.grade(c.ev);
    var n = checkedCount(c);
    var dots = CHECKS.map(function (ch) { return '<i class="' + (c.ev && c.ev[ch.k] ? 'on' : '') + '"></i>'; }).join('');
    return '<li class="stop ' + domClass(c.dom) + (state.sel === c.id ? ' sel' : '') + '" data-id="' + esc(c.id) + '" tabindex="0" role="button" aria-pressed="' + (state.sel === c.id) + '">' +
      '<div class="stop-top"><span class="dom-icon">' + icon(domainIcon(c.dom)) + '</span>' +
      '<div class="stop-title"><h3>' + esc(c.org) + '</h3><p>' + esc(c.dom) + ' · ' + esc(c.id) + (c.user ? ' · 自填' : '') + ' · 复现度 ' + esc(c.rep) + '</p></div>' +
      '<span class="grade g' + g.g + '">' + g.g + '</span></div>' +
      '<p class="stop-result">' + esc(c.save) + '</p>' +
      '<div class="stop-foot"><span class="ev-mini" title="7 项证据写了 ' + n + ' 项">' + dots + '<span>' + n + '/7</span></span>' +
      '<span class="stop-score">' + g.s + '<span>/100</span></span></div>' +
      '</li>';
  }
  function metaItem(label, val, wide) {
    return '<div class="meta-item' + (wide ? ' wide' : '') + '"><span>' + label + '</span><p>' + esc(val || '未写') + '</p></div>';
  }
  function renderDetail(list) {
    if (!detailEl) return;
    var c = allCases().filter(function (x) { return x.id === state.sel; })[0];
    if (!list.length || !c) {
      detailEl.innerHTML = '<div class="empty-state insp-empty"><b>没有可看的案例</b><p>当前筛选没有结果。重置筛选后，从左边挑一条。</p><button class="btn btn-primary btn-small" type="button" data-reset-inline>重置筛选</button></div>';
      return;
    }
    var g = C.grade(c.ev);
    var checked = CHECKS.filter(function (ch) { return c.ev && c.ev[ch.k]; });
    var src = c.verify || (c.user ? '你自己登记的案例 · 只存在这个浏览器' : '来源：用户 Grok 对话，未独立核验');
    var searchUrl = 'https://www.google.com/search?q=' + encodeURIComponent(c.org + ' ' + c.dom + ' AI automation case study');
    detailEl.innerHTML =
      '<div class="insp-head">' +
        '<div class="insp-id"><span class="dom-icon">' + icon(domainIcon(c.dom)) + '</span>' +
        '<div><p class="insp-kicker">' + esc(c.id) + ' · ' + esc(c.dom) + ' · 复现度 ' + esc(c.rep) + (c.user ? ' · 自填' : '') + '</p><h3>' + esc(c.org) + '</h3></div></div>' +
        '<div class="score-orb g' + g.g + '"><b>' + g.s + '</b><span>' + g.g + ' 级</span></div>' +
      '</div>' +
      '<p class="insp-src"><span>' + esc(src) + '</span><a href="' + searchUrl + '" target="_blank" rel="noopener">搜一手来源 ↗</a></p>' +
      '<div class="flow-steps">' +
        '<div class="insp-step"><span class="step-tag">原工作方式</span><p>' + esc(c.before) + '</p></div>' +
        '<div class="insp-step"><span class="step-tag">自动化步骤</span><p>' + esc(c.steps) + '</p></div>' +
        '<div class="insp-step"><span class="step-tag">人工与异常</span><p>人工参与：' + esc(c.human) + '。异常处理：' + esc(c.exc || '未写') + '</p></div>' +
      '</div>' +
      '<div class="meta-grid">' +
        metaItem('模型', c.model) + metaItem('投入成本', c.cost) +
        metaItem('失败或教训', c.fail, true) + metaItem('可复现做法', c.stack, true) +
      '</div>' +
      '<div class="ev-block"><div class="ev-head"><h4>7 项证据</h4><span>' + checked.length + ' / 7 · ' + g.s + ' 分</span></div>' +
        '<div class="ev-grid">' + CHECKS.map(function (ch) {
          var on = !!(c.ev && c.ev[ch.k]);
          return '<span class="ev-item' + (on ? ' on' : '') + '" title="' + esc(ch.label) + '（' + ch.w + ' 分）"><i aria-hidden="true">✓</i><span>' + ch.short + '</span><b>' + ch.w + '</b></span>';
        }).join('') + '</div>' +
      '</div>' +
      '<p class="miss"><b>缺的证据</b>' + (C.missing(c.ev).join('、') || '无，7 项都写了') + '</p>' +
      '<div class="insp-actions"><button class="btn btn-primary btn-small" id="mkPlan" type="button">生成 7 天复现计划</button>' +
        (c.user ? '<button class="btn btn-ghost btn-small" id="delCase" type="button">删除这条自填案例</button>' : '') +
      '</div>' +
      '<div class="plan-wrap" id="planWrap" hidden><div class="plan-head"><span>7 天复现计划</span><div class="plan-actions"><button type="button" id="cpPlan">' + icon('copy') + '复制</button><button type="button" id="dlPlan">' + icon('download') + '下载 .md</button></div></div><pre id="planOut"></pre></div>';
  }
  function renderCases(autoOpen) {
    var list = C.filter(allCases(), state);
    if (!list.length) state.sel = null;
    else if (!list.some(function (c) { return c.id === state.sel; })) state.sel = list[0].id;
    if (countEl) countEl.textContent = list.length + ' / ' + allCases().length + ' 个案例';
    if (listEl) {
      if (!list.length) {
        listEl.innerHTML = '<li class="empty-state" style="grid-column:1/-1"><b>没有符合条件的案例</b><p>去掉一个筛选条件，或者点右上角重置筛选。</p></li>';
      } else {
        listEl.innerHTML = list.map(caseCard).join('');
      }
    }
    renderDetail(list);
    if (autoOpen && list.length && isSheetMode()) openSheet();
  }
  function renderAll() {
    syncControls();
    renderChips();
    updateSegs();
    renderCases(false);
  }

  function isSheetMode() { return window.matchMedia('(max-width: 1020px)').matches; }
  function openSheet() {
    if (!isSheetMode() || !inspectorEl || !detailEl) return;
    if (!detailEl.querySelector('#mkPlan')) return;
    inspectorEl.inert = false;
    inspectorEl.classList.add('is-open');
    if (backdropEl) backdropEl.hidden = false;
    document.body.classList.add('sheet-open');
    if (sheetClose) sheetClose.focus({ preventScroll: true });
  }
  function closeSheet(restoreFocus) {
    if (!inspectorEl) return;
    inspectorEl.classList.remove('is-open');
    if (backdropEl) backdropEl.hidden = true;
    document.body.classList.remove('sheet-open');
    if (isSheetMode()) inspectorEl.inert = true;
    if (restoreFocus) {
      var sel = listEl && listEl.querySelector('li.stop.sel');
      if (sel) sel.focus({ preventScroll: true });
    }
  }
  function syncSheetMode() {
    if (!inspectorEl) return;
    if (!isSheetMode()) {
      inspectorEl.classList.remove('is-open');
      inspectorEl.inert = false;
      if (backdropEl) backdropEl.hidden = true;
      document.body.classList.remove('sheet-open');
    } else if (!inspectorEl.classList.contains('is-open')) {
      inspectorEl.inert = true;
    }
  }
  function selectCase(id) {
    state.sel = id;
    renderCases(true);
    if (isSheetMode() && inspectorEl) inspectorEl.scrollTop = 0;
  }
  function selectAndJump(id) {
    closeSheet(false);
    resetState();
    state.sel = id;
    renderAll();
    var target = $('#cases');
    if (target) target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
    if (isSheetMode()) {
      setTimeout(function () { if (state.sel === id) openSheet(); }, motionOK() ? 380 : 0);
    }
  }
  function jumpToFilter(opts) {
    closeSheet(false);
    resetState();
    if (opts.dom) state.dom = [opts.dom];
    if (opts.grade) state.grade = [opts.grade];
    if (opts.rep) state.rep = opts.rep;
    if (opts.sort) state.sort = opts.sort;
    renderAll();
    var target = $('#cases');
    if (target) target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
  }

  function initExplorer() {
    listEl = $('#list');
    detailEl = $('#detail');
    inspectorEl = $('#inspector');
    backdropEl = $('#sheetBackdrop');
    sheetClose = $('#sheetClose');
    countEl = $('#count');
    domChips = $('#domChips');
    gradeSeg = $('#gradeSeg');
    repSeg = $('#repSeg');
    sortSeg = $('#sortSeg');
    kwEl = $('#kw');
    hidePromoEl = $('#hidePromo');
    if (!listEl || !detailEl || !inspectorEl) return;

    // 默认选中当前证据分最高的一条，首屏就有内容
    state.sel = C.filter(allCases(), state)[0].id;
    syncSheetMode();
    renderAll();

    if (domChips) {
      domChips.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-d]');
        if (!btn) return;
        var d = btn.dataset.d;
        var i = state.dom.indexOf(d);
        if (i >= 0) state.dom.splice(i, 1); else state.dom.push(d);
        renderAll();
      });
    }
    if (gradeSeg) {
      gradeSeg.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-gr]');
        if (!btn) return;
        var g = btn.dataset.gr;
        state.grade = (g && state.grade[0] !== g) ? [g] : [];
        updateSegs();
        renderCases(false);
      });
    }
    if (repSeg) {
      repSeg.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-rep]');
        if (!btn) return;
        state.rep = (btn.dataset.rep && state.rep !== btn.dataset.rep) ? btn.dataset.rep : '';
        updateSegs();
        renderCases(false);
      });
    }
    if (sortSeg) {
      sortSeg.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-sort]');
        if (!btn) return;
        state.sort = btn.dataset.sort || 'score';
        updateSegs();
        renderCases(false);
      });
    }
    if (kwEl) {
      kwEl.addEventListener('input', function () {
        state.kw = kwEl.value;
        renderCases(false);
      });
    }
    if (hidePromoEl) {
      hidePromoEl.addEventListener('change', function () {
        state.hidePromo = hidePromoEl.checked;
        renderCases(false);
      });
    }
    var resetBtn = $('#resetFilters');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        closeSheet(false);
        resetState();
        renderAll();
      });
    }
    var csvBtn = $('#csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        download('ai-automation-cases.csv', C.toCSV(C.filter(allCases(), state)), 'text/csv;charset=utf-8');
      });
    }
    listEl.addEventListener('click', function (e) {
      var li = e.target.closest('li.stop');
      if (li) selectCase(li.dataset.id);
    });
    listEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var li = e.target.closest('li.stop');
      if (!li) return;
      e.preventDefault();
      selectCase(li.dataset.id);
    });
    inspectorEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.resetInline !== undefined) {
        closeSheet(false);
        resetState();
        renderAll();
        return;
      }
      if (btn.id === 'mkPlan') {
        var c = allCases().filter(function (x) { return x.id === state.sel; })[0];
        if (!c) return;
        var wrap = $('#planWrap');
        var out = $('#planOut');
        if (!wrap || !out) return;
        out.textContent = C.plan(c, 7);
        wrap.hidden = false;
        inspectorEl.scrollTo({ top: inspectorEl.scrollHeight, behavior: motionOK() ? 'smooth' : 'auto' });
      } else if (btn.id === 'cpPlan') {
        var plan = $('#planOut') ? $('#planOut').textContent : '';
        function copied() {
          btn.textContent = '已复制';
          setTimeout(function () { if (btn.isConnected) btn.innerHTML = icon('copy') + '复制'; }, 1400);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(plan).then(copied).catch(copied);
        } else { copied(); }
      } else if (btn.id === 'dlPlan') {
        var planEl = $('#planOut');
        if (planEl) download('复现计划-' + state.sel + '.md', planEl.textContent, 'text/markdown;charset=utf-8');
      } else if (btn.id === 'delCase') {
        userCases = userCases.filter(function (x) { return x.id !== state.sel; });
        persistUser();
        state.sel = null;
        closeSheet(false);
        renderAll();
      }
    });
    if (sheetClose) sheetClose.addEventListener('click', function () { closeSheet(true); });
    if (backdropEl) backdropEl.addEventListener('click', function () { closeSheet(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && inspectorEl.classList.contains('is-open')) closeSheet(true);
    });
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncSheetMode, 120);
    });

    // 新案例登记
    var form = $('#addForm');
    var addCard = $('#addCard');
    var liveEl = $('#liveGrade');
    function formEv() {
      var ev = {};
      CHECKS.forEach(function (ch) {
        var input = form.elements['ev_' + ch.k];
        ev[ch.k] = input && input.checked ? 1 : 0;
      });
      return ev;
    }
    function updateLive() {
      if (!liveEl || !form) return;
      var g = C.grade(formEv());
      liveEl.innerHTML = '登记后等级：<span class="grade g' + g.g + '">' + g.g + ' · ' + g.s + ' 分</span><span>' + esc(g.text) + '</span>';
    }
    if (form) {
      form.addEventListener('change', updateLive);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = form.elements;
        var org = (f.org.value || '').trim();
        if (!org) {
          if (liveEl) liveEl.textContent = '先填组织或项目名。';
          f.org.focus();
          return;
        }
        var c = {
          id: 'U' + String(Date.now()).slice(-6),
          org: org,
          dom: f.dom.value,
          before: f.before.value.trim() || '未写',
          steps: f.steps.value.trim() || '未写',
          model: f.model.value.trim() || '未写',
          human: f.human.value,
          exc: f.exc.value.trim() || '未写',
          cost: f.cost.value.trim() || '未写',
          save: f.save.value.trim() || '未写',
          fail: f.fail.value.trim() || '未写',
          ev: formEv(),
          rep: f.rep.value,
          stack: f.stack.value.trim() || '未写',
          user: 1
        };
        userCases.push(c);
        persistUser();
        resetState();
        state.sel = c.id;
        form.reset();
        updateLive();
        if (addCard) addCard.open = false;
        renderAll();
        if (isSheetMode()) {
          openSheet();
        } else {
          var target = $('#list');
          if (target) target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
        }
      });
      updateLive();
    }

    // 其他区块的筛选动作
    document.addEventListener('click', function (e) {
      var action = e.target.closest('[data-action="high-rep"]');
      if (action) jumpToFilter({ rep: '高', sort: 'score' });
      var gf = e.target.closest('[data-filter-grade]');
      if (gf) jumpToFilter({ grade: gf.dataset.filterGrade });
    });
  }

  /* ---------- Evidence terrain ---------- */
  function initTerrain() {
    var plot = $('#terrainPlot');
    var spotEl = $('#terrainSpot');
    var insightEl = $('#terrainInsights');
    if (!plot || !spotEl) return;

    var ordered = C.DOMAINS.filter(function (d) { return d !== '宣传'; }).concat(['宣传']);
    var spotId = baseCases.some(function (c) { return c.id === 'C24'; }) ? 'C24' : baseCases[0].id;

    var axis = '<div class="terrain-axis"><div></div><div class="axis-track">' +
      '<span class="axis-band bD" style="left:0;width:25%">D &lt;25</span>' +
      '<span class="axis-band bC" style="left:25%;width:20%">C 25–44</span>' +
      '<span class="axis-band bB" style="left:45%;width:25%">B 45–69</span>' +
      '<span class="axis-band bA" style="left:70%;width:30%">A ≥70</span>' +
      '<span class="axis-tick first" style="left:0">0</span>' +
      '<span class="axis-tick" style="left:25%">25</span>' +
      '<span class="axis-tick" style="left:45%">45</span>' +
      '<span class="axis-tick" style="left:70%">70</span>' +
      '<span class="axis-tick last" style="left:100%">100</span>' +
      '</div></div>';

    var lanes = ordered.map(function (d) {
      var items = baseCases.filter(function (c) { return c.dom === d; }).sort(function (a, b) {
        return C.score(a.ev) - C.score(b.ev) || a.id.localeCompare(b.id);
      });
      var n = items.length;
      var avg = n ? Math.round(items.reduce(function (a, c) { return a + C.score(c.ev); }, 0) / n) : 0;
      var dots = '';
      var lastPx = -999;
      var flip = false;
      var approxW = 640;
      items.forEach(function (c) {
        var s = C.score(c.ev);
        var g = C.grade(c.ev).g;
        var px = s / 100 * approxW;
        var y = 0;
        if (Math.abs(px - lastPx) < 34) { flip = !flip; y = flip ? 13 : -13; }
        lastPx = px;
        dots += '<button type="button" class="tdot g' + g + '" style="--x:' + s + ';--y:' + y + 'px" data-id="' + esc(c.id) + '" aria-label="' + esc(c.org + '，' + c.dom + '，' + s + ' 分，' + g + ' 级') + '">' + s + '</button>';
      });
      var split = d === '宣传' ? '<div class="lane-split">支线 · 只有宣传材料，不算案例</div>' : '';
      return split + '<div class="lane ' + domClass(d) + '">' +
        '<div class="lane-label"><i class="lane-dot"></i><b>' + (d === '宣传' ? '宣传材料' : esc(d)) + '</b><em>' + n + (d === '宣传' ? ' 条 · 单独放在支线' : ' 条 · 均分 ' + avg) + '</em></div>' +
        '<div class="lane-track">' + dots + '</div></div>';
    }).join('');

    plot.innerHTML = axis + lanes;

    function renderSpot(id) {
      var c = baseCases.filter(function (x) { return x.id === id; })[0];
      if (!c) return;
      spotId = id;
      var g = C.grade(c.ev);
      $$('.tdot', plot).forEach(function (dot) { dot.classList.toggle('is-spot', dot.dataset.id === id); });
      spotEl.innerHTML =
        '<div class="spot-left"><span class="dom-icon">' + icon(domainIcon(c.dom)) + '</span><div><p class="spot-kicker">' + esc(c.id) + ' · ' + esc(c.dom) + ' · ' + g.g + ' 级 ' + g.s + ' 分 · 复现度 ' + esc(c.rep) + '</p><h3>' + esc(c.org) + '</h3></div></div>' +
        '<p class="spot-save">' + esc(c.save) + '</p>' +
        '<button type="button" class="btn btn-white btn-small" data-open-case="' + esc(c.id) + '">打开案例 ' + icon('arrow-right') + '</button>';
    }
    renderSpot(spotId);

    plot.addEventListener('pointerover', function (e) {
      var dot = e.target.closest('.tdot');
      if (dot && dot.dataset.id !== spotId) renderSpot(dot.dataset.id);
    });
    plot.addEventListener('focusin', function (e) {
      var dot = e.target.closest('.tdot');
      if (dot && dot.dataset.id !== spotId) renderSpot(dot.dataset.id);
    });
    plot.addEventListener('click', function (e) {
      var dot = e.target.closest('.tdot');
      if (dot) selectAndJump(dot.dataset.id);
    });
    spotEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-open-case]');
      if (btn) selectAndJump(btn.dataset.openCase);
    });

    if (insightEl) {
      var counts = { A: 0, B: 0, C: 0, D: 0 };
      baseCases.forEach(function (c) { counts[C.grade(c.ev).g]++; });
      var aList = baseCases.filter(function (c) { return C.grade(c.ev).g === 'A'; });
      var pCount = baseCases.filter(function (c) { return c.ev.p; }).length;
      var iCount = baseCases.filter(function (c) { return c.ev.i; }).length;
      var fCount = baseCases.filter(function (c) { return c.ev.f; }).length;
      var noA = C.DOMAINS.filter(function (d) {
        return d !== '宣传' && !baseCases.some(function (c) { return c.dom === d && C.grade(c.ev).g === 'A'; });
      });
      insightEl.innerHTML =
        '<article class="insight-card"><b>' + counts.A + '<small>/ ' + baseCases.length + ' 条</small></b><h3>A 级只有 ' + counts.A + ' 条</h3><p>' + esc(aList.map(function (c) { return c.org; }).join('、')) + '过了 70 分。</p></article>' +
        '<article class="insight-card"><b>' + pCount + '<small>/ ' + baseCases.length + ' 条</small></b><h3>写明测量期的只有 ' + pCount + ' 条</h3><p>独立来源 ' + iCount + ' 条，披露失败 ' + fCount + ' 条。大部分案例有结果数字，却没有可复核的过程。</p></article>' +
        '<article class="insight-card"><b>' + noA.length + '<small>/ 9 个领域</small></b><h3>没有 A 级案例</h3><p>A 级只出现在教育、财务、招聘；其余 ' + noA.length + ' 个领域最高只到 B。</p></article>';
    }
  }

  /* ---------- Rubric calculator ---------- */
  function initRubric() {
    var listEl = $('#rubricList');
    var calcArc = $('#calcArc');
    var calcScore = $('#calcScore');
    var calcGrade = $('#calcGrade');
    var calcMarker = $('#calcMarker');
    var resetBtn = $('#rubricReset');
    var stackEl = $('#gradeStack');
    if (!listEl || !calcArc || !calcScore || !calcGrade || !calcMarker) return;

    var picked = { b: 1, h: 1, q: 1 };

    function drawList() {
      listEl.innerHTML = CHECKS.map(function (ch) {
        var on = !!picked[ch.k];
        return '<button type="button" class="rub-row' + (on ? ' on' : '') + '" data-k="' + ch.k + '" aria-pressed="' + on + '">' +
          '<span class="rub-check">' + icon('check') + '</span>' +
          '<span class="rub-text"><b>' + esc(ch.label) + '</b><small>' + esc(ch.desc) + '</small></span>' +
          '<span class="rub-weight">' + ch.w + '<small>分</small></span></button>';
      }).join('');
    }
    function update() {
      var ev = {};
      CHECKS.forEach(function (ch) { if (picked[ch.k]) ev[ch.k] = 1; });
      var g = C.grade(ev);
      calcScore.textContent = g.s;
      calcArc.style.strokeDashoffset = String(100 - g.s);
      calcArc.style.stroke = GRADE_ARC[g.g];
      calcMarker.style.left = g.s + '%';
      calcGrade.innerHTML = '<span class="grade g' + g.g + '">' + g.g + '</span><div><b>' + g.s + ' 分 · ' + GRADE_DESC[g.g].short + '</b><small>' + esc(g.text) + '</small></div>';
    }
    drawList();
    update();
    listEl.addEventListener('click', function (e) {
      var row = e.target.closest('.rub-row');
      if (!row) return;
      var k = row.dataset.k;
      if (picked[k]) delete picked[k]; else picked[k] = 1;
      drawList();
      update();
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        picked = {};
        drawList();
        update();
      });
    }

    if (stackEl) {
      var counts = { A: 0, B: 0, C: 0, D: 0 };
      baseCases.forEach(function (c) { counts[C.grade(c.ev).g]++; });
      var examples = {
        A: 'Duolingo 课程、JPMorgan COiN',
        B: 'Klarna、Deliveroo（Rossum）',
        C: '阿里巴巴 AliMe、General Mills',
        D: 'Broadcom、中小电商（匿名）'
      };
      stackEl.innerHTML = ['A', 'B', 'C', 'D'].map(function (g) {
        var m = GRADE_DESC[g];
        var note = g === 'D' ? m.desc : m.desc + ' 例：' + examples[g] + '。';
        return '<article class="grade-card g' + g + '">' +
          '<span class="grade-letter">' + g + '</span>' +
          '<div class="grade-info"><h3>' + esc(m.short) + '<small>' + m.range + '</small><span class="grade-count"><b>' + counts[g] + '</b>条</span></h3>' +
          '<p>' + esc(note) + '</p>' +
          '<button class="link-btn" type="button" data-filter-grade="' + g + '">在筛选器里看这 ' + counts[g] + ' 条 →</button></div></article>';
      }).join('');
    }
  }

  /* ---------- GitHub repos ---------- */
  function initRepos() {
    var podiumEl = $('#repoPodium');
    var catsEl = $('#repoCats');
    var sortEl = $('#repoSort');
    var listEl = $('#repoList');
    if (!podiumEl || !listEl || !repos.length) return;
    var rState = { cat: '全部', sort: 'score' };

    var top3 = repos.slice().sort(function (a, b) { return b.total - a.total || a.rank - b.rank; }).slice(0, 3);
    podiumEl.innerHTML = top3.map(function (r) {
      var subs = ['fit', 'collab', 'trace', 'lic'].map(function (k, i) {
        var pct = Math.round(r.scores[k] / SCORE_MAX[k] * 100);
        return '<span class="subscore"><span>' + SCORE_LABEL[k] + '</span><i><b style="width:' + pct + '%;background:var(--sc' + (i + 1) + ')"></b></i><em>' + r.scores[k] + '</em></span>';
      }).join('');
      return '<article class="podium-card' + (r.rank === 1 ? ' is-first' : '') + '">' +
        '<div class="podium-top"><span class="podium-rank">NO. ' + r.rank + '</span><span class="status-pill ' + r.statusKind + '">' + esc(r.status) + '</span></div>' +
        '<div class="podium-id"><img class="repo-avatar" src="' + esc(r.avatar) + '" alt="' + esc(r.owner) + ' 的组织头像" width="46" height="46" loading="lazy">' +
        '<div><p class="podium-owner">' + esc(r.owner) + ' /</p><h3 class="podium-name">' + esc(r.name) + '</h3></div>' +
        '<div class="podium-score"><b>' + r.total + '</b><span>/ 100</span></div></div>' +
        '<p class="podium-purpose">' + esc(r.purpose) + '</p>' +
        '<div class="subscores">' + subs + '</div>' +
        '<p class="podium-trial">' + esc(r.trial || r.purpose) + '</p>' +
        '<div class="podium-foot"><span class="podium-meta"><span><b>★ ' + formatStars(r.stars) + '</b></span><span>' + esc(r.language) + '</span></span>' +
        '<a class="podium-link" href="' + esc(r.url) + '" target="_blank" rel="noopener">打开仓库 ' + icon('arrow-up-right') + '</a></div>' +
        '</article>';
    }).join('');

    var cats = ['全部'];
    repos.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); });

    function drawCats() {
      catsEl.innerHTML = cats.map(function (c) {
        var on = rState.cat === c;
        return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-cat="' + esc(c) + '" aria-pressed="' + on + '">' + esc(c) + '</button>';
      }).join('');
    }
    function drawSort() {
      if (!sortEl) return;
      $$('button', sortEl).forEach(function (b) {
        var on = b.dataset.rsort === rState.sort;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    function drawList() {
      var list = repos.filter(function (r) { return rState.cat === '全部' || r.category === rState.cat; }).slice().sort(function (a, b) {
        if (rState.sort === 'stars') return b.stars - a.stars || b.total - a.total;
        return b.total - a.total || a.rank - b.rank;
      });
      listEl.innerHTML = list.map(function (r, i) {
        var rankNo = String(i + 1).padStart(2, '0');
        var stack = ['fit', 'collab', 'trace', 'lic'].map(function (k, idx) {
          return '<i style="width:' + r.scores[k] + '%;background:var(--sc' + (idx + 1) + ')"></i>';
        }).join('');
        var licWarn = r.licenseNote && r.licenseNote !== r.license;
        return '<div class="repo-row">' +
          '<span class="repo-rank">' + rankNo + '</span>' +
          '<img class="repo-avatar" src="' + esc(r.avatar) + '" alt="' + esc(r.owner) + ' 的组织头像" width="38" height="38" loading="lazy">' +
          '<div class="repo-main">' +
            '<div class="repo-name-line"><a class="repo-name" href="' + esc(r.url) + '" target="_blank" rel="noopener"><span>' + esc(r.owner) + ' /</span> ' + esc(r.name) + '</a>' +
            '<span class="status-pill ' + r.statusKind + '">' + esc(r.status) + '</span>' +
            (r.archived ? '<span class="status-pill" style="background:#ffe9e7;color:#b00012">已归档</span>' : '') + '</div>' +
            '<p class="repo-purpose">' + esc(r.purpose) + '</p>' +
            '<p class="repo-meta"><span>★ ' + formatStars(r.stars) + '</span><span>' + esc(r.language) + '</span>' +
            '<span class="lic" title="' + esc(r.licenseNote) + '">' + esc(r.license) + (licWarn ? ' · ' + esc(r.licenseNote) : '') + '</span>' +
            (r.archived ? '<span class="archived">最近推送 ' + esc(r.updated) + '</span>' : '') + '</p>' +
          '</div>' +
          '<div class="repo-score"><div class="stack-bar" title="适配 / 协同 / 追踪恢复 / 维护许可">' + stack + '</div><span class="repo-total">' + r.total + '<small>/100</small></span></div>' +
          '<a class="repo-open" href="' + esc(r.url) + '" target="_blank" rel="noopener" aria-label="打开 ' + esc(r.full) + ' 的 GitHub 仓库">' + icon('arrow-up-right') + '</a>' +
          '</div>';
      }).join('');
    }
    drawCats();
    drawSort();
    drawList();
    catsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      rState.cat = btn.dataset.cat;
      drawCats();
      drawList();
    });
    if (sortEl) {
      sortEl.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-rsort]');
        if (!btn) return;
        rState.sort = btn.dataset.rsort;
        drawSort();
        drawList();
      });
    }
  }

  /* ---------- Flow animation ---------- */
  function initFlow() {
    var stage = $('#flowStage');
    var replay = $('#replayFlow');
    if (!stage) return;
    var timer = null;
    function play() {
      if (!motionOK()) return;
      stage.classList.remove('is-playing');
      void stage.offsetWidth;
      stage.classList.add('is-playing');
      clearTimeout(timer);
      timer = setTimeout(function () { stage.classList.remove('is-playing'); }, 4300);
    }
    if (replay) replay.addEventListener('click', play);
    if ('IntersectionObserver' in window) {
      var fired = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !fired) {
            fired = true;
            play();
            io.disconnect();
          }
        });
      }, { threshold: .35 });
      io.observe(stage);
    }
  }

  /* ---------- Scroll reveal & hero entrance (WAAPI, never hides content) ---------- */
  function initReveal() {
    if (!motionOK() || !('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;
    var els = $$('.reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.animate(
          [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
        );
      });
    }, { threshold: .08, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  function initHeroEntrance() {
    if (!motionOK() || typeof Element.prototype.animate !== 'function') return;
    $$('.hero-copy > *').forEach(function (el, i) {
      el.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 600, delay: 40 + i * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
      );
    });
    var snap = $('.snapshot');
    if (snap) {
      snap.animate(
        [{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 720, delay: 140, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
      );
    }
  }

  /* ---------- Boot ---------- */
  initNav();
  initHero();
  initDomainStrip();
  initExplorer();
  initTerrain();
  initRubric();
  initRepos();
  initFlow();
  initReveal();
  initHeroEntrance();
})();
