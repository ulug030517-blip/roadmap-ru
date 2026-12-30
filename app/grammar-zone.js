/* Roadmap Dictionary, part 6 of 11: the Grammar tab (docs/GRAMMAR-ZONE.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ================= Grammar Zone: the Grammar tab, practice only: level → unit → exercise, lesson checks, practice tests, mistake review =================
   The Functions tab still runs on renderGram / gx* above, unchanged. Questions come from gz_*.js (written for this app,
   with explanations) plus the grammar-bank exercises in gx_*.js. The server repeats these rules in Code.gs → playGram:
   keep GZ_XP and the mistake rule in sync. Docs: docs/GRAMMAR-ZONE.md */
const GZD = window.ROADMAP_GZ = window.ROADMAP_GZ && typeof window.ROADMAP_GZ === "object" ? window.ROADMAP_GZ : {};
const GZ_PLAN = { practice: [3, 4, 3], check: [4, 4, 4] };                      // questions per difficulty 1 / 2 / 3
const GZ_MIS = 12;
/* The exercises: [name in the sheet, types of questions, icon, title, colour]. C S B choose, W write, F find the mistake, O word order,
   X word box and M match (five answers each), G change the sentence, R right or wrong */
const GZ_KINDS = [["choose", "CSB", "gC", "Выбери слово", 0], ["write", "W", "gW", "Напиши форму", 1], ["mistake", "F", "gF", "Найди ошибку", 2], ["order", "O", "gO", "Порядок слов", 3],
  ["box", "X", "gX", "Слова в рамке", 0], ["match", "M", "gM", "Соедини половинки", 1], ["change", "G", "gG", "Измени фразу", 2], ["right", "R", "gR", "Верно или нет?", 3]];
const GZ_MULTI = 5;                                                               // answers in one word box / one set of pairs
const GZ_NAMES = /^(London|Tashkent|Khiva|Bukhara|Samarkand|Nukus|Aziz|Lola|Timur|Uzbekistan)('|$)/;
const gzWord = (w, i) => GZ_NAMES.test(w) ? w : oWord(w, i);                       // a name keeps its capital letter among the pieces
const GZ_XP = { gx: 2, master: 10, prac: 1, fix: 2, cap: 30 };                  // = XP.gx / gxMaster / gprac / gfix / gpracCap in Code.gs
const K_GZ = "rmr-gz-v1", K_GZX = "rmr-gzx-v1";
let GZL = lsGet(K_GZ, null);                                                       // local results until the server has them
if (!GZL || typeof GZL !== "object" || Array.isArray(GZL)) GZL = {};
if (!GZL.m || typeof GZL.m !== "object") GZL.m = {};                               // mistakes: id → [right answers since, day, time]
if (!GZL.t || typeof GZL.t !== "object") GZL.t = {};                               // topics: "lv|l" → [practice answers, best check %, answers, right, time]
const GZS = { lv: "", un: 0, l: "", step: 0, pdf: false, s: null, srv: null, srvMap: {} };       // the choice on the page: level, unit, lesson ("" = whole unit), open step
const GZC = {};
/* A1 comes with index.html, the other levels after the first screen (gzRest, after the words) or when the student opens the level.
   Until then a level has only the exercises of gx_*.js. */
const GZ_LATER = ["A2", "B1", "B2"], GZP = {};
function gzLoad(lv) {
  if (GZD[lv] || GZ_LATER.indexOf(lv) < 0) return Promise.resolve();
  return GZP[lv] || (GZP[lv] = new Promise(ok => {
    const s = document.createElement("script"); s.src = "gz_" + lv + ".js";
    s.onload = s.onerror = () => {
      GZP[lv] = null; s.remove();
      if (GZD[lv]) { Object.keys(GZC).forEach(k => { delete GZC[k]; }); if (S.tab === "gram" && !GZS.s) renderGz(); else if (S.tab === "zone" && !S.vz && !S.zp) renderZone(); }      // never redraw an exercise
      ok();
    };
    document.head.appendChild(s);
  }));
}
async function gzRest() {
  for (const lv of GZ_LATER) await gzLoad(lv);
  if (GZ_LATER.some(lv => !GZD[lv])) addEventListener("online", gzRest, { once: true });
}
const gzTopics = lv => (GR[lv] || []).filter(x => grKind(x) === "g");
const gzTopic = (lv, l) => gzTopics(lv).filter(x => x.l === l)[0] || null;
const gzWhy = it => it && it.why ? String((TR === "uz" ? it.why[1] : TR === "kaa" ? it.why[2] : it.why[0]) || it.why[0] || "") : "";
const gzReduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- questions: gz_*.js items + the grammar-bank exercises of gx_*.js (their worked example is left out) ---- */
function gzPool(lv, l) {
  const key = lv + "|" + l;
  if (GZC[key]) return GZC[key];
  const out = [], d = GZD[lv] && GZD[lv][l];
  if (d && Array.isArray(d.q)) d.q.forEach((r, i) => {
    if (!Array.isArray(r) || r.length < 3 || !/^[CSFWOXMGR]$/.test(r[1])) return;
    const s = String(r[2]);
    if ((r[1] === "C" || r[1] === "S") && !/\{[^}]*\*[^}]*\}/.test(s)) return;
    if (r[1] === "F" && !/\[[^\]>]+>[^\]]+\]/.test(s)) return;
    if (/[WOX]/.test(r[1]) && !/\[[^\]]+\]/.test(s)) return;
    const test = +r[0] === 0;                        // difficulty 0 = only for the practice tests
    out.push({ id: lv + "." + l + ".n" + i, lv: lv, l: l, d: test ? 2 : Math.min(3, Math.max(1, Math.round(+r[0]) || 1)), test: test, t: r[1], s: s, why: [r[3], r[4], r[5]] });
  });
  const x = gxData(lv, l);
  if (x) x.x.forEach((raw, e) => {
    const head = String(raw[0]).split("|"), ty = head[0];
    if (["C", "B", "W", "O"].indexOf(ty) < 0) return;
    let box = null;
    if (ty === "B") {
      box = [];
      raw.slice(1).forEach(s => { const re = /\[([^\]]*)\]/g; let m; while ((m = re.exec(String(s)))) box.push(m[1].split("|")[0]); });
      (head[2] || "").split(",").forEach(w => { w = w.trim(); if (w) box.push(w); });
    }
    raw.slice(2).forEach((s, j) => {
      s = String(s);
      const gaps = (s.match(/\[/g) || []).length, t = ty === "B" ? (gaps === 1 ? "B" : "W") : ty;
      if (ty === "C" && !/\{[^}]*\*[^}]*\}/.test(s)) return;
      if (ty !== "C" && !gaps) return;
      out.push({ id: lv + "." + l + ".x" + e + "-" + (j + 1), lv: lv, l: l, d: t === "C" || t === "B" ? 1 : t === "O" || ty === "B" ? 2 : 3, t: t, s: s, box: box, ins: head[1] || "" });
    });
  });
  return (GZC[key] = out);
}
const gzHas = (lv, l) => gzPool(lv, l).length >= 4;
/** the question of an ID. A word box and a set of pairs have one ID per answer: "A1.3A.n15-4" = the fourth one */
function gzItemById(id) {
  const m = /^([A-C][12]\+?)\.(\d{1,2}[A-E])\./.exec(String(id)); if (!m) return null;
  const base = String(id).replace(/(\.n\d+)-\d+$/, "$1");
  return gzPool(m[1], m[2]).filter(it => it.id === base)[0] || null;
}
const gzMulti = t => t === "X" || t === "M";
const gzIds = it => gzMulti(it.t) ? [1, 2, 3, 4, 5].map(k => it.id + "-" + k) : [it.id];
/** the questions of these IDs, each one once */
function gzItems(ids) { const seen = {}; return ids.map(gzItemById).filter(it => it && !seen[it.id] && (seen[it.id] = 1)); }
/** what the student can practise: a lesson or the whole unit, without the questions kept for the tests */
const gzLessons = (lv, un, l) => gzTopics(lv).filter(x => grUnit(x) === un && (!l || x.l === l));
const gzSet = (lv, un, l) => [].concat.apply([], gzLessons(lv, un, l).map(x => gzPool(lv, x.l))).filter(it => !it.test);
/** a question ready to answer: options and word order are new every time */
function gzMake(it, retry) {
  const q = { id: it.id, it: it, t: it.t, done: false, ok: false, ans: null, retry: !!retry }, s = it.s;
  if (it.t === "C" || it.t === "S") {
    const m = s.match(/\{([^}]*)\}/), raw = m[1].split("|");
    const r = Math.max(0, raw.findIndex(o => /\*\s*$/.test(o))), clean = raw.map(o => o.replace(/\*\s*$/, "").trim());
    const ord = shuffle(clean.map((_, i) => i));
    q.pre = s.slice(0, m.index); q.post = s.slice(m.index + m[0].length);
    q.opts = ord.map(i => clean[i]); q.right = ord.indexOf(r);
  } else if (it.t === "B") {                         // a word-box gap → choose from the answer and two other box words
    const g = gxItem("W", s, ""), ans = g.gaps[0][0], seen = {};
    seen[gxNorm(ans)] = 1;
    const others = shuffle((it.box || []).filter(w => { const k = gxNorm(w); if (seen[k]) return false; seen[k] = 1; return true; })).slice(0, 2);
    q.t = "C"; q.pre = g.parts[0]; q.post = g.parts[1] || ""; q.opts = shuffle([ans].concat(others)); q.right = q.opts.indexOf(ans);
  } else if (it.t === "F") {
    const m = s.match(/\[([^\]>]+)>([^\]]+)\]/), pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length);
    const punct = (post.match(/^[.,?!;:]+/) || [""])[0], rest = post.slice(punct.length).trim();
    const pw = pre.trim() ? pre.trim().split(/\s+/) : [];
    q.toks = pw.concat([m[1].trim()], rest ? rest.split(/\s+/) : []); q.bad = pw.length; q.punct = punct; q.fixes = m[2].split("|").map(x => x.trim()); q.fix = q.fixes[0]; q.pre = pre; q.post = post; q.txt = "";
  } else if (it.t === "W") {
    const g = gxItem("W", s, ""); q.parts = g.parts; q.gaps = g.gaps; q.ans = g.gaps.map(() => "");
  } else if (it.t === "X") {
    const p = s.split(" || ");
    q.parts = p[0].split(/\[[^\]]*\]/); q.words = (p[0].match(/\[[^\]]*\]/g) || []).map(x => x.slice(1, -1)); q.n = q.words.length;
    q.order = shuffle(q.words.concat((p[1] || "").split("|").filter(Boolean)).map((w, i) => i)); q.all = q.words.concat((p[1] || "").split("|").filter(Boolean)); q.put = q.words.map(() => -1);
  } else if (it.t === "M") {
    q.pairs = s.split(" | ").map(x => x.split(" = ")); q.n = q.pairs.length; q.left = shuffle(q.pairs.map((_, i) => i)); q.right = q.left;
    for (let k = 0; k < 30 && q.right.filter((v, i) => v === q.left[i]).length > 1; k++) q.right = shuffle(q.left.slice());       // the halves of a pair must not stand side by side
    q.got = {}; q.err = {}; q.sel = null; q.miss = null;
  } else if (it.t === "R") {
    const p = s.split(" || ");
    q.text = p[0]; q.good = !p[1]; q.yn = null; q.st = 0; q.opts = []; q.full = p[2] || p[0];
    if (p[1]) { const raw = p[1].split("|"), r = raw.filter(o => /\*$/.test(o))[0].slice(0, -1); q.opts = shuffle(raw.map(o => o.replace(/\*$/, ""))); q.right = q.opts.indexOf(r); }
  } else {                                            // O: "[sentence] ~ another right order", G: task | start | result ~ another result | extra words
    const gp = it.t === "G" ? s.split("|") : null, alts = gp ? gp[2].split(" ~ ") : s.split(" ~ ").map((x, i) => i ? x : x.replace(/^\s*\[|\]\s*$/g, ""));
    const g = gxItem("O", "[" + alts[0] + "]", "x");
    q.words = g.words.map(w => w.replace(/,$/, "")).concat(gp && gp[3] ? gp[3].split(" ") : []); q.len = g.words.length; q.alts = alts.map(x => gxNorm(x.replace(/,/g, "")));      /* no commas on the tiles: the halves may change places */ q.fin = g.fin; q.put = []; q.full = g.ans;
    if (gp) { q.task = gp[0]; q.from = gp[1]; }
    do q.order = shuffle(q.words.map((_, i) => i)); while (q.words.length > 2 && q.order.slice(0, q.len).every((v, i) => v === i));
  }
  return q;
}
/** the right answers stand on every place equally often and never twice running on the same one */
function gzSpread(qs) {
  const bag = {}; let last = -1;
  qs.forEach(q => {
    const n = q.opts ? q.opts.length : 0; if (n < 2) return;
    let b = bag[n] || [];
    if (!b.length || (b.length === 1 && b[0] === last)) b = b.concat(shuffle(q.opts.map((_, i) => i)));
    const k = Math.max(0, b.findIndex(x => x !== last)), to = b[k]; b.splice(k, 1); bag[n] = b; last = to;
    const o = q.opts[to]; q.opts[to] = q.opts[q.right]; q.opts[q.right] = o; q.right = to;
  });
  return qs;
}
function gzRight(q) {
  if (q.t === "C") return q.pre + q.opts[q.right] + q.post;
  if (q.t === "S") return q.opts[q.right];
  if (q.t === "F") return q.pre + q.fix + q.post;
  if (q.t === "W") return q.parts.map((p, i) => p + (i < q.gaps.length ? q.gaps[i][0] : "")).join("").replace(/\s*\([^)]*\)\s*$/, "");   // without the hint
  if (q.t === "X") return q.parts.map((p, i) => p + (q.words[i] || "")).join("");
  if (q.t === "M") return q.pairs.map(p => p.join(" ")).join("\n");
  return q.full;
}
function gzMine(q) {
  if (q.t === "C") return q.ans == null ? "" : q.pre + q.opts[q.ans] + q.post;
  if (q.t === "S") return q.ans == null ? "" : q.opts[q.ans];
  if (q.t === "F") return q.ans == null ? "" : q.toks[q.ans] + (q.txt.trim() ? " → " + q.txt.trim() : "");
  if (q.t === "W") return q.ans.some(a => String(a || "").trim()) ? q.parts.map((p, i) => p + (i < q.gaps.length ? (String(q.ans[i] || "").trim() || "…") : "")).join("") : "";
  if (q.t === "X") return q.words.map((w, i) => gzPart(q, i) ? "" : (q.put[i] < 0 ? "…" : q.all[q.put[i]])).filter(Boolean).join(", ");
  if (q.t === "M") return "";
  if (q.t === "R") return q.yn == null ? "" : q.good || q.yn ? (q.yn ? L("Верно") : L("Неверно")) : q.ans == null ? "" : q.opts[q.ans];
  return q.put.length ? q.put.map(i => q.words[i]).join(" ") + q.fin : "";
}
/** "are not" = "aren't": both count when the student repairs a mistake */
const gzLong = s => gxNorm(s).replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not").replace(/'re\b/g, " are").replace(/'m\b/g, " am").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will");
/** one of the five answers of a word box or of the pairs */
const gzPart = (q, i) => q.t === "X" ? q.put[i] >= 0 && gxNorm(q.all[q.put[i]]) === gxNorm(q.words[i]) : !!q.got[i] && !q.err[i];
const gzParts = q => Array.from({ length: q.n }, (_, i) => gzPart(q, i));
function gzOk(q) {
  if (gzMulti(q.t)) return gzParts(q).every(Boolean);
  if (q.gave) return false;
  if (q.t === "C" || q.t === "S") return q.ans === q.right;
  if (q.t === "F") return q.ans === q.bad && q.fixes.some(x => gzLong(q.txt) === gzLong(x));
  if (q.t === "R") return q.good ? q.yn === 1 : q.yn === 0 && q.ans === q.right;
  if (q.t === "W") return q.gaps.every((g, i) => g.some(x => gxNorm(x) === gxNorm(q.ans[i])));
  return q.alts.indexOf(gxNorm(q.put.map(i => q.words[i]).join(" "))) >= 0;
}
function gzAnswered(q) {
  if (q.t === "W") return q.ans.every(a => String(a || "").trim() !== "");
  if (q.t === "O" || q.t === "G") return q.put.length >= q.len;
  if (q.t === "X") return q.put.every(i => i >= 0);
  if (q.t === "M") return Object.keys(q.got).length === q.n;
  if (q.t === "F") return q.ans != null && q.txt.trim() !== "";
  if (q.t === "R") return q.good ? q.yn != null : q.yn === 1 || q.ans != null;
  return q.ans != null;
}
/** the student has begun this question */
const gzTouched = q => q.t === "W" ? q.ans.some(a => String(a || "").trim()) : q.t === "X" ? q.put.some(i => i >= 0) : q.t === "M" ? !!q.sel || Object.keys(q.got).length + Object.keys(q.err).length > 0 : q.t === "O" || q.t === "G" ? q.put.length > 0 : q.t === "R" ? q.yn != null : q.ans != null;

/* ---- memory of mistakes (same rule as Code.gs → playGram): a mistake = box 0; right on a later day = +1; 2 → fixed ---- */
function gzSrvM() {
  const g = GM.data && GM.data.gram, s = g ? String(g.m || "") : "";
  if (GZS.srv !== s) {
    GZS.srv = s; GZS.srvMap = {};
    s.split(" ").forEach(x => { const p = x.split(":"); if (p.length === 3 && p[2].length === 8) GZS.srvMap[p[0]] = [+p[1] || 0, p[2].slice(0, 4) + "-" + p[2].slice(4, 6) + "-" + p[2].slice(6)]; });
  }
  return GZS.srvMap;
}
const gzM = id => GZL.m[id] || gzSrvM()[id] || null;
const gzIsOpen = id => { const m = gzM(id); return !!m && m[0] < 2; };
function gzOpenIds() {
  const all = {};
  Object.keys(gzSrvM()).forEach(id => { all[id] = 1; });
  Object.keys(GZL.m).forEach(id => { all[id] = 1; });
  return Object.keys(all).filter(id => gzIsOpen(id) && gzItemById(id));
}
/** open mistakes that are due again (from the day after the mistake), oldest first; optionally of one topic */
function gzDue(lv, l) {
  const today = dkey(), pre = lv ? lv + "." + l + "." : "";
  return gzOpenIds().filter(id => (!pre || id.indexOf(pre) === 0) && gzM(id)[1] < today).sort((a, b) => gzM(a)[1] < gzM(b)[1] ? -1 : gzM(a)[1] > gzM(b)[1] ? 1 : 0);
}
function gzApply(ok, bad) {
  const day = dkey(), at = Date.now(), fixed = [];
  bad.forEach(id => { GZL.m[id] = [0, day, at]; });
  ok.forEach(id => {
    const m = gzM(id);
    if (!m || m[0] >= 2 || m[1] === day) return;
    GZL.m[id] = [m[0] + 1, day, at];
    if (m[0] + 1 >= 2) fixed.push(id);
  });
  lsSet(K_GZ, GZL);
  return fixed;
}
/** topic numbers: the server's plus local results it may not have yet */
function gzT(lv, l) {
  const k = lv + "|" + l, g = GM.data && GM.data.gram && GM.data.gram.t, s = (g && g[k]) || [0, 0, 0, 0], x = GZL.t[k] || [0, 0, 0, 0, 0];
  return { pr: (+s[0] || 0) + x[0], best: Math.max(+s[1] || 0, x[1]), ans: (+s[2] || 0) + x[2], cor: (+s[3] || 0) + x[3] };
}
/** ★ practised (5+ answers) or a check of 50 %+ · ★★ check 80 %+ · ★★★ check without mistakes */
function gzStars(lv, l) { const t = gzT(lv, l); return t.best >= 100 ? 3 : t.best >= 80 ? 2 : (t.pr >= 5 || t.best >= 50) ? 1 : 0; }
function gzPrune() {
  if (!GM.data || Q.length) return;
  let ch = false;
  ["m", "t"].forEach(k => Object.keys(GZL[k]).forEach(id => { const v = GZL[k][id]; if (!(v[v.length - 1] > GM.at - 5000)) { delete GZL[k][id]; ch = true; } }));
  if (ch) lsSet(K_GZ, GZL);
}

/* ---- sessions ---- */
function gzSelect(pool, plan) {
  const out = [], seen = {}, need = plan.reduce((a, b) => a + b, 0);
  plan.forEach((n, i) => {
    shuffle(pool.filter(it => it.d === i + 1)).sort((a, b) => (gzIsOpen(b.id) ? 1 : 0) - (gzIsOpen(a.id) ? 1 : 0))   // open mistakes first
      .slice(0, n).forEach(it => { out.push(it); seen[it.id] = 1; });
  });
  if (out.length < need) shuffle(pool.filter(it => !seen[it.id])).slice(0, need - out.length).forEach(it => out.push(it));
  return out.sort((a, b) => a.d - b.d);
}
/* ---- the practice tests: 17 for a level. Names: the teacher's choice; they are English in every language and stand in the sheet as they are ---- */
const GZ_TEST = { unit: 15, check: 20, half: 25, last: 25 }, GZ_TSEC = 40;        // questions; seconds for each when the clock is on
const gzUnits = lv => gzTopics(lv).map(grUnit).filter((u, i, a) => a.indexOf(u) === i).sort((a, b) => a - b);
const gzSpan = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** the tests of a level that can be taken: every unit in it has its test questions */
function gzTests(lv) {
  const has = gzUnits(lv).filter(u => gzLessons(lv, u).some(x => gzPool(lv, x.l).some(it => it.test)));
  const t = has.map(u => ({ name: "Unit " + u + " test", k: "unit", un: u, us: [u] }));
  [1, 2, 3, 4, 5].forEach(n => t.push({ name: "Checkpoint " + n, k: "check", un: "", us: [n * 2 - 1, n * 2] }));
  t.push({ name: "Halfway test", k: "half", un: "", us: gzSpan(1, 5) }, { name: "Finish line", k: "last", un: "", us: gzSpan(lv === "B1" ? 1 : 6, 10) });
  return t.filter(x => x.us.every(u => has.indexOf(u) >= 0));
}
/** the questions of a test. A unit test has its own fifteen; the big ones take every lesson in turn, half test questions, half practice questions */
function gzTestItems(lv, t) {
  const ls = [].concat.apply([], t.us.map(u => gzLessons(lv, u))).map(x => x.l), n = GZ_TEST[t.k];
  if (t.k === "unit") return shuffle([].concat.apply([], ls.map(l => gzPool(lv, l).filter(it => it.test)))).slice(0, n);
  const piles = shuffle(ls).map((l, i) => { const p = gzPool(lv, l), a = shuffle(p.filter(it => it.test)), b = shuffle(p.filter(it => !it.test && /[CSWFOB]/.test(it.t))); return { a: i % 2 ? b : a, b: i % 2 ? a : b }; }), out = [];
  for (let r = 0; out.length < n && r < 40; r++) piles.forEach(p => { const x = (r % 2 ? p.b : p.a).pop(); if (x && out.length < n) out.push(x); });
  return shuffle(out);
}
/** ten questions of different kinds: five single ones and a word box or a set of pairs */
function gzMixed(pool) {
  const by = {}, big = shuffle(pool.filter(it => gzMulti(it.t)))[0], n = big ? 5 : 10, out = [];
  shuffle(pool.filter(it => !gzMulti(it.t))).forEach(it => { const k = GZ_KINDS.filter(x => x[1].indexOf(it.t) >= 0)[0][0]; (by[k] = by[k] || []).push(it); });
  const ks = shuffle(Object.keys(by));
  while (out.length < n && ks.some(k => by[k].length)) ks.forEach(k => { if (by[k].length && out.length < n) out.push(by[k].pop()); });
  if (big) out.splice(1 + Math.floor(Math.random() * out.length), 0, big);
  return out;
}
/** how many answers a kind of exercise has here (0 = no tile) */
function gzCount(pool, kind) { const t = kind[1], n = pool.filter(it => t.indexOf(it.t) >= 0).length; return gzMulti(t) ? n * GZ_MULTI : n; }
/** mode: practice (a.k = the exercise, "mix" = all), check (a lesson), test (a.name), mis, redo */
function gzStart(mode, a) {
  a = a || {};
  let items = [], lv = a.lv || "", l = a.l || "", un = a.un || parseInt(l, 10) || "", test = null;
  const kind = GZ_KINDS.filter(x => x[0] === a.k)[0];
  if (mode === "practice") {
    const pool = gzSet(lv, un, l).filter(it => !kind || kind[1].indexOf(it.t) >= 0);
    items = !kind ? gzMixed(pool) : gzMulti(kind[1]) ? shuffle(pool).slice(0, 2) : gzSelect(pool, GZ_PLAN.practice);
  } else if (mode === "check") items = gzSelect(gzPool(lv, l).filter(it => !it.test && /[CSBWFO]/.test(it.t)), GZ_PLAN.check);
  else if (mode === "test") { test = gzTests(lv).filter(t => t.name === a.name)[0] || null; if (test) { items = gzTestItems(lv, test); un = test.un; l = ""; } }
  else if (mode === "mis") items = gzItems(gzDue(lv, l)).slice(0, GZ_MIS);
  else if (mode === "redo") items = gzItems(a.ids || []);
  if (!items.length) return false;
  GZS.s = { mode: mode, k: mode === "practice" ? (kind ? kind[0] : "mix") : mode, args: a, lv: lv, l: l, un: un, test: test, items: gzSpread(items.map(it => gzMake(it))), i: 0, phase: "ready", res: {}, retried: {}, t0: Date.now(), fin: null };
  renderGram(); window.scrollTo(0, 0);
  return true;
}
const gzCur = () => { const s = GZS.s; return s && s.phase === "run" ? s.items[s.i] : null; };
/** a lesson check or a test: no hints, the answers are shown at the end */
const gzExam = s => s.mode === "check" || s.mode === "test";
const gzIsCheck = () => !!GZS.s && gzExam(GZS.s);
/** right / wrong / not answered: 1, 0, null. A word box is right when all five words are */
const gzRes = (s, q) => { const r = gzIds(q.it).map(id => s.res[id]).filter(x => x != null); return !r.length ? null : r.every(Boolean) ? 1 : 0; };
function gzReadInputs(q) { if (q.t === "F") { const f = $("#v-gram .gz-in"); if (f) q.txt = f.value; return; } document.querySelectorAll("#v-gram .gz-in").forEach(inp => { const i = +inp.dataset.gz; if (i >= 0 && i < q.ans.length) q.ans[i] = inp.value; }); }
function gzGrade(q) {
  const s = GZS.s, ok = gzOk(q);
  q.done = true; q.ok = ok;
  if (gzMulti(q.t)) {
    const r = gzParts(q), ids = gzIds(q.it), n = r.filter(Boolean).length;
    ids.forEach((id, i) => { if (s.res[id] == null && (!q.retry || (q.again && !r[i]))) s.res[id] = r[i] ? 1 : 0; });
    if (!q.retry && n) addPoints(n);
    tsPoints(s, q, ok, q.retry); if (!ok) { q.won = n * (q.retry ? 50 : 100); s.pts += q.won; }
    haptic(ok ? "success" : "error"); fxAnswer(ok, $("#v-gram")); return;             // the wrong ones come back tomorrow: five answers again at once are too much
  }
  if (!q.retry && s.res[q.id] == null) { s.res[q.id] = ok ? 1 : 0; if (ok) addPoints(1); }
  if (q.again && !ok && s.res[q.id] == null) s.res[q.id] = 0;      // the answer was shown when the time ran out: a wrong one now is a mistake, a right one counts for nothing
  tsPoints(s, q, ok, q.retry);
  haptic(ok ? "success" : "error");
  try { if (inTG && TG.HapticFeedback) TG.HapticFeedback.notificationOccurred(ok ? "success" : "error"); } catch (e) {}
  if (!ok && !q.retry && !s.retried[q.id]) { s.retried[q.id] = 1; s.items.push(gzMake(q.it, true)); }   // a missed question comes back once at the end
  fxAnswer(ok, $("#v-gram"));        // effects run after the caller's render
}
/** the student's own timer ran out: the answer is shown, it is no mistake, the question comes back once at the end */
function gzLate() {
  const s = GZS.s, q = gzCur(); if (!q || q.done) return;
  if (q.t === "W" || q.t === "F") gzReadInputs(q);
  q.done = true; q.ok = false; q.late = 1;
  if (!q.retry) s.items.push(Object.assign(gzMake(q.it, true), { again: true }));
  renderGz();
}
function gzChoose(i) {
  const q = gzCur(); if (!q || q.done) return;
  if (q.t === "R" && !q.st) {                                                       // first: right or wrong? A wrong sentence is repaired in a second step
    if (i !== 0 && i !== 1) return;
    q.yn = i ? 0 : 1; haptic("light");
    if (q.yn || q.good) gzGrade(q); else q.st = 1;
    renderGz(); return;
  }
  const n = q.t === "F" ? q.toks.length : q.opts ? q.opts.length : 0;
  if (!(i >= 0 && i < n)) return;
  if (q.t === "F") {                                                                // the wrong word is found: now the student writes the right one
    if (q.ans !== i) q.txt = "";
    q.ans = i; haptic("light");
    if (!gzIsCheck() && i !== q.bad) gzGrade(q);
    renderGz(); return;
  }
  q.ans = i;
  if (gzIsCheck()) haptic("light"); else gzGrade(q);
  renderGz();
}
const gzBuild = q => q && !q.done && (q.t === "O" || q.t === "G");
function gzTile(j) {
  const q = gzCur(); if (!q || q.done) return;
  if (q.t === "X") { const g = q.put.indexOf(-1); if (g < 0 || q.put.indexOf(j) >= 0) return; q.put[g] = j; }
  else if (!gzBuild(q) || q.put.indexOf(j) >= 0) return; else q.put.push(j);
  haptic("light"); renderGz();
}
function gzUntile(p) { const q = gzCur(); if (!q || q.done) return; if (q.t === "X") q.put[p] = -1; else if (gzBuild(q)) q.put.splice(p, 1); renderGz(); }
/** a tap on a half: side 0 = the beginning, 1 = the end */
function gzPair(side, i) {
  const q = gzCur(); if (!q || q.done || q.t !== "M" || q.got[i]) return;
  q.miss = null;
  if (!q.sel || q.sel[0] === side) { q.sel = [side, i]; haptic("light"); renderGz(); return; }
  const o = q.sel[1], a = side ? o : i, b = side ? i : o; q.sel = null;
  if (a === b) { q.got[a] = 1; haptic("light"); } else { q.err[a] = 1; q.miss = [a, b]; haptic("error"); }
  if (Object.keys(q.got).length === q.n) gzGrade(q);
  renderGz();
}
function gzSubmit() {
  const q = gzCur(); if (!q || q.done || gzIsCheck()) return;
  if (q.t === "W" || q.t === "F") gzReadInputs(q);
  if (!gzAnswered(q)) {
    const e = [].slice.call(document.querySelectorAll("#v-gram .gz-in")).filter(x => !x.value.trim())[0];
    if (e) e.focus();
    return;
  }
  gzGrade(q); renderGz();
}
function gzGiveUp() { const q = gzCur(); if (!q || q.done || gzIsCheck()) return; if (q.t === "W" || q.t === "F") gzReadInputs(q); q.gave = true; gzGrade(q); renderGz(); }
function gzNext() {
  const s = GZS.s; if (!s || s.phase !== "run") return;
  const q = s.items[s.i];
  if (gzExam(s) && q && !q.done) { if (q.t === "W" || q.t === "F") gzReadInputs(q); q.done = true; }    // graded at the end
  else if (q && !q.done) return;
  if (s.i + 1 < s.items.length) s.i++; else s.phase = "done";
  renderGz(); window.scrollTo(0, 0);
}
function gzQuit() {
  const s = GZS.s; if (!s) return;
  const q = s.items[s.i];
  if (gzExam(s) && q && !q.done && (q.t === "W" || q.t === "F")) gzReadInputs(q);
  s.phase = "done"; renderGz(); window.scrollTo(0, 0);
}
/** leaving the tab: a practice is saved; an unfinished check is dropped */
function gzLeave() {
  const s = GZS.s; if (!s) return;
  if (s.phase === "run" && !gzExam(s)) { s.phase = "done"; gzFinish(); }
  GZS.s = null;
}

/* ---- finishing: memory, topic numbers, event for the server, XP estimate ---- */
function gzFinish() {
  const s = GZS.s; if (!s) return null;
  if (s.fin) return s.fin;
  const check = gzExam(s), code = s.test ? s.test.name : s.l;                    // a test stands in the sheet, and in the topic numbers, under its name
  if (check) s.items.forEach(q => { q.ok = gzOk(q); q.done = true; s.res[q.id] = q.ok ? 1 : 0; tsPoints(s, q, q.ok); });
  const ids = Object.keys(s.res), ok = ids.filter(id => s.res[id] === 1), bad = ids.filter(id => s.res[id] === 0);
  const total = check ? s.items.length : ids.length, answered = check ? s.items.filter(gzAnswered).length : ids.length;
  const correct = ok.length, pct = total ? Math.round(correct * 100 / total) : 0;
  const fin = s.fin = { total: total, answered: answered, correct: correct, pct: pct, xp: 0, fixed: 0, before: s.l ? gzStars(s.lv, s.l) : 0, best: code ? gzT(s.lv, code).best : 0 };
  if (!answered) return fin;
  if (check) addPoints(correct);
  const day = dkey(), at = Date.now(), tBefore = code ? gzT(s.lv, code) : null;
  let px = lsGet(K_GZX, {}); if (!px || px.day !== day) px = { day: day, ids: {}, xp: 0 };
  const fixed = gzApply(ok, bad);
  if (check) {
    const key = gxKey(s.lv, code, "g"), had = GXB[key] || 0;
    fin.xp = GZ_XP.gx * Math.max(0, correct - had) + (pct >= 80 && tBefore.best < 80 ? GZ_XP.master : 0);
    if (!(had >= correct)) { GXB[key] = correct; lsSet(K_GX, GXB); }
  } else ok.forEach(id => { if (px.ids[id] || px.xp >= GZ_XP.cap) return; px.ids[id] = 1; px.xp += GZ_XP.prac; fin.xp += GZ_XP.prac; });
  fixed.forEach(() => { const g = Math.min(GZ_XP.fix, GZ_XP.cap - px.xp); if (g > 0) { px.xp += g; fin.xp += g; } });
  lsSet(K_GZX, px);
  fin.fixed = fixed.length;
  const add = (k, i, n) => { const v = GZL.t[k] || (GZL.t[k] = [0, 0, 0, 0, 0]); v[i] += n; v[4] = at; };
  ids.forEach(id => { const it = gzItemById(id); if (!it) return; const k = it.lv + "|" + it.l; add(k, 2, 1); if (s.res[id]) add(k, 3, 1); if (!check) add(k, 0, 1); });
  if (check) { const k = s.lv + "|" + code; add(k, 1, 0); GZL.t[k][1] = Math.max(GZL.t[k][1], pct); }
  lsSet(K_GZ, GZL);
  logEvent({ type: check ? "grammar" : "gpractice", level: s.lv, unit: s.un, lesson: code, dir: s.k, total: total, answered: answered, correct: correct, pct: pct,
    seconds: Math.round((Date.now() - s.t0) / 1000), gi: ids.map(id => id + (s.res[id] ? "+" : "-")) });
  if (fin.xp) xpPop(fin.xp);
  return fin;
}

/* ---- rendering ---- */
function gzStarHtml(n) {
  return '<span class="gz-stars" role="img" aria-label="' + L("Звёзды:") + ' ' + n + '/3">' + [1, 2, 3].map(i => '<i' + (i <= n ? ' class="on"' : "") + ' aria-hidden="true">★</i>').join("") + '</span>';
}
/* ---- the page: my mistakes, then the same three steps as the words (level, unit with its lessons, exercise), then the big tests ---- */
/** the unit that opens first: the class's one, else the first */
const gzFirst = lv => { const h = rdHere(), us = gzUnits(lv); return h && h.lv === lv && us.indexOf(h.un) >= 0 ? h.un : us[0] || 0; };
function gzGoto(lv, un, l) { GZS.lv = lv; GZS.un = un || gzFirst(lv); GZS.l = l || ""; GZS.step = 3; GZS.pdf = false; }
/** forgets the choice, e.g. after a lesson page: the page follows the class again */
function gzReset() { GZS.un = 0; GZS.l = ""; GZS.step = 0; GZS.pdf = false; }
/** one choice for both parts of Practice: Grammar opens at the unit of the words … (a lesson page and a homework have a unit of their own; there is no grammar for A2+) */
function gzSame() {
  if (S.from || S.keep || GZS.s || !GR[S.lv] || !GR[S.lv].length) return;
  const un = gzUnits(S.lv).indexOf(S.un) >= 0 ? S.un : 0;
  if (GZS.lv === S.lv && (!un || GZS.un === un)) return;
  GZS.lv = S.lv; GZS.un = un; GZS.l = ""; GZS.pdf = false;
}
/** … and the words follow a unit that was chosen in Grammar */
function gzTell() {
  if (S.from || S.keep || (S.lv === GZS.lv && S.un === GZS.un) || (S.lv === "A2+" && GZS.lv === "A2")) return;
  const hw = S.hw, fc = S.fc, qz = S.qz;
  S.lv = GZS.lv; znSet(GZS.un, "", "");
  if (hw) { S.hw = hw; S.fc = fc; S.qz = qz; }                       // a homework that is not finished waits on the road
}
/** puts a missing or impossible choice right. false = no level is known yet */
function gzFix() {
  if (!GR[GZS.lv] || !GR[GZS.lv].length) {
    const h = rdHere(), lv = [S.lv, h ? (h.lv === "A2+" ? "A2" : h.lv) : ""].filter(k => k && GR[k] && GR[k].length)[0] || "";
    GZS.lv = lv; GZS.un = 0;
    if (!lv) return false;
  }
  if (gzUnits(GZS.lv).indexOf(GZS.un) < 0) { GZS.un = gzFirst(GZS.lv); GZS.l = ""; }
  if (GZS.l && !gzLessons(GZS.lv, GZS.un, GZS.l).length) GZS.l = "";
  return true;
}
function gzMistakes() {
  const open = gzOpenIds(), due = gzItems(gzDue()).length;
  return due ? '<section class="vz-hero gz-mist"><div class="vz-hero-tx"><h2>🔁 ' + L("Мои ошибки") + '</h2><p>' + L("Пора повторить: {n}").replace("{n}", "<b>" + due + "</b>") + '</p></div><button type="button" class="btn vz-hero-btn" data-act="gz-mis">' + L("Начать") + '</button></section>'
    : '<p class="vz-rest gz-mist"><span aria-hidden="true">✓</span><b>' + L("Мои ошибки") + '.</b> ' + (open.length ? L("Ошибок: {n}. Они вернутся завтра.").replace("{n}", gzItems(open).length) : L("Ошибок пока нет. Так держать!")) + '</p>';
}
function gzLevels() {
  return '<div class="zn-lv gz-lv">' + GR_LEVELS.map(l => '<button type="button" data-act="gz-lv" data-lv="' + esc(l.k) + '" style="--c:var(' + l.c + ')" aria-pressed="' + (GZS.lv === l.k) + '"><b>' + esc(l.n) + '</b></button>').join("") + '</div>';
}
function gzUnitHtml() {
  const lv = GZS.lv, us = gzUnits(lv), i = us.indexOf(GZS.un), ls = gzLessons(lv, GZS.un);
  const arrow = (d, ic, t) => '<button type="button" data-act="gz-go" data-d="' + d + '"' + (us[i + d] ? "" : " disabled") + ' aria-label="' + t + '">' + ic + '</button>';
  const chip = (l, t, sub, wide) => '<button type="button" data-act="gz-les" data-l="' + esc(l) + '"' + (wide ? ' class="f"' : "") + ' aria-pressed="' + (GZS.l === l) + '"><b>' + t + '</b> ' + sub + '</button>';
  return '<div class="zn-pg">' + arrow(-1, RD_IC.back, L("Предыдущий юнит")) + '<p aria-live="polite"><small>' + L("Unit {n} из {m}").replace("{n}", GZS.un).replace("{m}", us.length) + '</small> <b lang="en">' + esc(znTopic(lv, GZS.un)) + '</b></p>' + arrow(1, RD_IC.next, L("Следующий юнит")) + '</div>' +
    '<div class="zn-dots" aria-hidden="true">' + us.map(u => '<i' + (u === GZS.un ? ' class="on"' : "") + '></i>').join("") + '</div>' +
    '<div class="zn-ch">' + chip("", L("Весь юнит"), "", ls.length % 2 === 0) + ls.map(x => chip(x.l, '<span lang="en">' + esc(x.l + " " + x.t) + '</span>', gzStarHtml(gzStars(lv, x.l)))).join("") + '</div>' +
    '<button type="button" class="btn btn-primary zn-next" data-act="gz-step" data-n="3">' + L("Дальше: выбрать упражнение") + '</button>';
}
const gzBest = (lv, code, txt) => { const b = gzT(lv, code).best; return b ? L("Лучший результат:") + " " + b + "%" : txt; };
const gzTestTile = (t, c) => znTile({ act: 'data-act="gz-test" data-n="' + esc(t.name) + '"', ic: "gT", t: '<span lang="en">' + esc(t.name) + '</span>', c: c, w: 1,
  s: gzBest(GZS.lv, t.name, t.k === "unit" ? L("{n} вопросов, ответы в конце").replace("{n}", GZ_TEST.unit) : L("Юниты {a}–{b}").replace("{a}", t.us[0]).replace("{b}", t.us[t.us.length - 1])) });
function gzExercises() {
  const lv = GZS.lv, un = GZS.un, l = GZS.l, pool = gzSet(lv, un, l), min = l ? 3 : 4, test = gzTests(lv).filter(t => t.k === "unit" && t.un === un)[0];
  const pdf = gzLessons(lv, un, l).map(x => x.l).filter(x => gzHasPdf(lv, x));
  return '<div class="zn-ex gz-ex">' + znTile({ act: 'data-act="gz-play" data-k="mix"', ic: "mix", t: L("Всё вперемешку"), s: L("Все виды упражнений"), c: "", w: 1, off: !pool.length }) +
    GZ_KINDS.filter(k => gzCount(pool, k) >= min).map(k => znTile({ act: 'data-act="gz-play" data-k="' + k[0] + '"', ic: k[2], t: L(k[3]), c: k[4] })).join("") +
    (l ? znTile({ act: 'data-act="gz-check"', ic: "gT", t: L("Проверка") + " " + esc(l), s: gzBest(lv, l, L("12 вопросов без подсказок")), c: 3, w: 1, off: !gzHas(lv, l) }) : test ? gzTestTile(test, 3) : "") +
    (pdf.length ? znTile({ act: 'data-act="gz-pdf"' + (l ? "" : ' aria-expanded="' + GZS.pdf + '"'), ic: "gP", t: "PDF", s: inTG && API ? L("Бот пришлёт файл вам в чат") : L("Конспект и упражнения"), c: 1, w: 1 }) : "") +
    (pdf.length && !l && GZS.pdf ? '<div class="gz-pdfs" role="group" aria-label="PDF">' + pdf.map(x => '<button type="button" data-act="gz-pdf" data-l="' + esc(x) + '">' + esc(x) + '</button>').join("") + '</div>' : "") + '</div>';
}
function gzHub(el) {
  if (!GR_LEVELS.length) { el.innerHTML = emptyBlock(L("Темы пока не добавлены"), L("Для этого уровня пока нет тем.")); return; }
  const ok = gzFix(); gzLoad(GZS.lv);
  const lv = GZS.lv, now = !ok ? 1 : GZS.step || 3, x = GZS.l ? gzTopic(lv, GZS.l) : null;
  const step = (k, ask, sum, sub, body) => {
    const st = k === now ? "now" : !ok || k === 3 ? "wait" : "done", tap = st === "done" || (st === "wait" && ok), tag = tap ? "button" : "div";
    return '<section class="zn-s zn-' + st + '" id="gz-' + k + '"><' + tag + ' class="zn-sh"' + (tap ? ' type="button" data-act="gz-step" data-n="' + k + '"' : "") + '><i aria-hidden="true">' + (st === "done" ? "✓" : k) + '</i><span><b>' + (st === "done" ? sum : ask) + '</b>' + (st === "done" && sub ? ' <small>' + sub + '</small>' : "") + '</span>' + (st === "done" ? ' <em>' + L("Изменить") + '</em>' : "") + '</' + tag + '>' +
      (st === "now" ? '<div class="zn-b">' + body() + '</div>' : "") + '</section>';
  };
  let h = '<div class="gz-home"><h2 class="zn-h gz-title">' + secName("gram") + '</h2>' + gzMistakes() +
    step(1, L("Выберите уровень"), ok ? L("Уровень {n}").replace("{n}", esc(LV[lv].n)) : "", "", gzLevels) +
    step(2, L("Выберите юнит"), ok ? '<span lang="en">Unit ' + GZS.un + ' · ' + esc(znTopic(lv, GZS.un)) + '</span>' : "", x ? '<span lang="en">' + esc(x.l + " " + x.t) + '</span>' : L("Весь юнит"), gzUnitHtml) +
    step(3, L("Выберите упражнение"), "", "", gzExercises);
  const big = ok ? gzTests(lv).filter(t => t.k !== "unit" && (t.k !== "check" || t.us.indexOf(GZS.un) >= 0)) : [];
  if (big.length) h += '<h2 class="zn-h">' + L("Большие тесты") + '</h2><div class="zn-ex gz-ex">' + big.map((t, i) => gzTestTile(t, i)).join("") + '</div>';
  if (!S.from) h += '<h2 class="zn-h">' + L("Полезные фразы") + '</h2><div class="zn-ex gz-ex">' + znTile({ act: 'data-act="tab" data-tab="func"', ic: "func", t: secName("func"), s: L("Полезные фразы и упражнения"), c: 1, w: 1 }) + '</div>';
  el.innerHTML = h + '</div>';
}
/** draws the page again; f = what keeps the focus; top = a step was opened: it comes to the top of the screen */
function gzDraw(f, top) {
  const el = $("#v-gram"); if (!el || GZS.s) return;
  gzHub(el);
  const b = f && el.querySelector(f + ":not(:disabled)"); if (b) b.focus({ preventScroll: true });
  const e = top && el.querySelector(".zn-now"); if (!e) return; e.querySelector(".zn-b").classList.add("opened");
  const y = e.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .4) window.scrollBy(0, y - 12);
}
function gzOpts(q, check) {
  return tsOpts(q.opts) + q.opts.map((o, i) => {
    let cls = "";
    if (q.done && !check) cls = i === q.right ? " correct" : i === q.ans ? " wrong" : " dim";
    else if (q.ans === i) cls = " sel";
    return '<button type="button" class="opt' + cls + '" data-act="gz-pick" data-i="' + i + '" aria-pressed="' + (q.ans === i) + '"' + (q.done ? " disabled" : "") + '>' + tsKey(i) + '<span lang="en">' + esc(o) + '</span></button>';
  }).join("") + '</div>';
}
/** the bar after an answer: the right sentence and one short line why */
function gzBar(q) {
  const why = gzWhy(q.it), many = gzMulti(q.t) && !q.late, n = many ? gzParts(q).filter(Boolean).length : 0;
  const bad = q.t === "M" && !q.ok && !q.late ? q.pairs.filter((p, i) => !gzPart(q, i)) : [];
  const right = q.t === "M" ? bad.map(p => '<p class="ts-a gz-pr" lang="en">' + esc(p.join(" ")) + '</p>').join("") : q.t === "X" ? (q.ok || q.late ? "" : '<p class="ts-e">' + L("Правильные слова стоят в тексте.") + '</p>') : '<p class="ts-a" lang="en">' + esc(gzRight(q)) + '</p>';
  return tsBar({ kind: q.late ? "late" : q.ok ? "ok" : "bad", ms: gzStay(q), got: q.won, act: "gz-next", id: "gz-nx", head: q.late ? L("Время вышло!") : q.ok ? L("Верно!") : many ? L("Верно: {a} из {b}").replace("{a}", n).replace("{b}", q.n) : L("Неверно."),
    body: right + (why ? '<p class="ts-e" lang="' + TR + '">' + esc(why) + '</p>' : "") + (q.late && !q.retry ? '<p class="ts-e">' + L("Это не ошибка: вопрос вернётся позже.") + '</p>' : "") });
}
const gzStay = q => q.ok ? TS_STAY.ok : gzMulti(q.t) ? TS_STAY.many : TS_STAY.bad;
/** the question: { card, body, kb (the student types) }. In a check there is no bar: the student can change the answer and goes on with a button */
function gzQHtml(q) {
  const check = gzIsCheck(), s = GZS.s, last = s.i + 1 >= s.items.length;
  const giveup = '<button type="button" class="btn btn-ghost btn-small" data-act="gz-giveup">' + L("Не знаю") + '</button>', submit = '<button type="button" class="ts-go" data-act="gz-submit">' + L("Проверить") + '</button>';
  let card, body = "", act = "", kb = false;
  if (q.t === "C") {
    const fill = q.ans != null ? '<span class="gz-fill' + (q.done && !check ? (q.ok ? " ok" : " bad") : "") + '">' + esc(q.opts[q.ans]) + '</span>' : '<span class="vz-blank">_____</span>';
    card = tsCard(L("Выберите правильный вариант:"), '<p class="vz-sent" lang="en">' + esc(q.pre) + fill + esc(q.post) + '</p>'); body = gzOpts(q, check);
  } else if (q.t === "S") {
    card = tsCard(L("Какое предложение правильное?"), "", "small"); body = gzOpts(q, check);
  } else if (q.t === "R") {
    const fix = q.st === 1;
    card = tsCard(fix ? L("Как правильно?") : L("Это предложение правильное?"), '<p class="vz-sent gz-txt" lang="en">' + esc(q.text) + '</p>');
    body = fix ? gzOpts(q, check) : '<div class="opts gz-yn">' + [L("Верно"), L("Неверно")].map((t, i) => '<button type="button" class="opt c' + (i ? 0 : 3) + (q.done ? ((i === 0) === q.good ? " correct" : " wrong") : "") + '" data-act="gz-pick" data-i="' + i + '"' + (q.done ? " disabled" : "") + '><span>' + (i ? "✗ " : "✓ ") + t + '</span></button>').join("") + '</div>';
  } else if (q.t === "X") {
    const used = j => q.put.indexOf(j) >= 0;
    card = tsCard(L("Поставьте слова в пропуски. Одно слово лишнее."), '<p class="vz-sent gz-txt gz-box" lang="en">' + q.parts.map((t, i) => {
      if (i >= q.n) return esc(t);
      const v = q.put[i], w = v >= 0 ? q.all[v] : "", ok = gzPart(q, i);
      return esc(t) + '<button type="button" class="gz-gap' + (w ? " on" : "") + (q.done ? (ok ? " ok" : " bad") : "") + '" data-act="gz-untile" data-p="' + i + '"' + (q.done || !w ? " disabled" : "") + ' aria-label="' + L("Пропуск") + " " + (i + 1) + (w ? ": " + esc(w) + " — " + L("убрать") : "") + '">' + (w ? esc(w) : "&nbsp;") + '</button>' + (q.done && !ok && !q.late ? ' <b class="gz-ans">' + esc(q.words[i]) + '</b>' : "");
    }).join("") + '</p>', "small");
    if (!q.done) { body = '<div class="gx-pool gz-pool" lang="en">' + q.order.map((j, n) => '<button type="button" class="gx-w c' + n % 4 + '" data-act="gz-tile" data-j="' + j + '"' + (used(j) ? " disabled" : "") + '>' + esc(q.all[j]) + '</button>').join("") + '</div>'; act = (gzAnswered(q) ? submit : "") + giveup; }
  } else if (q.t === "M") {
    const col = (list, side) => '<div>' + list.map((i, n) => {
      const got = q.got[i], c = q.left.indexOf(i) % 4;
      return '<button type="button" class="vz-pc' + (side && !got ? " w" : " c" + c) + (got ? " got" : q.sel && q.sel[0] === side && q.sel[1] === i ? " sel" : q.miss && q.miss[side] === i ? " bad" : "") + '" data-act="gz-pair" data-s="' + side + '" data-i="' + i + '"' + (got || q.done ? " disabled" : "") + '>' + (side && !got ? "" : tsKey(c)) + '<span>' + esc(q.pairs[i][side]) + '</span></button>';
    }).join("") + '</div>';
    card = tsCard(L("Соедините: нажмите на две части, которые подходят друг к другу."), "", "small");
    body = '<div class="vz-pairs gz-pairs" lang="en">' + col(q.left, 0) + col(q.right, 1) + '</div>';
    if (!q.done) act = giveup;
  } else if (q.t === "F") {
    const write = q.ans != null && (!q.done || q.ans === q.bad) && !q.late && !(q.done && check);
    card = tsCard(write && !q.done ? L("Напишите правильно:") : L("Найдите ошибку: нажмите на неправильное слово."), '<p class="gz-toks" lang="en">' + q.toks.map((w, i) => {
      let cls = "gz-tok";
      if (q.done && !check) { if (i === q.bad) cls += " bad"; else if (i === q.ans) cls += " miss"; } else if (q.ans === i) cls += " sel";
      return '<span class="gz-tw"><button type="button" class="' + cls + '" data-act="gz-tap" data-i="' + i + '" aria-pressed="' + (q.ans === i) + '"' + (q.done ? " disabled" : "") + '>' + esc(w) + '</button>' + (i === q.bad ? esc(q.punct) : "") + '</span>';
    }).join(" ") + '</p>' + (q.done && !check ? '<p class="gz-fix" lang="en">' + esc(q.toks[q.bad]) + ' → <b>' + esc(q.fix) + '</b></p>' : "") +
      (write && !q.done ? '<p class="gz-fix gz-rep" lang="en"><s>' + esc(q.toks[q.ans]) + '</s> → <input class="gz-in" data-gz="0" value="' + esc(q.txt) + '" aria-label="' + L("Напишите правильно:") + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" size="14"></p>' : ""));
    kb = write && !q.done;
    if (!q.done && !check) act = (write ? submit : "") + giveup;
  } else if (q.t === "W") {
    let p = '<p class="vz-sent gz-w" lang="en">';
    q.parts.forEach((part, i) => {
      p += esc(part);
      if (i >= q.gaps.length) return;
      const v = String(q.ans[i] || ""), gOk = q.gaps[i].some(x => gxNorm(x) === gxNorm(v));
      p += '<input class="gz-in' + (q.done && !check ? (gOk && !q.gave ? " ok" : " bad") : "") + '" data-gz="' + i + '" value="' + esc(v) + '" aria-label="' + L("Пропуск") + ' ' + (i + 1) + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="' + (i + 1 < q.gaps.length ? "next" : "done") + '" size="' + Math.max(4, Math.min(22, q.gaps[i][0].length + 1)) + '"' + (q.done ? " disabled" : "") + '>';
    });
    kb = true;
    card = tsCard(L("Впишите пропущенные слова.") + (/\(/.test(q.it.s) ? " " + L("Подсказка — в скобках.") : ""), (q.it.ins ? '<p class="gz-ins" lang="en">' + esc(q.it.ins) + '</p>' : "") + p + '</p>');
    if (!q.done && !check) act = submit + giveup;
  } else {
    const all = q.put.length >= q.len, task = !q.task ? L("Составьте предложение из слов.") : q.task === "?" ? L("Сделайте вопрос.") : q.task === "-" ? L("Сделайте отрицание.") : q.task === "+" ? L("Сделайте утверждение.") : L("Скажите по-другому. Используйте: {w}").replace("{w}", '<b lang="en">' + esc(q.task) + '</b>');
    const line = q.put.map((j, p) => '<button type="button" class="gx-w in c' + j % 4 + '" data-act="gz-untile" data-p="' + p + '"' + (q.done ? " disabled" : "") + ' aria-label="' + esc(q.words[j]) + ' — ' + L("убрать") + '">' + esc(p ? gzWord(q.words[j], j) : q.words[j].charAt(0).toUpperCase() + q.words[j].slice(1)) + '</button>').join("");
    card = tsCard(task, q.task ? '<p class="vz-sent gz-txt" lang="en">' + esc(q.from) + '</p>' : "", q.task ? "" : "small");
    body = '<div class="gx-line gz-line' + (q.done && !check ? (q.ok ? " ok" : " bad") : "") + '" lang="en">' + (line || '<span class="gx-ph">' + L("Нажимайте на слова по порядку") + '</span>') + (all ? '<span class="gx-fin">' + esc(q.fin) + '</span>' : "") + '</div>' +
      (q.done ? "" : '<div class="gx-pool gz-pool" lang="en">' + q.order.map(j => q.put.indexOf(j) >= 0 ? "" : '<button type="button" class="gx-w c' + j % 4 + '" data-act="gz-tile" data-j="' + j + '">' + esc(gzWord(q.words[j], j)) + '</button>').join("") + '</div>');
    if (!q.done && !check) act = (all ? submit : "") + giveup;
  }
  if (check) act = '<button type="button" class="ts-go" data-act="gz-next" id="gz-nx">' + (last ? (s.test ? L("Закончить тест") : L("Закончить проверку")) : L("Дальше")) + ' →</button>';
  return { card: card, kb: kb, body: body + (act ? '<div class="btnrow center">' + act + '</div>' : "") };
}
const gzName = s => s.test ? '<span lang="en">' + esc(s.test.name) + '</span>' : s.mode === "check" ? L("Проверка") + " " + esc(s.l) : s.mode === "practice" ? (s.k === "mix" ? L("Всё вперемешку") : L(GZ_KINDS.filter(k => k[0] === s.k)[0][3])) : L("Мои ошибки");
/** answers in this set: a word box has five */
const gzTotal = s => s.items.filter(q => !q.retry).reduce((n, q) => n + gzIds(q.it).length, 0);
const gzMin = s => Math.round(s.items.length * GZ_TSEC / 60);
function gzReady(el) {
  const s = GZS.s, x = s.l ? gzTopic(s.lv, s.l) : null, exam = gzExam(s);
  tsStart(el, { x: "nav-back", sub: s.lv ? esc((LV[s.lv] || {}).n || s.lv) + (s.l ? " · " + esc(s.l) : s.un ? " · Unit " + s.un : "") : secName("gram"), title: gzName(s), timer: s.test ? "test" : exam ? "" : "gram", min: gzMin(s),
    text: (x ? '<p lang="en"><b>' + esc(x.t) + '</b></p>' : s.test && !s.un ? '<p>' + L("Юниты {a}–{b}").replace("{a}", s.test.us[0]).replace("{b}", s.test.us[s.test.us.length - 1]) + '</p>' : "") + '<p>' + L("Вопросов: {n}").replace("{n}", gzTotal(s)) + '</p>' +
      (exam ? '<p>' + (s.test ? L("Без подсказок. Ответы вы увидите в конце.") : L("Без таймера. Ответы вы увидите в конце.")) + '</p>' : "") });
}
function gzRun(el) {
  const s = GZS.s, q = s.items[s.i], n = s.items.filter(x => !x.retry).length, check = gzExam(s), x = gzTopic(q.it.lv, q.it.l), done = q.done && !check;
  const p = gzQHtml(q), sec = s.test ? s.items.length * GZ_TSEC : q.t === "X" ? TS_SEC.box : q.t === "M" ? TS_SEC.pairs : q.opts ? TS_SEC.gram : TS_SEC.make;
  const tq = s.test ? s.clk || (s.clk = {}) : q, clock = tsClock(s, tq, sec), top = tsLow(p) || gzMulti(q.t) || !!s.test;      // a test has one clock for all its questions
  el.innerHTML = tsPage({ kb: p.kb, card: p.card, body: p.body, clock: top ? "" : clock, bar: done ? gzBar(q) : "",
    top: tsTop({ x: "gz-quit", pct: Math.round((s.i + (done ? 1 : 0)) * 100 / s.items.length), n: q.retry ? "🔁 " + L("Ещё раз") : Math.min(s.i + 1, n), of: q.retry ? 0 : n, clock: top ? clock : "", pts: check ? null : s.pts || 0 }),
    extra: x && !s.l && !s.test ? '<p class="ts-from"><b>' + esc(x.l) + '</b> <span lang="en">' + esc(x.t) + '</span></p>' : "" });
  tsAfter(el, { run: s, q: q, tq: tq, done: done, sec: sec, late: s.test ? gzQuit : gzLate, ms: gzStay(q), next: gzNext });
  if (!q.done && p.kb) tsFocus([].slice.call(el.querySelectorAll(".gz-in")).filter(i => !i.value)[0]);
}
function gzDone(el) {
  const s = GZS.s, first = !s.shown, fin = gzFinish(), check = gzExam(s);
  s.shown = true;
  const qs = s.items.filter(q => !q.retry && gzRes(s, q) != null), wrong = qs.filter(q => gzRes(s, q) === 0).map(q => q.id);
  if (!fin.answered) { GZS.s = null; renderGz(); return; }
  if (first) { if (fin.pct === 100 && fin.total >= 5) confetti(true); else if (fin.pct >= 80) confetti(false); haptic(fin.pct >= 60 ? "success" : "warning"); }
  const grade = fin.pct === 100 ? L("Отлично! Всё верно!") : fin.pct >= 80 ? L("Очень хорошо!") : fin.pct >= 60 ? L("Хорошо! Посмотрите на ошибки.") : L("Потренируйтесь ещё и попробуйте снова.");
  let h = '<div class="ts-note">';
  if (s.test && fin.best) h += '<p class="gz-note">' + (fin.pct > fin.best ? "🏆 " + L("Новый рекорд!") + " " + fin.pct + "%" : L("Лучший результат:") + " " + fin.best + "%") + '</p>';
  if (check && s.l) {
    const after = gzStars(s.lv, s.l);
    h += '<p class="gz-starline">' + gzStarHtml(after) + (after > fin.before ? ' <b>' + L("Новая звезда!") + '</b>' : "") + '</p><p class="gz-note">' + L("★★ — проверка на 80%+, ★★★ — проверка без ошибок.") + '</p>';
  }
  if (fin.fixed) h += '<p class="gz-note">🔁 ' + L("Исправлено ошибок:") + ' <b>' + fin.fixed + '</b></p>';
  if (wrong.length) h += '<p class="gz-note">' + L("Ошибки вернутся для повторения завтра.") + '</p>';
  h += '</div><section class="vz-res gz-res"><div class="gc-head"><h3>' + L("Ваши ответы") + '</h3></div><ol>' + qs.map(q => {
    const ok = gzRes(s, q) === 1, mine = gzMine(q), why = gzWhy(q.it);
    return '<li><span class="vz-mark ' + (ok ? "ok" : "bad") + '" role="img" aria-label="' + (ok ? L("Верно!") : L("Неверно.")) + '">' + (ok ? "✓" : "✗") + '</span><div><p class="gz-txt" lang="en">' + esc(gzRight(q)) + '</p>' +
      (!ok ? '<p class="gz-mine">' + (!mine ? (q.t === "M" ? L("Верно: {a} из {b}").replace("{a}", gzParts(q).filter(Boolean).length).replace("{b}", q.n) : L("Нет ответа")) : q.t === "F" ? L("Вы отметили:") + ' <s lang="en">' + esc(mine) + '</s>' : '<s lang="en">' + esc(mine) + '</s>') + '</p>' + (why ? '<p class="gz-why" lang="' + TR + '">💡 ' + esc(why) + '</p>' : "") : "") + '</div></li>';
  }).join("") + '</ol></section>';
  const nx = s.mode === "check" ? gzTopics(s.lv).map(x => x.l) : [], ni = nx[nx.indexOf(s.l) + 1];
  h += '<div class="btnrow center gz-actions">' + (wrong.length ? '<button type="button" class="btn btn-primary" data-act="gz-redo">' + L("Повторить ошибки") + '</button>' : "") +
    (S.from ? '<button type="button" class="btn' + (wrong.length ? "" : " btn-primary") + '" data-act="rd-ret">' + rdRetTxt() + '</button>' : "") +
    (ni && fin.pct >= 80 && !S.from ? '<button type="button" class="btn' + (wrong.length ? "" : " btn-primary") + '" data-act="gz-lesson" data-l="' + esc(ni) + '">' + L("Следующий урок: {l}").replace("{l}", esc(ni)) + '</button>' : "") +
    (s.mode !== "redo" ? '<button type="button" class="btn btn-ghost" data-act="gz-again">' + L("Ещё раз") + '</button>' : "") +
    '<button type="button" class="btn btn-ghost" data-act="gz-back">' + L("Другие упражнения") + '</button></div>';
  const key = s.mode === "mis" || s.mode === "redo" ? "" : ["gz", s.k, s.lv, s.test ? s.test.name : s.l || s.un].join("|");
  tsDone(el, { run: s, key: key, x: "gz-back", title: grade, right: fin.correct, total: fin.total, xp: fin.xp, html: h });
}
function renderGz() {
  const el = $("#v-gram"); if (!el) return;
  gzPrune();
  const s = GZS.s;
  if (!s) tsSync();
  if (s) {
    if (s.phase === "ready") { gzReady(el); return; }
    if (s.phase === "done" || !s.items[s.i]) { s.phase = "done"; gzDone(el); return; }
    gzRun(el); return;
  }
  gzHub(el);
}
function gzAct(a, b) {
  const s = GZS.s, d = b.dataset, none = () => toast(L("Для этой темы пока нет вопросов."), 3500), here = { lv: GZS.lv, un: GZS.un, l: GZS.l };
  if (a === "gz-step") { GZS.step = +d.n; gzDraw("#gz-" + d.n + " .zn-b button", true); }
  else if (a === "gz-lv") { if (GZS.lv !== d.lv) { GZS.lv = d.lv; GZS.un = gzFirst(d.lv); GZS.l = ""; } GZS.step = 2; gzTell(); gzDraw("#gz-2 .zn-b button", true); }
  else if (a === "gz-go") { const us = gzUnits(GZS.lv), u = us[us.indexOf(GZS.un) + +d.d]; if (!u) return; GZS.un = u; GZS.l = ""; gzTell(); gzDraw('[data-act="gz-go"][data-d="' + d.d + '"]'); }
  else if (a === "gz-les") { GZS.l = d.l; gzDraw('[data-act="gz-les"][data-l="' + d.l + '"]'); }
  else if (a === "gz-lesson") { GZS.s = null; gzGoto(s ? s.lv : GZS.lv, parseInt(d.l, 10), d.l); gzTell(); renderGz(); window.scrollTo(0, 0); }
  else if (a === "gz-play") { if (!gzStart("practice", Object.assign(here, { k: d.k }))) none(); }
  else if (a === "gz-check") { if (!gzStart("check", here)) none(); }
  else if (a === "gz-test") { if (!gzStart("test", { lv: GZS.lv, name: d.n })) none(); }
  else if (a === "gz-mis") { if (!gzStart("mis", {})) toast(L("Сейчас повторять нечего."), 3500); }
  else if (a === "gz-pair") gzPair(+d.s, +d.i);
  else if (a === "gz-pick" || a === "gz-tap") gzChoose(parseInt(b.dataset.i, 10));
  else if (a === "gz-tile") gzTile(parseInt(b.dataset.j, 10));
  else if (a === "gz-untile") gzUntile(parseInt(b.dataset.p, 10));
  else if (a === "gz-submit") gzSubmit();
  else if (a === "gz-giveup") gzGiveUp();
  else if (a === "gz-next") gzNext();
  else if (a === "gz-quit") gzQuit();
  else if (a === "gz-again" && s) { GZS.s = null; if (!gzStart(s.mode, s.args)) renderGz(); }
  else if (a === "gz-redo" && s) { const ids = s.items.filter(q => !q.retry && gzRes(s, q) === 0).map(q => q.id); GZS.s = null; if (!gzStart("redo", { lv: s.lv, l: s.l, un: s.un, ids: ids })) renderGz(); }
  else if (a === "gz-back") { GZS.s = null; renderGz(); window.scrollTo(0, 0); }
  else if (a === "gz-pdf") {                                                        // a PDF belongs to a lesson: for a whole unit the student taps one
    const l = d.l || GZS.l; if (l) { gzPdf(GZS.lv, l); return; }
    GZS.pdf = !GZS.pdf; gzDraw('[data-act="gz-pdf"]');
  }
}
/* Grammar sheets: PDFs in sheets/<level>/<lesson>.pdf (grammar sheet + lesson handout, merged by Lesson_Handouts/_source/merge.py). In Telegram the bot sends the file to the student's chat (Code.gs → sendGrammarSheet). */
const GZ_PDF = { A1: /^(10|[1-9])[ABC]$/, A2: /^(10|[1-9])[ABC]$/, B1: /^(10|[1-9])[ABC]$/, B2: /^(10|[1-9])[ABC]$/ };
const gzHasPdf = (lv, l) => !!(GZ_PDF[lv] && GZ_PDF[lv].test(l));
let gzPdfBusy = false;
async function gzPdf(lv, l) {
  if (!gzHasPdf(lv, l)) return;
  const url = "sheets/" + lv + "/" + l + ".pdf";
  if (!inTG || !API) { window.open(url, "_blank", "noopener"); return; }
  if (gzPdfBusy) return;
  gzPdfBusy = true;
  toast(L("Отправляем конспект…"), 15000);
  try {
    const x = gzTopic(lv, l), r = await apiPost({ action: "sheet", auth: auth(), lv: lv, l: l, t: x ? x.t : "" });
    if (r && r.ok) { toast("✅ " + L("Бот отправил конспект вам в чат."), 5000); haptic("success"); }
    else if (r && r.error === "blocked") { toast(L("Бот не может вам написать. Откройте чат с ботом, нажмите «Start» и попробуйте снова."), 7000); haptic("warning"); }
    else { toast(L("Не удалось отправить конспект. Проверьте интернет и попробуйте ещё раз."), 5000); haptic("error"); }
  } catch (e) { toast(L("Не удалось отправить конспект. Проверьте интернет и попробуйте ещё раз."), 5000); }
  gzPdfBusy = false;
}

function renderView() {
  ["tasks", "dict", "gram", "func", "read", "zone", "flash", "quiz", "rank", "me"].forEach(v => { $("#v-" + v).hidden = v !== S.tab; });
  $(".masthead").hidden = S.tab === "tasks" && !!RD.les;      // a lesson page has its own bar
  setTimeout(navSync, 0);
  if (S.tab === "rank") { renderRank(); return; }
  if (S.tab === "me") { renderMe(); return; }
  if (S.tab === "gram" || S.tab === "func") { renderGram(); return; }
  if (S.tab === "read") { renderRead(); return; }
  if (S.tab === "zone") { renderZone(); return; }
  if (S.tab === "tasks") renderTasks();
  else if (S.tab === "dict") renderDict();
  else if (S.tab === "flash") renderFlash();
  else renderQuiz();
}
