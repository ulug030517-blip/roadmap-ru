/* Roadmap Dictionary, part 7 of 10: the Practice tab: word exercises (docs/VOCABULARY-ZONE.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- Vocabulary Zone: every word, many exercise formats ----------
   One engine for all exercises. A "format" is a way to practise ONE word; which formats a word can use depends on its
   data (definition, example, translation, audio, a book collocation), and which one it gets depends on how well the
   student knows it (memory box 0–5: Code.gs → playWords, plus a local copy until the server has the result).
   Events: type "practice" → Activity row "Practice" (Code.gs → playEvent). The server decides XP; here we only estimate.
   Formats: t word→translation · m word→definition · p pairs (word↔translation) · g definition→word · c sentence gap (choose)
            o collocation verb · u unscramble · r recall from definition (typed) · l listen & type · s sentence gap (typed) */
const VZ_FMT = "mtgcoulrsp";          // bit order of the format mask: keep in sync with FMT in Code.gs
const VZ_PROD = "ulrs";               // production: the student types or builds the word (keep in sync with FMT_PROD)
const VZ_PMASK = VZ_PROD.split("").reduce((m, f) => m | (1 << VZ_FMT.indexOf(f)), 0);
const VZ_DIFF = { t: 1, m: 1, p: 1, g: 2, c: 2, o: 2, u: 3, r: 4, l: 4, s: 5 };
const VZ_XP = { recog: 1, prod: 2, cap: 60, review: 10 };   // same as XP.pracRecog/pracProd/pracCap/review in Code.gs
const SRS_D = [0, 1, 2, 4, 7, 14];                            // same as SRS_DAYS in Code.gs
const VZ_MODES = {
  review: { f: "mtgcoulrs", n: 12 }, mix: { f: "mtgcoulrs", n: 10 }, recall: { f: "gr", n: 10 }, context: { f: "cos", n: 10 },
  puzzle: { f: "up", n: 10 }, listen: { f: "ls", n: 10 }, speed30: { f: "tg", sec: 30 }, speed60: { f: "tg", sec: 60 }
};
const VZ_ST = [["new", "Новые"], ["learn", "Изучаю"], ["rev", "На повтор"], ["fam", "Знакомые"], ["mast", "Освоено"]];
const K_WS = "rmr-ws-v1", K_PX = "rmr-px-v1", K_SPD = "rmr-speed-v1";
let WSL = lsGet(K_WS, {}); if (!WSL || typeof WSL !== "object") WSL = {};     // local word state: id → [box, mask, day, time]
const VZS = { src: null, map: {}, timer: 0, tok: 0 };
function dayAdd(k, n) { const p = k.split("-"); return dkey(new Date(+p[0], +p[1] - 1, +p[2] + n)); }
function wsBase() {
  const s = GM.data && GM.data.words ? String(GM.data.words.s || "") : "";
  if (VZS.src !== s) {
    VZS.src = s; VZS.map = {};
    s.split(" ").forEach(x => {
      const p = x.split(".");
      if (p.length === 4 && p[3].length === 8) VZS.map[p[0]] = [Math.min(5, +p[1] || 0), parseInt(p[2], 36) || 0, p[3].slice(0, 4) + "-" + p[3].slice(4, 6) + "-" + p[3].slice(6)];
    });
  }
  return VZS.map;
}
/** local results are kept until the server surely has them: the queue is sent and the profile was reloaded later */
function wsPrune() {
  if (!GM.data || Q.length) return;
  let ch = false;
  Object.keys(WSL).forEach(id => { if (!(WSL[id][3] > GM.at - 5000)) { delete WSL[id]; ch = true; } });
  if (ch) lsSet(K_WS, WSL);
}
const ws = id => WSL[id] || wsBase()[id] || null;
/** the same rule as Code.gs → playWords: right on a new day = one box up, a mistake = box 0 */
function wsApply(ok, bad, fmt) {
  const day = dkey(), at = Date.now();
  bad.forEach(id => { const w = ws(id); WSL[id] = [0, w ? w[1] : 0, day, at]; });
  ok.forEach(id => {
    const w = ws(id), m = (w ? w[1] : 0) | (fmt[id] ? 1 << VZ_FMT.indexOf(fmt[id]) : 0);
    if (!w) { WSL[id] = [1, m, day, at]; return; }
    let b = w[0];
    if (w[2] === day) { if (!b) b = 1; } else b = Math.min(5, b + 1);
    WSL[id] = [b, m, day, at];
  });
  lsSet(K_WS, WSL);
}
const wDue = id => { const w = ws(id); return !!w && dayAdd(w[2], SRS_D[w[0]] || 0) <= dkey(); };
/** learning status of a word (not game progress): new, learning, needs revision, familiar, mastered */
function wStatus(id) {
  const w = ws(id); if (!w) return "new";
  if (w[0] >= 4 && (w[1] & VZ_PMASK)) return "mast";
  if (w[0] >= 3) return "fam";
  if (!w[0] || wDue(id)) return "rev";
  return "learn";
}
const stName = k => L((VZ_ST.filter(x => x[0] === k)[0] || ["", k])[1]);

/* ---- what each word can be used for ---- */
const VZ_PH = /\b(sth|smth|sb|smb|someone|something|somebody|etc)\b|[\/()…]|\.\.\./i;
const VZ_STOP = { the: 1, and: 1, for: 1, your: 1, you: 1, with: 1, from: 1, into: 1, out: 1, off: 1 };
/** finds the word (or a regular form of it) in its example sentence → { pre, ans, post } */
function gapOf(ex, hw) {
  const tk = hw.toLowerCase().split(/\s+/).filter(t => t && !/^(a|an|the|your|yourself|one's|my|his|her|their|our)$/.test(t));
  if (!tk.length || tk.length > 4) return null;
  const form = t => {
    const a = [escRe(t) + "(?:s|es|d|ed|ing|er|est|'s)?"];
    if (/[^e]e$/.test(t) && t.length > 2) a.push(escRe(t.slice(0, -1)) + "ing");
    if (/[^aeiou]y$/.test(t)) a.push(escRe(t.slice(0, -1)) + "(?:ies|ied|ier|iest)");
    if (/^[^aeiou]*[aeiou][bdgmnprt]$/.test(t)) a.push(escRe(t + t.slice(-1)) + "(?:ed|ing|er|est)");
    return "(?:" + a.join("|") + ")";
  };
  let m = null;
  try { m = new RegExp("(^|[^A-Za-z'])(" + tk.map(form).join("(?:\\s+[A-Za-z']+){0,2}\\s+") + ")(?![A-Za-z])", "i").exec(ex); } catch (e) { return null; }
  if (!m) return null;
  const at = m.index + m[1].length;
  return { pre: ex.slice(0, at), ans: m[2], post: ex.slice(at + m[2].length) };
}
/* collocations: only "verb + noun" entries of the book list, only with distractor verbs that are clearly wrong */
const CO_DIS = { go: ["play", "make", "have", "do"], play: ["do", "go", "ride", "make"], do: ["make", "play", "go", "have"], make: ["do", "play", "go"],
  have: ["make", "play", "go", "do"], take: ["make", "go", "play", "do"], keep: ["make", "do", "have"] };
const CO_RULE = {
  go: "go + -ing for activities (go swimming), and go home, go online.",
  play: "play + games, sports with a ball and musical instruments (play chess, play the guitar).",
  do: "do + tasks, housework, homework and exercise (do yoga, do the washing).",
  make: "make + something you create or arrange (make a cake, make friends, make an appointment).",
  have: "have + meals, drinks, illnesses and experiences (have lunch, have a headache, have fun).",
  take: "take + transport, photos, exams, medicine and breaks (take a taxi, take a break).",
  keep: "keep = continue or stay (keep fit, keep in touch)."
};
/* "verb|rest" pairs that are also natural English, so they must never be offered as wrong answers */
const CO_BLOCK = {};
("make|breakfast make|lunch make|dinner make|a coffee make|coffee make|tea make|a meal make|fun make|children make|a picnic make|time off make|a picture " +
 "make|pictures make|medicine make|activities make|a barbecue make|clear goals make|a dinner party make|a game make|games make|a video game make|video games " +
 "make|board games make|the guitar make|the piano make|the violin make|a musical instrument make|music do|the beds do|a short film do|a film do|pizza do|a meal " +
 "do|some food do|a cake do|bread do|lunch do|dinner do|breakfast do|an exam do|exams do|photos do|a picture do|notes do|sport do|some sport do|a coffee " +
 "go|exercise go|gardening go|yoga play|online play|sport play|some sport play|games online have|homework have|my homework have|the housework have|the laundry " +
 "have|the washing have|exercise have|a game have|games have|the guitar have|the piano have|a course have|exams have|an exam have|medicine have|a break " +
 "have|a picture have|photos have|time off have|sport have|activities have|yoga do|medicine make|a good job make|the job make|a meeting").split(/ (?=[a-z]+\|)/).forEach(k => { CO_BLOCK[k] = 1; });
let COX = null;
function coIndex() {      // rest → verbs used with it anywhere in the book list
  if (COX) return COX;
  COX = {};
  W.forEach(x => {
    const m = /^([a-z]+(?:\/[a-z]+)*) (.+)$/i.exec(String(x.e[4]).trim()); if (!m) return;
    const r = m[2].toLowerCase();
    m[1].toLowerCase().split("/").forEach(v => { (COX[r] = COX[r] || {})[v] = 1; });
  });
  return COX;
}
function collOf(it) {
  const e = it.e;
  if (String(e[5]).trim() !== "v phr") return null;
  const m = /^(go|play|do|make|have|take|keep) (.+)$/i.exec(String(e[4]).trim()); if (!m) return null;
  const v = m[1].toLowerCase(), rest = m[2], r = rest.toLowerCase();
  if (/[…(]|\.\.\.|\b(sth|sb|smb|something|someone|somebody|etc)\b/.test(r) || r.split(" ").length > 3) return null;
  if (v === "keep" ? !/^(fit|in touch)$/.test(r)
    : /^(with|to|in|into|on|off|out|up|down|back|over|for|at|by|from|of|about|around|away|well|badly|better|worse|again|together|nothing|somewhere|more|less|abroad|too|without|unnoticed)\b/.test(r)) return null;
  const food = /\b(breakfast|lunch|dinner|meals?|food|coffee|tea|cake|pizza|bread|biscuits)\b/.test(r);    // "do lunch", "have a cake", "make tea" are all natural
  const used = coIndex()[r] || {};
  const dis = CO_DIS[v].filter(d => !used[d] && !CO_BLOCK[d + "|" + r] && !(d === "do" && /ing$/.test(r)) && !(food && /^(do|make|have)$/.test(d))).slice(0, 3);
  return dis.length < 3 ? null : { v: v, rest: rest, opts: dis.concat(v) };
}
/** cached facts about a word: which formats it supports ("f") and the data they need */
function vzInfo(it) {
  if (it.vz) return it.vz;
  const e = it.e, hw = String(e[4]).trim(), plain = !VZ_PH.test(hw), simple = plain && /^[a-z' -]+$/i.test(hw) && hw.split(/\s+/).length <= 3;
  const def = String(e[8] || "").toLowerCase();
  const give = !!def && hw.toLowerCase().split(/[\s-]+/).filter(t => t.length > 2 && !VZ_STOP[t]).some(t => new RegExp("\\b" + escRe(t.slice(0, 5))).test(def));
  const letters = hw.replace(/[^a-z]/gi, "").length;
  const v = { plain: plain, gap: plain && e[9] ? gapOf(String(e[9]), hw) : null, coll: collOf(it) };
  let f = "";
  if (e[7]) f += "tp";
  if (e[8]) f += "m";
  if (e[8] && !give) f += "g";
  if (v.gap) f += "cs";
  if (v.coll && wAll()) f += "o";              // its wrong verbs are checked against every level
  if (simple && letters >= 3 && letters <= 14) f += "u";
  if (simple && e[8] && !give) f += "r";
  if (simple && canSpeak && e[7]) f += "l";
  v.f = f;
  return (it.vz = v);
}
const vzFits = (it, fs) => vzInfo(it).f.split("").some(f => fs.indexOf(f) >= 0);

/* ---- answers ---- */
const tn = s => String(s || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/-/g, " ").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
/** 2 = right, 1 = right with a small slip (the student is told), 0 = wrong */
function typedGrade(it, q, txt) {
  const t = tn(txt); if (!t) return 0;
  const hw = tn(it.e[4]), all = [hw, hw.replace(/^(a|an|the|to) /, "")];
  if (q.f === "s") { const g = tn(vzInfo(it).gap.ans); if (t === g || t.replace(/^(a|an|the) /, "") === g) return 2; return all.indexOf(t) >= 0 ? 1 : 0; }
  if (all.indexOf(t) >= 0) return 2;
  return q.f === "r" && all.some(x => x.length >= 5 && lev(t, x) === 1) ? 1 : 0;
}
/** 3 distractors + the word, distinct by what is shown; distractors never share a meaning with the word */
function vzOpts(it, show, mode) {
  const used = {}; used[show(it)] = 1;
  const myLv = (LV[it.e[1]] || ALL_LEVELS[0]).i, myPos = posBase(it.e[5]), mine = show(it);
  const mean = {}; toks(it.e[7]).forEach(t => { mean[t] = 1; });
  const cands = [];
  W.forEach(x => {
    if (x === it || x.h === it.h) return;
    const k = show(x); if (!k || used[k]) return;
    if ((LV[x.e[1]] || ALL_LEVELS[0]).i > myLv + 1) return;
    if (it.e[7] && toks(x.e[7]).some(t => mean[t])) return;
    let s = 0;
    if (posBase(x.e[5]) === myPos) s += mode === "c" ? 7 : 4;
    if (x.e[1] === it.e[1]) { s += 2; if (x.e[2] === it.e[2]) { s += 3; if (x.e[3] === it.e[3]) s += mode === "c" ? -4 : 2.5; } }
    s += lookAlike(mine, k) * (mode === "m" ? 0.25 : 1);
    cands.push([s + Math.random() * 2.5, x, k]);
  });
  cands.sort((a, b) => b[0] - a[0]);
  const top = shuffle(cands.slice(0, 7)), picks = [];
  [top, cands].forEach(list => { for (let i = 0; i < list.length && picks.length < 3; i++) { if (used[list[i][2]]) continue; used[list[i][2]] = 1; picks.push(list[i][1].e[0]); } });
  return shuffle(picks.concat([it.e[0]]));
}
const SHOW = {
  t: x => x.e[7] ? norm(x.e[7]) : "",
  m: x => x.e[8] ? String(x.e[8]).toLowerCase() : "",
  g: x => vzInfo(x).plain ? x.h : "",
  c: x => vzInfo(x).plain ? x.h : ""
};

/* ---- building a session ---- */
const ST_RANK = { rev: 0, learn: 1, new: 2, fam: 3, mast: 4 };
function reviewIds() {
  const set = {};
  dueIds().forEach(id => { set[id] = 1; });
  Object.keys(wsBase()).concat(Object.keys(WSL)).forEach(id => { if (byId[id] && wDue(id)) set[id] = 1; });
  return Object.keys(set).filter(id => byId[id] && (ws(id) ? wDue(id) : true));
}
function vzWords(mode, ids, M) {
  let pool;
  if (ids) pool = ids.map(id => byId[id]).filter(Boolean);
  else if (mode === "review") {
    pool = reviewIds().map(id => byId[id]);
    pool.sort((a, b) => { const x = ws(a.e[0]) || [0, 0, ""], y = ws(b.e[0]) || [0, 0, ""]; return x[0] - y[0] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0); });
    return pool.filter(it => vzFits(it, M.f)).slice(0, M.n);
  } else pool = setItems();
  pool = pool.filter(it => vzFits(it, M.f));
  const b = [[], [], [], [], []];
  shuffle(pool.slice()).forEach(it => b[ST_RANK[wStatus(it.e[0])]].push(it));
  const td = dkey(), seen = it => { const w = ws(it.e[0]); return w && w[2] === td ? 1 : 0; };     // words not practised today first
  b.forEach(x => x.sort((p, q) => seen(p) - seen(q)));
  return shuffle([].concat(b[0], b[1], b[2], b[3], b[4]).slice(0, ids ? 20 : M.n));
}
/** picks a format close to what the word needs: new → recognition, well known → typed recall; never the same twice in a row */
function vzChoose(it, allow, prev, easy) {
  const fs = vzInfo(it).f.split("").filter(f => allow.indexOf(f) >= 0 && f !== "p");
  if (!fs.length) return "";
  const w = ws(it.e[0]);
  let target = !w ? 1 : !w[0] ? 1.5 : Math.min(5, w[0] + 1);
  if (easy) target = 1;
  if (it.e[1] === "A1") target = Math.min(target, 4);           // no typed sentence gaps for beginners
  let best = "", bs = 1e9;
  fs.forEach(f => { const s = Math.abs(VZ_DIFF[f] - target) + (f === prev ? 1.2 : 0) + Math.random() * 0.9; if (s < bs) { bs = s; best = f; } });
  return best;
}
function vzItem(it, f, extra) {
  const q = Object.assign({ id: it.e[0], f: f, pick: -1, done: false, ok: 0, hints: 0, typed: "" }, extra || {});
  if (f === "t" || f === "m" || f === "g" || f === "c") q.opts = vzOpts(it, SHOW[f], f);
  else if (f === "o") q.opts = shuffle(vzInfo(it).coll.opts.slice());
  else if (f === "u") {
    const letters = String(it.e[4]).toLowerCase().replace(/[^a-z]/g, "").split("");
    let mix = letters.map((c, i) => i);
    for (let k = 0; k < 8; k++) { shuffle(mix); if (mix.some((x, i) => letters[x] !== letters[i])) break; }
    q.tiles = mix.map(i => letters[i]); q.put = [];
  }
  return q;
}
function pairsItem(list) {
  return { f: "p", ids: list.map(it => it.e[0]), left: shuffle(list.map(it => it.e[0])), right: shuffle(list.map(it => it.e[0])), sel: "", got: {}, miss: {}, bad: "", done: false };
}
/** ids: only these words; set: the level / unit / lesson they come from, for the teacher's sheet (road map lessons) */
function vzStart(mode, ids, set) {
  const M = VZ_MODES[mode]; if (!M) return false;
  vzStop();
  if (M.sec) return spStart(mode);
  const words = vzWords(mode, ids, M);
  if (!words.length) return false;
  const items = [], before = {};
  words.forEach(it => { before[it.e[0]] = wStatus(it.e[0]); });
  if (mode === "puzzle") {
    const u = [], p = [], seen = {};
    words.forEach(it => {
      if (vzInfo(it).f.indexOf("u") >= 0 && u.length < 5) u.push(it);
      else if (it.e[7] && !seen[norm(it.e[7])]) { seen[norm(it.e[7])] = 1; p.push(it); }
    });
    if (p.length >= 3) items.push(pairsItem(p.slice(0, 5)));
    if (p.length >= 8) items.push(pairsItem(p.slice(5, 10)));
    u.forEach(it => items.push(vzItem(it, "u")));
  } else {
    let prev = "";
    words.forEach(it => {
      const f = vzChoose(it, M.f, prev); if (!f) return;
      prev = f;
      items.push(vzItem(it, f, { intro: (mode === "mix" || mode === "review" || !!ids) && before[it.e[0]] === "new" }));
    });
  }
  if (!items.length) return false;
  S.vz = { mode: mode, ids: ids || null, items: items, i: 0, t0: Date.now(), phase: "run", res: {}, fmt: {}, before: before, retried: {}, logged: false,
    set: set ? set : ids ? { lv: "", un: "", les: "" } : mode === "review" ? { lv: "", un: "", les: "" } : { lv: S.lv, un: S.un || "", les: S.les } };
  S.hw = null; S.boss = null;
  if (S.tab !== "zone") setTab("zone"); else { renderFilters(); renderZone(); }
  window.scrollTo(0, 0);
  return true;
}
function vzStop() { clearInterval(VZS.timer); VZS.timer = 0; VZS.tok++; }

/* ---- answering ---- */
function vzCur() { const v = S.vz; return v && v.phase === "run" ? v.items[v.i] : null; }
/** grade = 2 right, 1 right with a slip, 0 wrong; hinted typed answers count as neither right nor wrong for memory */
function vzGrade(q, grade) {
  const v = S.vz;
  q.done = true; q.ok = grade;
  const right = grade > 0;
  if (!q.retry && v.res[q.id] == null) {
    if (right && q.hints >= 2) v.res[q.id] = -1;
    else { v.res[q.id] = right ? 1 : 0; if (right) v.fmt[q.id] = q.f; }
  }
  if (right) addPoints(1);
  fxAnswer(right, $("#v-zone"));     // effects run after the caller's render
  haptic(right ? "success" : "error");
  try { if (inTG && TG.HapticFeedback) TG.HapticFeedback.notificationOccurred(right ? "success" : "error"); } catch (e) {}
  if (!right && !q.retry && !v.speed && !v.retried[q.id]) {        // a missed word comes back once at the end, in an easy format
    v.retried[q.id] = 1;
    const it = byId[q.id], f = vzChoose(it, "tmgc", q.f, true) || "t";
    v.items.push(vzItem(it, f, { retry: true }));
  }
  if (v.speed) { const tok = VZS.tok; setTimeout(() => { if (VZS.tok === tok && S.vz === v && v.phase === "run") vzNext(); }, right ? 450 : 1300); }
}
function vzPick(i) {
  const q = vzCur(); if (!q || q.done || !q.opts || q.intro) return;
  q.pick = i;
  vzGrade(q, (q.f === "o" ? q.opts[i] === vzInfo(byId[q.id]).coll.v : q.opts[i] === q.id) ? 2 : 0);
  renderZone();
}
function vzCheck() {
  const q = vzCur(); if (!q || q.done || q.intro) return;
  const inp = $("#vz-in"); if (inp) q.typed = inp.value;
  if (!tn(q.typed)) { if (inp) inp.focus(); return; }
  vzGrade(q, typedGrade(byId[q.id], q, q.typed));
  renderZone();
}
function vzGiveUp() { const q = vzCur(); if (!q || q.done) return; vzGrade(q, 0); renderZone(); }
function vzTile(k) {
  const q = vzCur(); if (!q || q.done || q.f !== "u" || q.put.indexOf(k) >= 0) return;
  q.put.push(k); haptic("light");
  if (q.put.length === q.tiles.length) {
    const want = String(byId[q.id].e[4]).toLowerCase().replace(/[^a-z]/g, "");
    vzGrade(q, q.put.map(i => q.tiles[i]).join("") === want ? 2 : 0);
  }
  renderZone();
}
function vzUntile(p) { const q = vzCur(); if (!q || q.done || q.f !== "u") return; q.put.splice(p, q.put.length - p); renderZone(); }
function vzPair(side, id) {
  const q = vzCur(), v = S.vz; if (!q || q.f !== "p" || q.done || q.got[id]) return;
  if (side === "l") { q.sel = q.sel === id ? "" : id; q.bad = ""; renderZone(); return; }
  if (!q.sel) return;
  if (q.sel === id) {
    q.got[id] = 1; q.sel = ""; q.bad = ""; addPoints(1); haptic("light");
    if (v.res[id] == null) { v.res[id] = q.miss[id] ? 0 : 1; if (!q.miss[id]) v.fmt[id] = "p"; }
    if (Object.keys(q.got).length === q.ids.length) { q.done = true; haptic("success"); }
  } else {
    q.miss[q.sel] = 1; q.bad = id; haptic("error");
    try { if (inTG && TG.HapticFeedback) TG.HapticFeedback.notificationOccurred("error"); } catch (e) {}
  }
  renderZone();
}
function vzNext() {
  const v = S.vz; if (!v || v.phase !== "run") return;
  if (v.speed) { spNext(); renderZone(); return; }
  if (v.i + 1 < v.items.length) v.i++; else v.phase = "done";
  renderZone(); window.scrollTo(0, 0);
}
function vzQuit() { const v = S.vz; if (!v) return; vzStop(); v.phase = "done"; renderZone(); window.scrollTo(0, 0); }

/* ---- speed challenge: as many quick choices as possible in 30 or 60 seconds ---- */
function spStart(mode) {
  const M = VZ_MODES[mode];
  let pool = setItems().filter(it => vzFits(it, "tg"));
  if (pool.length < 4) return false;
  pool = shuffle(pool.slice()).sort((a, b) => ST_RANK[wStatus(a.e[0])] - ST_RANK[wStatus(b.e[0])]).slice(0, 80).map(it => it.e[0]);
  S.vz = { mode: mode, speed: true, sec: M.sec, end: Date.now() + M.sec * 1000, pool: shuffle(pool), pi: 0, items: [], i: -1, t0: Date.now(), phase: "run",
    res: {}, fmt: {}, before: {}, retried: {}, logged: false, right: 0, answered: 0, set: { lv: S.lv, un: S.un || "", les: S.les } };
  spNext();
  S.hw = null; S.boss = null;
  if (S.tab !== "zone") setTab("zone"); else { renderFilters(); renderZone(); }
  const tok = VZS.tok;
  VZS.timer = setInterval(() => {
    const v = S.vz;
    if (VZS.tok !== tok || !v || !v.speed || v.phase !== "run") { clearInterval(VZS.timer); return; }
    const left = Math.max(0, v.end - Date.now()), bar = $("#vz-time");
    if (bar) { bar.style.width = (left * 100 / (v.sec * 1000)) + "%"; const t = $("#vz-sec"); if (t) t.textContent = Math.ceil(left / 1000); }
    if (!left) { vzStop(); v.phase = "done"; renderZone(); }
  }, 200);
  return true;
}
function spNext() {
  const v = S.vz, prev = v.items[v.i];
  if (prev && prev.done) { v.answered++; if (prev.ok) v.right++; }
  const id = v.pool[v.pi++ % v.pool.length], it = byId[id];
  if (v.before[id] == null) v.before[id] = wStatus(id);
  const f = vzInfo(it).f.indexOf("g") >= 0 && Math.random() < 0.5 ? "g" : "t";
  v.items.push(vzItem(it, f, { retry: v.res[id] != null })); v.i = v.items.length - 1;
}

/* ---- finishing: local memory, event for the server, XP estimate ---- */
/** XP estimate for words answered right, with the server's rules (Code.gs → playEvent "practice"): each word once a day, at most VZ_XP.cap a day */
function pxAdd(ok, fmt, review) {
  let px = lsGet(K_PX, {}); const day = dkey();
  if (!px || px.day !== day) px = { day: day, ids: {}, xp: 0, rv: 0 };
  let n = 0;
  ok.forEach(id => {
    if (px.ids[id]) return; px.ids[id] = 1;
    const g = Math.min(VZ_PROD.indexOf(fmt[id]) >= 0 ? VZ_XP.prod : VZ_XP.recog, VZ_XP.cap - px.xp);
    if (g > 0) { px.xp += g; n += g; }
  });
  if (review && !px.rv) { px.rv = 1; n += VZ_XP.review; }
  lsSet(K_PX, px);
  return n;
}
function vzFinish() {
  const v = S.vz; if (!v || v.logged) return null;
  v.logged = true;
  if (v.speed) { const q = v.items[v.i]; if (q && q.done) { v.answered++; if (q.ok) v.right++; } }
  const ids = Object.keys(v.res), ok = ids.filter(id => v.res[id] === 1), bad = ids.filter(id => v.res[id] === 0);
  const answered = v.speed ? v.answered : ids.length, correct = v.speed ? v.right : ok.length;
  if (!answered) return { n: 0, ok: ok, bad: bad };
  wsApply(ok, bad, v.fmt);
  const total = v.speed ? answered : Object.keys(v.before).length || answered;
  const pct = total ? Math.round(correct * 100 / total) : 0;
  logEvent({ type: "practice", level: v.set.lv, unit: v.set.un, lesson: v.set.les, dir: v.mode, total: total, answered: answered, correct: correct, pct: pct,
    seconds: Math.round((Date.now() - v.t0) / 1000), hw: "", review: v.mode === "review" ? 1 : 0,
    wrong: bad.map(id => byId[id] && byId[id].e[4]).filter(Boolean), ok: ok, bad: bad, fmt: ok.map(id => id + ":" + v.fmt[id]) });
  if (v.mode === "review") ids.forEach(id => { RV_DONE[id] = 1; });
  const n = pxAdd(ok.slice(0, correct), v.fmt, v.mode === "review" && answered >= 10);
  if (n > 0) xpPop(n);
  let best = false;
  if (v.speed) {
    const sp = lsGet(K_SPD, {}), old = Math.max(sp[v.sec] || 0, spServerBest(v.sec));
    if (correct > old) { sp[v.sec] = correct; lsSet(K_SPD, sp); best = old > 0; }
  }
  return { n: n, ok: ok, bad: bad, pct: pct, total: total, correct: correct, best: best };
}
const spServerBest = sec => Number((GM.data && GM.data.stats && GM.data.stats.speed && GM.data.stats.speed[sec]) || 0);
const spBest = sec => Math.max(Number(lsGet(K_SPD, {})[sec] || 0), spServerBest(sec));

/* ---- rendering ---- */
function stChip(k) { return '<span class="st st-' + k + '">' + esc(stName(k)) + '</span>'; }
function wordPanel(it, extra) {
  const e = it.e;
  return '<div class="vz-word"><div class="hw-line"><b lang="en">' + esc(e[4]) + '</b>' + (e[5] ? '<span class="pos">' + esc(e[5]) + '</span>' : "") +
    (e[6] ? '<span class="ipa">' + esc(e[6]) + '</span>' : "") + sayBtn(e[0], "say") + '</div>' +
    (e[7] ? '<p class="uz" lang="' + TR + '">' + esc(e[7]) + '</p>' : "") + (e[8] ? '<p class="def" lang="en">' + esc(e[8]) + '</p>' : "") +
    (e[9] ? '<p class="ex" lang="en">' + hl(e[9], e[4]) + '</p>' : "") + (extra || "") + '</div>';
}
const blank = '<span class="vz-blank">_____</span>';
function optsHtml(q, label) {
  const it = byId[q.id], co = q.f === "o" ? vzInfo(it).coll : null;
  return '<div class="opts">' + q.opts.map((o, i) => {
    const x = co ? null : byId[o], right = co ? o === co.v : o === q.id;
    const txt = co ? o : q.f === "t" ? x.e[7] : q.f === "m" ? x.e[8] : x.e[4];
    let cls = "";
    if (q.done) cls = right ? " correct" : (i === q.pick ? " wrong" : " dim");
    return '<button type="button" class="opt' + cls + '" data-act="vz-pick" data-i="' + i + '"' + (q.done ? " disabled" : "") + '><span class="optk">' + "ABCD"[i] + '</span><span lang="' + (q.f === "t" ? TR : "en") + '">' + esc(txt) + '</span></button>';
  }).join("") + '</div>';
}
function typeBox(q, ph) {
  const it = byId[q.id];
  let h = '<div class="vz-type"><input id="vz-in" class="vz-in' + (q.done ? (q.ok ? " ok" : " bad") : "") + '" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + esc(ph) + '" value="' + esc(q.typed) + '"' + (q.done ? " disabled" : "") + '>';
  if (!q.done) h += '<button type="button" class="btn btn-primary" data-act="vz-check">' + L("Проверить") + '</button>';
  h += '</div>';
  if (!q.done) h += '<div class="btnrow center">' + (q.f === "r" && q.hints < 3 ? '<button type="button" class="btn btn-small" data-act="vz-hint">💡 ' + L("Подсказка") + '</button>' : "") +
    '<button type="button" class="btn btn-small btn-ghost" data-act="vz-giveup">' + L("Не знаю") + '</button></div>';
  return h;
}
function feedbackHtml(q) {
  const it = byId[q.id], v = S.vz;
  if (!q.done || v.speed) return q.done ? '<p class="fb ' + (q.ok ? "ok" : "bad") + '" role="status">' + (q.ok ? L("Верно!") : L("Правильный ответ: ") + '<span lang="en">' + esc(q.f === "t" ? it.e[7] : it.e[4]) + '</span>') + '</p>' : "";
  let msg;
  if (q.ok === 2) msg = q.hints >= 2 ? L("Верно, но с подсказками — это слово повторим ещё.") : L("Верно!");
  else if (q.ok === 1) msg = q.f === "s" ? L("Почти! В этом предложении нужна форма:") + ' <b lang="en">' + esc(vzInfo(it).gap.ans) + '</b>' : L("Почти! Проверьте написание:") + ' <b lang="en">' + esc(it.e[4]) + '</b>';
  else msg = L("Правильный ответ: ") + '<b lang="en">' + esc(q.f === "o" ? vzInfo(it).coll.v + " " + vzInfo(it).coll.rest : q.f === "s" ? vzInfo(it).gap.ans : q.f === "t" ? it.e[7] : it.e[4]) + '</b>';
  const rule = q.f === "o" ? '<p class="vz-rule" lang="en">💡 ' + esc(CO_RULE[vzInfo(it).coll.v]) + '</p>' : "";
  const last = v.i + 1 >= v.items.length;
  return '<p class="fb ' + (q.ok ? "ok" : "bad") + '" role="status">' + msg + '</p>' + wordPanel(it, rule) +
    '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="vz-next">' + (last ? L("Посмотреть результат") : L("Дальше")) + '</button></div>';
}
function qHtml(q) {
  const it = byId[q.id], e = it ? it.e : null, l = e ? (LV[e[1]] || ALL_LEVELS[0]) : ALL_LEVELS[0];
  const card = (inner, cls) => '<div class="qz-card vz-card' + (cls ? " " + cls : "") + '" style="--c:var(' + l.c + ')">' + inner + '</div>';
  const ask = t => '<p class="qz-ask">' + t + '</p>';
  if (q.f === "p") {
    let h = ask(L("Найдите пары: слово и перевод")) + '<div class="vz-pairs"><div>';
    h += q.left.map(id => '<button type="button" class="vz-pc' + (q.got[id] ? " got" : q.sel === id ? " sel" : "") + '" data-act="vz-pl" data-id="' + id + '"' + (q.got[id] ? " disabled" : "") + ' lang="en">' + esc(byId[id].e[4]) + '</button>').join("");
    h += '</div><div>' + q.right.map(id => '<button type="button" class="vz-pc' + (q.got[id] ? " got" : q.bad === id ? " bad" : "") + '" data-act="vz-pr" data-id="' + id + '"' + (q.got[id] ? " disabled" : "") + ' lang="' + TR + '">' + esc(byId[id].e[7]) + '</button>').join("") + '</div></div>';
    if (q.done) {
      const miss = Object.keys(q.miss).length;
      h += '<p class="fb ' + (miss ? "bad" : "ok") + '" role="status">' + (miss ? L("Готово! Ошибок: ") + miss : L("Все пары без ошибок!")) + '</p>' +
        '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="vz-next">' + (S.vz.i + 1 >= S.vz.items.length ? L("Посмотреть результат") : L("Дальше")) + '</button></div>';
    }
    return h;
  }
  if (q.intro) {
    return '<p class="vz-new">✨ ' + L("Новое слово") + '</p>' + wordPanel(it) +
      '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="vz-intro">' + L("Понятно, проверить себя") + '</button></div>';
  }
  const meta = [e[5], e[6]].filter(Boolean).map(esc).join("&nbsp;&nbsp;");
  let h = "";
  if (q.f === "t" || q.f === "m") {
    h = card('<p class="qz-word" lang="en">' + esc(e[4]) + '</p>' + (meta ? '<p class="qz-sub">' + meta + '</p>' : "") + sayBtn(e[0], "btn btn-round")) +
      ask(q.f === "t" ? L("Выберите перевод:") : L("Выберите значение слова:")) + optsHtml(q);
  } else if (q.f === "g") {
    h = card('<p class="vz-def" lang="en">' + esc(e[8]) + '</p>' + (e[5] ? '<p class="qz-sub">' + esc(e[5]) + '</p>' : "")) + ask(L("Какое слово подходит к определению?")) + optsHtml(q);
  } else if (q.f === "c") {
    const g = vzInfo(it).gap;
    // the meaning is shown as a clue: without it several options could fit the sentence ("The film was ___": boring / exciting)
    h = card('<p class="vz-sent" lang="en">' + esc(g.pre) + (q.done ? '<b>' + esc(g.ans) + '</b>' : blank) + esc(g.post) + '</p>' +
      (e[7] ? '<p class="qz-sub" lang="' + TR + '">' + esc(e[7]) + '</p>' : e[8] ? '<p class="qz-sub" lang="en">' + esc(e[8]) + '</p>' : "")) + ask(L("Какое слово пропущено?")) + optsHtml(q);
  } else if (q.f === "o") {
    const co = vzInfo(it).coll;
    h = card('<p class="vz-sent big" lang="en">' + (q.done ? '<b>' + esc(co.v) + '</b>' : blank) + ' ' + esc(co.rest) + '</p>' + (e[7] ? '<p class="qz-sub" lang="' + TR + '">' + esc(e[7]) + '</p>' : "")) +
      ask(L("Какой глагол образует устойчивое сочетание?")) + optsHtml(q);
  } else if (q.f === "u") {
    const hw = String(e[4]), slots = [];
    let k = 0;
    hw.split("").forEach(ch => {
      if (/[a-z]/i.test(ch)) { const p = k++; slots.push(q.put[p] != null ? '<button type="button" class="vz-slot full" data-act="vz-untile" data-p="' + p + '"' + (q.done ? " disabled" : "") + '>' + esc(q.tiles[q.put[p]]) + '</button>' : '<span class="vz-slot"></span>'); }
      else slots.push(ch === " " ? "</span><span class=\"vz-wgrp\">" : '<span class="vz-gapch">' + esc(ch) + '</span>');      // each word wraps as a whole
    });
    h = card('<p class="vz-def" lang="en">' + esc(e[8] || "") + '</p>' + (e[7] ? '<p class="qz-sub" lang="' + TR + '">' + esc(e[7]) + '</p>' : "")) +
      ask(L("Соберите слово из букв:")) + '<div class="vz-slots' + (q.done ? (q.ok ? " ok" : " bad") : "") + '" lang="en"><span class="vz-wgrp">' + slots.join("") + '</span></div>' +
      (q.done ? "" : '<div class="vz-tiles">' + q.tiles.map((c, i) => '<button type="button" class="vz-tile" data-act="vz-tile" data-k="' + i + '"' + (q.put.indexOf(i) >= 0 ? " disabled" : "") + '>' + esc(c) + '</button>').join("") + '</div>' +
        '<div class="btnrow center"><button type="button" class="btn btn-small btn-ghost" data-act="vz-giveup">' + L("Не знаю") + '</button></div>');
  } else if (q.f === "r") {
    const hw = String(e[4]), n = hw.replace(/[^a-z]/gi, "").length;
    const shown = hw.split("").map((ch, i) => /[a-z]/i.test(ch) ? ((q.hints >= 1 && i === 0) || (q.hints >= 3 && i % 2 === 0) ? ch : "_") : ch === " " ? "&nbsp;&nbsp;" : ch).join(" ");
    h = card('<p class="vz-def" lang="en">' + esc(e[8]) + '</p>' + (e[5] ? '<p class="qz-sub">' + esc(e[5]) + ' · ' + n + ' ' + L("букв") + '</p>' : "") +
      '<p class="vz-pattern" lang="en">' + shown + '</p>' + (q.hints >= 2 && e[7] ? '<p class="qz-sub" lang="' + TR + '">💡 ' + esc(e[7]) + '</p>' : "")) +
      ask(L("Напишите слово по определению:")) + typeBox(q, L("Ваш ответ"));
  } else if (q.f === "l") {
    h = card('<button type="button" class="btn vz-play" data-act="say" data-id="' + e[0] + '" aria-label="' + L("Прослушать") + '">🔊</button><p class="qz-sub">' + L("Нажмите, чтобы послушать ещё раз") + '</p>' +
      (e[7] ? '<p class="vz-clue" lang="' + TR + '">' + esc(e[7]) + '</p>' : "")) + ask(L("Послушайте и напишите слово:")) + typeBox(q, L("Что вы услышали?"));
  } else if (q.f === "s") {
    const g = vzInfo(it).gap;
    h = card('<p class="vz-sent" lang="en">' + esc(g.pre) + (q.done ? '<b>' + esc(g.ans) + '</b>' : '<span class="vz-blank">' + esc(g.ans.charAt(0)) + "_____" + '</span>') + esc(g.post) + '</p>' +
      (e[7] ? '<p class="qz-sub" lang="' + TR + '">' + esc(e[7]) + '</p>' : "")) + ask(L("Впишите слово в нужной форме:")) + typeBox(q, L("Ваш ответ"));
  }
  return h + feedbackHtml(q);
}
const VZ_CARDS = [["recall", "🧠", "Угадай слово", "Определение → слово: выбрать или написать"], ["context", "📝", "Слова в контексте", "Предложения и устойчивые сочетания"],
  ["puzzle", "🧩", "Головоломки", "Собрать слово из букв и найти пары"], ["listen", "🎧", "Слушай и пиши", "Услышать слово и написать его"]];
function setName() { const l = LV[S.lv]; return S.lv ? (l ? l.n : S.lv) + (S.un ? " · Unit " + S.un : "") + (S.les ? " · " + lesLabel(S.les) : S.sk ? " · " + SK_ALL : "") : L("Все уровни"); }
/** practice has no level yet: "load" or "ask" (see rdGap) */
const zoneGap = () => S.own || S.lv ? "" : rdGap();
/** grammar and functions: doors at the bottom of the practice tab (reading has its card on top: rsHero) */
function zoneDoors() {
  if (!GR_LEVELS.length) return "";
  const lv = GR[GZS.lv] ? GZS.lv : GR_LEVELS[0].k, tops = gzTopics(lv), st = tops.reduce((n, x) => n + gzStars(lv, x.l), 0);
  const door = (t, ic, title, sub, foot) => '<button type="button" class="vz-mode vz-row" data-act="tab" data-tab="' + t + '"><span class="vz-ic" aria-hidden="true">' + ic + '</span><span><b>' + title + '</b><small>' + sub + '</small></span><i>' + foot + '</i></button>';
  return '<h2 class="fl-label vz-h">' + L("Грамматика и полезные фразы") + '</h2><div class="rd-doors">' + door("gram", "✏️", secName("gram"), L("Правило, практика и проверка"), esc(LV[lv].n) + ' · ★ ' + st + ' / ' + tops.length * 3) +
    door("func", "💬", secName("func"), L("Полезные фразы и упражнения"), "") + '</div>';
}
/** the top of the practice page, above the word set: "smart review", which takes words from every level, and the reading card */
let zoneTopHtml = "";
function zoneTop() {
  const el = $("#zone-top"), show = S.tab === "zone" && !S.vz && !zoneGap(), due = show ? reviewIds().length : 0;
  el.hidden = !show;
  const h = !show ? "" : (due ? '<section class="vz-hero"><div class="vz-hero-tx"><h2>🔁 ' + L("Умное повторение") + '</h2><p>' + L("Пора повторить: {n}").replace("{n}", "<b>" + words(due) + "</b>") + '</p></div>' +
    '<button type="button" class="btn vz-hero-btn" data-act="vz-go" data-m="review">' + L("Начать") + '</button></section>'
    : '<p class="vz-rest"><span aria-hidden="true">✓</span>' + L("Сейчас повторять нечего. Учите новые слова — они вернутся сюда, когда придёт время.") + '</p>') + rsHero();
  if (h === zoneTopHtml) return;                             // the page is drawn twice when it opens: the entrance must not start again
  if (FXV["zone.enter"]) el.classList.remove("fx-in");
  el.innerHTML = zoneTopHtml = h;
  if (h) fxEnter(el, "zone.enter");
}
function renderZoneHome(el) {
  wsPrune();
  const gap = zoneGap();
  if (gap) { el.innerHTML = (gap === "load" ? '<p class="hint center">' + L("Загружаем прогресс…") + '</p>' : rdAsk(true)) + rsHero() + zoneDoors(); return; }
  const set = setItems(), cnt = { new: 0, learn: 0, rev: 0, fam: 0, mast: 0 };
  set.forEach(it => { cnt[wStatus(it.e[0])]++; });
  const tot = set.length || 1;
  zoneTop();
  let h = '<section class="gcard vz-set">' +
    '<div class="vz-stbar" role="img" aria-label="' + esc(VZ_ST.map(s => stName(s[0]) + ": " + cnt[s[0]]).join(", ")) + '">' + VZ_ST.map(s => cnt[s[0]] ? '<i class="st-' + s[0] + '" style="width:' + (cnt[s[0]] * 100 / tot) + '%"></i>' : "").join("") + '</div>' +
    '<ul class="vz-legend">' + VZ_ST.filter(s => cnt[s[0]]).map(s => '<li><span class="dot st-' + s[0] + '"></span>' + esc(stName(s[0])) + ' <b>' + cnt[s[0]] + '</b></li>').join("") + '</ul>' +
    '<button type="button" class="btn btn-primary vz-learn" data-act="vz-go" data-m="mix"' + (set.length ? "" : " disabled") + '>' + L("Учить этот набор") + '</button>' +
    (cnt.fam || cnt.mast ? '<p class="vz-note">' + L("«Освоено» — слово верно вспомнили в 4 разных дня подряд и хотя бы раз написали сами.") + '</p>' : "") + '</section>';
  const tile = (attr, ic, title, off) => '<button type="button" class="vz-mode" ' + attr + (off ? " disabled" : "") + '><span class="vz-ic" aria-hidden="true">' + ic + '</span><span><b>' + title + '</b>' + (off ? '<small>' + L("мало слов в наборе") + '</small>' : "") + '</span></button>';
  h += '<div class="vz-grid vz-tl">' + VZ_CARDS.map(c => tile('data-act="vz-go" data-m="' + c[0] + '" title="' + esc(L(c[3])) + '"', c[1], esc(L(c[2])),
    set.filter(it => c[0] === "puzzle" ? vzFits(it, "up") : vzFits(it, VZ_MODES[c[0]].f)).length < 4)).join("") +
    tile('data-act="tab" data-tab="flash"', "🃏", LANG === "uz" || LANG === "kaa" ? "Kartalar" : L("Карточки")) + tile('data-act="tab" data-tab="quiz"', "✅", L("Тест")) + '</div>';
  const spN = set.filter(it => vzFits(it, "tg")).length, spB = n => '<button type="button" class="btn btn-small" data-act="vz-go" data-m="speed' + n + '"' + (spN >= 4 ? "" : " disabled") + '>' + n + ' ' + L("с") + '</button>';
  h += '<section class="gcard vz-speed"><span class="vz-ic" aria-hidden="true">⚡</span><div class="vz-sp-tx"><h3>' + L("Скоростной раунд") + '</h3>' +
    (spBest(30) || spBest(60) ? '<p>' + L("Рекорд:") + ' <b>' + spBest(30) + '</b> · <b>' + spBest(60) + '</b></p>' : "") + '</div><div class="vz-sp-btn">' + spB(30) + spB(60) + '</div></section>';
  const st = GM.data && GM.data.stats;
  if (st && st.pracCap) h += '<p class="vz-note center">' + L("XP за практику сегодня:") + ' <b>' + Math.max(st.pracToday || 0, (lsGet(K_PX, {}).day === dkey() ? lsGet(K_PX, {}).xp : 0)) + '</b> / ' + st.pracCap + '</p>';
  el.innerHTML = h + zoneDoors();
}
function renderZoneDone(el) {
  const v = S.vz, first = !v.fin;
  if (first) v.fin = vzFinish() || { n: 0, ok: [], bad: [] };
  const fin = v.fin;
  if (v.speed) {
    const best = spBest(v.sec);
    if (first && fin.best) { confetti(true); haptic("success"); }
    el.innerHTML = '<div class="done"><p class="score-big">⚡ ' + v.right + '</p><h2>' + (fin.best ? L("Новый рекорд!") : L("Время вышло!")) + '</h2><p>' +
      L("Правильно: {a} из {b}").replace("{a}", v.right).replace("{b}", v.answered) + ' · ' + L("Рекорд:") + ' ' + best + '</p>' +
      (fin.n ? '<p class="vz-xp">+' + fin.n + ' XP</p>' : "") + '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="vz-again">' + L("Ещё раунд") + '</button>' +
      '<button type="button" class="btn btn-ghost" data-act="vz-home">' + L("К практике") + '</button></div></div>';
    return;
  }
  const ids = Object.keys(v.before).filter(id => byId[id]), right = ids.filter(id => v.res[id] === 1 || v.res[id] === -1).length;
  const pct = ids.length ? Math.round(right * 100 / ids.length) : 0;
  if (first && pct === 100 && ids.length >= 5) { confetti(false); haptic("success"); }
  const grade = pct >= 90 ? L("Отличный результат!") : pct >= 70 ? L("Хороший результат!") : pct >= 50 ? L("Неплохо") : L("Давайте ещё потренируемся");
  const missed = ids.filter(id => v.res[id] === 0);
  let h = '<div class="done"><p class="score-big">' + right + '/' + ids.length + '</p><h2>' + grade + '</h2>' + (fin.n ? '<p class="vz-xp">+' + fin.n + ' XP</p>' : "") + '</div>';
  h += '<section class="gcard vz-res"><div class="gc-head"><h3>' + L("Ваши слова") + '</h3></div><ul>' + ids.map(id => {
    const r = v.res[id], b = v.before[id], a = wStatus(id);
    return '<li><span class="vz-mark ' + (r === 1 ? "ok" : r === 0 ? "bad" : "mid") + '">' + (r === 1 ? "✓" : r === 0 ? "✗" : r === -1 ? "~" : "–") + '</span><b lang="en">' + esc(byId[id].e[4]) + '</b><span class="vz-st">' +
      (a !== b ? stChip(b) + '<span aria-hidden="true">→</span>' : "") + stChip(a) + '</span></li>';
  }).join("") + '</ul></section>';
  h += '<div class="btnrow center">' + (missed.length ? '<button type="button" class="btn btn-primary" data-act="vz-missed">' + L("Повторить ошибки") + '</button>' : "") +
    (S.from ? '<button type="button" class="btn' + (missed.length ? "" : " btn-primary") + '" data-act="rd-ret">' + rdRetTxt() + '</button>' : "") +
    '<button type="button" class="btn btn-ghost" data-act="vz-again">' + L("Ещё раз") + '</button>' + (S.from ? "" : '<button type="button" class="btn btn-ghost" data-act="vz-home">' + L("К практике") + '</button>') + '</div>';
  el.innerHTML = h;
}
function renderZone() {
  const el = $("#v-zone"); if (!el) return;
  setTimeout(navSync, 0);
  const v = S.vz;
  if (!v) { renderZoneHome(el); return; }
  if (v.phase === "done") { renderZoneDone(el); return; }
  const q = v.items[v.i];
  if (!q) { v.phase = "done"; renderZoneDone(el); return; }
  let head;
  if (v.speed) {
    const left = Math.max(0, v.end - Date.now());
    head = '<div class="study-head"><p class="study-count">⚡ <b id="vz-sec">' + Math.ceil(left / 1000) + '</b> ' + L("с") + '</p><div class="study-tools"><span class="score">' + L("Верно:") + ' <b>' + (v.right + (q.done && q.ok ? 1 : 0)) + '</b></span>' +
      '<button type="button" class="btn btn-small" data-act="vz-quit">' + L("Завершить") + '</button></div></div><div class="pbar vz-timebar"><span id="vz-time" style="width:' + (left * 100 / (v.sec * 1000)) + '%"></span></div>';
  } else {
    const n = v.items.filter(x => !x.retry).length, pos = Math.min(v.i + 1, v.items.length);
    head = '<div class="study-head"><p class="study-count">' + (q.retry ? '🔁 ' + L("Ещё раз") : L("Задание") + ' <b>' + Math.min(pos, n) + '</b> / ' + n) + '</p><div class="study-tools">' +
      '<button type="button" class="btn btn-small" data-act="vz-quit">' + L("Завершить") + '</button></div></div><div class="pbar"><span style="width:' + Math.round(v.i * 100 / v.items.length) + '%"></span></div>';
  }
  el.innerHTML = head + '<div class="vz-q">' + qHtml(q) + '</div>';
  const inp = $("#vz-in");
  if (inp && !q.done) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
  if (q.f === "l" && !q.done && !q.said) { q.said = 1; speak(byId[q.id].e[4]); }
}

/* developers only: ?debug exposes the exercise engine for tests (tests/vocab-audit.html) */
if (/[?&]debug\b/.test(location.search)) window.__vz = { W: W, byId: byId, vzInfo: vzInfo, gapOf: gapOf, collOf: collOf, typedGrade: typedGrade, vzOpts: vzOpts, SHOW: SHOW, wStatus: wStatus, ws: ws, vzStart: vzStart, S: S, GM: GM, fx: { motionOK: motionOK, fxAnswer: fxAnswer, fxBurst: fxBurst, FX: FX, FXV: FXV, FXS: FXS } };
if (/[?&]debug\b/.test(location.search)) window.__gz = { GZS: GZS, GZD: GZD, GR: GR, GX: GX, GM: GM, S: S, gzPool: gzPool, gzMake: gzMake, gzOk: gzOk, gzRight: gzRight, gzCat: gzCat, gzTopics: gzTopics, gzItemById: gzItemById, gzStars: gzStars, gzT: gzT, gzDue: gzDue, gzOpenIds: gzOpenIds, gzApply: gzApply, gzStart: gzStart, local: () => GZL };
