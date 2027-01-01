/* Roadmap Dictionary, part 9 of 11: the home tab: road map and lesson pages (docs/ROAD-MAP.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ================= Road map: the home tab =================
   One unit is one road: its lessons are the stops and the Unit Boss stands at the end. A stop opens the lesson page with
   that lesson's words, grammar or functions and the PDF: only data the app already has. The teacher writes each group's
   level and current lesson in the Groups sheet (Code.gs → classFor); without them the road opens where the student was last.
   Nothing is locked, and the road gives no XP of its own. Docs: docs/ROAD-MAP.md */
const K_ROAD = "rmr-road-v1";
const RD = { lv: "", un: 0, les: null, pk: "", y: 0, html: "" };      // unit on screen ("" = where the student is), open lesson page, level in the unit picker
const rdSvg = (d, n) => '<svg width="' + (n || 24) + '" height="' + (n || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const RD_IC = {
  hw: rdSvg('<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5V3h6v1.5M9 13l2.2 2.2L15.5 11"/>'),
  words: rdSvg('<rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V17"/>'),
  VB: rdSvg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5zM5 18.5A1.5 1.5 0 0 0 6.5 20H19M9 7.5h6M9 11h4"/>'),
  DR: rdSvg('<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V19"/>'),
  DL: rdSvg('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4.5" height="7" rx="2"/><rect x="16.5" y="13.5" width="4.5" height="7" rx="2"/>'),
  DW: rdSvg('<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19zM14.5 6l3.5 3.5"/>'),
  gram: rdSvg('<path d="M3 18L8 6l5 12M4.7 14h6.6M15 8h6M15 13h6M15 18h6"/>'),
  func: rdSvg('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3A1.5 1.5 0 0 1 4 11.5z"/><path d="M19 9h.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H19v3l-3.5-3H12a1.5 1.5 0 0 1-1.5-1.5V16"/>'),
  pdf: rdSvg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>'),
  back: rdSvg('<path d="M15 5l-7 7 7 7"/>', 22), next: rdSvg('<path d="M9 5l7 7-7 7"/>', 22), down: rdSvg('<path d="M6 9.5l6 6 6-6"/>', 20),
  share: rdSvg('<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>', 21),
  crown: '<svg width="32" height="28" viewBox="0 0 34 30" fill="currentColor" aria-hidden="true"><path d="M3 8l7 6.5L17 3l7 11.5L31 8l-3 16H6z"/><rect x="6" y="25.5" width="22" height="3.5" rx="1.7"/></svg>'
};

/* ---- the course: level → unit → lesson code → word ids ---- */
const RDX = {}, RDL = {};
function rdIdx(lv) {
  if (!WON[lv]) { const x = {}; wUnits(lv).forEach(u => { x[u] = {}; }); return x; }      // not loaded yet: not kept
  if (!RDX[lv]) { const x = RDX[lv] = {}; W.forEach(it => { if (it.e[1] !== lv) return; const u = x[it.e[2]] || (x[it.e[2]] = {}); (u[it.e[3]] || (u[it.e[3]] = [])).push(it.e[0]); }); }
  return RDX[lv];
}
const rdUnits = lv => Object.keys(rdIdx(lv)).map(Number).sort((a, b) => a - b);
/** one lesson: its core words, its extra word lists (vocabulary bank, Develop pages), its grammar or function topic; null if there is none */
function rdLesson(lv, l) {
  const k = lv + "|" + l; if (RDL[k] !== undefined) return RDL[k];
  const un = parseInt(l, 10) || 0, u = (LV[lv] && rdIdx(lv)[un]) || {}, top = kind => (GR[lv] || []).filter(x => x.l === l && grKind(x) === kind)[0] || null;
  const o = { lv: lv, l: l, un: un, core: u[l] || [], extra: ["VB", "DR", "DL", "DW"].filter(c => u[l + " " + c]).map(c => ({ k: c, c: l + " " + c, ids: u[l + " " + c] })), g: top("g"), f: top("f") };
  const r = o.core.length || o.extra.length || o.g || o.f ? o : null;
  return WON[lv] || !WX[lv] ? (RDL[k] = r) : r;
}
const rdLessons = (lv, un) => "ABCD".split("").map(x => rdLesson(lv, un + x)).filter(Boolean);
/** the stop's name: the grammar or function topic; A2+ has no topics, so a few of its words */
function rdTitle(o) {
  if (o.g || o.f) return (o.g || o.f).t;
  const w = o.core.map(id => byId[id].e[4]), s = w.filter(x => x.length <= 14);
  return (s.length >= 3 ? s : w).slice(0, 3).join(", ") + "…";
}

/* ---- progress of a lesson ---- */
const rdKnown = id => { const w = ws(id); return !!w && (w[0] > 0 || w[1] > 0); };      // answered right at least once
/** words 80 % met and right, grammar ★★ and functions 80 % = the stop is done (whatever of these the lesson has) */
function rdProg(o) {
  const n = o.core.length, w = o.core.filter(rdKnown).length, p = { n: n, w: w, st: -1, fn: -1, fm: 0 }, parts = [], d = o.f && gxData(o.lv, o.l);
  if (n) parts.push([w / n, w >= n * 0.8]);
  if (o.g && gzHas(o.lv, o.l)) { p.st = gzStars(o.lv, o.l); parts.push([p.st / 3, p.st >= 2]); }
  if (d) {
    p.fm = gxMax(d); p.fn = Math.min(p.fm, Math.max(GXB[gxKey(o.lv, o.l, "f")] || 0, (GM.data && GM.data.fx && GM.data.fx[o.lv + "|" + o.l]) || 0));
    parts.push([p.fn / p.fm, p.fn >= p.fm * 0.8]);
  }
  p.pct = parts.length ? Math.round(parts.reduce((s, x) => s + x[0], 0) * 100 / parts.length) : 0;
  p.done = parts.length > 0 && parts.every(x => x[1]);
  return p;
}

/* ---- where the student is ---- */
/** the class's level and current lesson, kept on the phone so the road shows at once next time */
function rdClass(c) {
  const lv = c && LV[c.lv] && rdUnits(c.lv).length ? c.lv : "", un = lv && rdUnits(lv).indexOf(parseInt(c.l, 10)) >= 0 ? parseInt(c.l, 10) : 0;      // (a D lesson of A2+ has no page in the app: only the unit is known)
  const was = P.cls || null, now = lv ? { lv: lv, un: un, l: un && rdLesson(lv, c.l) ? c.l : "" } : null;
  if (JSON.stringify(was) === JSON.stringify(now)) return;
  P.cls = now; lsSet(K_PROF, P);
  if (now && (!was || was.lv !== now.lv || was.un !== now.un)) {      // a new unit or level: the road and practice move on with the class
    if (!RD.les) { RD.lv = ""; RD.un = 0; }
    GZS.lv = ""; GS.lv = "";
    Object.assign(S.keep || S, { own: false, lv: "", un: 0, les: "", sk: "" });
    savePrefs();
  }
}
/** the last unit in the student's recent activity (of one level, if given) */
function rdLast(lv) {
  const r = (GM.data && GM.data.recent) || [];
  for (let i = 0; i < r.length; i++) {
    const un = parseInt(r[i][3], 10);
    if (LV[r[i][2]] && (!lv || r[i][2] === lv) && rdUnits(r[i][2]).indexOf(un) >= 0) return { lv: r[i][2], un: un };
  }
  return null;
}
/** the class's lesson → the unit opened here last → the last activity → the level chosen for practice; null = nobody knows yet */
function rdHere() {
  const c = P.cls, lv = c ? c.lv : "";
  if (c && c.un) return { lv: lv, un: c.un, l: c.l };
  const s = lsGet(K_ROAD, null), ok = s && s.uid === P.uid && LV[s.lv] && rdUnits(s.lv).indexOf(s.un) >= 0 && (!lv || s.lv === lv);
  const x = ok ? s : rdLast(lv), f = S.keep || S;
  if (x) return { lv: x.lv, un: x.un, l: "" };
  if (lv) return { lv: lv, un: rdUnits(lv)[0], l: "" };
  if (f.own && f.lv && rdUnits(f.lv).length) return { lv: f.lv, un: f.un || rdUnits(f.lv)[0], l: "" };
  return null;
}
/** no level known: "load" while the server is being asked, then "ask" (the student picks the book) */
function rdGap() {
  if (rdHere()) return "";
  return API && !needProfile() && !((HW.loaded || HW.err) && (GM.data || GM.err)) ? "load" : "ask";
}
/** without a chosen level, practice uses the unit the student is on and the dictionary their whole level (both used to mix A1–B2) */
function setDefault(t) {
  const h = t === "dict" || PRACTICE.indexOf(t) >= 0 ? rdHere() : null;
  if (h && !GZS.lv) GZS.lv = GR[h.lv] ? h.lv : h.lv === "A2+" ? "A2" : "";
  if (h && !GS.lv) GS.lv = GR[h.lv] ? h.lv : h.lv === "A2+" ? "A2" : "";
  if (S.own || S.keep) return;
  S.lv = h ? h.lv : ""; S.un = h && t !== "dict" ? h.un : 0; S.les = ""; S.sk = "";
}

/* ---- a lesson or a homework uses its own word set; the student's filters come back afterwards ---- */
function setUse(lv, un, les) {
  if (!S.keep) S.keep = { own: S.own, lv: S.lv, un: S.un, les: S.les, sk: S.sk };
  S.lv = lv; S.un = un ? +un : 0; S.les = les || ""; S.sk = SK_RE.test(S.les) ? "all" : "";
}
function setBack() {
  if (S.keep) { Object.assign(S, S.keep); S.keep = null; }
  if (S.from) { S.from = null; GS.un = 0; gzReset(); if (GS.open.f && GS.open.f.cur && GS.open.f.cur.done) GS.open.f = null; }
}
/** something opened from a lesson page (or a unit's workbook words): «‹ К уроку 5C» leads back */
function rdFrom(lv, un, l, code) { S.from = { lv: lv, un: un, l: l }; setUse(lv, un, code); }
const rdRetTxt = () => S.from && S.from.l ? L("К уроку {l}").replace("{l}", S.from.l) : S.from ? L("К дороге") : S.tab === "func" ? SEC.gram : S.tab === "flash" || S.tab === "quiz" ? SEC.voc : L("Практика");
function rdRet() {
  const f = S.from;
  if (f) { RD.les = f.l ? { lv: f.lv, l: f.l } : null; RD.lv = f.lv; RD.un = f.un; }
  setBack(); setTab("tasks"); window.scrollTo(0, 0);
}

/* ---- the road ---- */
function rdHome() {
  const here = rdHere();
  if (!RD.lv && rdGap()) return '<p class="hint center">' + L("Загружаем прогресс…") + '</p>';
  const lv = RD.lv || here.lv, un = RD.lv ? RD.un : here.un, wb = Object.keys(rdIdx(lv)[un] || {}).filter(c => /^WB /.test(c));
  return rdBand(lv, un, here) + rdTiles() + rdRoad(lv, un, here) +
    (wb.length ? '<div class="rd-wb">' + wb.map(c => '<button type="button" class="chip" data-act="rd-words" data-lv="' + esc(lv) + '" data-un="' + un + '" data-c="' + esc(c) + '"><span aria-hidden="true">' + SKILL[c.slice(3)][0] + '</span> <span lang="en">' + esc(srcName(c)) + '</span> · ' + words(rdIdx(lv)[un][c].length) + '</button>').join("") + '</div>' : "");
}
const rdLvBtns = (act, cur, list) => (list || LEVELS.filter(l => rdUnits(l.k).length)).map(l => '<button type="button" data-act="' + act + '" data-lv="' + esc(l.k) + '" style="--c:var(' + l.c + ')"' + (cur == null ? "" : ' aria-pressed="' + (cur === l.k) + '"') + '>' + esc(l.n) + '</button>').join("");
/** the first screen of a new student: asked once, when neither the teacher's sheet nor the student's activity tells the level */
const wlOn = () => !!API && S.tab === "tasks" && !RD.les && !RD.lv && rdGap() === "ask";
function wlHtml() {
  const ask = needProfile();                                  // a browser does not know the name, Telegram does
  return '<section class="wl"><div class="wl-h"><div class="wl-in"><h2>' + (ask ? L("Добро пожаловать!") : L("Привет, {n}!").replace("{n}", esc(P.name))) + '</h2>' +
    '<p>' + (ask ? L("Учитель будет видеть, какие задания вы выполнили. Напишите своё настоящее имя.") : L("Слова и грамматика вашего курса Roadmap")) + '</p>' +
    (ask ? '<input id="wl-name" maxlength="60" autocomplete="name" enterkeyhint="done" placeholder="' + L("Ваше имя") + '" aria-label="' + L("Ваше имя") + '" aria-describedby="wl-msg" value="' + esc(P.name || "") + '"><p class="wl-msg" id="wl-msg" role="alert" hidden></p>' : "") +
    langSw() + (LANG === "en" ? '<p>' + TR_LABEL + '</p>' + trSw() : "") + '</div></div>' +
    '<div class="wl-q"><h3>' + L("По какому учебнику вы занимаетесь?") + '</h3><p>' + L("Не знаете? Посмотрите на обложку учебника.") + '</p></div><div class="wl-bs">' +
    LEVELS.map(l => '<button type="button" class="wl-b" data-act="rd-level" data-lv="' + esc(l.k) + '" style="--c:var(' + l.c + ')"><small lang="en">Roadmap</small><span><b>' + esc(l.n) + '</b><small>' + words(WX[l.k][1]) + '</small></span></button>').join("") + '</div></section>';
}
/** a tap on a book: without a name it does not count yet */
function wlName() {
  const f = $("#wl-name"), m = $("#wl-msg"); if (!f || str(f.value, 60).length > 1) return true;
  m.textContent = L("Напишите своё имя"); m.hidden = false; f.classList.add("bad"); window.scrollTo(0, 0); f.focus();
  f.addEventListener("input", () => { f.classList.remove("bad"); m.hidden = true; }, { once: true });
  return false;
}
/** another language loads the page again: what is typed stays */
function wlKeep() { const f = $("#wl-name"); if (f) { P.name = str(f.value, 60); lsSet(K_PROF, P); } }
/** the stops of a unit, and the one the student should open now: the class's lesson, else the first that isn't done (a story: not read yet); -1 = all done */
function rdStops(lv, un, here) {
  const les = rdLessons(lv, un), sy = les.length ? rsGet(lv, un) : null, mine = !!here && here.lv === lv && here.un === un, stops = les.map(o => { const p = rdProg(o); return { o: o, p: p, done: p.done }; });
  if (sy) stops.splice(les.filter(o => o.l.slice(-1) <= (sy.d || "C")).length, 0, { s: sy, done: rsDone(sy) });      // the unit's story stands after lesson C (stories.js may name another one)
  let now = mine && here.l ? stops.findIndex(x => x.o && x.o.l === here.l) : -1; const today = now >= 0;
  if (!today) now = stops.findIndex(x => x.s ? !rsBest(x.s) : !x.done);
  return { list: stops, now: now, today: today, mine: mine };
}
/** the orange card: the level, the unit and the one thing to do now */
function rdBand(lv, un, here) {
  const us = rdUnits(lv), i = us.indexOf(un), T = rdStops(lv, un, here), x = T.list[T.now], les = T.list.filter(s => s.o), nu = us[i + 1], to = ' data-lv="' + esc(lv) + '" data-un="';
  const arrow = (u, ic, txt) => '<button type="button" data-act="rd-go"' + to + (u || "") + '"' + (u ? "" : " disabled") + ' aria-label="' + txt + '">' + ic + '</button>';
  let tag, name, code, pct, act = "", btn = "";
  if (x && x.o) {
    pct = x.p.pct; code = x.o.l; name = rdTitle(x.o); tag = T.today ? L("Сегодня в классе") : pct || T.now ? L("Продолжите здесь") : L("Начните здесь");
    act = ' data-act="rd-les" data-lv="' + esc(lv) + '" data-l="' + code + '"'; btn = x.done ? L("Повторить", "review") : pct ? L("Продолжить") : L("Начать");
  } else if (x) { pct = 0; code = "📖"; name = x.s.t; tag = L("Продолжите здесь"); act = rsOpenAct(x.s); btn = rsMem().p[x.s.id] ? L("Продолжить") : L("Читать"); }
  else {
    const boss = bossSize(lv, un) >= BOSS.MIN && !bossBeaten(lv, un); pct = 100; tag = "✓ Unit " + un;
    code = boss ? "👑" : "✓"; name = boss ? L("Босс юнита") : "Unit " + un;
    if (boss) { act = ' data-act="boss"' + to + un + '"'; btn = bossTxt(un); } else if (nu) { act = ' data-act="rd-go"' + to + nu + '"'; btn = L("Дальше: Unit {n}").replace("{n}", nu); }
  }
  return '<section class="rd-band"><div class="rd-bt"><button type="button" class="rd-lvb" data-act="rd-pick" aria-haspopup="dialog" aria-label="Roadmap ' + esc(LV[lv].n) + '. ' + L("Выбрать другой уровень") + '"><span lang="en"><i>Roadmap </i>' + esc(LV[lv].n) + '</span>' + RD_IC.down + '</button>' +
    '<h2><button type="button" class="rd-pick" data-act="rd-pick" aria-haspopup="dialog" aria-label="Unit ' + un + '. ' + L("Уроков пройдено: {a} из {b}").replace("{a}", les.filter(s => s.done).length).replace("{b}", les.length) + '. ' + L("Выбрать другой юнит") + '"><span lang="en">Unit ' + un + '</span>' + RD_IC.down + '</button></h2>' +
    '<div class="rd-arr">' + arrow(us[i - 1], RD_IC.back, L("Предыдущий юнит")) + arrow(nu, RD_IC.next, L("Следующий юнит")) + '</div></div>' +
    '<div class="rd-do">' + rdRing(pct, code) + '<p><span class="rd-tag">' + tag + '</span>' + rdName(name, !!x) + '</p></div>' + (btn ? '<button type="button" class="rd-start"' + act + '>' + btn + '</button>' : "") + '</section>' +
    (here && !T.mine ? '<button type="button" class="btn btn-ghost btn-small rd-mine" data-act="rd-here">' + (here.l ? L("К уроку группы: {l}").replace("{l}", (here.lv !== lv ? LV[here.lv].n + " " : "") + here.l) : L("Вернуться в Unit {n}").replace("{n}", here.un)) + '</button>' : "");
}
/** three small tiles: the word review, the missions, the challenge; their full texts stand in sheets */
function rdTiles() {
  const d = GM.data || {}, w = d.words || {}, ms = Array.isArray(d.missions) ? d.missions : [], c = d.ch, out = [];
  const tile = (k, at, ic, num, t, pct) => '<button type="button" class="td-x" ' + at + ' data-fxs="tasks.' + k + '" data-v="' + pct + '"><b><i aria-hidden="true">' + ic + '</i> ' + num + '</b><small>' + t + '</small><span class="mi-bar"><i data-fxw="tasks.' + k + '" style="width:' + pct + '%"></i></span></button>';
  const sheet = k => 'data-act="me-open" data-me="' + k + '" aria-haspopup="dialog"';
  if ((w.l || []).length || (w.m || []).length) {
    const ids = dueIds(), n = Math.max(ids.length, (w.dueN || 0) - Object.keys(RV_DONE).length);
    out.push(ids.length ? '<button type="button" class="td-x" data-act="rv-go" aria-label="' + L("Пора повторить: {n}").replace("{n}", words(n)) + '"><b><i aria-hidden="true">🔁</i> ' + n + '</b><small>' + L("Повторить", "review") + '</small></button>'
      : '<p class="td-x"><b><i aria-hidden="true">🔁</i> ✓</b><small>' + L("Повторено") + '</small></p>');
  }
  if (ms.length) out.push(tile("mis", sheet("tdmis"), "🎯", ms.filter(m => m.done).length + "/" + ms.length, L("Миссии"), Math.round(ms.reduce((s, m) => s + (m.done ? 1 : Math.min(1, m.have / m.need)), 0) * 100 / ms.length)));
  if (chalCard()) { const n = Math.min(c.need, (c.days || []).length); out.push(tile("ch", sheet("tdch"), "🎄", n + "/" + c.need, L("Марафон"), Math.round(n * 100 / c.need))); }
  return out.length ? '<div class="td-xs">' + out.join("") + '</div>' : "";
}
const RD_X = [64, 268, 74, 262];                       // stop centres, of 343 (the road stretches with the screen)
function rdRoad(lv, un, here) {
  const T = rdStops(lv, un, here), stops = T.list, n = stops.length, us = rdUnits(lv), nextU = us[us.indexOf(un) + 1], pts = [];
  let y = 42;
  stops.forEach((x, i) => { pts.push([RD_X[i % 4], y]); y += 94; });
  const boss = bossSize(lv, un) >= BOSS.MIN, won = boss && bossBeaten(lv, un);
  if (boss) { pts.push([n % 2 ? 262 : 122, y]); y += 44; } else y -= 60;
  const road = pts.slice(1).map((b, i) => { const a = pts[i], d = Math.round((b[1] - a[1]) * .72); return "M" + a[0] + " " + a[1] + "C" + a[0] + " " + (a[1] + d) + " " + b[0] + " " + (b[1] - d) + " " + b[0] + " " + b[1]; });
  const at = i => '--x:' + (pts[i][0] * 100 / 343).toFixed(1) + '%;--i:' + i, side = i => pts[i][0] < 172 ? "l" : "r";
  let h = '<div class="rd-road" style="height:' + y + 'px"><svg viewBox="0 0 343 ' + y + '" preserveAspectRatio="none" aria-hidden="true"><path class="rd-base" d="' + road.join("") + '"/>' +
    road.map((d, i) => stops[i].done ? '<path class="rd-gone" d="' + d + '"/>' : "").join("") + '<path class="rd-mid" d="' + road.join("") + '"/></svg>';
  stops.forEach((x, i) => {
    const pos = at(i) + ';top:' + pts[i][1] + 'px', cur = i === T.now;
    if (x.s) { h += rsStop(x.s, side(i), pos, cur); return; }
    const o = x.o, p = x.p, t = rdTitle(o);
    h += '<button type="button" class="rd-stop ' + side(i) + (p.done ? " done" : p.pct ? " on" : "") + (cur ? " now" : "") + '" data-act="rd-les" data-lv="' + esc(lv) + '" data-l="' + o.l + '" style="' + pos + ';--p:' + p.pct + '" aria-label="' + esc(L("Урок") + " " + o.l + ": " + t + ", " + p.pct + "%") + '">' +
      '<span class="rd-dot" data-fxs="rd.' + lv + o.l + '" data-v="' + (p.done ? 1 : 0) + '" data-fxb="1"><b>' + o.l + '</b></span><span class="rd-lab"><b lang="en">' + esc(t) + '</b>' + rdSub(o, p) + '</span></button>';
  });
  if (boss) h += '<button type="button" class="rd-stop boss ' + side(n) + (won ? " won" : "") + '" data-act="boss" data-lv="' + esc(lv) + '" data-un="' + un + '" style="' + at(n) + ';top:' + pts[n][1] + 'px"><span class="rd-dot" data-fxs="rd.boss.' + lv + un + '" data-v="' + (won ? 1 : 0) + '" data-fxb="1">' + RD_IC.crown + '</span>' +
    '<span class="rd-lab"><b>' + L("Босс юнита") + '</b><small>' + (won ? "✓ " + L("Побеждён") : L("+{n} XP за победу").replace("{n}", BOSS.XP)) + '</small></span></button>';
  h += '</div>';
  if (n && nextU && stops.every(x => x.s || x.done)) h += '<div class="btnrow center rd-on"><button type="button" class="btn btn-ghost" data-act="rd-go" data-lv="' + esc(lv) + '" data-un="' + nextU + '">' + L("Дальше: Unit {n}").replace("{n}", nextU) + ' ›</button></div>';
  return h;
}
/** the second line under a stop's name */
function rdSub(o, p) {
  if (o.g && p.st >= 0) return gzStarHtml(p.st);
  if (o.f) return '<small>' + secName("func") + (p.fn > 0 ? " · " + Math.round(p.fn * 100 / p.fm) + "%" : "") + '</small>';
  return '<small>' + words(p.n) + '</small>';
}
function rdGo(lv, un) {
  RD.lv = lv; RD.un = +un; RD.les = null; RD.html = "";
  lsSet(K_ROAD, { uid: P.uid, lv: lv, un: RD.un });
  fxReset("tasks");
  if (S.tab === "tasks") renderView(); else setTab("tasks");
}
/** the level and unit picker (opened by both names on the card): every level with its units, their progress and beaten Bosses */
function rdPick(open) {
  const d = $("#dlg-road"), here = rdHere(), cur = RD.lv || (here && here.lv) || LEVELS[0].k, un = RD.lv ? RD.un : here ? here.un : 0;
  if (open) RD.pk = cur;
  const lv = RD.pk;
  d.querySelector(".dlg-body").innerHTML = '<h2 class="dlg-title" id="rd-pt">' + L("Выберите уровень и юнит") + '</h2><p class="fl-label">' + L("Уровень") + '</p><div class="rd-lvs" role="group" aria-label="' + L("Уровень") + '">' + rdLvBtns("rd-pklv", lv) + '</div>' +
    '<p class="fl-label">' + L("Юниты ·") + ' ' + esc(LV[lv].n) + '</p><div class="rd-us" role="group" aria-label="' + L("Юниты") + '">' + rdUnits(lv).map(u => {
      const ps = rdLessons(lv, u).map(rdProg), pct = Math.round(ps.reduce((s, p) => s + p.pct, 0) / (ps.length || 1)), won = bossBeaten(lv, u);
      return '<button type="button" data-act="rd-go" data-lv="' + esc(lv) + '" data-un="' + u + '" aria-pressed="' + (lv === cur && u === un) + '"' + (lv === cur && u === un ? " autofocus" : "") + ' aria-label="Unit ' + u + ', ' + pct + '%' + (won ? ", " + L("Босс побеждён!") : "") + '"><small>Unit</small><b>' + u + '</b><span class="mi-bar"><i style="width:' + pct + '%"></i></span>' + (won ? '<i class="cr" aria-hidden="true">👑</i>' : "") + '</button>';
    }).join("") + '</div>';
  if (open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
}

/* ---- the lesson page ---- */
function rdOpen(lv, l) {
  if (!rdLesson(lv, l)) return;
  if (S.tab === "tasks" && !RD.les) RD.y = window.scrollY;
  RD.les = { lv: lv, l: l }; RD.html = "";
  fxReset("tasks"); renderView(); renderTabs(); window.scrollTo(0, 0);
}
function rdClose() {
  const x = RD.les; if (!x) return;
  RD.lv = x.lv; RD.un = parseInt(x.l, 10); RD.les = null; RD.html = "";
  fxReset("tasks"); renderView(); window.scrollTo(0, RD.y || 0); RD.y = 0;
}
/** the ring with the lesson's code, and a name in full (long ones in smaller letters): the orange card of the home page and of the lesson page */
const rdRing = (pct, code) => { const C = 2 * Math.PI * 30; return '<div class="rd-dr" role="img" aria-label="' + pct + '%"><svg viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="30"/>' + (pct ? '<circle class="v" cx="33" cy="33" r="30" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/>' : "") + '</svg><span>' + code + '</span></div>'; };
const rdName = (t, en) => '<b' + (en ? ' lang="en"' : "") + (t.length > 34 ? ' class="lg"' : "") + '>' + esc(t) + '</b>';
/** the lesson page: the orange card with the next thing to do, the steps of the lesson (words, then grammar or functions) as big numbered tiles, the extras small and white */
function rdPageHtml() {
  const o = rdLesson(RD.les.lv, RD.les.l), p = rdProg(o), c = P.cls, note = o.g ? grTxt(o.g.n) : o.f ? grTxt(o.f.n) : "", nx = rdNext(o, p), st = [], K = o.lv + o.l;
  const data = code => ' data-lv="' + esc(o.lv) + '" data-un="' + o.un + '" data-l="' + o.l + '" data-c="' + esc(code) + '"', cur = nx ? { "rd-learn": 0, "rd-gram": 1, "rd-check": 1, "rd-fx": 3 }[nx[0]] : -1;
  if (o.core.length) st.push({ c: 0, act: "rd-words", d: data(o.l), ic: RD_IC.words, t: L("Слова урока"), s: L("Пройдено {a} из {b}").replace("{a}", p.w).replace("{b}", p.n), pct: p.w * 100 / p.n, ok: p.w >= p.n });
  if (o.g) st.push({ c: 1, act: "rd-gram", ic: RD_IC.gram, t: secName("gram"), s: L("Упражнения и проверка"), pct: Math.max(0, p.st) * 100 / 3, ok: p.st >= 2, star: p.st >= 0 ? gzStarHtml(p.st) : "" });
  if (o.f) st.push({ c: 3, act: "rd-func", ic: RD_IC.func, t: secName("func"), s: L("Полезные фразы и упражнения"), pct: p.fm ? p.fn * 100 / p.fm : 0, ok: p.fm > 0 && p.fn >= p.fm * 0.8 });
  const many = st.length > 1;
  let h = '<div class="rd-top"><button type="button" class="rd-rb" data-act="rd-back" aria-label="' + L("Назад") + '">' + RD_IC.back + '</button><p lang="en">Roadmap ' + esc(LV[o.lv].n) + ', Unit ' + o.un + '</p>' +
    '<button type="button" class="rd-rb" data-act="rd-share" aria-label="' + L("Поделиться уроком") + '"' + (CFG.appLink ? "" : ' style="visibility:hidden"') + '>' + RD_IC.share + '</button></div>';
  h += '<section class="rd-band rd-lp"><div class="rd-do">' + rdRing(p.pct, o.l) + '<p><span class="rd-tag">' + (p.done ? "✓ " + L("Урок пройден!") : c && c.lv === o.lv && c.l === o.l ? L("Сегодня в классе") : L("Урок") + " " + o.l) + '</span>' + rdName(rdTitle(o), true) + (note ? '<small lang="' + TR + '">' + esc(note) + '</small>' : "") + '</p></div>' +
    (many ? '<div class="rd-way" aria-hidden="true">' + st.map((x, i) => '<span><i data-fxw="tasks.y.' + K + i + '" style="width:' + (x.ok ? 100 : Math.round(x.pct)) + '%"></i></span><em' + (x.ok ? ' class="ok"' : "") + '>' + (x.ok ? "✓" : i + 1) + '</em>').join("") + '</div>' : "") +
    (nx ? '<button type="button" class="rd-start" data-act="' + nx[0] + '" data-lv="' + esc(o.lv) + '" data-un="' + (nx[3] || o.un) + '" data-l="' + (nx[2] || o.l) + '">' + nx[1] + '</button>' : "") + '</section>';
  h += '<ol class="rd-sts">' + st.map((x, i) => '<li><button type="button" class="rd-st c' + x.c + (x.ok ? " ok" : "") + (x.c === cur ? " cur" : "") + '" data-act="' + x.act + '"' + (x.d || "") + (x.c === cur ? ' aria-current="step"' : "") + '>' +
    '<span class="rd-no" aria-hidden="true" data-fxs="tasks.o.' + K + x.c + '" data-v="' + (x.ok ? 1 : 0) + '" data-fxb="1">' + (x.ok ? "✓" : many ? i + 1 : x.ic) + '</span><span class="rd-sx"><b>' + x.t + '</b><small>' + x.s + '</small><span class="mi-bar"><i data-fxw="tasks.w.' + K + x.c + '" style="width:' + Math.round(x.pct) + '%"></i></span></span>' + (x.star || (many || x.ok ? x.ic : "")) + '</button></li>').join("") + '</ol>';
  const ex = o.extra.map(x => { const n = x.ids.filter(rdKnown).length; return '<button type="button" class="rd-x" data-act="rd-words"' + data(x.c) + '>' + RD_IC[x.k] + '<span><b lang="en">' + (x.k === "VB" ? "Vocabulary bank" : esc(srcName(x.c))) + '</b><small>' + (n >= x.ids.length ? "✓ " : "") + n + "/" + x.ids.length + '</small></span></button>'; });
  if (gzHasPdf(o.lv, o.l)) ex.push('<button type="button" class="rd-x" data-act="rd-pdf" aria-label="' + L("Конспект и упражнения (PDF)") + '">' + RD_IC.pdf + '<span><b>' + L("Конспект") + '</b><small>PDF</small></span></button>');
  return h + (ex.length ? '<h3 class="rd-xh">' + L("Ещё к уроку") + '</h3><div class="rd-xs">' + ex.join("") + '</div>' : "");
}
/** the one thing to do next in this lesson, for the big button: [action, label, lesson, unit] */
function rdNext(o, p) {
  const left = p.n - p.w;
  if (left > 0) return ["rd-learn", L("Учить {n}").replace("{n}", words(Math.min(RD_NEW, left)))];
  if (p.st === 0) return ["rd-gram", L("Открыть грамматику")];
  if (p.st === 1) return ["rd-check", L("Пройти проверку по грамматике")];
  if (p.fn >= 0 && p.fn < p.fm * 0.8) return ["rd-fx", L("Начать упражнения")];
  const all = rdLessons(o.lv, o.un), nl = all[all.indexOf(o) + 1], us = rdUnits(o.lv), nu = us[us.indexOf(o.un) + 1], sy = rsGet(o.lv, o.un);
  if (sy && !rsBest(sy) && o.l.slice(-1) === (sy.d || "C")) return ["rs-open", L("Читать историю юнита")];
  if (nl) return ["rd-les", L("Следующий урок: {l}").replace("{l}", nl.l), nl.l];
  if (bossSize(o.lv, o.un) >= BOSS.MIN && !bossBeaten(o.lv, o.un)) return ["boss", bossTxt(o.un)];
  return nu ? ["rd-go", L("Дальше: Unit {n}").replace("{n}", nu), "", nu] : null;
}
const RD_NEW = 10;                                      // new words in one go
/** what the lesson page's buttons do; `x` = the lesson on screen */
function rdAct(a, b) {
  const x = RD.les, o = x && rdLesson(x.lv, x.l);
  if (a === "rd-les") rdOpen(b.dataset.lv, b.dataset.l);
  else if (a === "rd-back") rdClose();
  else if (a === "rd-ret") rdRet();
  else if (a === "rd-go") { const d = $("#dlg-road"); if (d.open) closeDlg("#dlg-road"); rdGo(b.dataset.lv, b.dataset.un); if (d.contains(b) || x) window.scrollTo(0, 0); }
  else if (a === "rd-here") { RD.lv = ""; RD.un = 0; RD.html = ""; fxReset("tasks"); renderView(); }
  else if (a === "rd-pick") rdPick(true);
  else if (a === "rd-pklv") { RD.pk = b.dataset.lv; rdPick(false); }
  else if (a === "rd-pkx") closeDlg("#dlg-road");
  else if (a === "rd-level") {
    const first = !!b.closest(".wl"), name = $("#wl-name");
    lsSet(K_ROAD, { uid: P.uid, lv: b.dataset.lv, un: rdUnits(b.dataset.lv)[0] });
    if (first) { if (!lsGet(K_LANG, "")) lsSet(K_LANG, LANG); if (LANG === "en" && !lsGet(K_TR, "")) lsSet(K_TR, TR); window.scrollTo(0, 0); }      // the languages stood on this screen: no second question on the road
    RD.lv = ""; RD.un = 0; setDefault(S.tab);
    if (first && name) saveName(str(name.value, 60)); else { zoneTop(); renderView(); }
  }
  else if (a === "rd-share") rdShare();
  else if (a === "rd-words") {
    rdFrom(b.dataset.lv, +b.dataset.un, b.dataset.l || "", b.dataset.c);
    S.q = ""; S.shown = PAGE; $("#q").value = ""; $("#q-clear").hidden = true;
    setTab("dict"); window.scrollTo(0, 0);
  }
  else if (!o) return;
  else if (a === "rd-learn") {
    rdFrom(o.lv, o.un, o.l, o.l);
    if (!vzStart("mix", o.core.filter(id => !rdKnown(id)).slice(0, RD_NEW), { lv: o.lv, un: o.un, les: o.l })) rdRet();
  }
  else if (a === "rd-gram" || a === "rd-check") {
    rdFrom(o.lv, o.un, o.l, o.l);
    gzGoto(o.lv, o.un, o.l); GZS.s = null; GS.open.g = null;
    setTab("gram"); window.scrollTo(0, 0);
    if (a === "rd-check") gzStart("check", { lv: o.lv, l: o.l });
  }
  else if (a === "rd-func" || a === "rd-fx") {
    rdFrom(o.lv, o.un, o.l, o.l);
    GS.lv = o.lv; GS.un = o.un; if (GS.open.f && GS.open.f.l !== o.l) GS.open.f = null;
    setTab("func"); window.scrollTo(0, 0);
    if (a === "rd-fx") { if (!GS.open.f) gxOpen(o.lv, o.l); }
    else { const d = $("#v-func details.gcard"); if (d) d.open = true; }
  }
  else if (a === "rd-pdf") gzPdf(o.lv, o.l);
}
/** head of a lesson's word list in the dictionary */
function rdSetCard() {
  const set = setItems(), k = set.filter(it => rdKnown(it.e[0])).length;
  return '<div class="gcard rd-set"><div><h2>' + (SK_RE.test(S.les) ? '<span lang="en">' + esc(lesLabel(S.les)) + '</span>' : / VB$/.test(S.les) ? '<span lang="en">' + esc(S.les.replace(" VB", " Vocabulary bank")) + '</span>' : L("Слова урока") + " " + esc(S.les)) + '</h2><p>' +
    L("Пройдено {a} из {b}").replace("{a}", k).replace("{b}", set.length) + '</p></div><button type="button" class="btn btn-primary btn-small" data-act="vz-go" data-m="mix">' + L("Учить") + '</button></div>';
}

/* ---- links that open one lesson: the share button, QR codes on the handouts, the bot's /start B1-5C ---- */
const rdCode = (lv, l) => lv.replace("+", "p") + "-" + l;                       // the same codes as lessonCode() in Code.gs
function rdParse(s) {
  const m = /^(A1|A2|A2P|B1|B2)-((?:10|[1-9])[A-D])$/.exec(String(s || "").toUpperCase()), o = m && rdLesson(m[1].replace("P", "+"), m[2]);
  return o ? { lv: o.lv, l: o.l } : null;
}
/** the lesson in the address the app was opened with */
function rdLink() {
  let q = "";
  try { const u = new URLSearchParams(location.search); q = (TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || u.get("tgWebAppStartParam") || u.get("l") || ""; } catch (e) {}
  return String(q);
}
function rdStart() {
  const x = API && rdParse(rdLink());
  if (x) { S.tab = "tasks"; RD.les = x; RD.lv = x.lv; RD.un = parseInt(x.l, 10); }
}
function rdShare() {
  const o = RD.les && rdLesson(RD.les.lv, RD.les.l); if (!o || !CFG.appLink) return;
  const url = CFG.appLink + rdCode(o.lv, o.l), text = "Roadmap " + LV[o.lv].n + " · " + o.l + " · " + rdTitle(o);
  if (inTG && TG.openTelegramLink) { try { TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(text)); return; } catch (e) {} }
  if (navigator.share) { navigator.share({ title: text, url: url }).catch(() => {}); return; }
  const bad = () => toast(url, 8000);
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(L("Ссылка на урок скопирована.")), bad); else bad();
}

/* ---- limited-time challenge (Code.gs → CHALLENGE): a card from a week before the start until the last day ---- */
function chalCard() {
  const c = GM.data && GM.data.ch; if (!c || !ACH_UI[c.id]) return "";
  const days = c.days || [], n = Math.min(c.need, days.length), done = n >= c.need;
  if (done && days[days.length - 1] !== dkey()) return "";                      // finished on an earlier day: the badge is in the profile
  const sub = done ? L("Готово! Значок уже в вашем профиле.") : c.on ? L("Занимайтесь в любые {n} дней. Осталось дней: {d}").replace("{d}", c.left)
    : L("С {a} по {b}: занимайтесь в любые {n} дней и получите значок.").replace("{a}", fmtDate(c.from)).replace("{b}", fmtDate(c.to).replace(/ \d{4}$/, ""));
  return '<button type="button" class="rd-ch" data-act="ach" data-id="' + esc(c.id) + '"><span class="ch-ic" aria-hidden="true">🎄</span><span><b>' + L("Новогодний марафон") + '</b><small>' + sub.replace("{n}", c.need) + '</small></span>' +
    '<span class="ch-dots" role="img" aria-label="' + n + ' / ' + c.need + '">' + Array.from({ length: c.need }, (_, i) => '<i' + (i < n ? ' class="on"' : "") + ' data-fxs="ch.' + i + '" data-v="' + (i < n ? 1 : 0) + '"></i>').join("") + '</span></button>';
}
