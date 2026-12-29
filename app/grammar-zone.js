/* Roadmap Dictionary, part 6 of 11: the Grammar tab (docs/GRAMMAR-ZONE.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ================= Grammar Zone: the Grammar tab (hub → topic → Practice / Check, mistake review) =================
   The Functions tab still runs on renderGram / gx* above, unchanged. Questions come from gz_*.js (written for this app,
   with explanations) plus the grammar-bank exercises in gx_*.js. The server repeats these rules in Code.gs → playGram:
   keep GZ_XP and the mistake rule in sync. Docs: docs/GRAMMAR-ZONE.md */
const GZD = window.ROADMAP_GZ && typeof window.ROADMAP_GZ === "object" ? window.ROADMAP_GZ : {};
const GZ_CAT = [["be", "🧱", "Глагол be и there is"], ["tense", "⏳", "Времена глаголов"], ["verb", "🔧", "Глагольные конструкции"], ["modal", "🎛️", "Модальные глаголы"],
  ["quest", "❓", "Вопросы"], ["noun", "📦", "Существительные и местоимения"], ["adj", "🎨", "Прилагательные и наречия"], ["cond", "🔀", "Условные предложения"],
  ["pass", "🔁", "Пассив и косвенная речь"], ["clause", "🔗", "Сложные предложения"]];
const GZ_PLAN = { practice: [3, 4, 3], check: [4, 4, 4], unit: [4, 4, 4] };      // questions per difficulty 1 / 2 / 3
const GZ_MIS = 12;
const GZ_XP = { gx: 2, master: 10, prac: 1, fix: 2, cap: 30 };                  // = XP.gx / gxMaster / gprac / gfix / gpracCap in Code.gs
const K_GZ = "rmr-gz-v1", K_GZX = "rmr-gzx-v1";
let GZL = lsGet(K_GZ, null);                                                       // local results until the server has them
if (!GZL || typeof GZL !== "object" || Array.isArray(GZL)) GZL = {};
if (!GZL.m || typeof GZL.m !== "object") GZL.m = {};                               // mistakes: id → [right answers since, day, time]
if (!GZL.t || typeof GZL.t !== "object") GZL.t = {};                               // topics: "lv|l" → [practice answers, best check %, answers, right, time]
const GZS = { lv: "", view: "book", q: "", topic: null, s: null, srv: null, srvMap: {} };
const GZC = {};
const gzTopics = lv => (GR[lv] || []).filter(x => grKind(x) === "g");
const gzTopic = (lv, l) => gzTopics(lv).filter(x => x.l === l)[0] || null;
const gzWhy = it => it && it.why ? String((TR === "uz" ? it.why[1] : TR === "kaa" ? it.why[2] : it.why[0]) || it.why[0] || "") : "";
const gzReduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** category of a topic: from gz_*.js, otherwise guessed from the topic name */
function gzCat(lv, x) {
  const d = GZD[lv] && GZD[lv][x.l];
  if (d && d.c && GZ_CAT.some(c => c[0] === d.c)) return d.c;
  const t = " " + String(x.t).toLowerCase() + " ";
  if (/conditional|\bif\b|\bwish|unless/.test(t)) return "cond";
  if (/passive|reported|have something done|causative/.test(t)) return "pass";
  if (/relative|clause|linker|linking|\bbecause\b|although|purpose|contrast|whereas|participle/.test(t)) return "clause";
  if (/\bcan\b|could|\bmust|should|have to|might|\bmay\b|modal|ought|need to|able to|allowed|obligation|possibility|deduction|speculat/.test(t)) return "modal";
  if (/question|wh-|\btag/.test(t)) return "quest";
  if (/present|past|future|\bwill\b|going to|perfect|continuous|used to|\bwould\b|tense|narrative/.test(t)) return "tense";
  if (/article|noun|pronoun|quantif|\bsome\b|\bany\b|\bmuch\b|\bmany\b|possessive|\bthis\b|determin|\bthe\b|a\/an|reflexive|each other/.test(t)) return "noun";
  if (/adjective|adverb|comparative|superlative|\btoo\b|enough|\bas\b|\bsuch\b/.test(t)) return "adj";
  if (/\bbe\b|there is|there are|was\/were/.test(t)) return "be";
  return "verb";
}

/* ---- questions: gz_*.js items + the grammar-bank exercises of gx_*.js (their worked example is left out) ---- */
function gzPool(lv, l) {
  const key = lv + "|" + l;
  if (GZC[key]) return GZC[key];
  const out = [], d = GZD[lv] && GZD[lv][l];
  if (d && Array.isArray(d.q)) d.q.forEach((r, i) => {
    if (!Array.isArray(r) || r.length < 3 || !/^[CSFWO]$/.test(r[1])) return;
    const s = String(r[2]);
    if ((r[1] === "C" || r[1] === "S") && !/\{[^}]*\*[^}]*\}/.test(s)) return;
    if (r[1] === "F" && !/\[[^\]>]+>[^\]]+\]/.test(s)) return;
    if ((r[1] === "W" || r[1] === "O") && !/\[[^\]]+\]/.test(s)) return;
    out.push({ id: lv + "." + l + ".n" + i, lv: lv, l: l, d: Math.min(3, Math.max(1, Math.round(+r[0]) || 1)), t: r[1], s: s, why: [r[3], r[4], r[5]] });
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
function gzItemById(id) {
  const m = /^([A-C][12]\+?)\.(\d{1,2}[A-E])\./.exec(String(id));
  return m ? gzPool(m[1], m[2]).filter(it => it.id === id)[0] || null : null;
}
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
    q.toks = pw.concat([m[1].trim()], rest ? rest.split(/\s+/) : []); q.bad = pw.length; q.punct = punct; q.fix = m[2].trim(); q.pre = pre; q.post = post;
  } else if (it.t === "W") {
    const g = gxItem("W", s, ""); q.parts = g.parts; q.gaps = g.gaps; q.ans = g.gaps.map(() => "");
  } else {
    const g = gxItem("O", s, String(Math.random())); q.words = g.words; q.fin = g.fin; q.order = g.order; q.put = []; q.full = g.ans;
  }
  return q;
}
function gzRight(q) {
  if (q.t === "C") return q.pre + q.opts[q.right] + q.post;
  if (q.t === "S") return q.opts[q.right];
  if (q.t === "F") return q.pre + q.fix + q.post;
  if (q.t === "W") return q.parts.map((p, i) => p + (i < q.gaps.length ? q.gaps[i][0] : "")).join("").replace(/\s*\([^)]*\)\s*$/, "");   // without the hint
  return q.full;
}
function gzMine(q) {
  if (q.t === "C") return q.ans == null ? "" : q.pre + q.opts[q.ans] + q.post;
  if (q.t === "S") return q.ans == null ? "" : q.opts[q.ans];
  if (q.t === "F") return q.ans == null ? "" : q.toks[q.ans];
  if (q.t === "W") return q.ans.some(a => String(a || "").trim()) ? q.parts.map((p, i) => p + (i < q.gaps.length ? (String(q.ans[i] || "").trim() || "…") : "")).join("") : "";
  return q.put.length ? q.put.map(i => q.words[i]).join(" ") + q.fin : "";
}
function gzOk(q) {
  if (q.gave) return false;
  if (q.t === "C" || q.t === "S") return q.ans === q.right;
  if (q.t === "F") return q.ans === q.bad;
  if (q.t === "W") return q.gaps.every((g, i) => g.some(x => gxNorm(x) === gxNorm(q.ans[i])));
  return q.put.length === q.words.length && gxNorm(q.put.map(i => q.words[i]).join(" ")) === gxNorm(q.words.join(" "));
}
function gzAnswered(q) {
  if (q.t === "W") return q.ans.every(a => String(a || "").trim() !== "");
  if (q.t === "O") return q.put.length === q.words.length;
  return q.ans != null;
}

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
function gzStart(mode, a) {
  a = a || {};
  let items = [], lv = a.lv || "", l = a.l || "", un = a.un || "";
  if (mode === "practice" || mode === "check") { un = parseInt(l, 10) || ""; items = gzSelect(gzPool(lv, l), GZ_PLAN[mode]); }
  else if (mode === "unit") items = gzSelect([].concat.apply([], gzTopics(lv).filter(x => grUnit(x) === un).map(x => gzPool(lv, x.l))), GZ_PLAN.unit);
  else if (mode === "mis") items = gzDue(lv, l).slice(0, GZ_MIS).map(gzItemById).filter(Boolean);
  else if (mode === "redo") items = (a.ids || []).map(gzItemById).filter(Boolean);
  if (!items.length) return false;
  if (mode === "mis" && l) un = parseInt(l, 10) || "";
  GZS.s = { mode: mode, args: a, lv: lv, l: l, un: un, items: items.map(it => gzMake(it)), i: 0, phase: "ready", res: {}, retried: {}, t0: Date.now(), fin: null };
  renderGram(); window.scrollTo(0, 0);
  return true;
}
const gzCur = () => { const s = GZS.s; return s && s.phase === "run" ? s.items[s.i] : null; };
const gzIsCheck = () => !!GZS.s && GZS.s.mode === "check";
function gzReadInputs(q) { document.querySelectorAll("#v-gram .gz-in").forEach(inp => { const i = +inp.dataset.gz; if (i >= 0 && i < q.ans.length) q.ans[i] = inp.value; }); }
function gzGrade(q) {
  const s = GZS.s, ok = gzOk(q);
  q.done = true; q.ok = ok;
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
  if (q.t === "W") gzReadInputs(q);
  q.done = true; q.ok = false; q.late = 1;
  if (!q.retry) s.items.push(Object.assign(gzMake(q.it, true), { again: true }));
  renderGz();
}
function gzChoose(i) {
  const q = gzCur(); if (!q || q.done) return;
  const n = q.t === "F" ? q.toks.length : q.opts ? q.opts.length : 0;
  if (!(i >= 0 && i < n)) return;
  q.ans = i;
  if (gzIsCheck()) haptic("light"); else gzGrade(q);
  renderGz();
}
function gzTile(j) { const q = gzCur(); if (!q || q.done || q.t !== "O" || q.put.indexOf(j) >= 0) return; q.put.push(j); haptic("light"); renderGz(); }
function gzUntile(p) { const q = gzCur(); if (!q || q.done || q.t !== "O") return; q.put.splice(p, 1); renderGz(); }
function gzSubmit() {
  const q = gzCur(); if (!q || q.done || gzIsCheck()) return;
  if (q.t === "W") gzReadInputs(q);
  if (!gzAnswered(q)) {
    const e = [].slice.call(document.querySelectorAll("#v-gram .gz-in")).filter(x => !x.value.trim())[0];
    if (e) e.focus();
    return;
  }
  gzGrade(q); renderGz();
}
function gzGiveUp() { const q = gzCur(); if (!q || q.done || gzIsCheck()) return; if (q.t === "W") gzReadInputs(q); q.gave = true; gzGrade(q); renderGz(); }
function gzNext() {
  const s = GZS.s; if (!s || s.phase !== "run") return;
  const q = s.items[s.i];
  if (s.mode === "check" && q && !q.done) { if (q.t === "W") gzReadInputs(q); q.done = true; }    // graded at the end
  else if (q && !q.done) return;
  if (s.i + 1 < s.items.length) s.i++; else s.phase = "done";
  renderGz(); window.scrollTo(0, 0);
}
function gzQuit() {
  const s = GZS.s; if (!s) return;
  const q = s.items[s.i];
  if (s.mode === "check" && q && !q.done && q.t === "W") gzReadInputs(q);
  s.phase = "done"; renderGz(); window.scrollTo(0, 0);
}
/** leaving the tab: a practice is saved; an unfinished check is dropped */
function gzLeave() {
  const s = GZS.s; if (!s) return;
  if (s.phase === "run" && s.mode !== "check") { s.phase = "done"; gzFinish(); }
  GZS.s = null;
  if (s.l) GZS.topic = { lv: s.lv, l: s.l };
}

/* ---- finishing: memory, topic numbers, event for the server, XP estimate ---- */
function gzFinish() {
  const s = GZS.s; if (!s) return null;
  if (s.fin) return s.fin;
  const check = s.mode === "check";
  if (check) s.items.forEach(q => { q.ok = gzOk(q); q.done = true; s.res[q.id] = q.ok ? 1 : 0; tsPoints(s, q, q.ok); });
  const ids = Object.keys(s.res), ok = ids.filter(id => s.res[id] === 1), bad = ids.filter(id => s.res[id] === 0);
  const total = check ? s.items.length : ids.length, answered = check ? s.items.filter(gzAnswered).length : ids.length;
  const correct = ok.length, pct = total ? Math.round(correct * 100 / total) : 0;
  const fin = s.fin = { total: total, answered: answered, correct: correct, pct: pct, xp: 0, fixed: 0, before: s.l ? gzStars(s.lv, s.l) : 0 };
  if (!answered) return fin;
  if (check) addPoints(correct);
  const day = dkey(), at = Date.now(), tBefore = s.l ? gzT(s.lv, s.l) : null;
  let px = lsGet(K_GZX, {}); if (!px || px.day !== day) px = { day: day, ids: {}, xp: 0 };
  const fixed = gzApply(ok, bad);
  if (check) {
    const key = gxKey(s.lv, s.l, "g"), had = GXB[key] || 0;
    fin.xp = GZ_XP.gx * Math.max(0, correct - had) + (pct >= 80 && tBefore.best < 80 ? GZ_XP.master : 0);
    if (!(had >= correct)) { GXB[key] = correct; lsSet(K_GX, GXB); }
  } else ok.forEach(id => { if (px.ids[id] || px.xp >= GZ_XP.cap) return; px.ids[id] = 1; px.xp += GZ_XP.prac; fin.xp += GZ_XP.prac; });
  fixed.forEach(() => { const g = Math.min(GZ_XP.fix, GZ_XP.cap - px.xp); if (g > 0) { px.xp += g; fin.xp += g; } });
  lsSet(K_GZX, px);
  fin.fixed = fixed.length;
  const add = (k, i, n) => { const v = GZL.t[k] || (GZL.t[k] = [0, 0, 0, 0, 0]); v[i] += n; v[4] = at; };
  ids.forEach(id => { const it = gzItemById(id); if (!it) return; const k = it.lv + "|" + it.l; add(k, 2, 1); if (s.res[id]) add(k, 3, 1); if (!check) add(k, 0, 1); });
  if (check) { const k = s.lv + "|" + s.l; add(k, 1, 0); GZL.t[k][1] = Math.max(GZL.t[k][1], pct); }
  lsSet(K_GZ, GZL);
  logEvent({ type: check ? "grammar" : "gpractice", level: s.lv, unit: s.un, lesson: s.l, dir: s.mode, total: total, answered: answered, correct: correct, pct: pct,
    seconds: Math.round((Date.now() - s.t0) / 1000), gi: ids.map(id => id + (s.res[id] ? "+" : "-")) });
  if (fin.xp) xpPop(fin.xp);
  return fin;
}

/* ---- rendering ---- */
function gzStarHtml(n) {
  return '<span class="gz-stars" role="img" aria-label="' + L("Звёзды:") + ' ' + n + '/3">' + [1, 2, 3].map(i => '<i' + (i <= n ? ' class="on"' : "") + ' aria-hidden="true">★</i>').join("") + '</span>';
}
function gzRow(lv, x) {
  const st = gzStars(lv, x.l), rev = gzDue(lv, x.l).length;
  return '<button type="button" class="gz-row" data-act="gz-open" data-lv="' + esc(lv) + '" data-l="' + esc(x.l) + '"><span class="gles">' + esc(x.l) + '</span><span class="gtt"><b lang="en">' + esc(x.t) + '</b>' +
    (grTxt(x.n) ? '<small lang="' + TR + '">' + esc(grTxt(x.n)) + '</small>' : "") + '</span><span class="gz-rt">' + gzStarHtml(st) +
    (rev ? '<span class="gz-tag rev">' + L("на повтор") + '</span>' : "") + '</span></button>';
}
function gzListHtml() {
  const lv = GZS.lv, q = norm(GZS.q);
  let tops = gzTopics(lv);
  if (q) tops = tops.filter(x => norm(x.l + " " + x.t + " " + grTxt(x.n)).indexOf(q) >= 0);
  if (!tops.length) return emptyBlock(L("Ничего не найдено"), L("Попробуйте другое слово."));
  if (GZS.view === "cat") return GZ_CAT.map(c => {
    const list = tops.filter(x => gzCat(lv, x) === c[0]);
    return list.length ? '<p class="fl-label gr-unit gz-cat"><span aria-hidden="true">' + c[1] + '</span> ' + esc(L(c[2])) + '</p>' + list.map(x => gzRow(lv, x)).join("") : "";
  }).join("");
  const units = tops.map(grUnit).filter((u, i, a) => a.indexOf(u) === i).sort((a, b) => a - b);
  return units.map(u => {
    const list = tops.filter(x => grUnit(x) === u), all = gzTopics(lv).filter(x => grUnit(x) === u);
    const st = all.reduce((n, x) => n + gzStars(lv, x.l), 0), can = !q && all.filter(x => gzHas(lv, x.l)).length >= 2;
    return '<div class="gz-unit"><p class="fl-label gr-unit">Unit ' + u + '</p><span class="gz-ubar" role="img" aria-label="' + L("Звёзды:") + ' ' + st + '/' + all.length * 3 + '"><i style="width:' + Math.round(st * 100 / (all.length * 3 || 1)) + '%"></i></span>' +
      (can ? '<button type="button" class="btn btn-small btn-ghost" data-act="gz-unit" data-un="' + u + '">🔀 ' + L("Повторение юнита") + '</button>' : "") + '</div>' + list.map(x => gzRow(lv, x)).join("");
  }).join("");
}
function gzHub(el) {
  if (!GR_LEVELS.length) { el.innerHTML = emptyBlock(L("Темы пока не добавлены"), L("Для этого уровня пока нет тем.")); return; }
  if (!GR[GZS.lv]) GZS.lv = S.lv && GR[S.lv] && GR[S.lv].length ? S.lv : GR_LEVELS[0].k;
  const lv = GZS.lv, lvo = LV[lv] || ALL_LEVELS[0], tops = gzTopics(lv);
  let stars = 0, mast = 0;
  tops.forEach(x => { const n = gzStars(lv, x.l); stars += n; if (n === 3) mast++; });
  const max = tops.length * 3 || 1, open = gzOpenIds(), due = gzDue();
  let h = '<section class="vz-hero gz-hero"><div class="vz-hero-tx"><h2>✏️ ' + secName("gram") + ' · ' + esc(lvo.n) + '</h2><p>' + L("Правило → практика → проверка. Ваши ошибки вернутся для повторения.") + '</p>' +
    '<div class="gz-meter" role="img" aria-label="' + L("Звёзды:") + ' ' + stars + '/' + max + '"><i style="width:' + Math.round(stars * 100 / max) + '%"></i></div>' +
    '<p class="gz-meta">★ ' + stars + ' / ' + max + ' · ' + L("Освоено тем:") + ' ' + mast + ' / ' + tops.length + '</p></div></section>';
  const next = tops.filter(x => gzHas(lv, x.l) && gzStars(lv, x.l) < 2)[0];
  h += '<div class="vz-grid gz-acts"><button type="button" class="vz-mode" data-act="gz-mis"' + (due.length ? "" : " disabled") + '><span class="vz-ic" aria-hidden="true">🔁</span><b>' + L("Мои ошибки") + '</b><small>' +
    (due.length ? L("Пора повторить: {n}").replace("{n}", due.length) : open.length ? L("Ошибок: {n}. Они вернутся завтра.").replace("{n}", open.length) : L("Ошибок пока нет. Так держать!")) + '</small><i>' + (due.length ? L("Начать") + " →" : "") + '</i></button>' +
    (next ? '<button type="button" class="vz-mode" data-act="gz-open" data-lv="' + esc(lv) + '" data-l="' + esc(next.l) + '"><span class="vz-ic" aria-hidden="true">▶️</span><b>' + L("Продолжить") + '</b><small lang="en">' + esc(next.l + " · " + next.t) + '</small><i>' + gzStarHtml(gzStars(lv, next.l)) + '</i></button>'
      : '<div class="vz-mode"><span class="vz-ic" aria-hidden="true">🏆</span><b>' + L("Все темы уровня на ★★") + '</b><small>' + L("Попробуйте получить ★★★ — проверку без ошибок.") + '</small></div>') + '</div>';
  const weak = tops.map(x => ({ x: x, t: gzT(lv, x.l) })).filter(o => o.t.ans >= 6 && o.t.cor < o.t.ans * 0.7).sort((a, b) => a.t.cor / a.t.ans - b.t.cor / b.t.ans).slice(0, 3);
  if (weak.length) h += '<section class="gcard gz-weak"><div class="gc-head"><h3>⚠️ ' + L("Слабые темы") + '</h3></div><p class="vz-note">' + L("Меньше 70% верных ответов. Повторите правило и потренируйтесь.") + '</p><div class="gz-chips">' +
    weak.map(o => '<button type="button" class="chip" data-act="gz-open" data-lv="' + esc(lv) + '" data-l="' + esc(o.x.l) + '"><span lang="en">' + esc(o.x.l + " " + o.x.t) + '</span> · ' + Math.round(o.t.cor * 100 / o.t.ans) + '%</button>').join("") + '</div></section>';
  h += '<div class="gr-filters"><p class="fl-label">' + L("Уровень") + '</p><div class="route"><div class="lv-row" role="group" aria-label="' + L("Уровни") + '">' +
    GR_LEVELS.map(l => { const n = gzTopics(l.k).length; return '<button type="button" class="lvcard" style="--c:var(' + l.c + ')" data-act="gz-lv" data-lv="' + esc(l.k) + '" aria-pressed="' + (lv === l.k) + '"><b>' + esc(l.n) + '</b><small>' + n + ' ' + plural(n, L("тема"), L("темы"), L("тем")) + '</small></button>'; }).join("") + '</div></div>' +
    '<div class="gz-tools"><div class="seg" role="group" aria-label="' + L("Порядок тем") + '"><button type="button" data-act="gz-view" data-v="book" aria-pressed="' + (GZS.view !== "cat") + '">' + L("По учебнику") + '</button><button type="button" data-act="gz-view" data-v="cat" aria-pressed="' + (GZS.view === "cat") + '">' + L("По разделам") + '</button></div>' +
    '<input id="gz-q" class="gz-search" type="search" placeholder="' + L("Поиск темы") + '" aria-label="' + L("Поиск темы") + '" value="' + esc(GZS.q) + '" autocomplete="off"></div></div>';
  h += '<div id="gz-list" class="gr-list gz-list" style="--c:var(' + lvo.c + ')">' + gzListHtml() + '</div>';
  el.innerHTML = h;
}
function gzTopicView(el) {
  const lv = GZS.topic.lv, x = gzTopic(lv, GZS.topic.l);
  if (!x) { GZS.topic = null; gzHub(el); return; }
  const lvo = LV[lv] || ALL_LEVELS[0], t = gzT(lv, x.l), st = gzStars(lv, x.l), d = gxData(lv, x.l), has = gzHas(lv, x.l);
  const cat = GZ_CAT.filter(c => c[0] === gzCat(lv, x))[0], rules = grTxt(x.r), u = grUnit(x), due = gzDue(lv, x.l).length;
  const step = (n, act, title, sub, cls) => '<li><button type="button" class="gz-step' + (cls || "") + '"' + (act ? ' data-act="' + act + '"' : ' aria-current="step"') + (act && !has ? " disabled" : "") + '><b>' + n + ' · ' + title + '</b><small>' + sub + '</small></button></li>';
  let h = '<div class="gx gz-topic" style="--c:var(' + lvo.c + ')"><div class="gx-top"><button type="button" class="btn btn-ghost btn-small" data-act="' + (S.from ? "rd-ret" : "gz-home") + '">← ' + (S.from ? rdRetTxt() : L("К темам")) + '</button>' + gzStarHtml(st) + '</div>';
  h += '<div class="gx-paper"><div class="gx-head"><span class="gles">' + esc(x.l) + '</span><div><p class="gx-kind">Grammar' + (cat ? ' · ' + esc(L(cat[2])) : "") + '</p><h2 lang="en">' + esc(x.t) + '</h2>' +
    (grTxt(x.n) ? '<p class="gx-sub" lang="' + TR + '">' + esc(grTxt(x.n)) + '</p>' : "") + '</div></div>';
  h += '<ol class="gz-steps">' + step(1, "", "📖 " + L("Правило"), L("Прочитайте ниже"), " now") +
    step(2, "gz-practice", "🎯 " + L("Практика"), t.pr >= 5 ? "✓ " + L("пройдено") : L("10 вопросов с подсказками"), t.pr >= 5 ? " ok" : "") +
    step(3, "gz-check", "✅ " + L("Проверка"), t.best ? L("Лучший результат:") + " " + t.best + "%" : L("12 вопросов без подсказок"), t.best >= 80 ? " ok" : "") + '</ol>';
  if (due) h += '<p class="vz-rule gz-due">🔁 ' + L("Ошибки по этой теме ждут повторения: {n}").replace("{n}", due) + ' <button type="button" class="btn btn-small" data-act="gz-mis" data-lv="' + esc(lv) + '" data-l="' + esc(x.l) + '">' + L("Повторить", "review") + '</button></p>';
  if (d && d.tb) h += '<p class="gsub">Grammar bank</p>' + gxTable(d.tb);
  if (rules && rules.length) h += '<p class="gsub">' + L("Правило") + '</p><ul class="grules" lang="' + TR + '">' + [].concat(rules).map(s => '<li>' + esc(s) + '</li>').join("") + '</ul>';
  if (Array.isArray(x.f) && x.f.length) h += '<p class="gsub">' + L("Схема") + '</p><div class="gform" lang="en">' + x.f.map(s => '<div>' + esc(s) + '</div>').join("") + '</div>';
  if (Array.isArray(x.e) && x.e.length) h += '<p class="gsub">' + L("Примеры") + '</p>' + grLines("gex", x.e);
  if (Array.isArray(x.m) && x.m.length) h += '<p class="gsub">' + L("Частые ошибки") + '</p><ul class="gmis" lang="en">' + x.m.map(p => '<li><s>✗ ' + esc(p[0]) + '</s><b>✓ ' + esc(p[1]) + '</b></li>').join("") + '</ul>';
  h += '</div><div class="btnrow gz-actions">' + (has ? '<button type="button" class="btn btn-primary" data-act="gz-practice">🎯 ' + L("Начать практику") + '</button><button type="button" class="btn" data-act="gz-check">✅ ' + L("Проверка") + '</button>' : "") +
    (d ? '<button type="button" class="btn btn-ghost" data-act="gz-book">📄 ' + L("Упражнения из учебника") + '</button>' : "") +
    (gzHasPdf(lv, x.l) ? '<button type="button" class="btn btn-ghost" data-act="gz-pdf">📥 ' + (inTG && API ? L("Конспект и упражнения (PDF в Telegram)") : L("Конспект и упражнения (PDF)")) + '</button>' : "") +
    (unitsOf(lv).length && lessonsOf(lv, u).indexOf(x.l) >= 0 ? '<button type="button" class="btn btn-ghost" data-act="g-words" data-lv="' + esc(lv) + '" data-un="' + u + '" data-les="' + esc(x.l) + '">' + L("Слова урока") + ' · ' + esc(x.l) + '</button>' : "") + '</div></div>';
  el.innerHTML = h;
}
function gzOpts(q, check) {
  return tsOpts(q.opts) + q.opts.map((o, i) => {
    let cls = "";
    if (q.done && !check) cls = i === q.right ? " correct" : i === q.ans ? " wrong" : " dim";
    else if (q.ans === i) cls = " sel";
    return '<button type="button" class="opt' + cls + '" data-act="gz-pick" data-i="' + i + '" aria-pressed="' + (q.ans === i) + '"' + (q.done ? " disabled" : "") + '>' + tsKey(i) + '<span lang="en">' + esc(o) + '</span></button>';
  }).join("") + '</div>';
}
/** the bar after an answer: the right sentence and why; the whole rule when the student stops the bar */
function gzBar(q) {
  const x = gzTopic(q.it.lv, q.it.l), why = gzWhy(q.it), rules = x ? grTxt(x.r) : null;
  return tsBar({ kind: q.late ? "late" : q.ok ? "ok" : "bad", ms: q.ok ? TS_STAY.ok : TS_STAY.bad, got: q.won, act: "gz-next", id: "gz-nx", head: q.late ? L("Время вышло!") : q.ok ? L("Верно!") : L("Неверно."),
    body: '<p class="ts-a" lang="en">' + esc(gzRight(q)) + '</p>' + (why ? '<p class="ts-e" lang="' + TR + '">' + esc(why) + '</p>' : "") + (q.late && !q.retry ? '<p class="ts-e">' + L("Это не ошибка: вопрос вернётся позже.") + '</p>' : ""),
    more: rules && rules.length ? '<div class="ts-rule"><p><b>' + L("Правило") + '</b> · <span lang="en">' + esc(x.t) + '</span></p><ul class="grules" lang="' + TR + '">' + [].concat(rules).map(s => '<li>' + esc(s) + '</li>').join("") + '</ul></div>' : "" });
}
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
  } else if (q.t === "F") {
    card = tsCard(L("Найдите ошибку: нажмите на неправильное слово."), '<p class="gz-toks" lang="en">' + q.toks.map((w, i) => {
      let cls = "gz-tok";
      if (q.done && !check) { if (i === q.bad) cls += " bad"; else if (i === q.ans) cls += " miss"; } else if (q.ans === i) cls += " sel";
      return '<span class="gz-tw"><button type="button" class="' + cls + '" data-act="gz-tap" data-i="' + i + '" aria-pressed="' + (q.ans === i) + '"' + (q.done ? " disabled" : "") + '>' + esc(w) + '</button>' + (i === q.bad ? esc(q.punct) : "") + '</span>';
    }).join(" ") + '</p>' + (q.done && !check ? '<p class="gz-fix" lang="en">' + esc(q.toks[q.bad]) + ' → <b>' + esc(q.fix) + '</b></p>' : ""));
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
    const all = q.put.length === q.words.length;
    const line = q.put.map((j, p) => '<button type="button" class="gx-w in c' + j % 4 + '" data-act="gz-untile" data-p="' + p + '"' + (q.done ? " disabled" : "") + ' aria-label="' + esc(q.words[j]) + ' — ' + L("убрать") + '">' + esc(oWord(q.words[j], j)) + '</button>').join("");
    card = tsCard(L("Составьте предложение из слов."), "", "small");
    body = '<div class="gx-line gz-line' + (q.done && !check ? (q.ok ? " ok" : " bad") : "") + '" lang="en">' + (line || '<span class="gx-ph">' + L("Нажимайте на слова по порядку") + '</span>') + (all ? '<span class="gx-fin">' + esc(q.fin) + '</span>' : "") + '</div>' +
      (q.done ? "" : '<div class="gx-pool gz-pool" lang="en">' + q.order.map(j => q.put.indexOf(j) >= 0 ? "" : '<button type="button" class="gx-w c' + j % 4 + '" data-act="gz-tile" data-j="' + j + '">' + esc(oWord(q.words[j], j)) + '</button>').join("") + '</div>');
    if (!q.done && !check) act = (all ? submit : "") + giveup;
  }
  if (check) act = '<button type="button" class="ts-go" data-act="gz-next" id="gz-nx">' + (last ? L("Закончить проверку") : L("Дальше")) + ' →</button>';
  return { card: card, kb: kb, body: body + (act ? '<div class="btnrow center">' + act + '</div>' : "") };
}
const gzName = s => s.mode === "check" ? "✅ " + L("Проверка") : s.mode === "unit" ? "🔀 Unit " + s.un : s.mode === "mis" || s.mode === "redo" ? "🔁 " + L("Мои ошибки") : "🎯 " + L("Практика");
function gzReady(el) {
  const s = GZS.s, x = s.l ? gzTopic(s.lv, s.l) : null, check = s.mode === "check";
  tsStart(el, { x: "nav-back", sub: s.lv ? esc((LV[s.lv] || {}).n || s.lv) + (s.l ? " · " + esc(s.l) : "") : secName("gram"), title: gzName(s), timer: check ? "" : "gram",
    text: (x ? '<p lang="en"><b>' + esc(x.t) + '</b></p>' : "") + '<p>' + L("Вопросов: {n}").replace("{n}", s.items.length) + '</p>' + (check ? '<p>' + L("Без таймера. Ответы вы увидите в конце.") + '</p>' : "") });
}
function gzRun(el) {
  const s = GZS.s, q = s.items[s.i], n = s.items.filter(x => !x.retry).length, check = s.mode === "check", x = gzTopic(q.it.lv, q.it.l), done = q.done && !check;
  const p = gzQHtml(q), sec = q.opts || q.t === "F" ? TS_SEC.gram : TS_SEC.make, clock = tsClock(s, q, sec);
  el.innerHTML = tsPage({ kb: p.kb, card: p.card, body: p.body, clock: tsLow(p) ? "" : clock, bar: done ? gzBar(q) : "",
    top: tsTop({ x: "gz-quit", pct: Math.round((s.i + (done ? 1 : 0)) * 100 / s.items.length), n: q.retry ? "🔁 " + L("Ещё раз") : Math.min(s.i + 1, n), of: q.retry ? 0 : n, clock: tsLow(p) ? clock : "", pts: check ? null : s.pts || 0 }),
    extra: x && (!s.l || s.mode === "redo") ? '<p class="ts-from"><b>' + esc(x.l) + '</b> <span lang="en">' + esc(x.t) + '</span></p>' : "" });
  tsAfter(el, { run: s, q: q, done: done, sec: sec, late: gzLate, ms: q.ok ? TS_STAY.ok : TS_STAY.bad, next: gzNext });
  if (!q.done && q.t === "W") tsFocus([].slice.call(el.querySelectorAll(".gz-in")).filter(i => !i.value)[0]);
}
function gzDone(el) {
  const s = GZS.s, first = !s.shown, fin = gzFinish(), check = s.mode === "check";
  s.shown = true;
  const qs = s.items.filter(q => !q.retry && s.res[q.id] != null), wrong = qs.filter(q => s.res[q.id] === 0).map(q => q.id);
  if (!fin.answered) { GZS.s = null; if (s.l) GZS.topic = { lv: s.lv, l: s.l }; renderGz(); return; }
  if (first) { if (fin.pct === 100 && fin.total >= 5) confetti(true); else if (fin.pct >= 80) confetti(false); haptic(fin.pct >= 60 ? "success" : "warning"); }
  const grade = fin.pct === 100 ? L("Отлично! Всё верно!") : fin.pct >= 80 ? L("Очень хорошо!") : fin.pct >= 60 ? L("Хорошо! Посмотрите на ошибки.") : L("Повторите правило и попробуйте ещё раз.");
  let h = '<div class="ts-note">';
  if (check && s.l) {
    const after = gzStars(s.lv, s.l);
    h += '<p class="gz-starline">' + gzStarHtml(after) + (after > fin.before ? ' <b>' + L("Новая звезда!") + '</b>' : "") + '</p><p class="gz-note">' + L("★★ — проверка на 80%+, ★★★ — проверка без ошибок.") + '</p>';
  }
  if (fin.fixed) h += '<p class="gz-note">🔁 ' + L("Исправлено ошибок:") + ' <b>' + fin.fixed + '</b></p>';
  if (wrong.length) h += '<p class="gz-note">' + L("Ошибки вернутся для повторения завтра.") + '</p>';
  h += '</div><section class="vz-res gz-res"><div class="gc-head"><h3>' + L("Ваши ответы") + '</h3></div><ol>' + qs.map(q => {
    const ok = s.res[q.id] === 1, mine = gzMine(q), why = gzWhy(q.it);
    return '<li><span class="vz-mark ' + (ok ? "ok" : "bad") + '" role="img" aria-label="' + (ok ? L("Верно!") : L("Неверно.")) + '">' + (ok ? "✓" : "✗") + '</span><div><p lang="en">' + esc(gzRight(q)) + '</p>' +
      (!ok ? '<p class="gz-mine">' + (!mine ? L("Нет ответа") : q.t === "F" ? L("Вы отметили:") + ' <s lang="en">' + esc(mine) + '</s>' : '<s lang="en">' + esc(mine) + '</s>') + '</p>' + (why ? '<p class="gz-why" lang="' + TR + '">💡 ' + esc(why) + '</p>' : "") : "") + '</div></li>';
  }).join("") + '</ol></section>';
  const tops = s.lv ? gzTopics(s.lv).filter(x => gzHas(s.lv, x.l)) : [], ni = tops.findIndex(x => x.l === s.l), nx = check && ni >= 0 ? tops[ni + 1] : null;
  h += '<div class="btnrow center gz-actions">' + (wrong.length ? '<button type="button" class="btn btn-primary" data-act="gz-redo">' + L("Повторить ошибки") + '</button>' : "") +
    (S.from ? '<button type="button" class="btn' + (wrong.length ? "" : " btn-primary") + '" data-act="rd-ret">' + rdRetTxt() + '</button>' : "") +
    (nx && fin.pct >= 80 && !S.from ? '<button type="button" class="btn' + (wrong.length ? "" : " btn-primary") + '" data-act="gz-open" data-lv="' + esc(s.lv) + '" data-l="' + esc(nx.l) + '">' + L("Следующая тема") + ' →</button>' : "") +
    (s.mode !== "redo" ? '<button type="button" class="btn btn-ghost" data-act="gz-again">' + L("Ещё раз") + '</button>' : "") +
    (s.l && !check ? '<button type="button" class="btn btn-ghost" data-act="gz-check">✅ ' + L("Проверка") + '</button>' : "") +
    '<button type="button" class="btn btn-ghost" data-act="gz-back">' + (s.l ? L("К теме") : L("К темам")) + '</button></div>';
  const key = s.mode === "mis" || s.mode === "redo" ? "" : ["gz", s.mode, s.lv, s.l || s.un].join("|");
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
  if (GZS.topic) { gzTopicView(el); return; }
  gzHub(el);
}
function gzAct(a, b) {
  const s = GZS.s, tp = s && s.l ? { lv: s.lv, l: s.l } : GZS.topic;
  if (a === "gz-lv") { GZS.lv = b.dataset.lv; GZS.q = ""; renderGz(); }
  else if (a === "gz-view") { GZS.view = b.dataset.v === "cat" ? "cat" : "book"; renderGz(); }
  else if (a === "gz-open") { GZS.topic = { lv: b.dataset.lv, l: b.dataset.l }; GZS.lv = b.dataset.lv; GZS.s = null; renderGz(); window.scrollTo(0, 0); }
  else if (a === "gz-home") { GZS.topic = null; GZS.s = null; renderGz(); window.scrollTo(0, 0); }
  else if (a === "gz-practice" || a === "gz-check") { if (!tp || !gzStart(a === "gz-check" ? "check" : "practice", tp)) toast(L("Для этой темы пока нет вопросов."), 3500); }
  else if (a === "gz-unit") { GZS.topic = null; gzStart("unit", { lv: GZS.lv, un: parseInt(b.dataset.un, 10) || 0 }); }
  else if (a === "gz-mis") { if (!gzStart("mis", b.dataset.l ? { lv: b.dataset.lv, l: b.dataset.l } : {})) toast(L("Сейчас повторять нечего."), 3500); }
  else if (a === "gz-pick" || a === "gz-tap") gzChoose(parseInt(b.dataset.i, 10));
  else if (a === "gz-tile") gzTile(parseInt(b.dataset.j, 10));
  else if (a === "gz-untile") gzUntile(parseInt(b.dataset.p, 10));
  else if (a === "gz-submit") gzSubmit();
  else if (a === "gz-giveup") gzGiveUp();
  else if (a === "gz-next") gzNext();
  else if (a === "gz-quit") gzQuit();
  else if (a === "gz-again" && s) { GZS.s = null; if (!gzStart(s.mode, s.args)) renderGz(); }
  else if (a === "gz-redo" && s) { const ids = s.items.filter(q => !q.retry && s.res[q.id] === 0).map(q => q.id); GZS.s = null; if (!gzStart("redo", { lv: s.lv, l: s.l, un: s.un, ids: ids })) renderGz(); }
  else if (a === "gz-back") { GZS.s = null; if (s && s.l) GZS.topic = { lv: s.lv, l: s.l }; renderGz(); window.scrollTo(0, 0); }
  else if (a === "gz-book" && GZS.topic) gxOpen(GZS.topic.lv, GZS.topic.l);
  else if (a === "gz-pdf" && GZS.topic) gzPdf(GZS.topic.lv, GZS.topic.l);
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
