/* Roadmap Dictionary, part 2 of 11: helpers, word data, state, the student, the server, daily goal, motion, homework.
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const ESCM = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ESCM[c]);
const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nf = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === "en" ? "," : " ");
function rid(n) {
  const a = "abcdefghijklmnopqrstuvwxyz0123456789", b = new Uint8Array(n);
  try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256); }
  let s = ""; for (let i = 0; i < n; i++) s += a[b[i] % 36];
  return s;
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function str(v, max) {
  v = v == null ? "" : String(v);
  v = v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();
  return v.length > max ? v.slice(0, max).trim() : v;
}
const CYR = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e", "ж": "zh", "з": "z", "и": "i", "й": "i", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "h", "ц": "c", "ч": "ch", "ш": "sh", "щ": "sh", "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya" };
function norm(s) {
  s = String(s == null ? "" : s).toLowerCase().replace(/ı/g, "i").replace(/[Ѐ-ӿ]/g, c => (c in CYR ? CYR[c] : c)).replace(/['`´‘’ʻʼ]/g, "");
  try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {}
  return s.replace(/[^a-z0-9]+/g, " ").trim();
}
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
function fmtDate(iso) {
  if (!iso) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.getDate() + " " + (MONTHS_L[LANG] || MONTHS)[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "");
}
function plural(n, one, few, many) {
  if (LANG === "en") return Math.abs(n) === 1 ? one : many;
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}
const words = n => nf(n) + " " + plural(n, L("слово"), L("слова"), L("слов"));
const cleanTg = v => str(v, 64).replace(/^https?:\/\/(www\.)?(t|telegram)\.me\//i, "").replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 32);
function fmtPhone(v) {
  const d = String(v || "").replace(/\D/g, "");
  if (d.length === 12 && d.indexOf("998") === 0) return "+998 " + d.slice(3, 5) + " " + d.slice(5, 8) + " " + d.slice(8, 10) + " " + d.slice(10);
  return v;
}
function lsGet(k, def) { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? def : v; } catch (e) { return def; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

/* ---------- data ---------- */
let base = null;
try { base = JSON.parse(document.getElementById("app-data").textContent); } catch (e) { base = null; }
if (!base || !base.words) base = { settings: {}, words: {} };
const SET = Object.assign({ title: "Roadmap Dictionary", sub: "", foot: "", logo: "", tg: "", phone: "" }, base.settings || {});
/* Words: one file per level, words/<level>.json. The student's own level is loaded before the first screen (boot), the others right after it (wRest).
   Whatever needs a level that is still on its way waits for it in wGate. WX: level → [version, words, units] (kept by review/words.js). */
const WX = base.words, W = [], byId = {}, WON = {}, WPR = {};
LEVELS = ALL_LEVELS.filter(l => WX[l.k]);
const wUrl = lv => "words/" + lv.replace("+", "p") + ".json?v=" + WX[lv][0];
const wAll = () => LEVELS.every(l => WON[l.k]);
const wHas = lv => lv === "*" ? wAll() : !WX[lv] || !!WON[lv];
function wAdd(lv, rows) {
  if (WON[lv]) return;
  const n = LV[lv].i * 1e5;
  rows.forEach((e, i) => {
    if (TR !== "ru" && e[LG.col]) e[7] = e[LG.col];
    const it = { e: e, o: n + i, h: norm(e[4]), u: norm(e[7]), d: norm(e[8]) };
    W.push(it); byId[e[0]] = it;
  });
  W.sort((a, b) => a.o - b.o);
  WON[lv] = true;
}
/** loads a level ("*" = all) once; tries three times, then gives up (the next call starts again) */
function wLoad(lv) {
  if (lv === "*") return Promise.all(LEVELS.map(l => wLoad(l.k)));
  if (wHas(lv)) return Promise.resolve();
  return WPR[lv] || (WPR[lv] = (async () => {
    for (let n = 0; ; n++) {
      try {
        const r = await fetch(wUrl(lv)); if (!r.ok) throw new Error("words " + r.status);
        wAdd(lv, await r.json());
        if (wAll()) { COX = null; W.forEach(it => { it.vz = null; }); }      // the verb exercise looks at every level
        return;
      } catch (e) { if (n >= 2) { WPR[lv] = null; throw e; } await new Promise(ok => setTimeout(ok, 700 * (n + 1))); }
    }
  })());
}
/** the level a click needs: "" = none, "*" = all of them */
function wNeed(a, b) {
  const own = S.keep || S, here = () => (rdHere() || {}).lv || "*", set = () => own.own ? own.lv || "*" : here();
  if (a === "rv-go" || a === "me-mistakes" || (a === "vz-go" && b.dataset.m === "review") || (a === "mis-go" && b.dataset.v === "review")) return "*";
  if (a === "hw-start") return (HW.list.filter(t => String(t.id) === b.dataset.id)[0] || {}).level || "";
  if (a === "tab" || a === "mis-go") { const t = b.dataset.tab || b.dataset.v; return ["dict", "zone", "flash", "quiz"].indexOf(t) < 0 || (t !== "dict" && zoneGap()) ? "" : set(); }
  if (a === "zn-words") return zoneGap() ? "" : set();
  if (a === "lv" || a === "zn-lv") return b.dataset.lv || "*";
  return /^(rd-(les|go|words|level|pklv)|g-words|boss|boss-lv)$/.test(a) ? b.dataset.lv || "" : "";
}
let wTok = 0;
function wGate(a, b) {
  if (wAll()) return false;
  const lv = wNeed(a, b); if (!lv || wHas(lv)) return false;
  const tok = ++wTok;
  if (a === "lv" || a === "zn-lv") meClose();      // the message stands under an open sheet
  toast(L("Загружаем слова…"), 8000);
  wLoad(lv).then(() => { if (tok !== wTok) return; $("#toast").hidden = true; onAct(b); }, () => { if (tok === wTok) toast(L("Не удалось загрузить слова. Проверьте интернет и попробуйте ещё раз."), 5000); });
  return true;
}
/** the server has just told the class or the last activity: its level first, then the page (no words: renderTasks says so) */
async function wHere() { const h = rdHere(); if (h) { try { await wLoad(h.lv); } catch (e) {} } }
/** the other levels, one after another; a failed one is tried again when the internet is back */
async function wRest() {
  try { for (const l of LEVELS) await wLoad(l.k); } catch (e) { addEventListener("online", wRest, { once: true }); setTimeout(() => { if (!wAll()) wRest(); }, 60000); return; }
  if (S.vz || S.fc || S.qz || S.boss || GZS.s || RS.open) return;               // never redraw an exercise
  if (S.tab === "me") renderMe(); else if (S.tab === "zone") { zoneTop(); renderZone(); } else if (S.tab === "tasks") { RD.html = ""; renderTasks(); } else if (S.tab === "dict" && S.q) renderDict();
}
/* Articles (docs/CURIOUS.md; their name was Curious until 2026-12-28, and the code and the sheet keep it: students' results hang on "Curious 1"): the science articles, the newest first, each with its new words (CUW). They come with curious.js, not with the levels, and are in no unit
   and in no word set. A student gets them by finishing the article (then they are in the smart review), and the search finds them. wEvery() = every word of the app */
const CUD = Array.isArray(window.ROADMAP_CURIOUS) ? window.ROADMAP_CURIOUS.filter(x => LV[x.lv] && Array.isArray(x.w)) : [], CUW = [];
CUD.forEach(x => {
  x.cu = true; x.code = "Curious " + x.n; x.key = x.lv + "|" + x.code;
  x.w.forEach(e => { if (byId[e[0]]) return; if (TR !== "ru" && e[LG.col]) e[7] = e[LG.col]; CUW.push(byId[e[0]] = { e: e, o: 9e5 + CUW.length, h: norm(e[4]), u: norm(e[7]), d: norm(e[8]) }); });
});
const wEvery = () => W.concat(CUW);
const cuBy = code => CUD.filter(x => x.code === code)[0] || null;      // "Curious 1" in the sheet and in a word's lesson
/* Skills words: vocabulary from the Develop lessons (lesson code "1A DR" / "1B DL" / "1C DW")
   and the Workbook skills pages ("WB R" / "WB L"). See docs/SKILLS-VOCABULARY.md. */
/* Source names stay in English, as printed in the book. */
const SKILL = { R: ["📖", "reading"], L: ["🎧", "listening"], W: ["✍️", "writing"] };
const SK_ALL = "Develop & Workbook";
const SK_RE = /^(?:(\S+) D([RLW])|WB ([RLW]))$/;
function skillOf(e) { const m = SK_RE.exec(e[3] || ""); return m ? (m[2] || m[3]) : ""; }
function srcName(code) { const m = SK_RE.exec(code || ""); return !m ? "" : m[1] ? "Develop your " + SKILL[m[2]][1] : "Workbook " + SKILL[m[3]][1]; }
function lesLabel(code) { const m = SK_RE.exec(code || ""); return !m ? code : m[1] ? m[1] + " " + srcName(code) : srcName(code); }
function lesBase(e) { const m = SK_RE.exec(e[3] || ""); return m ? (m[1] || "Unit " + e[2]) : e[3]; }
const skMatch = it => !S.sk || (S.sk === "wb" ? /^WB /.test(it.e[3] || "") : !!skillOf(it.e));      // sk: "all" = Develop & Workbook, "wb" = Workbook only
const skAny = (lv, un) => W.some(it => (!lv || it.e[1] === lv) && (!un || it.e[2] === un) && skillOf(it.e));
/* the source filter only makes sense where such words exist: drop it elsewhere */
function skFix() { if (S.sk && !skAny(S.lv, S.un)) S.sk = ""; if (S.les && !!S.sk !== SK_RE.test(S.les)) S.les = ""; }

/* ---------- state ---------- */
/* own: the student chose the level / unit filter themself; otherwise practice uses the unit they are on (setDefault).
   zp: the page of Practice, "" = the two badges, "w" = Vocabulary;
   keep: the student's filters while a lesson or a homework uses its own word set (setUse / setBack).
   from: the lesson page of the road map that words, practice, grammar or functions were opened from (rdFrom / rdRet). */
const S = { tab: API ? "tasks" : "dict", zp: "", own: false, keep: null, from: null, q: "", lv: "", un: 0, les: "", sk: "", sort: "book", shown: PAGE, fcDir: "en", qzDir: "en", qzLen: 0, fc: null, qz: null, hw: null };
function loadPrefs() {
  const p = lsGet(K_PREFS, {});
  if (p.sort === "az" || p.sort === "book") S.sort = p.sort;
  if (p.fcDir === "ru" || p.fcDir === "en") S.fcDir = p.fcDir;
  if (p.qzDir === "ru" || p.qzDir === "en") S.qzDir = p.qzDir;
  if (QZ_LENS.indexOf(p.qzLen) >= 0) S.qzLen = p.qzLen;
  if (p.lv && LV[p.lv]) { S.own = true; S.lv = p.lv; if (p.un) S.un = parseInt(p.un, 10) || 0; if (p.les) S.les = str(p.les, 12); }
  if (p.own) S.own = true;                    // "All" chosen on purpose
  if (p.sk === "all" || p.sk === "wb") S.sk = p.sk;
  skFix();
}
function savePrefs() {
  const f = S.keep || S, own = !!f.own;                   // a lesson's or homework's word set and the default unit never replace the student's own choice
  lsSet(K_PREFS, { sort: S.sort, fcDir: S.fcDir, qzDir: S.qzDir, qzLen: S.qzLen, own: own ? 1 : 0, lv: own ? f.lv : "", un: own ? f.un : 0, les: own ? f.les : "", sk: own ? f.sk : "" });
}

/* ---------- student profile ---------- */
const tgUser = () => (inTG && TG.initDataUnsafe && TG.initDataUnsafe.user) || null;
let P = lsGet(K_PROF, {});
(function initProfile() {
  const u = tgUser();
  const uid = u ? "tg" + u.id : (P.uid && /^web-/.test(P.uid) ? P.uid : "web-" + rid(10));
  if (P.uid !== uid) P = { uid: uid, name: "", group: "" };
  if (!P.name && u) P.name = str([u.first_name, u.last_name].filter(Boolean).join(" "), 60);
  if (u && P.name) P.ok = true;              // in Telegram: use the Telegram name, no sign-up form
  lsSet(K_PROF, P);
})();
const needProfile = () => !!API && (!P.name || !P.ok);

/* ---------- server ---------- */
const CONF = { groups: [], loaded: false };
async function apiGet(params) {
  const url = API + (API.indexOf("?") >= 0 ? "&" : "?") + new URLSearchParams(params).toString();
  const r = await fetch(url, { method: "GET", redirect: "follow" });
  return r.json();
}
async function apiPost(obj) {
  const r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj), redirect: "follow" });
  return r.json();
}
function auth() {
  const u = tgUser();
  return { initData: inTG ? TG.initData : "", uid: P.uid, name: P.name, lang: TR, streak: streakInfo().n, sday: streakInfo().last, tg: u && u.username ? "@" + u.username : "" };
}
let Q = lsGet(K_QUEUE, []);
if (!Array.isArray(Q)) Q = [];
let flushing = false;
function logEvent(ev) {
  flFeed(ev);
  if (!API) return;
  ev.eid = rid(12);
  ev.ts = new Date().toISOString();
  Q.push(ev);
  if (Q.length > 300) Q = Q.slice(-300);
  lsSet(K_QUEUE, Q);
  flush();
}
async function flush() {
  if (flushing || !API || !Q.length || needProfile()) return;
  flushing = true;
  try {
    while (Q.length) {
      const batch = Q.slice(0, 20);
      const res = await apiPost({ action: "log", auth: auth(), events: batch });
      if (!res || !res.ok) break;
      Q.splice(0, batch.length);
      lsSet(K_QUEUE, Q);
      if (res.done) mergeDone(res.done);
      if (batch.some(e => e.type !== "open")) gameSoon();
    }
  } catch (e) {}
  flushing = false;
}
function dailyOpen() {
  const day = new Date().toISOString().slice(0, 10);
  if (lsGet(K_OPEN, "") === day + "|" + P.uid) return;
  lsSet(K_OPEN, day + "|" + P.uid);
  logEvent({ type: "open" });
}


/* ---------- streak, daily goal, celebrations ---------- */
const K_DAYS = "rmr-days-v1", GOAL = 20;
let DAYS = lsGet(K_DAYS, {});
if (!DAYS || typeof DAYS !== "object" || Array.isArray(DAYS)) DAYS = {};
function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function dayBefore(k) { const p = k.split("-"); return dkey(new Date(+p[0], +p[1] - 1, +p[2] - 1)); }
const todayPts = () => DAYS[dkey()] || 0;
/* The flame (days in a row), the same rules as in Code.gs → FLAME: a day counts with one finished exercise (before FLAME.from one right answer
   was enough); once in `every` days a missed day can be saved with `save` finished exercises on the next day. */
const K_EXD = "rmr-exdays-v1", FLAME = { from: "2027-01-04", save: 2, every: 7 };
let EXD = lsGet(K_EXD, {});     // finished exercises of each day on this phone
if (!EXD || typeof EXD !== "object" || Array.isArray(EXD)) EXD = {};
function exDone(e) {
  if (e.type === "cards") return e.total > 0;
  if (!/^(quiz|grammar|gpractice|function|practice|reading|boss)$/.test(e.type) || !e.total || !e.correct) return false;
  if (e.type === "boss" && e.answered - e.correct >= 3) return true;
  return e.answered >= e.total && (!/^speed/.test(e.dir || "") || e.answered >= 5);
}
/** called for every saved result */
function flFeed(e) {
  if (!exDone(e)) return;
  const was = flameNow(), fr = (frData() || { list: [] }).list, open = fr.filter(x => frNow(x).st !== "both"), k = dkey(); EXD[k] = (EXD[k] || 0) + 1;
  Object.keys(EXD).sort().slice(0, -90).forEach(x => { delete EXD[x]; });
  lsSet(K_EXD, EXD);
  const now = flameNow();
  if (was.save && !now.save) { confetti(false); toast("🔥 " + L("Огонёк спасён!") + " " + now.n + " " + daysWord(now.n), 4500); }
  else if (k >= FLAME.from && !was.today && now.n >= 2) toast("🔥 " + now.n + " " + daysWord(now.n) + "! " + L("Так держать!"), 3500);
  const both = open.filter(x => frNow(x).st === "both")[0];      // this exercise also lit a flame with a friend
  if (both) { const y = frNow(both); toast("🔥 " + String(both.name).trim().split(/\s+/)[0] + " + " + L("Вы") + ": " + y.n + " " + daysWord(y.n) + "!", 4500); }
  renderStreak();
}
/** the days in a row as this phone knows them */
function streakInfo() {
  const t = dkey(), fed = k => k >= FLAME.from ? EXD[k] > 0 : DAYS[k] > 0 || EXD[k] > 0, gap = (a, n) => { let k = t; while (n--) k = dayBefore(k); return a === k; };
  let n = 0, last = "", sv = 0, at = "";
  const can = day => day >= FLAME.from && n >= 2 && last === dayBefore(dayBefore(day)) && (!at || (Date.parse(day) - Date.parse(at)) / 864e5 >= FLAME.every);
  Object.keys(Object.assign({}, DAYS, EXD)).filter(fed).sort().forEach(k => {
    sv = can(k) ? n : 0; n = last === dayBefore(k) ? n + 1 : 1; last = k;
    if (sv && EXD[k] >= FLAME.save) { n = sv + 1; sv = 0; at = k; }
  });
  const on = last === t, sn = on ? sv : can(t) ? n : 0;
  return { n: on || gap(last, 1) ? n : 0, today: on, last: last, save: sn ? { n: sn, left: Math.max(1, FLAME.save - (EXD[t] || 0)) } : null };
}
/** … and together with what the server knows from the student's other devices */
function flameNow() {
  const me = streakInfo(), d = typeof GM !== "undefined" && GM.data, sv = d && d.streak, t = dkey(), day = sv && d.last7 && d.last7[6] ? d.last7[6][0] : "";
  if (!sv || day !== t && day !== dayBefore(t)) return me;
  const fresh = day === t, f = Math.max(EXD[t] || 0, fresh && sv.f || 0), on = me.today || fresh && !!sv.today;
  if (fresh && sv.save && me.n <= 1) return f >= FLAME.save ? { n: sv.save.n + 1, today: true, last: me.last, save: null } : { n: f ? 1 : 0, today: f > 0, last: me.last, save: { n: sv.save.n, left: FLAME.save - f } };
  const n = fresh ? sv.now + (on && !sv.today ? 1 : 0) : sv.today ? sv.now + (on ? 1 : 0) : 0;
  return n >= me.n ? { n: n, today: on, last: me.last, save: n > 1 ? null : me.save } : me;
}
/** the last 7 days: was the flame fed? */
function flameDays() {
  const d = GM.data, out = []; let k = dkey();
  for (let i = 6; i >= 0; i--) {
    const at = d && d.last7 ? d.last7.findIndex(x => x[0] === k) : -1, sv = at < 0 ? 0 : d.streak && d.streak.days ? d.streak.days[at] : (d.act28 || [])[21 + at];
    out.unshift({ k: k, on: !!sv || EXD[k] > 0 || k < FLAME.from && DAYS[k] > 0 }); k = dayBefore(k);
  }
  return out;
}
/** our own drawing: three layers, each flickers at its own speed; sparks fly only when today is done. cls: on / low (not yet today) / off (grey) */
const flSvg = (cls, n) => '<span class="fl-f ' + cls + '"><svg viewBox="0 0 100 116" aria-hidden="true"><path class="f1" d="M52 3c6 17-7 27-17 40-4-3-6-8-6-13C16 42 6 56 6 73c0 24 20 40 44 40s44-16 44-40C94 46 74 34 52 3z"/><path class="f2" d="M52 32c3 12-6 19-13 29-3-2-5-6-5-10-8 8-13 15-13 25 0 17 13 29 29 29s29-12 29-29c0-18-14-25-27-44z"/><path class="f3" d="M50 64c2 7-3 10-7 15-4 4-7 8-7 13 0 8 6 13 14 13s14-5 14-13c0-10-9-15-14-28z"/></svg>' + (cls.indexOf("on") === 0 ? '<i></i><i></i><i></i>' : "") + (n == null ? "" : '<b>' + nf(n) + '</b>') + '</span>';
const flState = f => f.save || !f.n ? "off" : f.today ? "on" : "low", flNum = f => f.save ? f.save.n : f.n;
const flSay = f => f.save ? (f.save.left > 1 ? L("Вчера вы пропустили день. Закончите сегодня 2 упражнения, и огонёк вернётся!") : L("Ещё одно упражнение, и огонёк вернётся!"))
  : f.today ? L("Сегодня огонёк горит!") : f.n ? L("Закончите одно упражнение, и огонёк вырастет!") : L("Закончите одно упражнение, и огонёк загорится!");
const flChain = () => '<span class="fl-c">' + flameDays().map((x, i) => '<span class="' + (x.on ? "on" : "") + (i === 6 ? " now" : "") + '"><i>' + (x.on ? "✓" : "") + '</i><small>' + L(WEEKDAYS[(new Date(x.k + "T12:00:00").getDay() + 6) % 7]) + '</small></span>').join("") + '</span>';
/** the row on top of the home page; a tap opens the window */
function flRow() {
  const f = flameNow(), n = flNum(f);
  return '<button type="button" class="fl-row" data-act="flame" data-me="flame" aria-haspopup="dialog" aria-label="' + esc(L("Ваш огонёк") + ": " + n + " " + daysWord(n) + ". " + flSay(f)) + '">' + flSvg(flState(f), n) + '<span class="fl-t"><strong>' + daysWord(n) + '</strong>' + flChain() + '</span></button>';
}
function flSheet() {
  const f = flameNow(), n = flNum(f), p = Math.min(todayPts(), GOAL), best = Math.max(n, GM.data && GM.data.streak && GM.data.streak.best || 0);
  return '<section class="gcard fl"><div class="gc-head"><h3>' + L("Ваш огонёк") + '</h3><span class="gc-tag">' + L("Рекорд: {n}").replace("{n}", nf(best)) + '</span></div>' +
    '<div class="fl-card"><div class="fl-top">' + flSvg(flState(f), n) + '<div><strong>' + daysWord(n) + '</strong><p>' + flSay(f) + '</p></div></div>' + flChain() +
    (f.today && !f.save ? "" : '<button type="button" class="fl-go" data-act="mis-go" data-v="zone">' + L("Позаниматься") + '</button>') + '</div>' +
    '<p class="fl-goal">' + L("Цель на сегодня:") + ' <b>' + p + ' / ' + GOAL + '</b> ' + L("правильных ответов") + '</p>' +
    frSheet() + '<p class="gc-foot">' + L("День засчитан, когда закончено хотя бы одно упражнение. Пропустили день? Раз в неделю огонёк можно спасти: на следующий день закончите 2 упражнения.") + '</p></section>';
}
function flOpen() { FRS.del = FRS.msg = ""; TD.html.flame = flSheet(); meOpen("flame"); }
const daysWord = n => plural(n, L("день"), L("дня"), L("дней")) + " " + L("подряд");
function addPoints(n) {
  const k = dkey(), before = DAYS[k] || 0;
  DAYS[k] = before + n;
  const keys = Object.keys(DAYS).sort();
  if (keys.length > 90) keys.slice(0, keys.length - 90).forEach(x => { delete DAYS[x]; });
  lsSet(K_DAYS, DAYS);
  const st = flameNow();
  if (before < GOAL && DAYS[k] >= GOAL) {
    confetti(true); haptic("success");
    toast(L("Дневная цель выполнена! 🎉") + " 🔥 " + st.n + " " + daysWord(st.n), 4500);
  } else if (before === 0 && st.n >= 2 && k < FLAME.from) {
    toast("🔥 " + st.n + " " + daysWord(st.n) + "! " + L("Так держать!"), 3500);
  }
  renderStreak();
}
function renderStreak() {
  const el = $("#h-total"); if (!el) return;
  const st = flameNow(), p = Math.min(todayPts(), GOAL);
  el.classList.toggle("cold", !st.today);
  el.classList.toggle("goal-done", p >= GOAL);
  el.setAttribute("aria-label", L("Серия и цель на сегодня"));
  el.innerHTML = '<span class="hd-pill" data-fxs="goal" data-v="' + (p >= GOAL ? 1 : 0) + '"><span class="fl" aria-hidden="true">🔥</span>' + st.n + '</span>' +
    '<span class="hd-pill hd-goal">' + (p >= GOAL ? "✓ " : "") + p + '<i>/ ' + GOAL + '</i><span class="gbar"><span data-fxw="hdr.goal" style="width:' + Math.round(p * 100 / GOAL) + '%"></span></span></span>';
}
function haptic(kind) {
  try {
    if (!inTG || !TG.HapticFeedback) return;
    if (kind === "light") TG.HapticFeedback.impactOccurred("light");
    else TG.HapticFeedback.notificationOccurred(kind);
  } catch (e) {}
}
function confetti(big) {
  if (!motionOK()) return;
  const c = document.createElement("canvas"), dpr = window.devicePixelRatio || 1;
  c.className = "confetti"; c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext("2d"); g.scale(dpr, dpr);
  const cols = ["#E8590C", "#F5B301", "#2F9E44", "#1C7ED6", "#D6336C", "#7048E8"];
  const P = [], N = big ? 150 : 80;
  for (let i = 0; i < N; i++) {
    P.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
  }
  const t0 = performance.now();
  (function frame(t) {
    const life = (t - t0) / 2600;
    g.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => {
      p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.globalAlpha = Math.max(0, 1 - life * life); g.translate(p.x, p.y); g.rotate(p.r);
      g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    });
    if (life < 1) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

/* ---------- motion: answer effects, combos, growing bars, counting numbers, unlock flashes ----------
   Off when the student switches the animations off in Оформление (html.calm) or the phone asks for reduced motion.
   Markup hooks (picked up by an observer after every render):
     data-fxw="key" / data-fxh="key"  a bar grows (width / height) from its last value, or from 0 on a new visit
     data-fxn="key" data-v="123"      a number counts up the same way
     data-fxs="key" data-v="1"        a state: when it goes up (mission done, badge unlocked, new level) → class fx-just
   Keys start with the tab ("me.", "tasks."): opening a tab plays them again; "hdr." keys are never reset. */
const K_MOTION = "rmr-motion-v1";
let CALM = lsGet(K_MOTION, "") === "calm";
document.documentElement.classList.toggle("calm", CALM);
function motionOK() {
  if (CALM) return false;
  try { return !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return true; }
}
function setCalm(on) { CALM = !!on; lsSet(K_MOTION, CALM ? "calm" : ""); document.documentElement.classList.toggle("calm", CALM); }
const FXV = {}, FXS = {}, FX = { combo: 0 };
const fk = name => S.tab + "." + name;
function fxReset(tab) { Object.keys(FXV).forEach(k => { if (k.indexOf(tab + ".") === 0) delete FXV[k]; }); }
function fxCount(el, from, to) {
  const t0 = performance.now(), dur = Math.min(1100, 500 + Math.abs(to - from) * 8);
  (function f(t) {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = nf(Math.round(from + (to - from) * e));
    if (k < 1 && el.isConnected) requestAnimationFrame(f);
  })(t0);
}
function fxScan() {
  const go = motionOK();
  document.querySelectorAll("[data-fxw]:not([data-fxd]),[data-fxh]:not([data-fxd])").forEach(el => {
    el.dataset.fxd = 1;
    const p = el.dataset.fxw ? "width" : "height", key = el.dataset.fxw || el.dataset.fxh, to = parseFloat(el.style[p]) || 0, from = FXV[key];
    FXV[key] = to;
    if (!go || from === to) return;
    const fin = el.style[p];
    el.style.transition = "none"; el.style[p] = (from || 0) + "%";
    void el.offsetWidth;
    el.style.transition = ""; el.style[p] = fin;
  });
  document.querySelectorAll("[data-fxn]:not([data-fxd])").forEach(el => {
    el.dataset.fxd = 1;
    const key = el.dataset.fxn, to = +el.dataset.v || 0, from = FXV[key] == null ? 0 : FXV[key];
    FXV[key] = to;
    if (go && from !== to) { el.textContent = nf(from); fxCount(el, from, to); }
  });
  document.querySelectorAll("[data-fxs]:not([data-fxd])").forEach(el => {
    el.dataset.fxd = 1;
    const key = el.dataset.fxs, v = +el.dataset.v || 0, was = FXS[key];
    FXS[key] = v;
    if (go && was != null && v > was) { el.classList.add("fx-just"); if (el.dataset.fxb) setTimeout(() => fxBurst(el), 120); }
  });
  document.querySelectorAll(".score-big:not([data-fxd])").forEach(el => {
    el.dataset.fxd = 1;
    const m = /^(\D*)(\d+)(.*)$/.exec(el.textContent);
    if (!go || !m || !+m[2]) return;
    const num = document.createElement("span"); el.textContent = m[1]; el.appendChild(num); el.appendChild(document.createTextNode(m[3]));
    fxCount(num, 0, +m[2]);
  });
}
/** a tab's cards rise in one after another, once per visit */
function fxEnter(el, key) {
  if (!el || FXV[key] || !motionOK()) return;
  FXV[key] = 1;
  el.classList.add("fx-in");
  setTimeout(() => el.classList.remove("fx-in"), 1600);
}
/** sparks fly out of an element (a right answer, an unlocked badge) */
function fxBurst(el) {
  if (!el || !el.isConnected || !motionOK()) return;
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const box = document.createElement("div");
  box.className = "fx-burst"; box.style.left = (r.left + r.width / 2) + "px"; box.style.top = (r.top + r.height / 2) + "px";
  let s = "";
  for (let i = 0; i < 12; i++) {
    const a = i * 30 + Math.random() * 20, d = 40 + Math.random() * 34 + Math.min(60, r.width / 4);
    s += '<i style="--dx:' + Math.round(Math.cos(a * Math.PI / 180) * d) + 'px;--dy:' + Math.round(Math.sin(a * Math.PI / 180) * d * .7) + 'px;--d:' + (Math.random() * .08).toFixed(2) + 's"' + (i % 3 ? "" : ' class="st"') + '></i>';
  }
  box.innerHTML = s;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 900);
}
/** after every graded answer: sparks on the right one, a chip for 3, 5, 10… right answers in a row */
function fxAnswer(ok, root) {
  FX.combo = ok ? FX.combo + 1 : 0;
  if (!ok || !motionOK()) return;
  const n = FX.combo;
  requestAnimationFrame(() => {
    const el = root && root.querySelector(".opt.correct,.vz-in.ok,.vz-slots.ok,.gz-fill.ok,.gz-line.ok,.gz-in.ok,.gz-fb.ok,.fb.ok");
    fxBurst(el);
    if (n === 3 || n === 5 || n % 10 === 0) {
      const old = $(".fx-combo"); if (old) old.remove();
      const c = document.createElement("div");
      c.className = "fx-combo" + (n >= 10 ? " hot" : ""); c.setAttribute("aria-hidden", "true");
      c.textContent = (n >= 10 ? "🔥🔥 " : "🔥 ") + L("{n} подряд!").replace("{n}", n);
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1700);
    }
  });
}
/** the flashcard turns over with the 3D flip instead of jumping */
function fcFlip() {
  const was = S.fc.flipped;
  S.fc.flipped = !was; const n = lsGet("rmr-fc-hint", 0); if (n < 3) lsSet("rmr-fc-hint", n + 1);
  renderFlash();
  const c = $(".fc"); if (!c || !motionOK()) return;
  c.classList.toggle("flipped", was); void c.offsetWidth; c.classList.toggle("flipped", !was);
}
try { new MutationObserver(fxScan).observe(document.body, { childList: true, subtree: true }); } catch (e) {}

/* ---------- homework ---------- */
const K_HW = "rmr-hw-v1";
const HW = { loading: false, loaded: false, err: "", list: [] };
(() => { const c = lsGet(K_HW, null); if (c && c.uid === P.uid && Array.isArray(c.list)) HW.list = c.list; })();      // shown at once, then refreshed
let DONE = lsGet(K_DONE, {});
function mergeDone(list) {
  if (!Array.isArray(list)) return;
  list.forEach(id => { if (!DONE[id]) DONE[id] = { at: new Date().toISOString() }; });
  lsSet(K_DONE, DONE);
}
async function loadTasks() {
  if (!API || HW.loading || needProfile()) return;
  HW.loading = true; HW.err = "";
  if (S.tab === "tasks") renderTasks();
  try {
    const res = await apiGet({ action: "tasks", uid: P.uid });
    if (!res || !res.ok) throw new Error((res && res.error) || "bad");
    if (typeof res.group === "string" && res.group !== P.group) { P.group = str(res.group, 40); lsSet(K_PROF, P); renderLvl(); }   // the teacher sets the group in the sheet
    if (res.cls && WX[res.cls.lv]) await wLoad(res.cls.lv).catch(() => {});        // rdClass checks the lesson code against its words
    if (res.cls !== undefined) rdClass(res.cls);                                                                       // … and the group's level and current lesson
    HW.list = Array.isArray(res.tasks) ? res.tasks : [];
    lsSet(K_HW, { uid: P.uid, list: HW.list });
    HW.list.forEach(t => { if (t.done && !DONE[t.id]) DONE[t.id] = { pct: t.best, at: t.doneAt || "" }; });
    lsSet(K_DONE, DONE);
    HW.loaded = true;
  } catch (e) {
    HW.err = L("Не удалось загрузить задания. Проверьте интернет и попробуйте ещё раз.");
  }
  await wHere();
  HW.loading = false;
  renderTabs();
  if (S.tab === "tasks") renderTasks(); else zoneFresh();
}
/** the class's level or the profile has just arrived: the practice page and the dictionary follow */
function zoneFresh() { dictFresh(); if (S.tab === "zone" && !S.vz) { setDefault("zone"); zoneTop(); renderZone(); } }
const taskDone = t => !!(t.done || DONE[t.id]);
function taskBest(t) {
  const a = DONE[t.id] && DONE[t.id].pct, b = t.best;
  if (a == null) return b; if (b == null) return a; return Math.max(a, b);
}
function dueState(t) {
  if (!t.due) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t.due); if (!m) return "";
  const end = new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59);
  return Date.now() > end.getTime() ? "late" : "open";
}
function setLabel(t) {
  const l = LV[t.level];
  return (l ? l.n : t.level) + (t.unit ? " · Unit " + t.unit : "") + (t.lesson ? " · " + lesLabel(t.lesson) : "");
}
function taskItems(t) {
  return W.filter(it => it.e[1] === t.level && (!t.unit || it.e[2] === +t.unit) && (!t.lesson || it.e[3] === t.lesson));
}
/** The home tab: open homework → the road of one unit (or a lesson page) → review, missions, finished homework. */
function renderTasks() {
  const el = $("#v-tasks");
  if (RS.open) return;                                       // a story lies over the page: rsShut draws it, and the student sees what is new
  if (!API) { el.innerHTML = ""; return; }
  const first = wlOn(), wl = (RD.les || (RD.lv ? RD : rdHere()) || {}).lv;
  document.documentElement.classList.toggle("wl-on", first);
  if (wl && !wHas(wl)) {                                     // the words of this level are still on their way
    el.innerHTML = RD.html = '<p class="hint center">' + L("Загружаем слова…") + '</p>';
    wLoad(wl).then(() => { if (S.tab === "tasks") renderTasks(); }, () => {
      if (S.tab === "tasks") el.innerHTML = RD.html = emptyBlock(L("Нет связи"), L("Не удалось загрузить слова. Проверьте интернет и попробуйте ещё раз."), '<button type="button" class="btn btn-primary" data-act="rd-here">' + L("Повторить") + '</button>');
    });
    return;
  }
  if (RD.les && !rdLesson(RD.les.lv, RD.les.l)) RD.les = null;
  const h = RD.les ? rdPageHtml() : first ? wlHtml() : langFirst() + flTop() + hwTop() + rdHome() + (hwOpen().length ? "" : hwRest());      // with open homework the finished ones stand in its sheet
  if (!RD.les) tdSheets();
  if (h === RD.html) return;                                 // fresh data, same page: keep it as it is
  const old = el.querySelector(".rd-old"), open = old && old.open;
  if (FXV["tasks.enter"]) el.classList.remove("fx-in");      // the entrance plays once per visit
  el.innerHTML = RD.html = h;
  if (open && el.querySelector(".rd-old")) el.querySelector(".rd-old").open = true;
  fxEnter(el, "tasks.enter");
}
/** the first visits: the language switch on top, until a language is tapped (later it is in the profile, the theme gallery and the footer) */
const langFirst = () => !lsGet(K_LANG, "") ? '<div class="rd-lang"><b>Язык · Til</b>' + langSw() + '</div>' :
  LANG === "en" && !lsGet(K_TR, "") ? '<div class="rd-lang"><b>' + TR_LABEL + '</b>' + trSw() + '</div>' : "";
const taskNeed = t => L("Нужно ") + (t.type === "cards" ? L("пройти все карточки") : L("набрать не меньше ") + (t.minScore || 70) + "%");
/** the sheets of the home page: all homework, the missions, the challenge */
const TD = { html: {} };
function tdSheets() {
  const was = ME.open && TD.html[ME.open];
  TD.html.tdhw = hwSheet(); TD.html.tdmis = missionsCard(); TD.html.tdch = chalCard(); TD.html.flame = flSheet();
  if (was && TD.html[ME.open] !== was) meFill();             // fresh data under an open sheet
}
const hwOpen = () => HW.list.filter(t => !taskDone(t)).sort((a, b) => String(a.due || "9999").localeCompare(String(b.due || "9999")));
const hwWhen = t => !t.due ? L("Домашнее задание") : dueState(t) === "late" ? L("Срок прошёл:") + " " + esc(fmtDate(t.due)) : L("Задание до {d}").replace("{d}", esc(fmtDate(t.due)));
const hwBtn = t => '<button type="button" class="btn btn-primary btn-small" data-act="hw-start" data-id="' + esc(t.id) + '"' + (taskItems(t).length ? "" : " disabled") + '>' + L("Начать") + '</button>';
/** open homework on top of the home page: the earliest deadline, the others as a stack behind it; a tap opens the list */
function hwTop() {
  const open = hwOpen(), t = open[0], n = open.length;
  let h = "";
  if (HW.err && !HW.loaded) h += '<div class="resbar"><p>' + esc(HW.err) + '</p><button type="button" class="btn btn-ghost btn-small" data-act="hw-reload">' + L("Повторить") + '</button></div>';
  if (t) h += '<div class="td-hw' + (n > 1 ? " td-many" : "") + '">' + (n > 2 ? '<i class="s2"></i>' : "") + (n > 1 ? '<i class="s1"></i>' : "") + '<div class="td-hc' + (dueState(t) === "late" ? " late" : "") + '">' +
    '<button type="button" class="td-hb" data-act="me-open" data-me="tdhw" aria-haspopup="dialog"><span><small>' + hwWhen(t) + '</small><b>' + esc(t.title || setLabel(t)) + '</b>' + (t.note ? '<small class="nt">' + esc(t.note) + '</small>' : "") + '</span>' +
    (n > 1 ? '<em aria-label="' + L("Все задания") + ": " + n + '">+' + (n - 1) + '</em>' : RD_IC.next) + '</button>' + hwBtn(t) + '</div></div>';
  return h;
}
function hwSheet() {
  const open = hwOpen(); if (!open.length) return "";
  return '<h3 class="fn-h">' + L("Все задания") + '</h3><ul class="rd-hw">' + open.map(t => {
    const best = taskBest(t);
    return '<li' + (dueState(t) === "late" ? ' class="late"' : "") + '><div><small>' + hwWhen(t) + '</small><b>' + esc(t.title || setLabel(t)) + '</b><small>' +
      [t.title ? esc(setLabel(t)) : "", taskNeed(t), words(taskItems(t).length), best != null && t.type !== "cards" ? L("Лучший результат:") + " " + best + "%" : ""].filter(Boolean).join(" · ") + '</small>' +
      (t.note ? '<small>' + esc(t.note) + '</small>' : "") + '</div>' + hwBtn(t) + '</li>';
  }).join("") + '</ul>' + hwRest();
}
/** the end of the home page: finished homework, or a note that there is none */
function hwRest() {
  if (!HW.loaded && !HW.list.length) return "";
  const re = '<button type="button" class="btn btn-ghost btn-small" data-act="hw-reload">' + L("Обновить") + '</button>';
  if (!HW.list.length) return '<div class="resbar"><p>' + L("Заданий пока нет. Когда учитель задаст домашнее задание, оно появится вверху этой страницы.") + '</p>' + re + '</div>';
  const done = HW.list.filter(taskDone).sort((a, b) => String(b.due || "").localeCompare(String(a.due || "")));
  if (!done.length) return "";
  return '<details class="gcard rd-old"><summary>' + L("Выполненные задания") + ' (' + done.length + ')</summary><ul class="tasks">' + done.map(t => {
    const best = taskBest(t), n = taskItems(t).length, l = LV[t.level] || ALL_LEVELS[0];
    return '<li class="task is-done" style="--c:var(' + l.c + ')"><div class="task-top"><span class="lvtag">' + esc(setLabel(t)) + '</span><span class="task-type">' + (t.type === "cards" ? L("Карточки") : L("Тест")) + '</span></div>' +
      '<h3>' + esc(t.title || setLabel(t)) + '</h3>' + (t.note ? '<p class="task-note">' + esc(t.note) + '</p>' : "") +
      '<p class="task-meta">' + (t.due ? L("Срок:") + " <b>" + esc(fmtDate(t.due)) + "</b> · " : "") + taskNeed(t) + " · " + words(n) + '</p>' +
      '<p class="task-state ok">' + L("✓ Выполнено") + (best != null && t.type !== "cards" ? " · " + best + "%" : "") + '</p>' +
      '<div class="btnrow"><button type="button" class="btn btn-ghost" data-act="hw-start" data-id="' + esc(t.id) + '"' + (n ? "" : " disabled") + '>' + L("Повторить") + '</button></div></li>';
  }).join("") + '</ul><div class="btnrow center">' + re + '</div></details>';
}
function startTask(id) {
  const t = HW.list.filter(x => String(x.id) === String(id))[0];
  if (!t) return;
  const items = taskItems(t);
  if (!items.length) return;
  const half = S.hw && String(S.hw.id) === String(id) && (t.type === "cards" ? S.fc && S.fc.deck.length && S.fc.known && !S.fc.custom : S.qz && S.qz.phase === "run" && !S.qz.review);
  S.hw = t; S.boss = null;
  setUse(t.level, t.unit, t.lesson);
  S.shown = PAGE; S.q = ""; $("#q").value = "";
  if (half) setTab(t.type === "cards" ? "flash" : "quiz");      // left in the middle: go on from there
  else if (t.type === "cards") { fcNew(); setTab("flash"); }
  else {
    const want = parseInt(t.questions, 10) || 0;
    qzStart(null, want);
    setTab("quiz");
  }
  window.scrollTo(0, 0);
}
function finishTask(kind, pct) {
  const t = S.hw; if (!t) return false;
  const ok = kind === "cards" ? t.type === "cards" : (t.type !== "cards" && pct >= (t.minScore || 70));
  if (ok) {
    const prev = DONE[t.id] || {};
    DONE[t.id] = { pct: pct == null ? prev.pct : Math.max(pct, prev.pct || 0), at: new Date().toISOString() };
    lsSet(K_DONE, DONE);
  }
  return ok;
}
