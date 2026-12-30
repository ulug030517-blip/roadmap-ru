/* Roadmap Dictionary, part 8 of 11: the Practice tab: word exercises (docs/VOCABULARY-ZONE.md).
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
  S.vz = { mode: mode, ids: ids || null, items: items, i: 0, t0: Date.now(), phase: "ready", res: {}, fmt: {}, before: before, retried: {}, logged: false,
    set: set ? set : ids ? { lv: "", un: "", les: "" } : mode === "review" ? { lv: "", un: "", les: "" } : { lv: S.lv, un: S.un || "", les: S.les, sk: S.les ? "" : S.sk } };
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
  if (q.again && v.res[q.id] == null) v.res[q.id] = right ? -1 : 0;       // the answer was shown when the time ran out: right now proves nothing, wrong is a mistake
  tsPoints(v, q, right, q.retry);
  if (right) addPoints(1);
  fxAnswer(right, $("#v-zone"));     // effects run after the caller's render
  haptic(right ? "success" : "error");
  try { if (inTG && TG.HapticFeedback) TG.HapticFeedback.notificationOccurred(right ? "success" : "error"); } catch (e) {}
  if (!right && !q.retry && !v.speed && !v.retried[q.id]) {        // a missed word comes back once at the end, in an easy format
    v.retried[q.id] = 1;
    const it = byId[q.id], f = vzChoose(it, "tmgc", q.f, true) || "t";
    v.items.push(vzItem(it, f, { retry: true }));
  }
}
/** the student's own timer ran out: the answer is shown, it is no mistake, the question comes back once at the end */
function vzLate() {
  const v = S.vz, q = vzCur(); if (!q || q.done) return;
  const inp = $("#vz-in"); if (inp) q.typed = inp.value;
  q.done = true; q.ok = 0; q.late = 1;
  if (!q.retry) {
    if (q.f === "p") v.items.push(Object.assign(pairsItem(q.ids.map(id => byId[id])), { retry: true, again: true }));
    else { const it = byId[q.id]; v.items.push(vzItem(it, vzChoose(it, "tmgc", q.f, true) || "t", { retry: true, again: true })); }
  }
  renderZone();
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
    if (v.res[id] == null) { v.res[id] = q.miss[id] ? 0 : q.again ? -1 : 1; if (v.res[id] === 1) v.fmt[id] = "p"; }
    if (Object.keys(q.got).length === q.ids.length) { q.done = true; const m = Object.keys(q.miss).length; q.ok = m ? 1 : 2; tsPoints(v, q, true, q.retry || m > 0); haptic("success"); }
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
  S.vz = { mode: mode, speed: true, sec: M.sec, end: 0, pool: shuffle(pool), pi: 0, items: [], i: -1, t0: Date.now(), phase: "ready",
    res: {}, fmt: {}, before: {}, retried: {}, logged: false, right: 0, answered: 0, set: { lv: S.lv, un: S.un || "", les: S.les, sk: S.les ? "" : S.sk } };
  S.hw = null; S.boss = null;
  if (S.tab !== "zone") setTab("zone"); else { renderFilters(); renderZone(); }
  return true;
}
/** the start button of a speed round: only now the clock runs */
function spGo() {
  const v = S.vz;
  v.end = Date.now() + v.sec * 1000; spNext();
  vzStop();
  const tok = VZS.tok;
  VZS.timer = setInterval(() => {
    const v = S.vz;
    if (VZS.tok !== tok || !v || !v.speed || v.phase !== "run") { clearInterval(VZS.timer); return; }
    const left = Math.max(0, v.end - Date.now());
    tsRingSet(left / (v.sec * 1000), Math.ceil(left / 1000));
    if (!left) { vzStop(); v.phase = "done"; renderZone(); }
  }, 200);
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
function optsHtml(q) {
  const it = byId[q.id], co = q.f === "o" ? vzInfo(it).coll : null;
  const text = o => { const x = co ? null : byId[o]; return co ? o : q.f === "t" ? x.e[7] : q.f === "m" ? x.e[8] : x.e[4]; };
  return tsOpts(q.opts.map(text)) + q.opts.map((o, i) => {
    const right = co ? o === co.v : o === q.id, txt = text(o);
    let cls = "";
    if (q.done) cls = right ? " correct" : (i === q.pick ? " wrong" : " dim");
    return '<button type="button" class="opt' + cls + '" data-act="vz-pick" data-i="' + i + '"' + (q.done ? " disabled" : "") + '>' + tsKey(i) + '<span lang="' + (q.f === "t" ? TR : "en") + '">' + esc(txt) + '</span></button>';
  }).join("") + '</div>';
}
function typeBox(q, ph) {
  const it = byId[q.id];
  let h = '<div class="vz-type ts-l"><input id="vz-in" class="vz-in' + (q.done ? (q.ok ? " ok" : " bad") : "") + '" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + esc(ph) + '" value="' + esc(q.typed) + '"' + (q.done ? " disabled" : "") + '>';
  if (!q.done) h += '<button type="button" class="ts-go" data-act="vz-check">' + L("Проверить") + '</button>';
  h += '</div>';
  if (!q.done) h += '<div class="btnrow center">' + (q.f === "r" && q.hints < 3 ? '<button type="button" class="btn btn-small" data-act="vz-hint">💡 ' + L("Подсказка") + '</button>' : "") +
    '<button type="button" class="btn btn-small btn-ghost" data-act="vz-giveup">' + L("Не знаю") + '</button></div>';
  return h;
}
/** the bar after an answer: the right word, its translation and example; the whole word card when the student stops the bar */
function vzBar(q) {
  const v = S.vz, quick = !!v.speed;
  if (q.f === "p") {
    const miss = Object.keys(q.miss).length, k = q.late ? "late" : miss ? "bad" : "ok";
    return tsBar({ kind: k, ms: vzStay(q), got: q.won, act: "vz-next", head: q.late ? L("Время вышло!") : miss ? L("Готово! Ошибок: ") + miss : L("Все пары без ошибок!"),
      body: q.late && !q.retry ? '<p class="ts-e">' + L("Это не ошибка: вопрос вернётся позже.") + '</p>' : "",
      more: '<ul class="ts-list">' + q.ids.map(id => '<li><b lang="en">' + esc(byId[id].e[4]) + '</b><span lang="' + TR + '">' + esc(byId[id].e[7]) + '</span></li>').join("") + '</ul>' });
  }
  const it = byId[q.id], e = it.e, info = vzInfo(it);
  let note = "";
  if (q.late) note = q.retry ? "" : L("Это не ошибка: вопрос вернётся позже.");
  else if (q.ok === 2 && q.hints >= 2) note = L("Верно, но с подсказками — это слово повторим ещё.");
  else if (q.ok === 1) note = q.f === "s" ? L("Почти! В этом предложении нужна форма:") + ' <b lang="en">' + esc(info.gap.ans) + '</b>' : L("Почти! Проверьте написание:") + ' <b lang="en">' + esc(e[4]) + '</b>';
  const word = q.f === "o" ? info.coll.v + " " + info.coll.rest : q.f === "s" && !q.ok ? info.gap.ans : e[4];
  return tsBar({ kind: q.late ? "late" : q.ok ? "ok" : "bad", ms: vzStay(q), got: q.won, act: "vz-next", quick: quick, head: q.late ? L("Время вышло!") : q.ok ? L("Верно!") : L("Неверно."),
    body: '<p class="ts-a' + (word === e[4] ? " rep" : "") + '"><b lang="en">' + esc(word) + '</b>' + (e[7] ? ' = <span lang="' + TR + '">' + esc(e[7]) + '</span>' : "") + '</p>' + (e[9] && !quick ? '<p class="ts-e rep" lang="en">' + hl(e[9], e[4]) + '</p>' : "") + (note ? '<p class="ts-e">' + note + '</p>' : ""),
    more: quick ? "" : wordPanel(it, q.f === "o" ? '<p class="vz-rule" lang="en">💡 ' + esc(CO_RULE[info.coll.v]) + '</p>' : "") });
}
/** a plain right answer needs a moment, everything else has something to read */
const vzStay = q => S.vz.speed ? (q.ok ? TS_STAY.speedOk : TS_STAY.speedBad) : q.ok === 2 && q.hints < 2 || q.f === "p" && q.ok === 2 ? TS_STAY.ok : TS_STAY.bad;
const vzSec = q => q.opts ? TS_SEC.pick : TS_SEC.make;
/** the question: { card, body, kb (the student types) } */
function qHtml(q) {
  const it = byId[q.id], e = it ? it.e : null;
  if (q.f === "p") {
    const nr = id => q.left.indexOf(id) % 4, off = id => q.got[id] || q.done ? " disabled" : "";
    return { card: tsCard(L("Найдите пары: слово и перевод"), "", "small"), body: '<div class="vz-pairs"><div>' +
      q.left.map(id => '<button type="button" class="vz-pc c' + nr(id) + (q.got[id] ? " got" : q.sel === id ? " sel" : "") + '" data-act="vz-pl" data-id="' + id + '"' + off(id) + ' lang="en">' + tsKey(nr(id)) + '<span>' + esc(byId[id].e[4]) + '</span></button>').join("") +
      '</div><div>' + q.right.map(id => '<button type="button" class="vz-pc' + (q.got[id] ? " got c" + nr(id) : " w" + (q.bad === id ? " bad" : "")) + '" data-act="vz-pr" data-id="' + id + '"' + off(id) + ' lang="' + TR + '">' + (q.got[id] ? tsKey(nr(id)) : "") + '<span>' + esc(byId[id].e[7]) + '</span></button>').join("") + '</div></div>' };
  }
  if (q.intro) return { card: '<p class="vz-new">✨ ' + L("Новое слово") + '</p><div class="ts-l ts-new">' + wordPanel(it) + '</div>', body: '<button type="button" class="ts-go" data-act="vz-intro">' + L("Понятно, проверить себя") + '</button>' };
  const meta = [e[5], e[6]].filter(Boolean).map(esc).join("&nbsp;&nbsp;"), tr = e[7] ? '<p class="qz-sub" lang="' + TR + '">' + esc(e[7]) + '</p>' : "";
  const pos = e[5] ? '<p class="qz-sub">' + esc(e[5]) + '</p>' : "";
  if (q.f === "t" || q.f === "m") return { body: optsHtml(q), card: tsCard(q.f === "t" ? L("Выберите перевод:") : L("Выберите значение слова:"), '<p class="qz-word" lang="en">' + esc(e[4]) + '</p>' + (meta ? '<p class="qz-sub">' + meta + '</p>' : "") + sayBtn(e[0], "btn btn-round")) };
  if (q.f === "g") return { body: optsHtml(q), card: tsCard(L("Какое слово подходит к определению?"), '<p class="vz-def" lang="en">' + esc(e[8]) + '</p>' + pos) };
  if (q.f === "c") {
    const g = vzInfo(it).gap;
    // the meaning is shown as a clue: without it several options could fit the sentence ("The film was ___": boring / exciting)
    return { body: optsHtml(q), card: tsCard(L("Какое слово пропущено?"), '<p class="vz-sent" lang="en">' + esc(g.pre) + (q.done ? '<b>' + esc(g.ans) + '</b>' : blank) + esc(g.post) + '</p>' + (tr || (e[8] ? '<p class="qz-sub" lang="en">' + esc(e[8]) + '</p>' : ""))) };
  }
  if (q.f === "o") {
    const co = vzInfo(it).coll;
    return { body: optsHtml(q), card: tsCard(L("Какой глагол образует устойчивое сочетание?"), '<p class="vz-sent big" lang="en">' + (q.done ? '<b>' + esc(co.v) + '</b>' : blank) + ' ' + esc(co.rest) + '</p>' + tr) };
  }
  if (q.f === "u") {
    const hw = String(e[4]), slots = [];
    let k = 0;
    hw.split("").forEach(ch => {
      if (/[a-z]/i.test(ch)) { const p = k++; slots.push(q.put[p] != null ? '<button type="button" class="vz-slot full c' + q.put[p] % 4 + '" data-act="vz-untile" data-p="' + p + '"' + (q.done ? " disabled" : "") + '>' + esc(q.tiles[q.put[p]]) + '</button>' : '<span class="vz-slot"></span>'); }
      else slots.push(ch === " " ? "</span><span class=\"vz-wgrp\">" : '<span class="vz-gapch">' + esc(ch) + '</span>');      // each word wraps as a whole
    });
    return { card: tsCard(L("Соберите слово из букв:"), '<p class="vz-def" lang="en">' + esc(e[8] || "") + '</p>' + tr),
      body: '<div class="vz-slots' + (q.done ? (q.ok ? " ok" : " bad") : "") + '" lang="en"><span class="vz-wgrp">' + slots.join("") + '</span></div>' +
        (q.done ? "" : '<div class="vz-tiles">' + q.tiles.map((c, i) => '<button type="button" class="vz-tile c' + i % 4 + '" data-act="vz-tile" data-k="' + i + '"' + (q.put.indexOf(i) >= 0 ? " disabled" : "") + '>' + esc(c) + '</button>').join("") + '</div>' +
          '<div class="btnrow center"><button type="button" class="btn btn-small btn-ghost" data-act="vz-giveup">' + L("Не знаю") + '</button></div>') };
  }
  if (q.f === "r") {
    const hw = String(e[4]), n = hw.replace(/[^a-z]/gi, "").length;
    const shown = hw.split("").map((ch, i) => /[a-z]/i.test(ch) ? ((q.hints >= 1 && i === 0) || (q.hints >= 3 && i % 2 === 0) ? ch : "_") : ch === " " ? "&nbsp;&nbsp;" : ch).join(" ");
    return { kb: true, body: typeBox(q, L("Ваш ответ")), card: tsCard(L("Напишите слово по определению:"), '<p class="vz-def" lang="en">' + esc(e[8]) + '</p>' + (e[5] ? '<p class="qz-sub">' + esc(e[5]) + ' · ' + n + ' ' + L("букв") + '</p>' : "") +
      '<p class="vz-pattern" lang="en">' + shown + '</p>' + (q.hints >= 2 && e[7] ? '<p class="qz-sub" lang="' + TR + '">💡 ' + esc(e[7]) + '</p>' : "")) };
  }
  if (q.f === "l") return { kb: true, body: typeBox(q, L("Что вы услышали?")), card: tsCard(L("Послушайте и напишите слово:"), '<div class="ts-listen"><button type="button" class="btn vz-play" data-act="say" data-id="' + e[0] + '" aria-label="' + L("Прослушать") + '">🔊</button><p class="qz-sub">' + L("Нажмите, чтобы послушать ещё раз") + '</p></div>' +
    (e[7] ? '<p class="vz-clue" lang="' + TR + '">' + esc(e[7]) + '</p>' : "")) };
  const g = vzInfo(it).gap;
  return { kb: true, body: typeBox(q, L("Ваш ответ")), card: tsCard(L("Впишите слово в нужной форме:"), '<p class="vz-sent" lang="en">' + esc(g.pre) + (q.done ? '<b>' + esc(g.ans) + '</b>' : '<span class="vz-blank">' + esc(g.ans.charAt(0)) + "_____" + '</span>') + esc(g.post) + '</p>' + tr) };
}
const VZ_CARDS = [["recall", "Угадай слово", "Определение → слово: выбрать или написать"], ["context", "Слова в контексте", "Предложения и устойчивые сочетания"],
  ["puzzle", "Головоломки", "Собрать слово из букв и найти пары"], ["listen", "Слушай и пиши", "Услышать слово и написать его"]];
function setName() { const l = LV[S.lv]; return S.lv ? (l ? l.n : S.lv) + (S.un ? " · Unit " + S.un : "") + (S.les ? " · " + lesLabel(S.les) : S.sk ? " · " + (S.sk === "wb" ? "Workbook" : SK_ALL) : "") : L("Все уровни"); }
/** practice has no level yet: "load" or "ask" (see rdGap) */
const zoneGap = () => S.own || S.lv ? "" : rdGap();
/* ---- the page Vocabulary: one card with the level, the unit (one at a time) and its words, the exercises under it. See docs/VOCABULARY-ZONE.md ---- */
/* What a unit is about: a short name for lessons A, B, C (D), our own words, English in every language. From review/practice-page/topics.txt */
const UNIT_TOPICS = {
  "A1": ["Countries / Jobs / Nationalities", "Family / Things / Numbers", "Places in town / At home / Describing places", "Appearance / My things / Going out", "Daily routine / Travel / Food and drink", "Times of day / Housework / Making things", "Nature / Dates / Adjectives", "Everyday verbs / Past verbs / Free time", "Where things are / Activities / Studying", "Plans / Party time / Seasons"],
  "A2": ["Countries / Questions / Everyday things", "Family / My things / Describing things", "Free time / Work and routine / Hobbies", "Places in town / At home / Useful things", "Colours and looks / Going out / Skills", "Where things are / Past verbs / Verbs and prepositions", "Food / Cooking / Adjectives", "Nature / Weather / Travel", "Health / Plans / Activities", "Housework / Clothes / Technology"],
  "A2+": ["Questions / Good habits / Daily routine", "Feelings / Time phrases / Food", "Places / Hotels / Experiences", "Celebrations / Planning a party / Feelings and sport", "Jobs / Appearance / Shopping", "Life goals / Make and do / Free time", "City life / Nature / My home", "Everyday actions / Public transport / Holidays", "Friends / Films and TV / Skills and study", "Money / Time phrases / Interests"],
  "B1": ["Work and study / Character / Trends", "Feelings / Memories / Describing", "Dreams / Friends / In the city", "Personality / Products / Films", "Clothes / Home / Food", "Everyday actions / Right and wrong / Environment", "Skills / Life events / Travel things", "Phrasal verbs / Adverbs / Nature", "Money / Strong adjectives / Art", "School / Promises and advice / Work"],
  "B2": ["Verbs and prepositions / Strong feelings / Character / Helping others", "Common phrases / Problems / Complaints", "Memory / Character / Arguments / Food", "Describing things / Job skills / Modern words", "Money / Crime / Nouns / Phrases with leave", "Idioms / Relationships / Reporting verbs", "Society / Phrases with make, do, take / People / Meetings", "Stories and films / Hiding and finding / Art", "Mystery / Thinking / Phrasal verbs / Delays", "Purpose in life / Fame / Rules"]
};
const ZN_IC = {
  mix: '<path d="M4 7h3c5 0 5 10 10 10h3M17 14l3 3-3 3M4 17h3c1.6 0 2.7-1 3.6-2.3M13.4 9.3C14.3 8 15.4 7 17 7h3M17 4l3 3-3 3"/>',
  recall: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8c-.8.3-1 .9-1 1.7M12 17h.01"/>',
  context: '<path d="M4 6h16M4 12h4M16 12h4M4 18h11"/><rect x="9.5" y="9.8" width="5" height="4.4" rx="1"/>',
  puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/>',
  listen: '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H5a1 1 0 0 1-1-1zM20 15h-3v5h2a1 1 0 0 0 1-1z"/>',
  flash: '<rect x="4" y="7" width="11" height="14" rx="2"/><path d="M9 4h9a2 2 0 0 1 2 2v11"/>',
  quiz: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 5-6"/>',
  speed: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  gram: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
  func: '<path d="M4 5h16v11H11l-4 4v-4H4z"/>',
  gC: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M14 17l2 2 4-5"/>',
  gW: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
  gF: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M8.5 8.5l4 4M12.5 8.5l-4 4"/>',
  gO: '<rect x="3" y="5" width="7" height="5" rx="1.5"/><rect x="13" y="5" width="8" height="5" rx="1.5"/><path d="M4 17h14M15 14l3 3-3 3"/>',
  gX: '<path d="M4 5h16M4 10h4M16 10h4"/><rect x="9.5" y="7.8" width="5" height="4.4" rx="1"/><rect x="4" y="15" width="16" height="6" rx="1.5"/>',
  gM: '<path d="M4 7h5a5 5 0 0 1 0 10H4M20 7h-3M20 17h-3M9 12h6"/>',
  gG: '<path d="M4 8h13M14 5l3 3-3 3M20 16H7M10 13l-3 3 3 3"/>',
  gR: '<path d="M3 12l3.5 3.5L12 9M15 9l6 6M21 9l-6 6"/>',
  gT: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>',
  gP: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M12.5 11v6M10 14.5l2.5 2.5 2.5-2.5"/>'
};
/** o: act (attributes), ic, t (title), s (small text), c (colour 0-3, "" = the accent), w (wide), off */
const znTile = o => '<button type="button" class="zn-t' + (o.c === "" ? "" : " c" + o.c) + (o.w ? " w" : "") + '" ' + o.act + (o.off ? " disabled" : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ZN_IC[o.ic] + '</svg><span><b>' + o.t + '</b>' +
  (o.off || o.s ? ' <small>' + (o.off ? L("мало слов в наборе") : o.s) + '</small>' : "") + '</span></button>';
/** one of the two big badges: name, ic, c (colour), where (level and unit), topic, pct (the bar), sum (under the bar), todo (what waits today) */
const znBadge = o => '<button type="button" class="zn-bd c' + o.c + '" ' + o.act + '><span class="zn-bd-h"><b>' + o.name + '</b><svg viewBox="0 0 24 24" aria-hidden="true">' + ZN_IC[o.ic] + '</svg></span><span class="zn-bd-u">' + o.where + (o.topic ? ' <small lang="en">' + esc(o.topic) + '</small>' : "") + '</span>' +
  (o.sum ? '<span class="zn-bd-b"><i data-fxw="' + fk("bd." + o.ic) + '" style="width:' + Math.round(o.pct) + '%"></i></span><span class="zn-bd-n">' + o.sum + '</span>' : "") + (o.todo ? '<em>🔁 ' + o.todo + '</em>' : "") + '</button>';
/** the main page of Practice: Vocabulary and Grammar, both on the same unit */
function znHub() {
  const gap = zoneGap(), at = (lv, un) => '<span lang="en">' + esc(LV[lv].n) + (un ? " · Unit " + un : "") + '</span>', ask = gap === "load" ? L("Загружаем прогресс…") : L("Выберите уровень");
  let v = { where: ask }, g = { where: ask };
  if (!gap) {
    const due = reviewIds().length, set = W.filter(it => (!S.lv || it.e[1] === S.lv) && (!S.un || it.e[2] === S.un)), k = set.filter(it => rdKnown(it.e[0])).length;
    if (!wHas(S.lv || "*") && S.lv) wLoad(S.lv).then(() => { if (S.tab === "zone" && !S.vz && !S.zp) renderZone(); }, () => {});      // the unit was chosen in Grammar and its words are not here yet
    v = { where: S.lv ? at(S.lv, S.un) : L("Все уровни"), topic: S.lv && S.un ? znTopic(S.lv, S.un) : "", pct: set.length ? k * 100 / set.length : 0, sum: set.length ? L("Пройдено {a} из {b}").replace("{a}", nf(k)).replace("{b}", nf(set.length)) : "", todo: due ? L("Пора повторить: {n}").replace("{n}", words(due)) : "" };
  }
  gzSame();
  if (GR_LEVELS.length && gzFix()) {
    const ls = gzLessons(GZS.lv, GZS.un), st = ls.reduce((n, x) => n + gzStars(GZS.lv, x.l), 0), due = gzItems(gzDue()).length;
    g = { where: at(GZS.lv, GZS.un), topic: znTopic(GZS.lv, GZS.un), pct: ls.length ? st * 100 / (ls.length * 3) : 0, sum: '★ ' + st + ' / ' + ls.length * 3, todo: due ? L("Мои ошибки") + ": " + due : "" };
  }
  return '<h2 class="zn-h">' + L("Практика") + '</h2><div class="zn-two">' + znBadge(Object.assign(v, { act: 'data-act="zn-words"', name: secName("voc"), ic: "flash", c: 1 })) +
    (GR_LEVELS.length ? znBadge(Object.assign(g, { act: 'data-act="tab" data-tab="gram"', name: secName("gram"), ic: "gram", c: 3 })) : "") + '</div>';
}
const znUnits = () => S.lv ? unitsOf(S.lv) : [];
/** "Clothes, home, food" */
const znTopic = (lv, un) => ((UNIT_TOPICS[lv] || [])[un - 1] || "").split(" / ").map((t, i) => i ? t.charAt(0).toLowerCase() + t.slice(1) : t).join(", ");
/** the unit that opens first: the class's one, else the first of the level */
const znFirst = () => { const h = rdHere(), us = znUnits(); return h && h.lv === S.lv && us.indexOf(h.un) >= 0 ? h.un : us[0] || 0; };
function znLevels(gap) {
  const b = (k, n, c, x) => '<button type="button" data-act="' + (gap && k ? "rd-level" : "zn-lv") + '" data-lv="' + esc(k) + '" style="--c:var(' + c + ')" aria-pressed="' + (!gap && S.lv === k) + '"><b>' + esc(n) + '</b> <small>' + words(x) + '</small></button>', c = levelCounts();
  return (gap ? '<p class="zn-p">' + L("По какому учебнику вы занимаетесь?") + '</p>' : "") + '<div class="zn-lv">' + LEVELS.map(l => b(l.k, l.n, l.c, c[l.k])).join("") + b("", L("Все"), "--ink", LEVELS.reduce((s, l) => s + c[l.k], 0)) + '</div>' +
    (gap ? '<p class="zn-p small">' + L("Дорога и практика откроются на этом уровне. Его можно поменять в любой момент.") + '</p>' : "");
}
/** the words of the unit to choose from: the whole unit, a lesson, a Develop lesson, the workbook */
function znLessons() {
  const un = S.un, n = {}, ls = lessonsOf(S.lv, un), names = ((UNIT_TOPICS[S.lv] || [])[un - 1] || "").split(" / ");
  W.forEach(it => { if (it.e[1] === S.lv && it.e[2] === un) { const c = / VB$/.test(it.e[3]) ? it.e[3].slice(0, -3) : /^WB /.test(it.e[3]) ? "WB" : it.e[3]; n[c] = (n[c] || 0) + 1; } });
  const chip = (les, sk, t, sub, wide) => '<button type="button" data-act="zn-les" data-les="' + esc(les) + '" data-sk="' + sk + '"' + (wide ? ' class="f"' : "") + ' aria-pressed="' + (S.les === les && S.sk === sk) + '"><b>' + t + '</b> <small>' + sub + '</small></button>';
  const main = ls.filter(x => !SK_RE.test(x) && !/ VB$/.test(x)), dev = ls.filter(x => / D[RLW]$/.test(x)), en = t => '<span lang="en">' + esc(t) + '</span>';
  return '<div class="zn-ch">' + chip("", "", L("Весь юнит"), words(unitCount(S.lv, un)), main.length % 2 === 0) + main.map((x, k) => chip(x, "", en(x + " " + (names[k] || "")), words(n[x]))).join("") + '</div>' +
    (dev.length || n.WB ? '<h4 class="zn-sk" lang="en">Develop your skills</h4><div class="zn-ch">' + dev.map((x, k) => { const m = SK_RE.exec(x), s = SKILL[m[2]][1]; return chip(x, "all", en(s.charAt(0).toUpperCase() + s.slice(1)), en(m[1]) + ' · ' + words(n[x]), !n.WB && dev.length % 2 && k === dev.length - 1); }).join("") +
      (n.WB ? chip("", "wb", en("Workbook"), words(n.WB), dev.length % 2 === 0) : "") + '</div>' : "") +
    '<button type="button" class="zn-all" data-act="zn-all">' + L("Все юниты {n}").replace("{n}", esc(LV[S.lv].n)) + ' · ' + words(WX[S.lv][1]) + '</button>';
}
/** the sheets of the cards, texts by name; they stand in the profile's #dlg-me. Words: "lv" = the level, "les" = the words of the unit */
const VC = { html: {} };
function znSheet(k) {
  if (k === "les" && !S.un) k = "lv";
  VC.html["vc-" + k] = '<h3 class="fn-h"' + (k === "les" ? ' lang="en">Unit ' + S.un + ' · ' + esc(znTopic(S.lv, S.un)) : '>' + L("Выберите уровень")) + '</h3><div class="vc-sh">' + (k === "les" ? znLessons() : znLevels("")) + '</div>';
  meOpen("vc-" + k, k === "les" ? ".vc-s" : ".rd-lvb");
}
/** the small row over the card: what waits to be repeated */
const vcReview = (act, name, n) => '<button type="button" class="vc-rv" ' + act + '><i aria-hidden="true">🔁</i><span><b>' + name + '</b> <small>' + L("Пора повторить: {n}").replace("{n}", n) + '</small></span> <em>' + L("Начать") + '</em></button>';
/** the orange card on top of the pages Vocabulary and Grammar. o: part ("zn" / "gz", the start of its actions), lv, un ("" / 0 = all), us (the units), topic (html),
    set (html: which words or lesson), num and say (the progress in signs and in words), pct, act and btn (the big button), off */
function vcCard(o) {
  const i = o.us.indexOf(o.un), lv = o.lv ? 'Roadmap ' + esc(LV[o.lv].n) : L("Все уровни"), pick = k => 'data-act="' + o.part + '-sheet" data-k="' + k + '" aria-haspopup="dialog"';
  const arrow = (d, ic, t) => '<button type="button" data-act="' + o.part + '-go" data-d="' + d + '"' + (o.us[i + d] ? "" : " disabled") + ' aria-label="' + t + '">' + ic + '</button>';
  return '<section class="rd-band vc-band"><div class="rd-bt"><button type="button" class="rd-lvb" ' + pick("lv") + ' aria-label="' + lv + '. ' + L("Выбрать другой уровень") + '">' + (o.lv ? '<span lang="en"><i>Roadmap </i>' + esc(LV[o.lv].n) + '</span>' : '<span>' + lv + '</span>') + RD_IC.down + '</button>' +
    '<h3>' + (o.un ? '<span lang="en">Unit ' + o.un + '</span>' : "") + '</h3>' + (o.lv ? '<div class="rd-arr">' + arrow(-1, RD_IC.back, L("Предыдущий юнит")) + arrow(1, RD_IC.next, L("Следующий юнит")) + '</div>' : "") + '</div>' +
    '<p class="vc-n" aria-live="polite">' + o.topic + '</p>' +
    '<div class="vc-r">' + (o.un ? '<button type="button" class="vc-s" ' + pick("les") + '><span>' + o.set + '</span>' + RD_IC.down + '</button>' : '<span>' + o.set + '</span>') + '<b role="img" aria-label="' + o.say + '">' + o.num + '</b></div>' +
    '<span class="mi-bar"><i data-fxw="' + fk("card") + '" style="width:' + Math.round(o.pct) + '%"></i></span>' +
    '<button type="button" class="rd-start" ' + o.act + (o.off ? " disabled" : "") + '>' + o.btn + '</button></section>';
}
/** … for the words: how many are done, and the button that mixes all exercises */
function znCard(set) {
  const k = set.filter(it => rdKnown(it.e[0])).length, part = S.les ? lesLabel(S.les) : S.sk ? (S.sk === "wb" ? "Workbook" : SK_ALL) : "", n = words(set.length);
  return vcCard({ part: "zn", lv: S.lv, un: S.un, us: znUnits(), topic: S.un ? '<span lang="en">' + esc(znTopic(S.lv, S.un)) + '</span>' : S.lv ? L("Все юниты {n}").replace("{n}", esc(LV[S.lv].n)) : L("Все уровни"),
    set: S.un ? (part ? '<span lang="en">' + esc(part) + '</span>' : L("Весь юнит")) + ' · ' + n : n, num: nf(k) + ' / ' + nf(set.length) + ' ✓', say: L("Пройдено {a} из {b}").replace("{a}", nf(k)).replace("{b}", nf(set.length)),
    pct: set.length ? k * 100 / set.length : 0, act: 'data-act="vz-go" data-m="mix"', btn: L("Учить этот набор"), off: !set.length });
}
function znExercises(set) {
  const cnt = { new: 0, learn: 0, rev: 0, fam: 0, mast: 0 }, tot = set.length || 1, few = f => set.filter(it => vzFits(it, f)).length < 4;
  set.forEach(it => { cnt[wStatus(it.e[0])]++; });
  let h = '<div class="zn-ex vc-ex">' + VZ_CARDS.map((c, i) => znTile({ act: 'data-act="vz-go" data-m="' + c[0] + '" title="' + esc(L(c[2])) + '"', ic: c[0], t: esc(L(c[1])), c: i, off: few(c[0] === "puzzle" ? "up" : VZ_MODES[c[0]].f) })).join("") +
    znTile({ act: 'data-act="tab" data-tab="flash"', ic: "flash", t: LANG === "uz" || LANG === "kaa" ? "Kartalar" : L("Карточки"), c: 0 }) + znTile({ act: 'data-act="tab" data-tab="quiz"', ic: "quiz", t: L("Тест"), c: 1 }) +
    znTile({ act: 'data-act="vz-go" data-m="speed30"', ic: "speed", t: L("Скоростной раунд"), s: spBest(30) || spBest(60) ? L("Рекорд:") + ' ' + spBest(30) + ' · ' + spBest(60) : "", c: 2, w: 1, off: few("tg") }) + '</div>';
  h += '<div class="zn-st"><div class="vz-stbar" role="img" aria-label="' + esc(VZ_ST.map(s => stName(s[0]) + ": " + cnt[s[0]]).join(", ")) + '">' + VZ_ST.map(s => cnt[s[0]] ? '<i class="st-' + s[0] + '" style="width:' + (cnt[s[0]] * 100 / tot) + '%"></i>' : "").join("") + '</div>' +
    '<ul class="vz-legend">' + VZ_ST.filter(s => cnt[s[0]]).map(s => '<li><span class="dot st-' + s[0] + '"></span>' + esc(stName(s[0])) + ' <b>' + cnt[s[0]] + '</b></li>').join("") + '</ul>' +
    (cnt.fam || cnt.mast ? '<p class="vz-note">' + L("«Освоено» — слово верно вспомнили в 4 разных дня подряд и хотя бы раз написали сами.") + '</p>' : "");
  const st = GM.data && GM.data.stats;
  if (st && st.pracCap) h += '<p class="vz-note">' + L("XP за практику сегодня:") + ' <b>' + Math.max(st.pracToday || 0, (lsGet(K_PX, {}).day === dkey() ? lsGet(K_PX, {}).xp : 0)) + '</b> / ' + st.pracCap + '</p>';
  return h + '</div>';
}
/** gap: a student without a level is asked for the course book first */
function znHtml(gap) {
  if (gap) return '<section class="zn-s" id="zn-ask"><div class="zn-sh"><span><b>' + L("Выберите уровень") + '</b></span></div><div class="zn-b">' + znLevels(gap) + '</div></section>';
  const set = setItems();
  return znCard(set) + '<h3 class="vc-h">' + L("Или выберите упражнение") + '</h3>' + znExercises(set);
}
/** draws the card and the exercises again; f = what keeps the focus */
function znDraw(f) {
  const el = $("#zn"); if (!el || S.tab !== "zone" || S.vz || !S.zp) return;
  el.innerHTML = znHtml(zoneGap());
  const b = f && el.querySelector(f + ":not(:disabled)"); if (b) b.focus({ preventScroll: true });
}
/** the student chose words. The unit of their own class is no choice of their own: practice goes on following the class */
function znSet(un, les, sk) {
  S.un = un; S.les = les; S.sk = sk; setNew();
  if (P.cls && P.cls.un && P.cls.lv === S.lv && P.cls.un === un && !les && !sk) S.own = false;
  savePrefs();
}
function znAct(a, b) {
  const d = b.dataset;
  if (a === "zn-sheet") znSheet(d.k);
  else if (a === "zn-words") { S.zp = "w"; setTab("zone"); window.scrollTo(0, 0); }
  else if (a === "zn-change") { S.zp = "w"; setTab("zone"); window.scrollTo(0, 0); if (!zoneGap()) znSheet("les"); }
  else if (a === "zn-lv") { const same = S.lv === d.lv && !zoneGap(); S.lv = d.lv; if (!same) znSet(S.lv ? znFirst() : 0, "", ""); meClose(); znDraw(); }
  else if (a === "zn-go") { const us = znUnits(), u = us[us.indexOf(S.un) + +d.d]; if (!u) return; znSet(u, "", ""); znDraw('[data-act="zn-go"][data-d="' + d.d + '"]'); }
  else if (a === "zn-les") { znSet(S.un, d.les, d.sk); meClose(); znDraw(); }
  else if (a === "zn-all") { znSet(0, "", ""); meClose(); znDraw(); }
}
/** the top of the page Vocabulary: its name and "smart review", which takes words from every level */
let zoneTopHtml = "";
function zoneTop() {
  const el = $("#zone-top"), show = S.tab === "zone" && !S.vz && !!S.zp, gap = show && zoneGap(), due = show && !gap ? reviewIds().length : 0;
  el.hidden = !show;
  const h = !show ? "" : '<h2 class="zn-h gz-title">' + secName("voc") + '</h2>' + (gap ? "" : due ? vcReview('data-act="vz-go" data-m="review"', L("Умное повторение"), words(due))
    : '<p class="vz-rest"><span aria-hidden="true">✓</span>' + L("Сейчас повторять нечего. Учите новые слова — они вернутся сюда, когда придёт время.") + '</p>');
  if (h === zoneTopHtml) return;                             // the page is drawn twice when it opens: the entrance must not start again
  if (FXV["zone.enter"]) el.classList.remove("fx-in");
  el.innerHTML = zoneTopHtml = h;
  if (h) fxEnter(el, "zone.enter");
}
function renderZoneHome(el) {
  wsPrune();
  const gap = zoneGap();
  zoneTop();
  if (!S.zp) { el.innerHTML = znHub(); return; }
  el.innerHTML = '<div id="zn">' + (gap === "load" ? '<p class="hint center">' + L("Загружаем прогресс…") + '</p>' : znHtml(gap)) + '</div>';
}
/** the name of an exercise on its start page */
function vzName(v) {
  const c = VZ_CARDS.filter(x => x[0] === v.mode)[0];
  return v.speed ? "⚡ " + L("Скоростной раунд") : v.mode === "review" ? L("Умное повторение") : c ? L(c[1]) : L("Практика слов");
}
const vzSet = v => v.set.lv ? ((LV[v.set.lv] || {}).n || v.set.lv) + (v.set.les ? " · " + lesLabel(v.set.les) : (v.set.un ? " · Unit " + v.set.un : "") + (v.set.sk ? " · " + (v.set.sk === "wb" ? "Workbook" : SK_ALL) : "")) : "";
/** which attempts stand on one podium: the same exercise on the same words */
const vzKey = v => v.ids && !v.set.lv ? "" : ["vz", v.mode, v.mode === "review" ? "" : [v.set.lv, v.set.un, v.set.les || v.set.sk].join(".")].join("|");
function renderZoneReady(el) {
  const v = S.vz, n = v.items.length;
  tsStart(el, { x: "nav-back", sub: esc(vzSet(v)), title: esc(vzName(v)), timer: v.speed ? "" : "word",
    text: (v.speed ? '<div class="ts-secs"><b>' + L("Сколько времени?") + '</b>' + seg("ts-sec", [30, 60].map(n => [n, n + " " + L("с")]), v.sec) + '</div>' : "") + '<p>' + (v.speed ? L("Сколько слов вы успеете за {n} секунд?").replace("{n}", v.sec) : L("Вопросов: {n}").replace("{n}", n)) + '</p>' + (v.speed && spBest(v.sec) ? '<p>' + L("Рекорд:") + ' <b>' + spBest(v.sec) + '</b></p>' : "") });
}
function renderZoneDone(el) {
  const v = S.vz, first = !v.fin;
  if (first) v.fin = vzFinish() || { n: 0, ok: [], bad: [] };
  const fin = v.fin;
  if (v.speed) {
    if (first && fin.best) { confetti(true); haptic("success"); }
    tsDone(el, { run: v, key: vzKey(v), x: "vz-home", title: fin.best ? L("Новый рекорд!") : L("Время вышло!"), right: v.right, total: v.answered, xp: fin.n,
      html: '<p class="ts-sub">' + L("Рекорд:") + ' <b>' + spBest(v.sec) + '</b></p><div class="btnrow center"><button type="button" class="btn btn-primary" data-act="vz-again">' + L("Ещё раунд") + '</button>' +
        '<button type="button" class="btn btn-ghost" data-act="vz-home">' + L("К практике") + '</button></div>' });
    return;
  }
  const ids = Object.keys(v.before).filter(id => byId[id]), right = ids.filter(id => v.res[id] === 1 || v.res[id] === -1).length;
  const pct = ids.length ? Math.round(right * 100 / ids.length) : 0;
  if (first && pct === 100 && ids.length >= 5) { confetti(false); haptic("success"); }
  const grade = pct >= 90 ? L("Отличный результат!") : pct >= 70 ? L("Хороший результат!") : pct >= 50 ? L("Неплохо") : L("Давайте ещё потренируемся");
  const missed = ids.filter(id => v.res[id] === 0);
  let h = '<section class="vz-res"><div class="gc-head"><h3>' + L("Ваши слова") + '</h3></div><ul>' + ids.map(id => {
    const r = v.res[id], b = v.before[id], a = wStatus(id);
    return '<li><span class="vz-mark ' + (r === 1 ? "ok" : r === 0 ? "bad" : "mid") + '">' + (r === 1 ? "✓" : r === 0 ? "✗" : r === -1 ? "~" : "–") + '</span><b lang="en">' + esc(byId[id].e[4]) + '</b><span class="vz-st">' +
      (a !== b ? stChip(b) + '<span aria-hidden="true">→</span>' : "") + stChip(a) + '</span></li>';
  }).join("") + '</ul></section>';
  h += '<div class="btnrow center">' + (missed.length ? '<button type="button" class="btn btn-primary" data-act="vz-missed">' + L("Повторить ошибки") + '</button>' : "") +
    (S.from ? '<button type="button" class="btn' + (missed.length ? "" : " btn-primary") + '" data-act="rd-ret">' + rdRetTxt() + '</button>' : "") +
    '<button type="button" class="btn btn-ghost" data-act="vz-again">' + L("Ещё раз") + '</button>' + (S.from ? "" : '<button type="button" class="btn btn-ghost" data-act="vz-home">' + L("К практике") + '</button>') + '</div>';
  tsDone(el, { run: v, key: vzKey(v), x: S.from ? "rd-ret" : "vz-home", title: grade, right: right, total: ids.length, xp: fin.n, html: h });
}
function renderZone() {
  const el = $("#v-zone"); if (!el) return;
  setTimeout(navSync, 0);
  const v = S.vz;
  if (!v) { tsSync(); renderZoneHome(el); return; }
  if (v.phase === "ready") { renderZoneReady(el); return; }
  if (v.phase === "done") { renderZoneDone(el); return; }
  const q = v.items[v.i];
  if (!q) { v.phase = "done"; renderZoneDone(el); return; }
  const p = qHtml(q), sec = vzSec(q), n = v.items.filter(x => !x.retry).length, left = Math.max(0, v.end - Date.now());
  const clock = v.speed ? tsRing(left / (v.sec * 1000), Math.ceil(left / 1000)) : tsClock(v, q, sec);
  el.innerHTML = tsPage({ kb: p.kb, card: p.card, body: p.body, clock: !v.speed && tsLow(p) ? "" : clock, bar: q.done ? vzBar(q) : "",
    top: tsTop(v.speed ? { x: "vz-quit", title: L("Верно:") + ' <b>' + (v.right + (q.done && q.ok ? 1 : 0)) + '</b>', pts: v.pts || 0 }
      : { x: "vz-quit", pct: Math.round((v.i + (q.done ? 1 : 0)) * 100 / v.items.length), n: q.retry ? "🔁 " + L("Ещё раз") : v.i + 1, of: q.retry ? 0 : n, clock: !v.speed && tsLow(p) ? clock : "", pts: v.pts || 0 }) });
  tsAfter(el, { run: v, q: q, done: q.done, sec: sec, late: vzLate, ms: vzStay(q), next: vzNext });
  if (!q.done) tsFocus($("#vz-in"));
  if (q.f === "l" && !q.done && !q.said) { q.said = 1; speak(byId[q.id].e[4]); }
}

/* developers only: ?debug exposes the exercise engine for tests (tests/vocab-audit.html) */
if (/[?&]debug\b/.test(location.search)) window.__vz = { W: W, byId: byId, vzInfo: vzInfo, gapOf: gapOf, collOf: collOf, typedGrade: typedGrade, vzOpts: vzOpts, SHOW: SHOW, wStatus: wStatus, ws: ws, vzStart: vzStart, S: S, GM: GM, fx: { motionOK: motionOK, fxAnswer: fxAnswer, fxBurst: fxBurst, FX: FX, FXV: FXV, FXS: FXS } };
if (/[?&]debug\b/.test(location.search)) window.__gz = { gzLoad: gzLoad, gzRest: gzRest, gzStart: gzStart, gzTests: gzTests, gzTestItems: gzTestItems, gzAnswered: gzAnswered, gzSet: gzSet, gzSpread: gzSpread, gzMixed: gzMixed, gzIds: gzIds, gzParts: gzParts, gzRes: gzRes, GZ_KINDS: GZ_KINDS, GZS: GZS, GZD: GZD, GR: GR, GX: GX, GM: GM, S: S, gzPool: gzPool, gzMake: gzMake, gzOk: gzOk, gzRight: gzRight, gzTopics: gzTopics, gzItemById: gzItemById, gzStars: gzStars, gzT: gzT, gzDue: gzDue, gzOpenIds: gzOpenIds, gzApply: gzApply, gzStart: gzStart, local: () => GZL };
