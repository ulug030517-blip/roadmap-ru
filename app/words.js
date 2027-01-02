/* Roadmap Dictionary, part 3 of 11: search, speech, head and tabs, dictionary, flashcards, word test.
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- filtering & search ---------- */
const inSet = it => (!S.lv || it.e[1] === S.lv) && (!S.un || it.e[2] === S.un) && (!S.les || it.e[3] === S.les || (vbToo() && it.e[3] === S.les + " VB")) && skMatch(it);
/** in practice a lesson the student chose takes its Vocabulary bank with it (the dictionary, a lesson page and a homework keep them apart) */
const vbToo = () => !S.keep && S.tab !== "dict";
const bookSort = (a, b) => LV[a.e[1]].i - LV[b.e[1]].i || a.e[2] - b.e[2] || a.o - b.o;
const azSort = (a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : bookSort(a, b));
function score(it, q) {
  if (it.h === q) return 0;
  if (it.h.indexOf(q) === 0) return 1;
  if ((" " + it.h).indexOf(" " + q) >= 0) return 2;
  if (it.u === q) return 2;
  if ((" " + it.u).indexOf(" " + q) >= 0) return 3;
  if (it.h.indexOf(q) >= 0) return 4;
  if (it.u.indexOf(q) >= 0) return 5;
  if (q.length > 2 && (" " + it.d).indexOf(" " + q) >= 0) return 6;
  return -1;
}
function results() {
  const q = norm(S.q);
  if (!q) { const list = W.filter(inSet); list.sort(S.sort === "az" ? azSort : bookSort); return { list: list, q: "", other: 0 }; }
  const sc = [];
  wEvery().forEach(it => { if (!inSet(it)) return; const s = score(it, q); if (s >= 0) sc.push([s, it]); });
  sc.sort((a, b) => a[0] - b[0] || a[1].h.length - b[1].h.length || bookSort(a[1], b[1]));
  let other = 0;
  if (S.lv || S.un || S.les || S.sk) { wEvery().forEach(it => { if (score(it, q) >= 0) other++; }); if (other === sc.length) other = 0; }      // more on the other levels
  return { list: sc.map(x => x[1]), q: q, other: other };
}
const setItems = () => W.filter(inSet);

/* ---------- speech: American English ---------- */
const hasTTS = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
const canSpeak = hasTTS || typeof Audio !== "undefined";
const GOOD_US = /(google us english|samantha|natural|neural|enhanced|premium|aria|jenny|guy|ava|allison|alex|nicky|evan)/i;
let usVoice = null, basicUs = null, voicesSeen = false, netAudio = null, netFailed = false;
function pickVoice() {
  if (!hasTTS) return;
  const vs = speechSynthesis.getVoices() || [];
  if (vs.length) voicesSeen = true;
  const us = vs.filter(v => /^en[-_]US$/i.test(v.lang));
  usVoice = us.filter(v => GOOD_US.test(v.name))[0] || null;      // natural-sounding American voice
  basicUs = us[0] || null;                                      // any American voice (may sound robotic)
}
if (hasTTS) { pickVoice(); try { speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; } }
function ttsSay(text, voice) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = 0.9;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
function netSay(text, onFail) {
  try {
    if (netAudio) { netAudio.pause(); netAudio = null; }
    const a = new Audio("https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=en-US&ttsspeed=0.9&q=" + encodeURIComponent(text.slice(0, 190)));
    netAudio = a;
    a.onerror = () => { netFailed = true; if (onFail) onFail(); };
    const p = a.play();
    if (p && p.catch) p.catch(err => { if (err && err.name !== "AbortError") { netFailed = true; if (onFail) onFail(); } });
  } catch (e) { if (onFail) onFail(); }
}
function speak(text) {
  if (!canSpeak || !text) return;
  text = String(text);
  const us = text.match(/\(US\)\s*([^\/(]+)/);   // say the American form: "lift/(US) elevator" -> "elevator"
  text = us ? us[1] : text.replace(/\((US|UK|short form)\)\s*/gi, "");
  text = text.replace(/[()]/g, "").replace(/\s*\/\s*/g, " or ").replace(/\.\.\.|\betc\b/g, " ");   // "tea/coffee" -> "tea or coffee"
  text = text.replace(/\b(sth|smth)\b/g, "something").replace(/\b(sb|smb)\b/g, "somebody").replace(/[()\u2026]/g, " ").replace(/\s+/g, " ").trim();
  const local = () => { if (!hasTTS) return; pickVoice(); const en = basicUs || (speechSynthesis.getVoices() || []).filter(v => /^en/i.test(v.lang))[0]; if (en) ttsSay(text, en); };
  try {
    if (hasTTS && !usVoice) pickVoice();
    if (usVoice) ttsSay(text, usVoice);       // 1) natural American voice on the device
    else if (!netFailed) netSay(text, local);  // 2) American audio from the internet
    else local();                              // 3) any English voice on the device
  } catch (e) {}
}

/* ---------- small html builders ---------- */
function hl(ex, hw) {
  const s = esc(ex);
  const toks = String(hw).toLowerCase().replace(/\([^)]*\)/g, " ").split(/[\s/]+/)
    .filter(t => t && !/^(sth|sb|smb|somebody|someone|something|your|yourself|one's|a|an|the|…|\.\.\.)$/.test(t));
  if (!toks.length) return s;
  const parts = toks.map(t => {
    let stem = t;
    if (stem.length > 4) stem = stem.replace(/(e|y)$/, "");
    return escRe(esc(stem)) + "[a-z]*";
  });
  try {
    const re = new RegExp("(^|[^a-zA-Z])(" + parts.join("(?:\\s+[a-z]+)?\\s+") + ")", "i");
    return s.replace(re, (m, pre, w) => pre + "<b>" + w + "</b>");
  } catch (e) { return s; }
}
const seg = (act, opts, cur) => '<div class="seg" role="group">' + opts.map(o =>
  '<button type="button" data-act="' + act + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(cur)) + '">' + esc(o[1]) + '</button>').join("") + '</div>';
const sayBtn = (id, cls) => canSpeak ? '<button type="button" class="' + cls + '" data-act="say" data-id="' + esc(id) + ('" aria-label="' + L("Прослушать") + '">') + ICON.speak + '</button>' : "";
function emptyBlock(h2, p, extra) {
  return '<div class="empty"><h2>' + esc(h2) + '</h2><p>' + esc(p) + '</p>' + (extra || "") + '</div>';
}

/* ---------- render: head, tabs, filters ---------- */
function renderHead() {
  renderStreak();
  renderLvl();
  document.title = SET.title || L("Словарь");
}
/** the bottom tab a screen belongs to: grammar, functions, cards and the quiz live in Practice, reading has its own, everything opened from the road stays with it */
function navTab() {
  if (S.tab === "me") return "";
  const ex = S.tab === "flash" || S.tab === "quiz";
  if (S.from || (S.hw && ex) || (S.boss && S.tab === "quiz" && BS.back === "tasks")) return "tasks";
  return PRACTICE.indexOf(S.tab) >= 0 ? "zone" : S.tab;
}
const PRACTICE = ["zone", "flash", "quiz", "gram", "func"];
function renderTabs() {
  const cur = navTab();
  document.querySelectorAll("#tabs .tab").forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.tab === cur));
    if (b.dataset.tab === "rank") b.hidden = !API;
    if (b.dataset.tab === "tasks") {
      b.hidden = !API;
      const open = HW.list.filter(t => !taskDone(t)).length;
      b.innerHTML = tabInner("tasks", L("Дорога"), open);
    }
  });
}
function levelCounts() { const c = {}; LEVELS.forEach(l => { c[l.k] = WX[l.k][1]; }); return c; }
const wUnits = lv => Array.from({ length: WX[lv] ? WX[lv][2] : 0 }, (x, i) => i + 1);      // a level that is not loaded yet
function unitsOf(lv) { if (!WON[lv]) return wUnits(lv); const u = {}; W.forEach(it => { if (it.e[1] === lv) u[it.e[2]] = 1; }); return Object.keys(u).map(Number).sort((a, b) => a - b); }
function lessonsOf(lv, un) {
  const l = {}; W.forEach(it => { if (it.e[1] === lv && it.e[2] === un && it.e[3]) l[it.e[3]] = 1; });
  const rank = c => /^WB /.test(c) ? 2 : / D[RLW]$/.test(c) ? 1 : 0;   // main + VB lessons, then Develop lessons, then Workbook
  return Object.keys(l).sort((a, b) => (rank(a) - rank(b)) || (a.length - b.length) || (a < b ? -1 : 1));
}
function unitCount(lv, un) { let n = 0; W.forEach(it => { if (it.e[1] === lv && it.e[2] === un) n++; }); return n; }
/* ---------- render: dictionary ---------- */
function srcLine(e) {
  const k = skillOf(e), c = k ? null : cuBy(e[3]); if (!k && !c) return "";
  return '<p class="src"><span aria-hidden="true">' + (k ? SKILL[k][0] : "🔎") + '</span><span class="sr">' + L("Источник слова") + ': </span><span lang="en">' + esc(k ? srcName(e[3]) : "Article: " + c.t) + '</span></p>';
}
/** one line of the list: the word, its translation, its sound. A tap opens the card with everything else. */
function entryHtml(it) {
  const e = it.e, l = LV[e[1]] || ALL_LEVELS[0];
  return '<li class="entry"><button type="button" class="en-open" data-act="wd-open" data-id="' + esc(e[0]) + '" aria-haspopup="dialog">' +
    '<b lang="en">' + esc(e[4]) + '</b>' + (S.lv ? "" : '<span class="lvtag" style="--c:var(' + l.c + ')">' + esc(l.n) + '</span>') +
    (e[7] ? '<span class="uz" lang="' + TR + '">' + esc(e[7]) + '</span>' : '<span class="gap">' + L("перевод пока не добавлен") + '</span>') + '</button>' +
    sayBtn(e[0], "say") + '</li>';
}

/* ---------- the word card: slides up over the list ----------
   Swipe left / right or the arrows: the next and the previous word of the list. Pull down, «Закрыть», Back or a tap beside it: close. */
const WD = { ids: [], i: -1, y: 0, drag: null, moved: false, out: false };
const wdDlg = () => $("#dlg-word");
function wdHtml(it) {
  const e = it.e, l = LV[e[1]] || ALL_LEVELS[0];
  return '<div class="wd-top"><h2 class="wd-w" id="wd-w" lang="en">' + esc(e[4]) + '</h2>' + sayBtn(e[0], "say") + '</div>' +
    (e[5] || e[6] ? '<p class="wd-meta">' + (e[5] ? '<span class="pos">' + esc(e[5]) + '</span> ' : "") + (e[6] ? '<span class="ipa">' + esc(e[6]) + '</span>' : "") + '</p>' : "") +
    (e[7] ? '<p class="uz" lang="' + TR + '">' + esc(e[7]) + '</p>' : '<p class="gap">' + L("перевод пока не добавлен") + '</p>') +
    (e[8] ? '<p class="def" lang="en">' + esc(e[8]) + '</p>' : "") +
    (e[9] ? '<p class="ex" lang="en">' + hl(e[9], e[4]) + '</p>' : "") +
    '<p class="wd-from"><span class="lvtag" style="--c:var(' + l.c + ')">' + esc(l.n) + '</span><span>' + (e[3] ? esc(lesBase(e)) : "Unit " + e[2]) + '</span></p>' + srcLine(e);
}
function wdFill() {
  const b = $(".wd-body"); b.innerHTML = wdHtml(byId[WD.ids[WD.i]]); b.scrollTop = 0;
  $("#wd-prev").disabled = WD.i <= 0; $("#wd-next").disabled = WD.i >= WD.ids.length - 1;
}
function wdOpen(id) {
  const d = wdDlg(); if (d.open || !byId[id]) return;
  WD.ids = results().list.map(it => it.e[0]); WD.i = WD.ids.indexOf(id);
  if (WD.i < 0) { WD.ids = [id]; WD.i = 0; }
  WD.out = false; WD.drag = null; d.style.transform = ""; wdFill();
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  d.focus({ preventScroll: true }); rsSwipes(false); navSync();
}
function wdGo(n) {
  const k = WD.i + n; if (WD.out || !WD.ids[k]) return;
  WD.i = k; wdFill();
  const f = document.activeElement; if (!f || f.disabled || !wdDlg().contains(f)) wdDlg().focus({ preventScroll: true });
  if (motionOK()) $(".wd-body").animate([{ opacity: 0, transform: "translateX(" + n * 28 + "px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease-out" });
}
/** down and away; Telegram's Back closes at once (closeDlg) */
function wdClose() {
  const d = wdDlg(); if (!d.open || WD.out) return;
  WD.out = true; shOut("#dlg-word");
}
/** a sheet (the word card, the profile) slides down and closes */
function shOut(sel) {
  const d = $(sel);
  if (!motionOK() || !d.animate) { closeDlg(sel); return; }
  const o = { duration: 200, easing: "ease-in", fill: "forwards" };
  let veil = null; try { veil = d.animate([{ opacity: 1 }, { opacity: 0 }], Object.assign({ pseudoElement: "::backdrop" }, o)); } catch (e) {}
  const a = d.animate([{ transform: d.style.transform || "none" }, { transform: "translateY(100%)" }], o);
  setTimeout(() => { closeDlg(sel); a.cancel(); if (veil) veil.cancel(); }, 200);      // a timer, not onfinish: it also comes when the page draws nothing
}
/** the list shows where the student was */
function wdClosed() {
  const d = wdDlg(); if (d.open) return;
  const id = WD.ids[WD.i]; WD.out = false; WD.drag = null; d.style.transform = ""; rsSwipes(true); navSync(); dictFresh();
  if (S.tab !== "dict" || !id) return;
  if (WD.i >= S.shown && results().list[WD.i]) { S.shown = Math.ceil((WD.i + 1) / PAGE) * PAGE; renderDict(); }
  document.querySelectorAll("#v-dict .entry.on").forEach(x => x.classList.remove("on"));
  const b = [].slice.call(document.querySelectorAll("#v-dict .en-open")).filter(x => x.dataset.id === id)[0];
  if (b) { b.parentNode.classList.add("on"); b.scrollIntoView({ block: "nearest" }); b.focus({ preventScroll: true }); }
}
document.addEventListener("close", ev => { if (ev.target && ev.target.id === "dlg-word") wdClosed(); }, true);
document.addEventListener("pointerdown", ev => {
  const d = wdDlg(); WD.moved = false;
  if (!d || !d.open || WD.out || WD.drag || ev.button || !d.contains(ev.target) || ev.target.closest("button")) return;
  const r = d.getBoundingClientRect(); if (ev.clientY < r.top || ev.clientX < r.left || ev.clientX > r.right) return;      // beside the card
  WD.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, top: $(".wd-body").scrollTop, axis: "", ly: ev.clientY, lt: ev.timeStamp, v: 0 }; WD.y = 0;
});
document.addEventListener("pointermove", ev => {
  const g = WD.drag; if (!g || ev.pointerId !== g.id) return;
  const dx = ev.clientX - g.x, dy = ev.clientY - g.y, b = $(".wd-body");
  if (!g.axis) {
    if (Math.hypot(dx, dy) < 8) return;
    WD.moved = true;
    g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : b.scrollHeight > b.clientHeight + 1 && g.top - dy > 0 ? "scroll" : "y";
  }
  if (g.axis === "scroll") b.scrollTop = g.top - dy;
  if (g.axis === "y") {
    const dt = ev.timeStamp - g.lt; if (dt > 0) { g.v = (ev.clientY - g.ly) / dt; g.ly = ev.clientY; g.lt = ev.timeStamp; }
    WD.y = Math.max(0, dy); wdDlg().style.transform = "translateY(" + WD.y + "px)";
  }
});
function wdEnd(ev, lost) {
  const g = WD.drag; if (!g || ev.pointerId !== g.id) return;
  WD.drag = null;
  const d = wdDlg(), dx = ev.clientX - g.x, v = ev.timeStamp - g.lt > 80 ? 0 : g.v;
  if (g.axis === "x" && !lost && Math.abs(dx) > 50) wdGo(dx < 0 ? 1 : -1);
  if (g.axis !== "y") return;
  if (!lost && v > -.3 && (WD.y > d.offsetHeight * .3 || (v > .5 && WD.y > 20))) { wdClose(); return; }
  const from = d.style.transform; d.style.transform = "";
  if (motionOK() && d.animate) d.animate([{ transform: from }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
}
document.addEventListener("pointerup", ev => wdEnd(ev, false));
document.addEventListener("pointercancel", ev => wdEnd(ev, true));
document.addEventListener("click", ev => {      // a tap beside the card (the dark part belongs to the dialog)
  const d = wdDlg(); if (!d || !d.open || ev.target !== d || WD.moved || !ev.detail) return;
  const r = d.getBoundingClientRect(); if (ev.clientY < r.top || ev.clientX < r.left || ev.clientX > r.right) wdClose();
});
/* ---- the dictionary's word set: one line of buttons over the list, each opens a sheet (the profile's #dlg-me, texts in DC.html) ---- */
const DC = { html: {} };
/** the part of a unit or level that is chosen: a lesson, Develop & Workbook, or "" */
const dcPart = () => S.les ? lesLabel(S.les) : S.sk === "wb" ? "Workbook" : S.sk ? SK_ALL : "";
function dcLine() {
  skFix();
  const on = !!(S.un || S.sk), t = on ? '<span lang="en">' + esc([S.un && !/ D[RLW]$/.test(S.les) ? "Unit " + S.un : "", dcPart()].filter(Boolean).join(" · ")) + '</span>' : '<span>' + L("Все юниты") + '</span>';
  const btn = (k, h, open) => '<button type="button" data-act="dc-sheet" data-k="' + k + '" aria-haspopup="dialog">' + h + (open ? RD_IC.down : "") + '</button>';
  return '<div class="dc-line"><span class="dc-b">' + btn("lv", '<span' + (S.lv ? ' lang="en">' + (on ? "" : "Roadmap ") + esc(LV[S.lv].n) : '>' + L("Все уровни")) + '</span>', true) + '</span>' +
    (S.lv ? '<span class="dc-b' + (on ? " on" : "") + '">' + btn("un", t, !on) + (on ? '<button type="button" class="x" data-act="dc-clear" aria-label="' + L("Показать все") + '">' + ICON.x + '</button>' : "") + '</span>' : "") + '</div>';
}
/** the texts of the sheets: "lv" = the level, "un" = unit, lessons, Develop & Workbook. The second one stays open: after the unit comes the lesson */
function dcText(k) {
  const press = on => ' aria-pressed="' + !!on + '"', box = h => '<div class="vc-sh dc-sh">' + h + '</div>';
  if (k === "lv") {
    const b = (lv, c, t, n) => '<button type="button" data-act="lv" data-lv="' + esc(lv) + '" style="--c:var(' + c + ')"' + press(S.lv === lv) + '><b>' + t + '</b><small>' + words(n) + '</small></button>';
    DC.html.dclv = '<h3 class="fn-h">' + L("Выберите уровень") + '</h3>' + box('<div class="zn-lv">' + b("", "--ink", L("Все"), LEVELS.reduce((n, l) => n + WX[l.k][1], 0)) + LEVELS.map(l => b(l.k, l.c, esc(l.n), WX[l.k][1])).join("") + '</div>'); return;
  }
  const chip = (act, t, on) => '<button type="button" class="chip" ' + act + press(on) + '>' + t + '</button>', part = (t, h) => '<div><p class="fl-label">' + t + '</p><div class="les-row">' + h + '</div></div>', lv = LV[S.lv];
  let h = '<div><div class="fl-head"><p class="fl-label">' + L("Юниты ·") + ' ' + esc(lv.n) + '</p>' + (S.un ? '<button type="button" class="fl-link" data-act="un" data-un="0">' + L("Показать все") + '</button>' : "") + '</div><div class="unit-grid" style="--c:var(' + lv.c + ')">' +
    unitsOf(S.lv).map(u => '<button type="button" class="unit" data-act="un" data-un="' + u + '"' + press(S.un === u) + ' aria-label="Unit ' + u + '"><small>Unit</small><b>' + u + '</b><i>' + unitCount(S.lv, u) + '</i></button>').join("") + '</div></div>';
  const ls = S.un ? lessonsOf(S.lv, S.un).filter(x => !!S.sk === SK_RE.test(x)) : [];      // book lessons, or (with the source switch) Develop/Workbook lessons
  if (ls.length > 1) h += part(L("Уроки"), chip('data-act="les" data-les=""', L("Весь юнит"), !S.les && S.sk !== "wb") + ls.map(x => chip('data-act="les" data-les="' + esc(x) + '"', esc(lesLabel(x)), S.les === x)).join("") +
    (S.sk && ls.some(x => /^WB /.test(x)) ? chip('lang="en" data-act="sk" data-sk="wb"', "Workbook", S.sk === "wb" && !S.les) : ""));
  if (skAny(S.lv, S.un)) h += part(L("Источник слов"), chip('data-act="sk" data-sk=""', L("Все слова"), !S.sk) + chip('lang="en" data-act="sk" data-sk="all"', esc(SK_ALL), S.sk));
  DC.html.dcun = '<h3 class="fn-h" aria-live="polite">' + [S.un ? "Unit " + S.un : L("Все юниты"), esc(dcPart()), words(setItems().length)].filter(Boolean).join(" · ") + '</h3>' + box(h);
}
function dcSheet(k) { dcText(k); meOpen("dc" + k, '[data-act="dc-sheet"][data-k="' + k + '"]'); }
/** a choice in the open sheet: the sheet shows it, the finger's button keeps the focus */
function dcFresh() {
  if (ME.open !== "dcun" || !S.lv) return;
  const a = document.activeElement, d = a && a.closest("#dlg-me") ? a.dataset : {}, k = ["un", "les", "sk"].filter(x => d.act === x)[0];
  dcText("un"); meFill();
  const b = k && $('#dlg-me [data-act="' + k + '"][data-' + k + '="' + d[k] + '"]'); if (b) b.focus({ preventScroll: true });
}
let dictLv = "";                                             // the level the list on the screen was drawn with
/** the student's level became known while the dictionary was already open: the list follows. Never during a search or under an open card (they call this when they end) */
function dictFresh() {
  const h = rdHere();
  if (S.tab !== "dict" || S.q || S.from || wdDlg().open || !h || !wHas(h.lv)) return;
  setDefault("dict");
  if (S.lv !== dictLv) { S.shown = PAGE; renderDict(); }
}
function renderDict() {
  const el = $("#v-dict"), r = results(), list = r.list;
  dictLv = S.lv;
  let h = S.from ? rdSetCard() : dcLine() + '<div class="resbar"><p>' + (r.q ? nf(list.length) + " " + plural(list.length, L("результат"), L("результата"), L("результатов")) : words(list.length)) + '</p>' +
    (r.q ? "" : seg("sort", [["book", L("Как в учебнике")], ["az", "A–Z"]], S.sort)) + '</div>';
  if (!list.length) {
    h += emptyBlock(L("Ничего не найдено"), L("Попробуйте написать иначе или выберите другой уровень."),
      r.other ? ('<button type="button" class="btn btn-ghost" data-act="lv" data-lv="">' + L("Искать на всех уровнях (")) + r.other + ')</button>' : "");
  } else {
    h += '<ul class="entries">' + list.slice(0, S.shown).map(entryHtml).join("") + '</ul>';
    if (r.other && list.length <= S.shown) h += '<button type="button" class="btn btn-ghost more" data-act="lv" data-lv="">' + L("Искать на всех уровнях (") + r.other + ')</button>';
    if (list.length > S.shown) h += ('<button type="button" class="btn btn-ghost more" data-act="more">' + L("Показать ещё") + ' <span>' + L("(осталось") + ' ') + nf(list.length - S.shown) + ')</span></button>';
  }
  el.innerHTML = h;
  dcFresh();
}

/* ---------- render: flashcards ---------- */
const fcPool = () => setItems().filter(it => S.fcDir === "en" || it.e[7]);
function fcNew(ids) {
  const deck = ids ? ids.slice() : fcPool().map(it => it.e[0]);
  shuffle(deck);
  S.fc = { deck: deck, total: deck.length, known: 0, hard: {}, flipped: false, custom: !!ids, t0: Date.now(), logged: false };
}
function fcFinished() {
  const fc = S.fc;
  if (fc.logged) return;
  fc.logged = true;
  const hard = Object.keys(fc.hard).map(id => byId[id] && byId[id].e[4]).filter(Boolean);
  const hwOk = finishTask("cards", null);
  xpPop(Math.min(10, Math.floor(fc.total / 10)));
  logEvent({ type: "cards", level: S.lv, unit: S.un || "", lesson: S.les, dir: S.fcDir === "en" ? "EN→" + LG.code : LG.code + "→EN",
    total: fc.total, correct: fc.total - hard.length, pct: fc.total ? Math.round((fc.total - hard.length) * 100 / fc.total) : 0,
    seconds: Math.round((Date.now() - fc.t0) / 1000), hw: S.hw ? S.hw.id : "", wrong: hard, review: fc.custom ? 1 : 0 });
  if (hwOk) { confetti(false); haptic("success"); toast(L("Задание выполнено! Учитель увидит результат."), 5000); renderTabs(); }
}
/** what the cards keep between two drawings. html: the sheet of the settings; the rest: the finger, and which counter jumps */
const FC = { html: {}, x: null, id: 0, t: 0, dx: 0, moved: false, rise: false, pop: "" };
const fcHard = () => Object.keys(S.fc.hard).filter(id => byId[id]);
/** one line above the cards: back, the word set, the settings */
function fcTop() {
  return '<div class="fn-top"><button type="button" class="fn-ic" data-act="nav-back" aria-label="' + esc(S.hw ? L("Назад") : rdRetTxt()) + '">‹</button><p>' + (S.hw ? '<small>' + L("Задание:") + '</small> ' + esc(S.hw.title || setLabel(S.hw)) : esc(S.fc.custom ? L("Карточки") : setName())) + '</p>' +
    '<button type="button" class="fn-ic" data-act="fc-set" data-me="fcs" aria-haspopup="dialog" aria-label="' + L("Настройки карточек") + '">' + ICON.tune + '</button></div>';
}
function fcSettings() {
  const row = (t, b) => '<div class="fn-set"><p>' + t + '</p>' + b + '</div>', btn = (act, t) => '<button type="button" class="btn btn-small" data-act="' + act + '">' + t + '</button>';
  FC.html.fcs = '<h3 class="fn-h">' + L("Настройки карточек") + '</h3>' + row(L("Сначала:"), seg("fcdir", [["en", "English"], ["ru", LG.n]], S.fcDir)) +
    (S.fc && S.fc.deck.length > 1 ? row(L("Перемешать"), '<button type="button" class="btn btn-small" data-act="fc-shuffle" aria-label="' + L("Перемешать") + '">' + ICON.shuffle + '</button>') : "") +
    (S.hw ? row(esc(S.hw.title || setLabel(S.hw)), btn("hw-exit", L("Выйти"))) : S.from ? "" : row(esc(setName()), btn("zn-change", L("Изменить"))));
  meOpen("fcs");
}
function renderFlash() {
  const el = $("#v-flash");
  if (!S.fc) fcNew();
  const fc = S.fc;
  fc.deck = fc.deck.filter(id => byId[id]);
  if (!fc.total) {
    el.innerHTML = fcTop() + emptyBlock(L("В этом наборе нет слов"), L("Выберите другой уровень или юнит."));
    return;
  }
  const hard = fcHard();
  if (!fc.deck.length) {
    const now = !fc.logged, first = fc.total - hard.length, C = 2 * Math.PI * 76;
    fcFinished();
    el.innerHTML = fcTop() + '<div class="fn-end"><div class="fn-ring"><svg viewBox="0 0 170 170" aria-hidden="true"><circle cx="85" cy="85" r="76"/>' + (first ? '<circle class="v" cx="85" cy="85" r="76" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - first / fc.total)).toFixed(1) + '"/>' : "") + '</svg>' +
      '<p><b>' + first + '/' + fc.total + '</b><small>' + L("Знали сразу") + '</small></p></div><h2>' + L("Молодец!") + '</h2><p class="fn-sub">' + L("Вы просмотрели все") + ' ' + words(fc.total) + '.</p>' +
      (hard.length ? '<section class="fn-w"><h3>' + L("Повторите ещё раз") + '</h3>' + hard.slice(0, 5).map(id => '<div><b lang="en">' + esc(byId[id].e[4]) + '</b><span lang="' + TR + '">' + esc(byId[id].e[7]) + '</span></div>').join("") + '</section>' +
        '<button type="button" class="btn btn-primary" data-act="fc-hard">' + L("Повторить трудные слова") + ' · ' + hard.length + '</button>' : "") +
      '<button type="button" class="btn btn-ghost" data-act="fc-restart">' + L("Начать сначала") + '</button></div>';
    if (now) setTimeout(() => { if (S.tab === "flash") fxBurst($(".fn-ring")); }, 250);
    return;
  }
  const it = byId[fc.deck[0]], e = it.e, l = LV[e[1]] || ALL_LEVELS[0];
  const meta = [e[5], e[6]].filter(Boolean).map(esc).join("&nbsp;&nbsp;");
  const enFace = '<p class="fc-word" lang="en">' + esc(e[4]) + '</p>' + (meta ? '<p class="fc-meta">' + meta + '</p>' : "");
  const ruFace = '<p class="fc-uz" lang="' + TR + '">' + (e[7] ? esc(e[7]) : ('<span class="gap">' + L("перевод не добавлен") + '</span>')) + '</p>';
  const more = (e[8] ? '<p class="fc-def" lang="en">' + esc(e[8]) + '</p>' : "") + (e[9] ? '<p class="fc-ex" lang="en">' + hl(e[9], e[4]) + '</p>' : "");
  const front = (S.fcDir === "en" ? enFace : ruFace) + (lsGet("rmr-fc-hint", 0) < 3 ? '<p class="fc-hint">' + L("Нажмите на карточку, чтобы перевернуть её.") + '</p>' : "");
  const back = (S.fcDir === "en" ? ruFace : enFace) + more, pop = k => FC.pop === k ? " fn-pop" : "";
  el.innerHTML = fcTop() + '<div class="fn-n"><b class="no' + pop("no") + '" role="img" aria-label="' + L("Ещё раз") + ": " + hard.length + '">↺ ' + hard.length + '</b><div class="pbar"><span style="width:' + Math.round(fc.known * 100 / fc.total) + '%"></span></div>' +
    '<b class="ok' + pop("ok") + '" role="img" aria-label="' + L("Знаю") + ": " + fc.known + " / " + fc.total + '">✓ ' + fc.known + '/' + fc.total + '</b></div>' +
    '<div class="fn-st">' + (fc.deck.length > 2 ? '<i class="s2"></i>' : "") + (fc.deck.length > 1 ? '<i class="s1"></i>' : "") + '<div class="fn-d' + (FC.rise ? " fn-up" : "") + '"><span class="fn-s ok" aria-hidden="true">' + L("Знаю") + ' ✓</span><span class="fn-s no" aria-hidden="true">↺ ' + L("Ещё раз") + '</span>' +
    '<div class="fc' + (fc.flipped ? " flipped" : "") + '" style="--c:var(' + l.c + ')" data-act="fc-flip" tabindex="0" role="button" aria-label="' + L("Перевернуть карточку") + '">' +
    '<div class="fc-face"' + (fc.flipped ? ' aria-hidden="true"' : "") + '>' + front + '</div>' +
    '<div class="fc-face fc-back"' + (fc.flipped ? "" : ' aria-hidden="true"') + '>' + back + '</div></div>' + sayBtn(e[0], "btn btn-round") + '</div></div>' +
    '<div class="fn-a"><button type="button" class="btn btn-again" data-act="fc-again"><span aria-hidden="true">← </span>' + L("Ещё раз") + '</button><button type="button" class="btn btn-know" data-act="fc-know">' + L("Знаю") + '<span aria-hidden="true"> →</span></button></div>';
  FC.rise = false; FC.pop = "";
  el.querySelectorAll(".fc-face").forEach(f => ["sm", "xs"].forEach(c => { if (f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1) f.classList.add(c); }));      // long texts in smaller letters
}
/** The answer: true = I know it, false = again. The card flies to its side, the next one rises from the stack. */
function fcGo(ok) {
  const fc = S.fc, c = $(".fn-d"); if (!fc || !fc.deck.length) return;
  const act = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.act : "";
  if (c && motionOK() && c.animate) {
    const r = c.parentElement.getBoundingClientRect(), box = document.createElement("div"), d = c.cloneNode(true), side = ok ? 1 : -1;
    box.className = "fn-fly"; box.setAttribute("aria-hidden", "true"); box.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
    d.style.transform = ""; d.classList.remove("fn-up"); d.querySelectorAll("[data-act]").forEach(x => { x.removeAttribute("data-act"); x.removeAttribute("tabindex"); });
    d.querySelector(".fn-s.ok").style.opacity = ok ? 1 : 0; d.querySelector(".fn-s.no").style.opacity = ok ? 0 : 1;
    box.appendChild(d); document.body.appendChild(box);
    box.animate([{ transform: c.style.transform || "none", opacity: 1 }, { transform: "translate(" + side * 115 + "%,-30px) rotate(" + side * 16 + "deg)", opacity: .2 }], { duration: 300, easing: "cubic-bezier(.4,0,.8,.6)", fill: "forwards" });
    setTimeout(() => box.remove(), 300);
  }
  const id = fc.deck.shift(); fc.flipped = false; FC.rise = true; FC.pop = ok ? "ok" : "no"; haptic("light");
  if (ok) { fc.known++; addPoints(1); }
  else { fc.hard[id] = 1; fc.deck.splice(Math.min(fc.deck.length, 3 + Math.floor(Math.random() * 3)), 0, id); }
  renderFlash();
  if (act === "fc-know" || act === "fc-again") { const b = $('.fn-a [data-act="' + act + '"]'); if (b) b.focus({ preventScroll: true }); }
}
function fcPaint(dx) {
  const c = $(".fn-d"); if (!c) return;
  c.style.transform = dx ? "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)" : "";
  c.querySelector(".fn-s.ok").style.opacity = Math.max(0, Math.min(1, dx / 90)); c.querySelector(".fn-s.no").style.opacity = Math.max(0, Math.min(1, -dx / 90));
}
document.addEventListener("pointerdown", ev => {
  if (FC.x !== null) return;                    // a second finger
  FC.moved = false;
  if (S.tab === "flash" && !ev.button && ev.target.closest(".fn-st .fn-d") && !ev.target.closest(".btn-round")) { FC.x = ev.clientX; FC.id = ev.pointerId; FC.t = Date.now(); FC.dx = 0; }
});
document.addEventListener("pointermove", ev => {
  if (FC.x === null || ev.pointerId !== FC.id) return;
  FC.dx = ev.clientX - FC.x; if (Math.abs(FC.dx) > 8) FC.moved = true;
  if (FC.moved) fcPaint(FC.dx);
});
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, ev => {
  if (FC.x === null || ev.pointerId !== FC.id) return;
  FC.x = null; const dx = Math.abs(FC.dx), c = $(".fn-d"); if (!FC.moved || !c) return;
  setTimeout(() => { if (FC.x === null) FC.moved = false; }, 60);      // only the click of this very swipe is swallowed
  if (t === "pointerup" && (dx > 90 || (dx > 40 && dx / Math.max(1, Date.now() - FC.t) > .5))) { fcGo(FC.dx > 0); return; }      // far enough, or a quick flick
  const from = c.style.transform; fcPaint(0);
  if (motionOK() && c.animate) c.animate([{ transform: from }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,1.5,.5,1)" });
}));

/* ---------- render: quiz ---------- */
const qzPool = () => setItems().filter(it => it.e[7]);
function lev(a, b) {
  if (a === b) return 0;
  if (!a.length || !b.length) return Math.max(a.length, b.length);
  let prev = new Array(b.length + 1), cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const t = prev; prev = cur; cur = t;
  }
  return prev[b.length];
}
const toks = s => String(s || "").toLowerCase().replace(/\([^)]*\)/g, " ").split(/[^a-zа-яё'-]+/i).filter(t => t.length > 2);
const posBase = p => String(p || "").split(/[ ,/]/)[0];
/* how alike two strings look: shared start/end, edit distance, shared words */
function lookAlike(a, b) {
  if (!a || !b) return 0;
  let s = 0, p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  s += Math.min(p, 4) * 1.2;
  let q = 0;
  while (q < a.length && q < b.length && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  s += Math.min(q, 4) * 0.9;
  const d = lev(a, b) / Math.max(a.length, b.length);
  s += (1 - d) * 6;
  const ta = a.split(" "), tb = b.split(" ");
  if (ta.length > 1 || tb.length > 1) { ta.forEach(t => { if (t.length > 1 && tb.indexOf(t) >= 0) s += 2.5; }); if (ta.length === tb.length) s += 1; }
  s -= Math.abs(a.length - b.length) * 0.15;
  return s;
}
function qzOpts(it, dirArg) {
  const dir = dirArg || S.qz.dir, key = x => (dir === "en" ? norm(x.e[7]) : x.h);
  const used = {}; used[key(it)] = 1;
  const myLv = (LV[it.e[1]] || ALL_LEVELS[0]).i, myPos = posBase(it.e[5]);
  const myMean = {}; toks(it.e[7]).forEach(t => { myMean[t] = 1; });
  const myKey = key(it), myEn = it.h;
  const cands = [];
  W.forEach(x => {
    if (x === it || !x.e[7]) return;
    const k = key(x); if (!k || used[k]) return;
    const lv = (LV[x.e[1]] || ALL_LEVELS[0]).i;
    if (lv > myLv + 1) return;                         // no words from far-higher levels
    if (x.h === myEn) return;                          // same English word, other meaning
    if (toks(x.e[7]).some(t => myMean[t])) return;     // shares a meaning: could also be right
    let s = 0;
    if (posBase(x.e[5]) === myPos) s += 4;             // same part of speech
    if (x.e[1] === it.e[1]) { s += 2; if (x.e[2] === it.e[2]) { s += 3; if (x.e[3] === it.e[3]) s += 2.5; } }
    s += lookAlike(myKey, k);                          // looks like the right answer
    if (dir === "en") s += lookAlike(myEn, x.h) * 0.6; // English words look alike too
    cands.push([s + Math.random() * 2.5, x, k]);
  });
  cands.sort((a, b) => b[0] - a[0]);
  const top = shuffle(cands.slice(0, 7)), picks = [];             // 3 of the 7 most confusable
  for (let i = 0; i < top.length && picks.length < 3; i++) {
    const k = top[i][2]; if (used[k]) continue;
    used[k] = 1; picks.push(top[i][1].e[0]);
  }
  for (let i = 0; i < cands.length && picks.length < 3; i++) {
    const k = cands[i][2]; if (used[k]) continue;
    used[k] = 1; picks.push(cands[i][1].e[0]);
  }
  return shuffle(picks.concat([it.e[0]]));
}
function qzStart(ids, len) {
  let pool = ids ? ids.map(id => byId[id]).filter(Boolean) : qzPool();
  pool = pool.slice(); shuffle(pool);
  const L = len != null ? len : S.qzLen;
  const n = L === 0 ? pool.length : Math.min(L, pool.length);
  S.qz = { dir: S.qzDir, phase: ids ? "ready" : "run", timer: !ids && !S.hw && !!lsGet(K_TIMER, 0), i: 0, score: 0, t0: Date.now(), review: !!ids, logged: false,
    qs: pool.slice(0, n).map(it => ({ id: it.e[0], pick: -1, opts: null })) };
}
/** the questions that count: one whose time ran out is replaced by the one that came back */
const qzAll = () => S.qz.qs.filter(q => !q.back);
function qzFinished() {
  const qz = S.qz;
  if (qz.logged) return null;
  qz.logged = true;
  const total = qzAll().length, answered = qz.qs.filter(q => q.pick >= 0).length;
  if (!answered) return null;
  const pct = total ? Math.round(qz.score * 100 / total) : 0;
  const wrong = qz.qs.filter(q => q.pick >= 0 && q.opts && q.opts[q.pick] !== q.id).map(q => byId[q.id] && byId[q.id].e[4]).filter(Boolean);
  const hwOk = finishTask("quiz", pct);
  const picked = qz.qs.filter(q => q.pick >= 0 && q.opts);        // a question that came back after the time was over: its answer had been shown, so a right one says nothing about the memory
  const dir = qz.dir === "en" ? "EN→" + LG.code : LG.code + "→EN";
  logEvent({ type: "quiz", level: S.lv, unit: S.un || "", lesson: S.les, dir: dir,
    total: total, answered: answered, correct: qz.score, pct: pct, seconds: Math.round((Date.now() - qz.t0) / 1000),
    hw: S.hw ? S.hw.id : "", wrong: wrong, review: qz.review ? 1 : 0,
    ok: picked.filter(q => q.opts[q.pick] === q.id && !q.again).map(q => q.id), bad: picked.filter(q => q.opts[q.pick] !== q.id).map(q => q.id) });
  // instant XP estimate: same rules as the server (Code.gs → playEvent)
  if (quizAttempt([S.lv, S.un || "", S.les, dir, qz.review ? "r" : ""].join("|")) <= 3) xpPop(qz.score + (pct === 100 && total >= 10 ? 5 : 0));
  return { pct: pct, hwOk: hwOk };
}
/* ---- the page before the word test: two posters to swipe, the test and the Boss of the unit ---- */
const QZ_LENS = [10, 20];
/** how many questions the student chose; 0 = every word of the set */
const qzLenOf = n => S.qzLen && S.qzLen < n ? S.qzLen : 0;
function qzPage(el, n) {
  const was = $(".qp", el), at = was ? was.scrollLeft : 0, f = document.activeElement, back = f && was && was.contains(f) ? '[data-act="' + f.dataset.act + '"]' + (f.dataset.act === "qzlen" ? '[data-v="' + f.dataset.v + '"]' : "") : "";
  const en = S.qzDir === "en", clock = !!lsGet(K_TIMER, 0), lens = QZ_LENS.filter(x => x < n), way = en ? "English → " + LG.n : LG.n + " → English";
  const boss = API && S.un && LV[S.lv] && bossSize(S.lv, S.un) >= BOSS.MIN, name = '<span>' + esc(setName()) + '</span>';
  el.innerHTML = '<div class="qp' + (boss ? " two" : "") + '"><section class="qp-p">' + (S.from ? '<p class="qp-set">' + name + '</p>' : '<button type="button" class="qp-set" data-act="zn-change" aria-label="' + esc(setName()) + '. ' + L("Изменить") + '">' + name + RD_IC.down + '</button>') +
    '<div class="qp-art" aria-hidden="true">' + [0, 1, 2, 3].map(tsKey).join("") + '</div><h2>' + L("Проверьте себя") + '</h2>' +
    (lens.length ? '<div class="qp-n"><span>' + L("Вопросов:") + '</span>' + seg("qzlen", lens.map(x => [x, x]).concat([[0, L("Все") + " " + n]]), qzLenOf(n)) + '</div>' : '<p class="qp-n">' + L("Вопросов: {n}").replace("{n}", n) + '</p>') +
    '<div class="qp-o"><button type="button" data-act="qzdir" data-v="' + (en ? "ru" : "en") + '">' + way + '<i aria-hidden="true">⇄</i></button>' +
    '<button type="button" role="switch" aria-checked="' + clock + '" aria-label="' + L("Таймер") + '" data-act="ts-timer"><i aria-hidden="true">⏱</i>' + (clock ? TS_SEC.pick + " " + L("с") : L("Без таймера")) + '</button></div>' +
    '<button type="button" class="qp-go" data-act="qz-start">' + L("Начать тест") + '</button></section>' +
    (boss ? '<section class="qp-p boss"><div class="qp-face" aria-hidden="true">' + bossFace(S.un) + '</div><h2>' + esc(bossName(S.un)) + '</h2><p class="qp-n"><span aria-hidden="true">❤️❤️❤️</span>' + (bossBeaten(S.lv, S.un) ? '<span>👑</span>' : '<span>🏆 +' + BOSS.XP + ' XP</span>') + '</p>' +
      '<button type="button" class="qp-go" data-act="boss" data-lv="' + esc(S.lv) + '" data-un="' + S.un + '">' + L("В бой!") + '</button></section>' : "") + '</div>' +
    (boss ? '<button type="button" class="qp-d" data-act="qz-turn" aria-label="' + esc(bossName(S.un)) + '"><i></i><i></i></button>' : "");
  const c = $(".qp", el); c.scrollLeft = at; c.addEventListener("scroll", qzDots, { passive: true }); qzDots();
  if (back) { const b = $(back, el); if (b) b.focus({ preventScroll: true }); }
}
/** which poster is in front: 0 = the test, 1 = the Boss */
const qzSide = () => { const c = $(".qp"); return c && c.scrollLeft > (c.scrollWidth - c.clientWidth) / 2 ? 1 : 0; };
function qzDots() { const k = qzSide(); document.querySelectorAll(".qp-d i").forEach((x, i) => x.classList.toggle("on", i === k)); }
function qzTurn() { const c = $(".qp"); if (c) c.scrollTo({ left: qzSide() ? 0 : c.scrollWidth, behavior: motionOK() ? "smooth" : "auto" }); }
function renderQuiz() {
  if (S.boss) { renderBoss(); return; }
  const el = $("#v-quiz"), qz = S.qz;
  if (!qz || qz.phase === "setup") {
    tsSync();
    const pool = qzPool();
    if (W.filter(it => it.e[7]).length < 4) { el.innerHTML = emptyBlock(L("Недостаточно слов для теста"), L("Нужно минимум 4 слова с переводом.")); return; }
    if (!pool.length) { el.innerHTML = emptyBlock(L("В этом наборе нет слов с переводом"), L("Выберите другой уровень или юнит.")); return; }
    qzPage(el, pool.length);
    return;
  }
  if (qz.phase === "ready") { tsStart(el, { x: "nav-back", title: L("Тест"), timer: "word", text: '<p>' + L("Вопросов: {n}").replace("{n}", qz.qs.length) + '</p>' }); return; }
  if (qz.phase === "done") {
    const fin = qzFinished();
    if (fin && (fin.pct === 100 || fin.hwOk)) { confetti(fin.pct === 100); haptic("success"); }
    const ans = qz.qs.filter(q => q.pick >= 0), tot = qzAll().length, pct = tot ? Math.round(qz.score * 100 / tot) : 0;
    const missed = ans.filter(q => q.opts && q.opts[q.pick] !== q.id).map(q => byId[q.id]).filter(Boolean);
    const grade = pct >= 90 ? L("Отличный результат!") : pct >= 70 ? L("Хороший результат!") : pct >= 50 ? L("Неплохо") : L("Давайте ещё потренируемся");
    let hwMsg = "";
    if (S.hw && S.hw.type !== "cards") {
      const min = S.hw.minScore || 70;
      hwMsg = pct >= min ? ('<p class="task-state ok">' + L("✓ Задание выполнено — учитель увидит результат.") + '</p>')
        : ('<p class="task-state bad">' + L("Для задания нужно не меньше") + ' ') + min + (L("%. Попробуйте ещё раз!") + '</p>');
      if (fin && fin.hwOk) renderTabs();
    }
    const key = qz.review ? "" : ["qz", S.lv, S.un || "", S.les, S.sk, qz.dir, tot].join("|");
    tsDone(el, { run: qz, key: key, x: S.hw ? "hw-exit" : S.from ? "nav-back" : "vz-home", title: grade, right: qz.score, total: tot, xp: 0, html: '<p class="ts-sub">' + pct + L("% правильных ответов") + (ans.length < tot ? L(" (отвечено ") + ans.length + L(" из ") + tot + ")" : "") + '.</p>' + hwMsg +
      (missed.length ? ('<p class="missed-title">' + L("Слова с ошибками") + '</p><ul class="missed">') + missed.map(it =>
        '<li><span lang="en">' + esc(it.e[4]) + '</span><span lang="' + TR + '">' + esc(it.e[7]) + '</span></li>').join("") + '</ul>' : "") +
      '<div class="btnrow center">' + (missed.length ? ('<button type="button" class="btn btn-primary" data-act="qz-review">' + L("Повторить ошибки на карточках") + '</button>') : "") +
      '<button type="button" class="btn btn-ghost" data-act="qz-new">' + (S.hw ? L("Пройти ещё раз") : L("Новый тест")) + '</button>' + (S.hw ? '<button type="button" class="btn btn-ghost" data-act="hw-exit">' + L("Выйти") + '</button>' : "") + '</div>' });
    return;
  }
  const q = qz.qs[qz.i];
  if (!q || !byId[q.id]) { qz.qs.splice(qz.i, 1); if (!qz.qs.length || qz.i >= qz.qs.length) { qz.phase = "done"; } renderQuiz(); return; }
  if (!q.opts) q.opts = qzOpts(byId[q.id]);
  const it = byId[q.id], e = it.e, done = q.pick >= 0 || !!q.out, ok = done && !q.out && q.opts[q.pick] === q.id, en = qz.dir === "en";
  const meta = [e[5], e[6]].filter(Boolean).map(esc).join("&nbsp;&nbsp;"), ms = ok ? TS_STAY.ok : TS_STAY.bad;
  const card = tsCard(en ? L("Выберите перевод на русский:") : L("Выберите английский вариант:"), en ? '<p class="qz-word" lang="en">' + esc(e[4]) + '</p>' + (meta ? '<p class="qz-sub">' + meta + '</p>' : "") + sayBtn(e[0], "btn btn-round") : '<p class="qz-word qz-uz" lang="' + TR + '">' + esc(e[7]) + '</p>');
  const body = qzTiles(q, qz.dir, done, "qz-pick"), low = tsLow({ body: body }), clock = tsClock(qz, q, TS_SEC.pick);
  el.innerHTML = tsPage({ extra: S.hw ? '<p class="ts-from"><b>' + L("Задание:") + '</b> ' + esc(S.hw.title || setLabel(S.hw)) + '</p>' : "", card: card, body: body, clock: low ? "" : clock, bar: done ? qzBar(q, q.out ? "late" : ok ? "ok" : "bad", ms, "qz-next") : "",
    top: tsTop({ x: "qz-quit", pct: Math.round((qz.i + (done ? 1 : 0)) * 100 / qz.qs.length), n: q.again ? "🔁 " + L("Ещё раз") : qz.i + 1, of: q.again ? 0 : qzAll().length, clock: low ? clock : "", pts: qz.pts || 0 }) });
  tsAfter(el, { run: qz, q: q, done: done, sec: TS_SEC.pick, late: qzLate, ms: ms, next: qzNext });
}
/** four words to choose from (word test and Boss) */
function qzTiles(q, dir, done, act) {
  const list = q.opts.map(id => byId[id]).filter(Boolean), text = o => dir === "en" ? o.e[7] : o.e[4];
  return tsOpts(list.map(text)) + q.opts.map((id, i) => {
    const o = byId[id]; if (!o) return "";
    const cls = !done ? "" : id === q.id ? " correct" : i === q.pick ? " wrong" : " dim";
    return '<button type="button" class="opt' + cls + '" data-act="' + act + '" data-i="' + i + '"' + (done ? " disabled" : "") + '>' + tsKey(i) + '<span lang="' + (dir === "en" ? TR : "en") + '">' + esc(text(o)) + '</span></button>';
  }).join("") + '</div>';
}
/** the bar after a word: head = another first line (Boss) */
function qzBar(q, kind, ms, act, head) {
  const it = byId[q.id], e = it.e;
  return tsBar({ kind: kind, ms: ms, act: act, got: q.won, head: head || (kind === "late" ? L("Время вышло!") : kind === "ok" ? L("Верно!") : L("Неверно.")),
    body: '<p class="ts-a rep"><b lang="en">' + esc(e[4]) + '</b> = <span lang="' + TR + '">' + esc(e[7]) + '</span></p>' + (e[9] ? '<p class="ts-e rep" lang="en">' + hl(e[9], e[4]) + '</p>' : "") + (kind === "late" && !q.again ? '<p class="ts-e">' + L("Это не ошибка: вопрос вернётся позже.") + '</p>' : ""),
    more: wordPanel(it) });
}
/** the student's own timer ran out: the answer is shown, the question comes back once at the end */
function qzLate() {
  const qz = S.qz, q = qz && qz.phase === "run" ? qz.qs[qz.i] : null; if (!q || q.pick >= 0 || q.out) return;
  q.out = 1;
  if (!q.again) { q.back = 1; qz.qs.push({ id: q.id, pick: -1, opts: null, again: true }); }
  renderQuiz();
}
function qzPick(i) {
  const qz = S.qz; if (!qz || qz.phase !== "run") return;
  const q = qz.qs[qz.i]; if (!q || q.pick >= 0 || q.out) return;
  q.pick = i;
  tsPoints(qz, q, q.opts[i] === q.id, q.again);
  if (q.opts[i] === q.id) { qz.score++; addPoints(1); }
  try { if (inTG && TG.HapticFeedback) TG.HapticFeedback.notificationOccurred(q.opts[i] === q.id ? "success" : "error"); } catch (e) {}
  renderQuiz();
  fxAnswer(q.opts[i] === q.id, $("#v-quiz"));
}
function qzNext() {
  const qz = S.qz; if (!qz) return;
  if (qz.i + 1 < qz.qs.length) { qz.i++; renderQuiz(); }
  else { qz.phase = "done"; renderQuiz(); }
}

/* ---------- footer, toast ---------- */
function renderFoot() {
  let c = "";
  const tg = cleanTg(SET.tg);
  if (tg) c += '<a class="contact" href="https://t.me/' + esc(tg) + '" target="_blank" rel="noopener">' + ICON.tg + '<span>@' + esc(tg) + '</span></a>';
  if (SET.phone) c += '<a class="contact" href="tel:' + esc(String(SET.phone).replace(/[^0-9+]/g, "")) + '">' + ICON.phone + '<span>' + esc(fmtPhone(SET.phone)) + '</span></a>';
  if (window.RMR_THEME) c += '<button type="button" class="contact" data-act="theme">' + ICON.palette + '<span>' + L("Оформление") + '</span></button>';
  $("#foot").innerHTML = '<div class="brandrow">' + (SET.logo ? '<img class="logo" src="' + esc(SET.logo) + '" alt="">' : "") + '<div><p class="title">' + esc(SET.title || L("Словарь")) + '</p>' + (SET.sub ? '<p class="sub">' + esc(SET.sub) + '</p>' : "") + '</div></div>' +
    langSw() + (c ? '<div class="contacts">' + c + '</div>' : "") + (SET.foot ? '<p>' + esc(L(SET.foot)) + '</p>' : "") +
    '<p class="credit">Developed by Teacher <a href="https://t.me/ulugbek_tastaev" target="_blank" rel="noopener">Ulugbek Tastaev</a></p>';
}
let toastT = 0;
function toast(msg, ms) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.hidden = true; }, ms || 4000);
}
