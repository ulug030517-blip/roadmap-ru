/* Roadmap Dictionary, part 9 of 10: unit stories and articles (docs/UNIT-STORIES.md, docs/CURIOUS.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ================= Unit stories: one reading per unit =================
   Forty stories of our own (A1, A2, B1, B2) with the words of their unit. Each is a finished page, stories/<LV>-<unit>.html: moving pictures,
   small games, five questions and a text with gaps. The app shows it in a frame over the whole screen. The two talk through window.RMR_STORY:
   the app gives the language, the colours and the place where the student stopped, the story gives back the result.
   A story opens from the road (the stop after lesson C) or from the list in Practice. A result is an Activity row of type "Reading" with the
   lesson code "5R". The pages, their covers (.svg) and stories.js are built by review/readings/_source: never edit them by hand.
   Docs: docs/UNIT-STORIES.md
   The reading page has two parts, Readings (the stories) and Articles: science articles for B1 and B2 (curious.js, curious/<id>.html; docs/CURIOUS.md). An article opens in the same
   frame. Its five answers are a "Reading" row with the lesson code "Curious 1", its word practice is a "Practice" row, which puts its new words into the smart review. */
const RSD = window.ROADMAP_STORIES && typeof window.ROADMAP_STORIES === "object" ? window.ROADMAP_STORIES : {};
Object.keys(RSD).forEach(lv => (RSD[lv] = Array.isArray(RSD[lv]) ? RSD[lv] : []).forEach(x => { x.lv = lv; x.id = lv + "-" + x.u; x.key = lv + "|" + x.u + "R"; }));
const K_READ = "rmr-read-v1";
const RS = { part: "", lv: "", open: null };             // part of the reading page ("" Readings, "cu" Articles) and level of its list; the story or article on the screen
const rsList = lv => RSD[lv] || [];
const rsGet = (lv, un) => rsList(lv).filter(x => x.u === +un)[0] || null;
const rsLevels = () => LEVELS.filter(l => rsList(l.k).length);
/** this phone's memory: best results { "B1|5R": 4 } and the places where stories were left { "B1-5": … } */
function rsMem() { const m = lsGet(K_READ, null); return m && m.uid === P.uid && m.b && m.p ? m : { uid: P.uid, b: {}, p: {} }; }
function rsSave(f) { const m = rsMem(); f(m); lsSet(K_READ, m); }
/** right answers of the best attempt, here or on another device */
const rsBest = x => Math.min(x.q, Math.max(rsMem().b[x.key] || 0, (GM.data && GM.data.rd && GM.data.rd[x.key]) || 0));
const rsOk = (x, n) => n * 100 >= 80 * x.q;               // 4 of 5
const rsDone = x => rsOk(x, rsBest(x));
const rsXp = (x, n) => 2 * n + (rsOk(x, n) ? 10 : 0);     // all the XP that a best result of n gives (Code.gs → playEvent)
/** under a story's name: the best result, "continue", or the XP that it can give */
/** an article whose questions are done but whose words are not: the student goes on, because only finished words join the smart review */
const rsHalf = x => { const p = x.cu && rsMem().p[x.id]; return !!(p && p.s && p.s[0] && !p.s[1]); }, rsFin = x => rsDone(x) && !rsHalf(x);
const rsLine = x => { const b = rsBest(x); return rsFin(x) ? "✓ " + b + " / " + x.q : rsMem().p[x.id] ? L("Продолжить") : b ? b + " / " + x.q : "+" + rsXp(x, x.q) + " XP"; };
/** a cover; until it has loaded, its place has the colours of the story, not an empty box */
const rsImg = (x, w, h) => '<img src="' + (x.cu ? esc(w > 120 ? x.p : x.p.replace("width=500", "width=250")) : 'stories/' + x.id + '.svg') + '" alt="" width="' + w + '" height="' + h + '" style="background:linear-gradient(135deg,' + esc(x.c[0]) + ',' + esc(x.c[1]) + ')' + (x.cu ? ';object-position:' + esc(x.o) : '') + '">';
/** weak internet: a cover that failed is asked for again, 4 times, more and more slowly */
const RS_PIC = /^(stories\/[\w-]+\.svg|https:\/\/commons\.wikimedia\.org\/)/, RS_NONE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
document.addEventListener("error", e => {
  const i = e.target, src = i && i.tagName === "IMG" ? i.getAttribute("src") || "" : ""; if (!RS_PIC.test(src)) return;
  const n = +i.dataset.n || 0; i.dataset.n = n + 1; i.src = RS_NONE;                    // no "broken picture" sign meanwhile
  if (n < 4) setTimeout(() => { if (i.isConnected) i.src = src.replace(/[?&]r=\d+$/, "") + (/\?width/.test(src) ? "&r=" : "?r=") + (n + 1); }, 1500 * Math.pow(2, n));
}, true);
/** the covers of the student's level load in the background, one after another, before the list is opened */
function rsWarm() {
  const c = navigator.connection; if (c && c.saveData) return;
  const l = rsList(rsMine()).slice(), next = () => { const x = l.shift(); if (!x) return; const i = new Image(); i.onload = i.onerror = next; i.src = "stories/" + x.id + ".svg"; };
  next();
}
const rsOpenAct = x => ' data-act="rs-open" data-lv="' + esc(x.lv) + '" data-un="' + x.u + '"';

/* ---- where a story can be opened ---- */
/** the stop on the road; cur = the student is here now (the card beside it has the name) */
function rsStop(x, side, pos, cur) {
  const dn = rsDone(x);
  return '<button type="button" class="rd-stop rs ' + side + (dn ? " done" : rsBest(x) ? " on" : "") + (cur ? " now" : "") + '"' + rsOpenAct(x) + ' style="' + pos + '" aria-label="' + esc(L("История") + ": " + x.t + ", " + rsLine(x)) + '">' +
    '<span class="rs-pic" data-fxs="rd.' + x.id + 'R" data-v="' + (dn ? 1 : 0) + '" data-fxb="1">' + rsImg(x, 108, 76) + '<i aria-hidden="true">' + (dn ? "✓" : "📖") + '</i></span>' +
    (cur ? "" : '<span class="rd-lab"><b lang="en">' + esc(x.t) + '</b><small>' + L("История") + ' · ' + rsLine(x) + '</small></span>') + '</button>';
}
/** the level of the list: the one chosen there, else the student's (A2+ has no stories) */
function rsMine() {
  const h = rdHere(), k = h ? (h.lv === "A2+" ? "A2" : h.lv) : "";
  return rsList(RS.lv).length ? RS.lv : rsList(k).length ? k : (rsLevels()[0] || { k: "" }).k;
}
/** the newest article, until the student has opened it (on this phone) or finished it (anywhere) */
const cuNew = () => { const x = CUD[0]; return x && !(rsMem().o || {})[x.id] && !rsBest(x) ? x : null; };
/** stories that never stand on a big picture (the teacher's choice, 2026-12-28); they stay in the list and on the road */
const RS_OFF = ["A1-3"], rsOff = x => RS_OFF.indexOf(x.id) >= 0;
/** the stories of a level in the order in which they are offered: from the student's unit to the last one, then the units before it.
    When the story of the student's unit is not for a big picture, the unit before comes first: its words are known already */
function rsTurn(lv) {
  const l = rsList(lv), h = rdHere(), n = Math.max(0, l.findIndex(x => x.u === (h && h.lv === lv ? h.un : 1))), i = n && rsOff(l[n]) ? n - 1 : n;
  return l.slice(i).concat(l.slice(0, i)).filter(x => !rsOff(x));
}
/** what to read next: one left in the middle, else the first one not read yet; null when all are read */
const rsTodo = x => !rsBest(x) || rsHalf(x), rsFirst = l => { const p = rsMem().p; return l.filter(x => p[x.id] && rsTodo(x))[0] || l.filter(rsTodo)[0] || null; };
/** … and which article: a new one comes first */
const cuFirst = () => cuNew() || rsFirst(CUD) || CUD[0];
/** the reading card on top of Practice: Readings on the left, Articles on the right (the teacher's choice, 2026-12-28). A half shows the picture of what comes next there and its XP or "NEW".
    It opens that part of the reading page, never the text itself */
function rsHero() {
  const lv = rsMine(), list = rsList(lv), n = list.filter(rsDone).length, l = rsTurn(lv), x = rsFirst(l) || l[0], a = CUD.length ? cuFirst() : null; if (!x && !a) return "";
  const half = (v, y, name, sub) => '<button type="button" class="rs-half" data-act="rs-part" data-v="' + v + '" style="--c1:' + esc(y.c[0]) + '"><span class="rs-cov">' + rsImg(y, 240, 138) +
    (y === cuNew() ? '<em class="rs-xp new" lang="en">NEW</em>' : rsBest(y) ? "" : '<em class="rs-xp">+' + rsXp(y, y.q) + ' XP</em>') + '</span> <span class="rs-bt"><b>' + secName(name) + '</b> <small>' + sub + '</small></span></button>';
  return '<section class="rs-hero' + (x && a ? "" : " one") + '" style="--c1:' + esc((x || a).c[0]) + '" aria-label="' + SEC.read + '"><span class="rs-tag"><i aria-hidden="true">📖</i>' + secName("read") + '</span>' +
    (x ? half("", x, "reads", '<span>' + esc(LV[lv].n) + '</span> <span class="rs-dots" aria-hidden="true" data-fxs="zone.rs.' + esc(lv) + '" data-v="' + n + '" data-fxb="1">' + list.map((y, k) => '<i style="--i:' + k + '"' + (rsDone(y) ? ' class="ok"' : rsBest(y) ? ' class="mid"' : "") + '></i>').join("") + '</span> <span class="rs-cnt">' + n + ' / ' + list.length + '</span>') : "") +
    (a ? half("cu", a, "arts", (rsFin(a) ? "✓ " : "") + '<span lang="en" class="rs-name">' + esc(a.t) + '</span>') : "") + '</section>';
}
/** the next story, large, on top of its list */
const rsTop = x => '<button type="button" class="rs-next"' + rsOpenAct(x) + ' style="--c1:' + esc(x.c[0]) + '"><span class="rs-cov">' + rsImg(x, 480, 270) + '<span class="rs-tag">' + L("Следующая для вас") + '</span></span>' +
  '<span class="rs-bt"><span><small>Unit ' + x.u + ' <em class="rs-xp">+' + rsXp(x, x.q) + ' XP</em></small><b lang="en">' + esc(x.t) + '</b></span><i class="rs-go">' + (rsMem().p[x.id] ? L("Продолжить") : L("Читать")) + '</i></span></button>';
/** the photo card of the article on top, and the smaller ones of the others */
const cuMeta = x => L("{m} мин · {n} новых слов").replace("{m}", x.m).replace("{n}", x.w.length);
const cuTop = x => '<button type="button" class="cu-top" data-act="rs-cu" data-id="' + esc(x.id) + '">' + rsImg(x, 500, 333) + '<span><small lang="en">' + esc(x.k) + '</small><b lang="en">' + esc(x.t) + '</b><em lang="en">' + esc(x.s) + '</em>' +
  '<i>' + esc(LV[x.lv].n) + ' · ' + cuMeta(x) + '</i><i class="cu-st' + (rsFin(x) ? " ok" : "") + '">' + rsLine(x) + '</i></span></button>';
const cuCard = x => '<button type="button" class="rs-card" data-act="rs-cu" data-id="' + esc(x.id) + '">' + rsImg(x, 112, 92) + '<span><small lang="en">' + esc(LV[x.lv].n) + ' · ' + esc(x.k) + '</small><b lang="en">' + esc(x.t) + '</b><i' + (rsFin(x) ? ' class="ok"' : "") + '>' + rsLine(x) + '</i></span></button>';
function renderRead() {
  const el = $("#v-read"), lv = rsMine(), list = rsList(lv), cu = RS.part === "cu" && !!CUD.length;
  if (!list.length && !cu) { el.innerHTML = ""; return; }
  if (FXV["read.enter"]) el.classList.remove("fx-in");
  const part = (v, name) => '<button type="button" data-act="rs-part" data-v="' + v + '" aria-pressed="' + ((RS.part || "") === v) + '">' + secName(name) + '</button>', top = cu ? cuFirst() : rsFirst(rsTurn(lv)), rest = (cu ? CUD : list).filter(x => x !== top);
  const head = '<section><h2 class="rs-h">' + secName("read") + '</h2>' + (CUD.length ? '<div class="rs-parts" role="group" aria-label="' + SEC.read + '">' + part("", "reads") + part("cu", "arts") + '</div>' : "");
  if (cu) el.innerHTML = head + '<p class="rs-sub">' + L("Статьи о науке. Новые слова из них вернутся в умном повторении.") + '</p></section><section class="rs-list cu-list">' + cuTop(top) + rest.map(cuCard).join("") + '</section>';
  else el.innerHTML = head + '<p class="rs-sub">' + L("Истории по юнитам: сначала слова уроков A, B и C, потом чтение.") + '</p>' +
    '<div class="rd-lvs rs-lvs" role="group" aria-label="' + L("Уровень") + '">' + rdLvBtns("rs-lv", lv, rsLevels()) + '</div></section><section class="rs-list">' + (top ? rsTop(top) : "") +
    rest.map(x => '<button type="button" class="rs-card"' + rsOpenAct(x) + '>' + rsImg(x, 112, 92) + '<span><small lang="en">Unit ' + x.u + ' · ' + esc(x.k) + '</small><b lang="en">' + esc(x.t) + '</b><i' + (rsDone(x) ? ' class="ok"' : "") + '>' + rsLine(x) + '</i></span></button>').join("") + '</section>';
  fxEnter(el, "read.enter");
}

/* ---- the open story or article ---- */
/** the app's colours under the names that the story pages use (review/readings/_source/style.css) */
const RS_VAR = { "--paper": "--paper", "--surface": "--surface", "--ink": "--ink", "--muted": "--muted", "--line": "--line", "--accent": "--lapis", "--on": "--on-lapis", "--bad": "--danger", "--h2": "--hero-2", "--h3": "--hero-3", "--onh": "--on-hero" };
function rsLook() {
  const c = getComputedStyle(document.documentElement), get = k => c.getPropertyValue(k).trim(), v = {};
  Object.keys(RS_VAR).forEach(k => { v[k] = get(RS_VAR[k]); });
  v["--ok"] = "color-mix(in srgb," + get("--turq") + " 84%," + get("--ink") + ")";      // success text also stands on a tinted box there
  return { dark: document.documentElement.dataset.theme === "dark", vars: v };
}
/** a finger that pulls a picture down must not close the Mini App */
function rsSwipes(on) {
  try { if (inTG && (!TG.isVersionAtLeast || TG.isVersionAtLeast("7.7"))) { if (on) TG.enableVerticalSwipes(); else TG.disableVerticalSwipes(); } } catch (e) {}
}
const rsWin = () => { try { return RS.open && RS.open.ok ? RS.open.box.querySelector("iframe").contentWindow.STORY || null : null; } catch (e) { return null; } };
const rsOpen = (lv, un) => rsShow(rsGet(lv, un));
function rsShow(x) {
  if (!x) return;
  const was = RS.open, look = rsLook(), box = document.createElement("div");
  if (was) rsDrop();
  try { if (hasTTS) speechSynthesis.cancel(); if (netAudio) netAudio.pause(); } catch (e) {}
  const me = RS.open = { x: x, box: box, ok: false, list: was ? was.list : S.tab === "read", y: was ? was.y : window.scrollY, t: 0 };
  window.RMR_STORY = { id: x.id, lang: LANGS.indexOf(LG), ui: UI_LANGS.findIndex(l => l.k === LANG), calm: !motionOK(), dark: look.dark, vars: look.vars, place: rsMem().p[x.id] || null,
    ready: () => {
      if (x.cu) rsSave(m => { (m.o = m.o || {})[x.id] = 1; });
      me.ok = true; clearTimeout(me.t); box.classList.remove("err"); box.classList.add("on");
      setTimeout(() => { box.querySelectorAll(".rs-wait,.rs-x").forEach(e => e.remove()); if (RS.open === me) try { box.querySelector("iframe").contentWindow.focus(); } catch (e) {} }, 320);
    },
    save: p => rsSave(m => { if (p) m.p[x.id] = p; else delete m.p[x.id]; }),
    done: r => rsEnd(me, r),
    words: r => cuWords(me, r),
    close: () => { if (RS.open === me) rsShut(); },
    buzz: haptic,
    link: u => { try { if (inTG && TG.openLink) { TG.openLink(u); return true; } } catch (e) {} return false; } };
  box.id = "story"; box.className = "rs-box" + (x.cu ? " cu" : ""); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", x.t);
  box.innerHTML = '<div class="rs-wait" style="--c1:' + esc(x.c[0]) + '">' + rsImg(x, 480, 270) + '<div><b lang="en">' + esc(x.t) + '</b><p role="status">' + (x.cu ? L("Загружаем статью…") : L("Загружаем историю…")) + '</p><div class="pbar indet"><span></span></div>' +
    '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="rs-again">' + L("Повторить") + '</button><button type="button" class="btn btn-ghost" data-act="rs-shut">' + L("Закрыть") + '</button></div></div></div>' +
    '<iframe title="' + esc(x.t) + '" src="' + (x.cu ? "curious/" : "stories/") + x.id + '.html"></iframe><button type="button" class="rs-x" data-act="rs-shut" aria-label="' + L("Закрыть") + '">' + ICON.x + '</button>';
  const fail = () => { if (RS.open === me && !me.ok) { box.classList.add("err"); box.querySelector("[role=status]").textContent = x.cu ? L("Не удалось открыть статью. Проверьте интернет и попробуйте ещё раз.") : L("Не удалось открыть историю. Проверьте интернет и попробуйте ещё раз."); } };
  box.querySelector("iframe").addEventListener("load", fail); me.t = setTimeout(fail, 25000);
  document.body.appendChild(box);
  document.documentElement.classList.add("rs-lock"); document.getElementById("app").inert = true;
  rsSwipes(false); navSync();
}
/** takes the frame away; the story saves the place first */
function rsDrop() {
  const o = RS.open, w = rsWin(); if (!o) return;
  try { if (w) w.stop(); } catch (e) {}
  clearTimeout(o.t); RS.open = null; window.RMR_STORY = null; o.box.remove();
}
/** back to the page under the story */
function rsShut() {
  const o = RS.open; if (!o) return;
  rsDrop();
  document.documentElement.classList.remove("rs-lock"); document.getElementById("app").inert = false; rsSwipes(true);
  renderView(); window.scrollTo(0, o.y);
  const b = document.querySelector(o.x.cu ? '[data-act="rs-cu"][data-id="' + o.x.id + '"]' : '[data-act="rs-open"][data-lv="' + o.x.lv + '"][data-un="' + o.x.u + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  navSync();
}
/** Back while a story is open: first a photo, a word card, the menu or the whole text closes, then the story */
function rsBack() { const w = rsWin(); let inner = false; try { inner = !!w && w.back(); } catch (e) {} if (!inner) rsShut(); }
/** the end of a story: the result goes to the server (XP only for more right answers than before); the story shows what comes back */
function rsEnd(me, r) {
  const x = me.x, had = rsBest(x), n = Math.max(0, Math.min(x.q, r.right | 0)), xp = Math.max(0, rsXp(x, n) - rsXp(x, had));
  rsSave(m => { m.b[x.key] = Math.max(n, m.b[x.key] || 0); delete m.p[x.id]; });
  if (n > 0) addPoints(n);
  logEvent({ type: "reading", level: x.lv, unit: x.cu ? "" : x.u, lesson: x.cu ? x.code : x.u + "R", dir: "", total: x.q, answered: x.q, correct: n, pct: Math.round(n * 100 / x.q), seconds: Math.max(0, Math.round(r.sec || 0)) });
  haptic(rsOk(x, n) ? "success" : "warning");
  setTimeout(() => xpPop(xp), 700);
  if (n === x.q) confetti(true);
  return { xp: xp, sum: rsXp(x, rsBest(x)), max: rsXp(x, x.q), next: rsNext(me) };
}
/** the end of an article's word practice: like a round of word practice in the Zone, so its words are in the smart review from now on. r = { ok, bad: words, fmt: { word: format }, sec } */
function cuWords(me, r) {
  const x = me.x, id = {}, fmt = {}; x.w.forEach(e => { id[e[4]] = e[0]; fmt[e[0]] = r.fmt[e[4]]; });
  const ok = r.ok.map(k => id[k]).filter(Boolean), bad = r.bad.map(k => id[k]).filter(Boolean), n = ok.length + bad.length; if (!n) return { xp: 0 };
  wsApply(ok, bad, fmt);
  logEvent({ type: "practice", level: x.lv, unit: "", lesson: x.code, dir: "curious", total: n, answered: n, correct: ok.length, pct: Math.round(ok.length * 100 / n), seconds: Math.max(0, r.sec || 0), hw: "", review: 0,
    wrong: bad.map(i => byId[i].e[4]), ok: ok, bad: bad, fmt: ok.map(i => i + ":" + fmt[i]) });
  const xp = pxAdd(ok, fmt, false);
  if (ok.length) addPoints(ok.length);
  setTimeout(() => xpPop(xp), 700);
  return { xp: xp, next: rsNext(me) };
}
/** the card at the end: { a: small line, b: title, p: text, c: colours, go } — on the road the next step of the unit, from the list the next story not read yet */
function rsNext(me) {
  if (me.x.cu) { const y = CUD.filter(z => z !== me.x && !rsBest(z))[0]; return y ? { a: L("Следующая статья"), b: esc(y.t), p: esc(y.s), c: y.c, go: () => rsShow(y) } : null; }
  const x = me.x, leave = f => () => { rsShut(); f(); };
  if (me.list) {
    const l = rsList(x.lv), i = l.indexOf(x), y = l.slice(i + 1).concat(l.slice(0, i)).filter(z => !rsBest(z))[0];
    return y ? { a: L("Следующая история: Unit {n}").replace("{n}", y.u), b: esc(y.t), p: esc(y.s), c: y.c, go: () => rsOpen(y.lv, y.u) } : null;
  }
  const o = rdLessons(x.lv, x.u).filter(z => z.l.slice(-1) > (x.d || "C"))[0], us = rdUnits(x.lv), nu = us[us.indexOf(x.u) + 1], first = nu && rdLessons(x.lv, nu)[0];
  if (o) return { a: L("Следующий урок: {l}").replace("{l}", o.l), b: esc(rdTitle(o)), go: leave(() => rdOpen(o.lv, o.l)) };
  if (bossSize(x.lv, x.u) >= BOSS.MIN && !bossBeaten(x.lv, x.u)) return { a: "Unit " + x.u, b: L("Сразиться с Боссом юнита"), go: leave(() => bossOpen(x.lv, x.u)) };
  return first ? { a: L("Дальше: Unit {n}").replace("{n}", nu), b: esc(rdTitle(first)), go: leave(() => { rdGo(x.lv, nu); window.scrollTo(0, 0); }) } : null;
}
function rsAct(a, b) {
  if (a === "rs-open") rsOpen(b.dataset.lv, b.dataset.un);
  else if (a === "rs-cu") rsShow(CUD.filter(x => x.id === b.dataset.id)[0]);
  else if (a === "rs-lv") { RS.lv = b.dataset.lv; renderRead(); }
  else if (a === "rs-part") { RS.part = b.dataset.v; if (S.tab === "read") renderRead(); else { setTab("read"); window.scrollTo(0, 0); } }
  else if (a === "rs-shut") rsShut();
  else if (a === "rs-again" && RS.open) rsShow(RS.open.x);
}
if (/[?&]debug\b/.test(location.search)) window.__rs = { RS: RS, RSD: RSD, CUD: CUD, get WX() { return wEvery(); }, rsShow: rsShow, rsGet: rsGet, rsBest: rsBest, rsDone: rsDone, rsMem: rsMem, rsMine: rsMine, rsNext: rsNext, rsLook: rsLook, points: () => todayPts() };
