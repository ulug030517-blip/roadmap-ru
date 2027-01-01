/* Roadmap Dictionary, part 4 of 11: the stage of every test (decided 2026-12-29, see docs/TEST-STAGE.md):
   full screen, coloured tiles, a timer the student can switch on, the bar after an answer, the podium.
   It only shows things: questions, grading, XP, word memory and what goes to the server stay in words.js, practice.js, grammar-zone.js and game.js.
   All parts share their names. After a change: node review/app-files.js */
"use strict";

const K_TIMER = "rmr-timer-v1", K_TCLOCK = "rmr-tclock-v1", K_POD = "rmr-pod-v1", K_ART = "rmr-art-v1";
const TS_SEC = { pick: 15, gram: 25, make: 40, box: 120, pairs: 60 };                              // seconds for a choice, a grammar choice, typing / building / pairs
const TS_STAY = { ok: 1200, bad: 3500, many: 7000, speedOk: 600, speedBad: 1600 };        // how long the bar stays before the next question, ms
const TS = { iv: 0, at: 0, q: null, late: null, wait: 0, next: null, held: false, cur: null };
const TS_SHAPES = ["M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.700l-6.400 3.500L7 14.100 1.700 9.100l7.200-.9z", "M12 1.500c4.400 5.400 7.500 9 7.500 13a7.500 7.500 0 0 1-15 0c0-4 3.100-7.600 7.500-13z",
  "M14.500 1.700A10.500 10.500 0 1 0 22.300 14.900 8.600 8.600 0 0 1 14.500 1.700z", "M21.500 2.500C10 2.500 3.500 7.500 3.500 14c0 1.900.6 3.500 1.500 4.700L2.500 21.500l1.600 1.400 2.700-3C8 20.700 9.500 21 11 21c7.500 0 10.500-7.500 10.500-18.500z"];
/** the shape on a tile: star, drop, moon, leaf */
const tsKey = i => '<span class="optk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + TS_SHAPES[i % 4] + '"/></svg></span>';
/** long answers stand one under another */
const tsOpts = texts => '<div class="opts' + (texts.some(t => String(t).length > 28) ? " long" : "") + '">';

/** the test on the screen now (its session object), or null */
function tsRun() {
  return S.tab === "zone" ? S.vz || null : S.tab === "quiz" ? S.boss || (S.qz && S.qz.phase !== "setup" ? S.qz : null) : S.tab === "gram" ? GZS.s || null : null;
}
/** full screen on or off, with Telegram's bars in the same colour */
function tsSync() {
  const r = tsRun(), h = document.documentElement.classList;
  h.toggle("tst", !!r); h.toggle("tst-boss", !!r && r === S.boss);
  if (window.RMR_THEME && RMR_THEME.stage) RMR_THEME.stage(!r ? "" : r === S.boss ? "boss" : "test");
  if (!r) tsHalt(); else if (r !== S.boss) tsArt(r);
}

/* ---- the drawing behind a test: a new one for each test, the same during the test. Its colour tells the kind of test (themes.js: art-w, art-g, art-s) ---- */
const tsSvg = (cls, style, box, inner) => '<svg class="' + cls + '"' + (style ? ' style="' + style + '"' : "") + ' viewBox="' + box + '" preserveAspectRatio="xMidYMid slice">' + inner + '</svg>';
const TS_ARTS = {
  plain: () => "",
  shapes: () => [[0, "left:-70px;top:4%;width:250px;--mr:9deg"], [2, "right:-90px;top:34%;width:270px;--mx:-16px;--md:29s"], [1, "left:-50px;bottom:3%;width:230px;--my:16px;--md:33s"], [3, "right:-40px;top:-30px;width:150px;--mx:-10px;--my:14px;--md:21s"]]
    .map(([k, st]) => tsSvg("mv", st, "0 0 24 24", '<path d="' + TS_SHAPES[k] + '"/>')).join(""),
  waves: () => [["top:-6%;--mx:7%;--my:10px", .5], ["top:22%;--mx:-7%;--my:-12px;--md:31s", .75], ["top:46%;--mx:6%;--my:14px;--md:37s", .55], ["top:68%;--mx:-6%;--my:-8px;--md:27s", 1]]
    .map(([st, op]) => tsSvg("wide mv", st + ";--mr:0deg;opacity:" + op, "0 0 400 260", '<path d="M0 70Q100 0 200 70T400 70V170Q300 240 200 170T0 170z"/>')).join(""),
  steppe: () => tsSvg("full", "", "0 0 360 780", '<circle class="sun" cx="282" cy="158" r="42"/><path opacity=".55" d="M0 430Q80 370 170 420T360 392V780H0z"/>' +
      '<g transform="translate(30 352)"><path class="felt" d="M4 52Q34 34 48 10h24q14 24 44 42zM11 56h98v44H11z"/><path class="felt" d="M50 1h20v6H50z"/><path class="rope" d="M11 54h98M54 11L28 50M66 11l26 39M11 66l7-7 7 7 7-7 7 7M81 66l7-7 7 7 7-7 7 7"/><path d="M48 60h24v40H48z"/></g>' +
      '<path d="M0 470Q110 420 210 452T360 440V780H0z"/>') +
    [["left:-30px;top:12%;width:190px;--mx:70px;--my:0px;--md:60s"], ["right:-20px;top:24%;width:150px;--mx:-60px;--my:0px;--md:75s"]].map(([st]) => tsSvg("mv", st + ";--mr:0deg;opacity:.6", "0 0 120 44", '<path d="M18 42a13 13 0 0 1 2-26 22 22 0 0 1 41-6 18 18 0 0 1 30 8 12 12 0 0 1 12 24z"/>')).join(""),
  // as on Karakalpak carpets and embroidery (photos from the teacher): a chain of diamonds with hooks along the edges, a cross of ram's horns inside, a zigzag border.
  // One quarter is drawn, the other three are its mirrors
  ornament: () => { const hook = "v-12l5-5h7l5 5v6l-4 4h-4v-5", q = '<path d="M0-50L68 0' + [[0, -50], [21, -34.5], [42, -19]].map(p => "M" + p + hook).join("") +
      'M0-9L9 0M0-9V-19l5-5h6l4 4v5l-4 4h-4M9 0H22V-7l4-4h8l5 5v2h-6M68 0L78-10V-46l-6-6h-5l-4 4v5l4 4h4M78-10L88 0M78-24l-6 6"/><path class="dot" d="M78-4L82 0H74zM48-4L52 0H44z"/>',
      zig = [0, 39, 78, 117].map(x => '<path d="M' + x + ' 106l19.5-28 19.5 28"/><path class="dot" d="M' + (x + 12) + ' 102h15l-7.5-11zM' + (x - 7.5) + ' 82h15l-7.5 11z"/>').join("") + '<path class="dot" d="M148.5 82h15l-7.5 11z"/><path d="M0 74H156M0 110H156"/>';
    return '<svg class="orn" aria-hidden="true"><defs><pattern id="ts-orn" width="156" height="184" patternUnits="userSpaceOnUse"><g class="line" transform="translate(0 72)">' +
      ["", "scale(1 -1)", "translate(156) scale(-1 1)", "translate(156) scale(-1 -1)"].map(m => '<g transform="' + m + '">' + q + '</g>').join("") + zig + '</g></pattern></defs><rect width="100%" height="100%" fill="url(#ts-orn)"/></svg>'; },
  rays: () => tsSvg("rays", "", "-100 -100 200 200", '<path d="' + Array.from({ length: 12 }, (_, i) => { const p = a => (150 * Math.cos(a)).toFixed(1) + " " + (150 * Math.sin(a)).toFixed(1), a = i * Math.PI / 6; return "M0 0L" + p(a) + "L" + p(a + Math.PI / 12) + "z"; }).join("") + '"/>')
};
/** the next drawing: all of them in a mixed order, then again; never the same one twice in a row */
function tsNextArt() {
  const all = Object.keys(TS_ARTS), m = lsGet(K_ART, {}) || {}; let left = (Array.isArray(m.left) ? m.left : []).filter(x => all.indexOf(x) >= 0);
  if (!left.length) { left = shuffle(all.slice()); if (left[0] === m.last) left.push(left.shift()); }
  const x = left.shift(); lsSet(K_ART, { left: left, last: x });
  return x;
}
function tsArt(r) {
  let el = $("#ts-art");
  if (!el) { el = document.createElement("div"); el.id = "ts-art"; el.setAttribute("aria-hidden", "true"); $("main").parentNode.insertBefore(el, $("main")); }
  const k = r === GZS.s ? "g" : r.speed ? "s" : "w"; if (el.dataset.k !== k) el.dataset.k = k;
  if (!r.art) r.art = tsNextArt();
  if (el.dataset.a !== r.art) { el.dataset.a = r.art; el.innerHTML = TS_ARTS[r.art](); }
}
function tsHalt() { clearInterval(TS.iv); clearTimeout(TS.wait); TS.iv = TS.wait = 0; TS.q = TS.cur = TS.next = TS.late = null; TS.held = false; }

/* ---- the row on top, the clock ---- */
const TS_X = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';
/** o: x = action of the cross, xl = its name, title, or n / of / pct (progress), clock, pts */
function tsTop(o) {
  return '<div class="ts-top"><button type="button" class="ts-x" data-act="' + o.x + '" aria-label="' + (o.xl || L("Завершить")) + '">' + TS_X + '</button>' +
    (o.title != null ? '<p class="ts-t">' + o.title + '</p>' : '<div class="ts-prog"><i style="width:' + o.pct + '%"></i></div><p class="ts-n">' + (o.of ? '<b>' + o.n + '</b>/' + o.of : o.n) + '</p>') + (o.clock || "") +
    (o.pts != null ? '<span class="ts-pts" title="' + L("Очки") + '">' + nf(o.pts) + '</span>' : "") + '</div>';
}
const tsSec = n => n > 90 ? Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0") : n;       // the clock of a whole test: 9:58
function tsRing(k, sec) {
  return '<div class="ts-clock' + (sec <= 5 ? " low" : "") + '" id="ts-clock" role="timer"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33" stroke-dasharray="207.400" stroke-dashoffset="' + (207.4 * (1 - k)).toFixed(1) + '"/></svg><span' + (sec > 90 ? ' class="m"' : "") + '>' + tsSec(sec) + '</span></div>';
}
function tsRingSet(k, sec) {
  const c = $("#ts-clock"); if (!c) return;
  c.lastChild.textContent = tsSec(sec); c.lastChild.className = sec > 90 ? "m" : ""; c.querySelector("circle").style.strokeDashoffset = (207.4 * (1 - k)).toFixed(1); c.classList.toggle("low", sec <= 5);
}
const tsClock = (run, q, sec) => !run.timer || q.intro ? "" : tsRing(q.tl == null ? 1 : q.tl / q.tf, Math.ceil(q.tl == null ? sec : q.tl / 1000));
/** something covers the question (another app, a window, a new level): the clock and the bar wait */
const tsAway = () => document.hidden || !!$("#cel") || !!document.querySelector("dialog[open]");
/** the clock runs only while the student can see the question */
function tsTick() {
  const q = TS.q, now = Date.now(), dt = Math.min(1000, now - TS.at); TS.at = now;
  if (!q || !tsRun()) { clearInterval(TS.iv); TS.iv = 0; return; }
  if (tsAway()) return;
  q.tl = Math.max(0, q.tl - dt); tsRingSet(q.tl / q.tf, Math.ceil(q.tl / 1000));
  if (q.tl) return;
  clearInterval(TS.iv); TS.iv = 0; TS.q = null;
  haptic("warning"); TS.late();
}

/* ---- the page of a question ---- */
/** o: top, extra (above the card), card, clock, body; kb = the student types: everything stands at the top, above the phone's keyboard */
const tsLow = p => !!p.kb || p.body.indexOf('class="opts long"') >= 0;      // little room: the clock goes into the row on top
const tsPage = o => '<div class="ts-in' + (o.kb ? " kb" : "") + '">' + o.top + (o.extra || "") + '<div class="ts-mid">' + o.card + (o.kb ? "" : o.clock || "") + '</div><div class="ts-body">' + o.body + '</div></div>' + (o.bar || "");
const tsCard = (ask, inner, cls) => '<div class="qz-card ts-l' + (cls ? " " + cls : "") + '"><p class="qz-ask">' + ask + '</p>' + (inner || "") + '</div>';
/** after a question is drawn. o: run, q, tq (what the clock belongs to, when it is not the question: a whole test), done, sec, late() = the time is over, ms = how long the bar stays, next() */
function tsAfter(el, o) {
  tsSync();
  if (TS.cur !== o.q) { TS.cur = o.q; TS.held = false; el.scrollTop = 0; }
  if (!o.done) {
    clearTimeout(TS.wait); TS.wait = 0; TS.next = null;
    if (!o.run.timer || o.q.intro) { clearInterval(TS.iv); TS.iv = 0; TS.q = null; return; }
    const tq = o.tq || o.q;
    if (tq.tl == null) tq.tl = tq.tf = o.sec * 1000;
    if (TS.q !== tq) { TS.q = tq; TS.at = Date.now(); }
    TS.late = o.late;
    if (!TS.iv) TS.iv = setInterval(tsTick, 100);
    return;
  }
  clearInterval(TS.iv); TS.iv = 0; TS.q = null; TS.next = o.next;
  tsRoom();
  if (TS.held) { tsHeld(); return; }
  clearTimeout(TS.wait);
  const go = () => { if (tsRun() !== o.run || TS.cur !== o.q || TS.held) return; if (tsAway()) { TS.wait = setTimeout(go, 1000); return; } o.next(); };
  TS.wait = setTimeout(go, o.ms);
}
/** the answers move up, so that the right one stays in sight above the bar */
function tsRoom() {
  const b = $("#ts-bar"), p = b && b.parentNode, i = p && p.querySelector(".ts-in"); if (!i) return;
  i.style.paddingBottom = (b.offsetHeight + 12) + "px";
  if (!i.classList.contains("kb")) p.scrollTop = p.scrollHeight;
}
/** the bar after an answer. o: kind ok / bad / late, head, got (points), body, more (shown when the student stops the bar), act = action of «next», ms, id, quick = cannot be stopped */
function tsBar(o) {
  return '<div class="ts-bar ' + o.kind + '" id="ts-bar" data-act="' + (o.quick ? o.act : "ts-hold") + '"><i class="ts-line" style="animation-duration:' + o.ms + 'ms"></i><div class="ts-bi">' +
    '<div class="ts-h"><p class="fb ' + (o.kind === "ok" ? "ok" : "bad") + '" role="status">' + o.head + '</p>' + (o.got ? '<b>+' + nf(o.got) + '</b>' : "") + '</div>' + (o.body || "") +
    (o.more ? '<div class="ts-more ts-l" hidden>' + o.more + '</div>' : "") + (o.quick ? "" : '<button type="button" class="ts-tip" data-act="ts-hold">' + L("Нажмите, чтобы остановить") + '</button>') +
    '<button type="button" class="ts-sr" data-act="' + o.act + '"' + (o.id ? ' id="' + o.id + '"' : "") + '>' + L("Дальше") + '</button></div></div>';
}
function tsHeld() {
  const b = $("#ts-bar"); if (!b) return;
  b.classList.add("held");
  const m = b.querySelector(".ts-more"), t = b.querySelector(".ts-tip"); if (m) m.hidden = false; if (t) t.textContent = L("Нажмите, чтобы продолжить");
  tsRoom();
}
/** a tap on the bar stops it, the next tap goes on */
function tsHold() {
  if (!$("#ts-bar")) return;
  if (TS.held) { const f = TS.next; if (f) f(); return; }
  TS.held = true; clearTimeout(TS.wait); TS.wait = 0; tsHeld();
}

/* ---- points: only for the screen and the podium, never for XP or the rating ---- */
/** 500 for a right answer, with the timer up to 500 more for a quick one; 250 when the question came back */
function tsPoints(run, q, ok, half) {
  q.won = !ok ? 0 : half ? 250 : run.timer && q.tf ? 500 + Math.round(q.tl / q.tf * 50) * 10 : 500;
  run.pts = (run.pts || 0) + q.won;
}
/** the three best attempts at the same test on this phone. key "" = no podium (a mix of mistakes is a different test every time) */
function tsPodium(run, key) {
  if (!key || !run.pts) return "";
  if (!run.pod) {
    const all = lsGet(K_POD, {}), day = dkey(), me = { p: run.pts, d: day, me: 1 }, old = Array.isArray(all[key]) ? all[key] : [];
    run.pod = old.map(x => ({ p: +x[0] || 0, d: String(x[1]) })).concat(me).sort((a, b) => b.p - a.p || (a.me ? -1 : b.me ? 1 : 0)).slice(0, 3);
    run.podNew = old.length > 0 && run.pod[0] === me && me.p > (+old[0][0] || 0);
    delete all[key]; all[key] = run.pod.map(x => [x.p, x.d]);                 // the newest test stands last; the oldest ones go
    const ks = Object.keys(all); ks.slice(0, Math.max(0, ks.length - 150)).forEach(k => delete all[k]);
    lsSet(K_POD, all);
  }
  const step = i => { const x = run.pod[i]; return !x ? "<div></div>" : '<div class="p' + (i + 1) + (x.me ? " me" : "") + '">' + (x.me ? '<span>' + L("Вы") + '</span>' : "") + '<b>' + nf(x.p) + '</b><small>' + (x.me ? L("сейчас") : x.d.slice(8, 10) + "." + x.d.slice(5, 7)) + '</small><i>' + (i + 1) + '</i></div>'; };
  return '<p class="ts-sub">' + (run.podNew ? "🏆 " + L("Новый рекорд!") : L("Ваши лучшие попытки")) + '</p><div class="ts-pod">' + step(1) + step(0) + step(2) + '</div>';
}
/** the page with the result. o: run, key, x, title, right, total, xp, html */
function tsDone(el, o) {
  const r = o.run, first = TS.cur !== r;
  tsSync(); tsHalt(); TS.cur = r;
  const pod = tsPodium(r, o.key);
  el.innerHTML = '<div class="ts-in fin">' + tsTop({ x: o.x, xl: L("Закрыть"), title: "" }) + '<div class="ts-fin' + (pod ? "" : " nopod") + '"><h2 class="ts-h2">' + o.title + '</h2>' + pod +
    '<div class="ts-card"><div class="ts-nums"><div><b>' + nf(r.pts || 0) + '</b>' + L("Очки") + '</div><div><b>' + o.right + '/' + o.total + '</b>' + L("Верно") + '</div>' + (o.xp ? '<div><b>+' + o.xp + '</b>XP</div>' : "") + '</div>' + o.html + '</div></div></div>';
  if (first) el.scrollTop = 0;
}

/* ---- the page before a test ---- */
/** the clock of a grammar test is a switch of its own: the time is for the whole test */
const tsTestSwitch = min => '<button type="button" class="ts-sw ts-l" role="switch" aria-checked="' + !!lsGet(K_TCLOCK, 0) + '" data-act="ts-timer" data-k="test"><span><b>' + L("Таймер") + '</b>' + L("Минут на весь тест: {n}").replace("{n}", min) + '</span><i></i></button>';
function tsSwitch(gram) {
  return '<button type="button" class="ts-sw ts-l" role="switch" aria-checked="' + !!lsGet(K_TIMER, 0) + '" data-act="ts-timer"><span><b>' + L("Таймер") + '</b>' +
    (gram ? L("25 секунд на вопрос, 40 — чтобы написать или собрать.") : L("15 секунд на вопрос, 40 — чтобы написать или собрать.")) + ' ' + L("Чем быстрее ответ, тем больше очков.") + '</span><i></i></button>';
}
/** o: x, xl, sub (level, lesson), title, text, timer "" / "word" / "gram" / "test" (then min = minutes), face, act, go */
function tsStart(el, o) {
  tsSync(); tsHalt();
  el.innerHTML = '<div class="ts-in">' + tsTop({ x: o.x, xl: L("Назад"), title: o.sub || "" }) + '<div class="ts-start">' +
    (o.face ? '<div class="ts-face" aria-hidden="true">' + o.face + '</div>' : '<div class="ts-shapes" aria-hidden="true">' + [0, 1, 2, 3].map(tsKey).join("") + '</div>') +
    '<h2 class="ts-h2">' + o.title + '</h2>' + (o.text || "") + (o.timer === "test" ? tsTestSwitch(o.min) : o.timer ? tsSwitch(o.timer === "gram") : "") + '</div><button type="button" class="ts-go" data-act="' + (o.act || "ts-go") + '">' + (o.go || L("Начать")) + '</button></div>';
  el.scrollTop = 0;
}
function tsAct(a, b) {
  if (a === "ts-hold") tsHold();
  else if (a === "ts-timer") { const k = b.dataset.k === "test" ? K_TCLOCK : K_TIMER, on = !lsGet(k, 0); lsSet(k, on ? 1 : 0); b.setAttribute("aria-checked", on); haptic("light"); if (b.closest(".qp")) renderQuiz(); }
  else if (a === "ts-sec") { const r = S.vz; if (r && r.speed && r.phase === "ready") { r.sec = +b.dataset.v; r.mode = "speed" + r.sec; renderZone(); const c = $('.ts-secs [aria-pressed="true"]'); if (c) c.focus(); } }
  else if (a === "ts-go") {
    const r = tsRun(); if (!r || r.phase !== "ready") return;
    r.phase = "run"; r.t0 = Date.now(); r.pts = 0; r.timer = !!lsGet(r.test ? K_TCLOCK : K_TIMER, 0) && !r.speed && !(r === GZS.s && r.mode === "check");
    if (r.speed) spGo();
    if (S.tab === "zone") renderZone(); else if (S.tab === "quiz") renderQuiz(); else renderGz();
  }
}
/** a computer has no keyboard that covers the page: there the student can type at once; on a phone the keyboard opens after a tap on the field */
function tsFocus(inp) {
  if (!inp || !window.matchMedia || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  try { inp.focus({ preventScroll: true }); } catch (e) {}
}
