/* Roadmap Dictionary, part 4 of 10: the Functions tab (frozen: docs/GRAMMAR-ZONE.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- render: grammar & function ---------- */
const GR = window.ROADMAP_GRAMMAR && typeof window.ROADMAP_GRAMMAR === "object" ? window.ROADMAP_GRAMMAR : {};
const GX = window.ROADMAP_GX && typeof window.ROADMAP_GX === "object" ? window.ROADMAP_GX : {};
const GR_LEVELS = ALL_LEVELS.filter(l => Array.isArray(GR[l.k]) && GR[l.k].length);
const GS = { lv: "", un: 0, open: { g: null, f: null } };
const K_GX = "rmr-gx-v1";
let GXB = lsGet(K_GX, {});
if (!GXB || typeof GXB !== "object" || Array.isArray(GXB)) GXB = {};
const grTxt = o => o == null ? "" : (typeof o === "string" || Array.isArray(o)) ? o : (o[TR] != null ? o[TR] : (o.ru || ""));
const grUnit = x => parseInt(x.l, 10) || 0;
const grKind = x => x.k === "f" ? "f" : "g";
const grTab = () => S.tab === "func" ? "f" : "g";
const grSec = () => $("#v-" + (grTab() === "f" ? "func" : "gram"));
const gxNew = (lv, l, k) => ({ lv: lv, l: l, k: k, x: gxBuild(lv, l), ans: {}, done: false, warned: false, t0: Date.now() });
const sayTxt = t => canSpeak ? '<button type="button" class="say" data-act="say-t" data-t="' + esc(t) + '" aria-label="' + L("Прослушать") + '">' + ICON.speak + '</button>' : "";
const grLines = (cls, arr) => '<ul class="' + cls + '" lang="en">' + arr.map(s => '<li><span>' + esc(s) + '</span>' + sayTxt(s) + '</li>').join("") + '</ul>';

/* exercises (achievement-test style) */
const gxData = (lv, l) => (GX[lv] && GX[lv][l] && Array.isArray(GX[lv][l].x) && GX[lv][l].x.length) ? GX[lv][l] : null;
const gxMax = d => d.x.reduce((n, e) => n + Math.max(0, e.length - 2), 0);
const gxKey = (lv, l, k) => lv + "|" + l + "|" + k;
function gxHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function gxShuffle(arr, seed) {
  const a = arr.slice(); let h = gxHash(String(seed)) || 1;
  for (let i = a.length - 1; i > 0; i--) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; const j = h % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
const gxNorm = s => String(s == null ? "" : s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").replace(/\s+([,.?!])/g, "$1").trim().replace(/[.?!]+$/, "");
const ABC = "abcdefghijklmnop";
function gxItem(type, s, seed) {
  if (type === "C") {
    const m = s.match(/\{([^}]*)\}/), raw = m ? m[1].split("|") : [];
    const right = Math.max(0, raw.findIndex(o => /\*$/.test(o))), clean = raw.map(o => o.replace(/\*$/, ""));
    const order = gxShuffle(clean.map((_, i) => i), seed);
    return { pre: m ? s.slice(0, m.index) : s, post: m ? s.slice(m.index + m[0].length) : "", opts: order.map(i => clean[i]), right: order.indexOf(right) };
  }
  if (type === "M") { const p = s.split(" = "); return { q: p[0], r: p.slice(1).join(" = ") }; }
  if (type === "O") {
    const ans = s.replace(/^\s*\[|\]\s*$/g, ""), fin = (ans.match(/[.?!]+$/) || [""])[0];
    const words = ans.slice(0, ans.length - fin.length).trim().split(/\s+/);
    let order = gxShuffle(words.map((_, i) => i), seed);
    if (words.length > 1 && order.every((v, i) => v === i)) order = order.slice(1).concat(order[0]);
    return { ans: ans, fin: fin, words: words, order: order };
  }
  const parts = [], gaps = [], re = /\[([^\]]*)\]/g; let last = 0, m;
  while ((m = re.exec(s))) { parts.push(s.slice(last, m.index)); gaps.push(m[1].split("|")); last = re.lastIndex; }
  parts.push(s.slice(last));
  return { parts: parts, gaps: gaps };
}
function gxBuild(lv, l) {
  const d = gxData(lv, l); if (!d) return null;
  return d.x.map((raw, e) => {
    const head = String(raw[0]).split("|"), type = head[0], seed = lv + l + "/" + e;
    const items = raw.slice(1).map((s, i) => gxItem(type, String(s), seed + "/" + i));
    const ex = { type: type, ins: head[1] || "", items: items };
    if (type === "B") {
      const seen = {}, box = [];
      items.forEach(it => it.gaps.forEach(g => { const w = /^I('|$)/.test(g[0]) ? g[0] : g[0].charAt(0).toLowerCase() + g[0].slice(1); if (!seen[w.toLowerCase()]) { seen[w.toLowerCase()] = 1; box.push(w); } }));
      (head[2] || "").split(",").map(w => w.trim()).filter(Boolean).forEach(w => { if (!seen[w.toLowerCase()]) { seen[w.toLowerCase()] = 1; box.push(w); } });
      ex.box = box.sort((a, b) => a.replace(/^'/, "").toLowerCase().localeCompare(b.replace(/^'/, "").toLowerCase()));
    }
    if (type === "M") ex.rep = gxShuffle(items.map((_, i) => i), seed + "m");
    return ex;
  });
}
function gxOk(ex, e, i) {
  const it = ex.items[i], a = GS.cur.ans, k = e + "-" + i;
  if (ex.type === "C") return a[k] === it.right;
  if (ex.type === "M") return String(a[k]) === String(i);
  if (ex.type === "O") { const sel = a[k] || []; return sel.length === it.words.length && gxNorm(sel.map(j => it.words[j]).join(" ")) === gxNorm(it.words.join(" ")); }
  return it.gaps.every((g, gi) => g.some(x => gxNorm(x) === gxNorm(a[k + "-" + gi])));
}
function gxAnswered(ex, e, i) {
  const it = ex.items[i], a = GS.cur.ans, k = e + "-" + i;
  if (ex.type === "C" || ex.type === "M") return a[k] != null && a[k] !== "";
  if (ex.type === "O") return (a[k] || []).length === it.words.length;
  return it.gaps.every((g, gi) => String(a[k + "-" + gi] || "").trim() !== "");
}
const oWord = (w, idx) => idx === 0 && !/^I('|$)/.test(w) && !/^[A-Z][a-z]*[A-Z]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w;
function gxItemHtml(ex, e, i) {
  const it = ex.items[i], st = GS.cur, demo = i === 0, k = e + "-" + i, chk = st.done && !demo, ok = chk ? gxOk(ex, e, i) : null;
  let h = '<li class="gx-it' + (demo ? " demo" : "") + (chk ? (ok ? " ok" : " no") : "") + '" id="gxi-' + k + '"><span class="gx-n">' + (i + 1) + '</span><div class="gx-b">';
  if (ex.type === "C") {
    const sel = demo ? it.right : st.ans[k];
    h += '<p class="gx-s" lang="en">' + esc(it.pre) + '<span class="gx-gap' + (sel != null ? " on" : "") + '">' + (sel != null ? esc(it.opts[sel]) : "&nbsp;") + '</span>' + esc(it.post) + '</p><div class="gx-opts">' +
      it.opts.map((o, j) => {
        let cls = "gx-opt";
        if (chk && j === it.right) cls += " right"; else if (chk && j === sel) cls += " wrong";
        return '<button type="button" class="' + cls + '" data-act="gx-c" data-k="' + k + '" data-j="' + j + '" aria-pressed="' + (sel === j) + '"' + (demo || st.done ? " disabled" : "") + '><i>' + ABC[j] + '</i><span lang="en">' + esc(o) + '</span></button>';
      }).join("") + '</div>';
  } else if (ex.type === "M") {
    const letter = idx => ABC[ex.rep.indexOf(idx)];
    h += '<p class="gx-s" lang="en">' + esc(it.q) + '</p>';
    if (demo) h += '<span class="gx-fill">' + letter(0) + '</span>';
    else {
      h += '<select class="gx-sel" data-gx="' + k + '"' + (st.done ? " disabled" : "") + ' aria-label="' + (i + 1) + '"><option value="">—</option>' +
        ex.rep.map((ri, p) => '<option value="' + ri + '"' + (String(st.ans[k]) === String(ri) ? " selected" : "") + '>' + ABC[p] + '</option>').join("") + '</select>';
      if (chk && !ok) h += '<span class="gx-fix">✓ ' + letter(i) + '</span>';
    }
  } else if (ex.type === "O") {
    if (demo) h += '<p class="gx-s gx-done" lang="en">' + esc(it.ans) + '</p>';
    else {
      const sel = st.ans[k] || [];
      h += '<div class="gx-line" lang="en">' + (sel.length ? sel.map((j, p) => '<button type="button" class="gx-w in" data-act="gx-o-back" data-k="' + k + '" data-p="' + p + '"' + (st.done ? " disabled" : "") + '>' + esc(oWord(it.words[j], j)) + '</button>').join("") : '<span class="gx-ph">' + L("Нажимайте на слова по порядку") + '</span>') +
        (sel.length === it.words.length ? '<span class="gx-fin">' + esc(it.fin) + '</span>' : "") + '</div>';
      if (!st.done) h += '<div class="gx-pool" lang="en">' + it.order.map(j => sel.indexOf(j) >= 0 ? "" : '<button type="button" class="gx-w" data-act="gx-o" data-k="' + k + '" data-j="' + j + '">' + esc(oWord(it.words[j], j)) + '</button>').join("") + '</div>';
      if (chk && !ok) h += '<p class="gx-fix" lang="en">✓ ' + esc(it.ans) + '</p>';
    }
  } else {
    h += '<p class="gx-s" lang="en">';
    it.parts.forEach((p, pi) => {
      h += esc(p);
      if (pi >= it.gaps.length) return;
      const g = it.gaps[pi], gk = k + "-" + pi, v = st.ans[gk] == null ? "" : String(st.ans[gk]);
      if (demo) { h += '<span class="gx-fill">' + esc(g[0]) + '</span>'; return; }
      const gOk = chk && g.some(x => gxNorm(x) === gxNorm(v));
      const cls = chk ? (gOk ? " right" : " wrong") : "";
      if (ex.type === "B") h += '<select class="gx-sel' + cls + '" data-gx="' + gk + '"' + (st.done ? " disabled" : "") + '><option value="">……</option>' + ex.box.map(w => '<option' + (v === w ? " selected" : "") + '>' + esc(w) + '</option>').join("") + '</select>';
      else h += '<input class="gx-in' + cls + '" data-gx="' + gk + '" value="' + esc(v) + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"' + (st.done ? " disabled" : "") + ' size="' + Math.max(6, Math.min(26, g[0].length + 2)) + '">';
      if (chk && !gOk) h += '<span class="gx-fix">✓ ' + esc(g[0]) + '</span>';
    });
    h += '</p>';
  }
  return h + '</div></li>';
}
function gxScore() {
  const cur = GS.cur; let c = 0, n = 0, left = 0;
  const per = cur.x.map((ex, e) => { let r = 0; ex.items.forEach((_, i) => { if (!i) return; n++; if (gxOk(ex, e, i)) { r++; c++; } if (!gxAnswered(ex, e, i)) left++; }); return r; });
  return { c: c, n: n, left: left, per: per };
}
function gxOpen(lv, l) {
  const k = grTab();
  GS.cur = gxNew(lv, l, k);
  GS.open[k] = { lv: lv, l: l, cur: GS.cur };
  renderGram(); window.scrollTo(0, 0);
}
function gxClose() { GS.open[grTab()] = null; GS.cur = null; renderGram(); }
function gxCheck() {
  const cur = GS.cur; if (!cur || cur.done) return;
  const sc = gxScore();
  if (sc.left && !cur.warned) {
    cur.warned = true;
    toast(L("Без ответа:") + " " + sc.left + ". " + L("Нажмите «Проверить» ещё раз, чтобы закончить."), 4500);
    const first = [].slice.call(grSec().querySelectorAll(".gx-it:not(.demo)")).filter(li => {
      const m = li.id.match(/^gxi-(\d+)-(\d+)$/); return m && !gxAnswered(cur.x[+m[1]], +m[1], +m[2]);
    })[0];
    if (first) first.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  cur.done = true;
  const key = gxKey(cur.lv, cur.l, cur.k), pct = sc.n ? Math.round(sc.c * 100 / sc.n) : 0;
  const had = GXB[key] || 0;
  xpPop(2 * Math.max(0, sc.c - had) + (pct >= 80 && had * 100 < 80 * sc.n ? 10 : 0));
  if (!(GXB[key] >= sc.c)) { GXB[key] = sc.c; lsSet(K_GX, GXB); }
  cur.res = sc;
  if (sc.c > 0) addPoints(sc.c);
  logEvent({ type: cur.k === "f" ? "function" : "grammar", level: cur.lv, unit: parseInt(cur.l, 10) || "", lesson: cur.l, dir: "",
    total: sc.n, answered: sc.n - sc.left, correct: sc.c, pct: pct, seconds: Math.round((Date.now() - cur.t0) / 1000) });
  if (pct >= 60) { confetti(pct === 100); haptic("success"); } else haptic("warning");
  renderGram();
  const r = grSec().querySelector("#gx-res"); if (r) r.scrollIntoView({ block: "start", behavior: "smooth" });
}
function gxNext() {
  const cur = GS.cur; if (!cur) return;
  const list = (GR[cur.lv] || []).filter(x => grKind(x) === cur.k && gxData(cur.lv, x.l));
  const i = list.findIndex(x => x.l === cur.l), nx = list[i + 1];
  if (nx) gxOpen(cur.lv, nx.l); else gxClose();
}
function gxRefreshItem(k) {
  const m = String(k).match(/^(\d+)-(\d+)/), el = m && grSec().querySelector("#gxi-" + m[1] + "-" + m[2]);
  if (el) el.outerHTML = gxItemHtml(GS.cur.x[+m[1]], +m[1], +m[2]);
}
function renderGx(el) {
  const cur = GS.cur, x = (GR[cur.lv] || []).filter(t => t.l === cur.l && grKind(t) === cur.k)[0] || { l: cur.l, t: "" }, lv = LV[cur.lv] || ALL_LEVELS[0];
  let h = '<div class="gx" style="--c:var(' + lv.c + ')"><div class="gx-top"><button type="button" class="btn btn-ghost btn-small" data-act="gx-close">← ' + L("К темам") + '</button>' +
    '<span class="gx-brand">ROADMAP<sup>™</sup> ' + esc(lv.n || cur.lv) + '</span></div>' +
    '<div class="gx-paper"><div class="gx-head"><span class="gles">' + esc(cur.l) + '</span><div><p class="gx-kind">' + (cur.k === "f" ? "English in action" : "Grammar") + '</p><h2 lang="en">' + esc(x.t) + '</h2>' +
    (grTxt(x.n) ? '<p class="gx-sub" lang="' + TR + '">' + esc(grTxt(x.n)) + '</p>' : "") + '</div></div>';
  if (cur.done && cur.res) {
    const r = cur.res, pct = r.n ? Math.round(r.c * 100 / r.n) : 0;
    const msg = pct === 100 ? L("Отлично! Всё верно!") : pct >= 80 ? L("Очень хорошо!") : pct >= 60 ? L("Хорошо! Посмотрите на ошибки.") : L("Повторите правило и попробуйте ещё раз.");
    h += '<div class="gx-res" id="gx-res"><div class="gx-big"><b>' + r.c + '</b><span>/' + r.n + '</span></div><div><p class="gx-msg">' + esc(msg) + '</p>' +
      (r.c ? '<p class="gx-pts">🔥 +' + r.c + ' ' + L("к цели дня") + ' · 🏆 ' + (L("до") ? L("до") + " " : "") + '+' + (2 * r.c) + ' ' + L("очков в рейтинг") + '</p>' : "") +
      '<p class="gx-note">' + L("В рейтинге считается лучший результат по каждой теме за неделю.") + '</p></div></div>';
  }
  cur.x.forEach((ex, e) => {
    const max = ex.items.length - 1;
    h += '<section class="gx-ex"><h3><span class="gx-no">' + (e + 1) + '</span><span lang="en">' + esc(ex.ins) + '</span></h3>';
    if (ex.type === "B") h += '<div class="gx-box" lang="en">' + ex.box.map(w => '<span>' + esc(w) + '</span>').join("") + '</div>';
    if (ex.type === "M") h += '<ol class="gx-rep" lang="en">' + ex.rep.map((ri, p) => '<li><i>' + ABC[p] + '</i>' + esc(ex.items[ri].r) + '</li>').join("") + '</ol>';
    h += '<ol class="gx-items">' + ex.items.map((_, i) => gxItemHtml(ex, e, i)).join("") + '</ol>' +
      '<div class="gx-mark"><span>' + (cur.done && cur.res ? cur.res.per[e] : "") + '</span>/' + max + '</div></section>';
  });
  const total = cur.x.reduce((n, ex) => n + ex.items.length - 1, 0);
  h += '<div class="gx-total"><span>' + (cur.done && cur.res ? cur.res.c : "") + '</span>/' + total + '</div></div>';
  h += '<div class="btnrow gx-actions">' + (cur.done
    ? '<button type="button" class="btn btn-primary" data-act="gx-next">' + L("Следующая тема") + ' →</button><button type="button" class="btn btn-ghost" data-act="gx-retry">' + L("Ещё раз") + '</button>'
    : '<button type="button" class="btn btn-primary" data-act="gx-check">' + L("Проверить") + '</button>') + '</div></div>';
  el.innerHTML = h;
}
function gxTable(tb) {
  return '<div class="gbank" lang="en">' + String(tb).split("##").map(sec => {
    const ln = sec.split("|").map(s => s.trim()).filter(Boolean);
    if (!ln.length) return "";
    const sym = /^[+−?-]$/.test(ln[0]);
    return '<div class="gb-sec"><div class="gb-h' + (sym ? " sym" : "") + '">' + esc(ln[0]) + '</div>' + ln.slice(1).map(s => '<div class="gb-l">' + esc(s) + '</div>').join("") + '</div>';
  }).join("") + '</div>';
}
function grCard(x) {
  const u = grUnit(x), rules = grTxt(x.r), d = gxData(GS.lv, x.l), k = grKind(x), best = GXB[gxKey(GS.lv, x.l, k)];
  const max = d ? gxMax(d) : 0;
  let h = '<details class="gcard"><summary><span class="gles">' + esc(x.l) + '</span><span class="gtt"><b lang="en">' + esc(x.t) + '</b>' +
    (grTxt(x.n) ? '<small lang="' + TR + '">' + esc(grTxt(x.n)) + '</small>' : "") + '</span>' +
    (best != null && max ? '<span class="gx-badge' + (best === max ? " full" : "") + '">' + (best === max ? "✓ " : "") + best + '/' + max + '</span>' : "") +
    '<svg class="gchev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="gbody">';
  if (d) h += '<div class="btnrow gx-go"><button type="button" class="btn btn-primary btn-small" data-act="gx-open" data-l="' + esc(x.l) + '">✍️ ' + L("Упражнения") + ' · ' + max + '</button></div>';
  if (d && d.tb) h += '<p class="gsub">Grammar bank</p>' + gxTable(d.tb);
  if (rules && rules.length) h += '<p class="gsub">' + L("Правило") + '</p><ul class="grules" lang="' + TR + '">' + [].concat(rules).map(s => '<li>' + esc(s) + '</li>').join("") + '</ul>';
  if (Array.isArray(x.f) && x.f.length) h += '<p class="gsub">' + L("Схема") + '</p><div class="gform" lang="en">' + x.f.map(s => '<div>' + esc(s) + '</div>').join("") + '</div>';
  if (Array.isArray(x.e) && x.e.length) h += '<p class="gsub">' + L("Примеры") + '</p>' + grLines("gex", x.e);
  if (Array.isArray(x.m) && x.m.length) h += '<p class="gsub">' + L("Частые ошибки") + '</p><ul class="gmis" lang="en">' + x.m.map(p => '<li><s>✗ ' + esc(p[0]) + '</s><b>✓ ' + esc(p[1]) + '</b></li>').join("") + '</ul>';
  if (Array.isArray(x.p) && x.p.length) h += '<p class="gsub">' + L("Полезные фразы") + '</p>' + grLines("gex", x.p);
  if (k === "g" && unitsOf(GS.lv).length && lessonsOf(GS.lv, u).indexOf(x.l) >= 0)
    h += '<div class="btnrow"><button type="button" class="btn btn-ghost btn-small" data-act="g-words" data-lv="' + esc(GS.lv) + '" data-un="' + u + '" data-les="' + esc(x.l) + '">' + L("Слова урока") + ' · ' + esc(x.l) + '</button></div>';
  return h + '</div></details>';
}
function renderGram() {
  if (S.tab !== "func" && !(GS.open.g && gxData(GS.open.g.lv, GS.open.g.l))) { renderGz(); return; }   // Grammar tab → Grammar Zone (below)
  const kind = grTab(), el = $("#v-" + (kind === "f" ? "func" : "gram"));
  if (!el) return;
  const op = GS.open[kind];
  if (op && gxData(op.lv, op.l)) {
    if (!op.cur) op.cur = gxNew(op.lv, op.l, kind);
    GS.cur = op.cur;
    renderGx(el); return;
  }
  const intro = kind === "f"
    ? '<div class="rk-head gr-head"><h2 lang="en">English in action</h2><p>' + L("Полезные фразы и упражнения для разговора по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.") + '</p></div>'
    : '<div class="rk-head gr-head"><h2>' + secName("gram") + '</h2><p>' + L("Grammar bank, правила и упражнения по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.") + '</p></div>';
  if (!GR_LEVELS.length) { el.innerHTML = intro + emptyBlock(L("Темы пока не добавлены"), L("Для этого уровня пока нет тем.")); return; }
  if (!GR[GS.lv]) GS.lv = S.lv && GR[S.lv] && GR[S.lv].length ? S.lv : GR_LEVELS[0].k;
  const all = GR[GS.lv], lv = LV[GS.lv] || ALL_LEVELS[0];
  const units = all.filter(x => grKind(x) === kind).map(grUnit).filter((u, i, a) => u && a.indexOf(u) === i).sort((a, b) => a - b);
  if (GS.un && units.indexOf(GS.un) < 0) GS.un = 0;
  let h = intro + '<div class="gr-filters"><p class="fl-label">' + L("Уровень") + '</p><div class="route"><div class="lv-row" role="group" aria-label="' + L("Уровни") + '">' +
    GR_LEVELS.map(l => {
      const n = GR[l.k].filter(x => grKind(x) === kind).length;
      return '<button type="button" class="lvcard" style="--c:var(' + l.c + ')" data-act="g-lv" data-lv="' + esc(l.k) + '" aria-pressed="' + (GS.lv === l.k) + '"><b>' + esc(l.n) + '</b><small>' + n + ' ' + plural(n, L("тема"), L("темы"), L("тем")) + '</small></button>';
    }).join("") + '</div></div>' +
    '<div class="les-row gr-units" role="group" aria-label="' + L("Юниты") + '"><button type="button" class="chip" data-act="g-un" data-un="0" aria-pressed="' + (!GS.un) + '">' + L("Все юниты") + '</button>' +
    units.map(u => '<button type="button" class="chip" data-act="g-un" data-un="' + u + '" aria-pressed="' + (GS.un === u) + '">Unit ' + u + '</button>').join("") + '</div></div>';
  const list = all.filter(x => grKind(x) === kind && (!GS.un || grUnit(x) === GS.un));
  if (!list.length) { el.innerHTML = h + emptyBlock(L("Темы пока не добавлены"), L("Для этого уровня пока нет тем.")); return; }
  let cur = -1;
  h += '<div class="gr-list" style="--c:var(' + lv.c + ')">';
  list.forEach(x => {
    const u = grUnit(x);
    if (!GS.un && u !== cur) { h += '<p class="fl-label gr-unit">Unit ' + u + '</p>'; cur = u; }
    h += grCard(x);
  });
  el.innerHTML = h + '</div>';
}
