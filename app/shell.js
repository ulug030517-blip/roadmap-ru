/* Roadmap Dictionary, part 11 of 11: Back, dialogs, clicks and keys, themes, start of the app. Always the last file.
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ================= Back: Telegram's button, Android's Back and «‹» all go one step back =================
   On the road itself Telegram's button is hidden, so Back closes the app there and nowhere else. */
let backAt = 0;
/** is an exercise on the screen? 0 no · 1 yes, nothing answered yet · 2 yes, with answers */
function exState() {
  if (S.tab === "zone") { const v = S.vz; return !v || v.phase !== "run" ? 0 : v.speed || Object.keys(v.res).length || v.items.some(q => q.f === "p" && Object.keys(q.got).length) ? 2 : 1; }
  if (S.tab === "quiz") {
    if (S.boss) return S.boss.phase !== "run" ? 0 : S.boss.qs.some(q => q.pick >= 0) ? 2 : 1;
    return !S.qz || S.qz.phase !== "run" ? 0 : S.qz.qs.some(q => q.pick >= 0) ? 2 : 1;
  }
  if (S.tab === "gram" || S.tab === "func") {
    const op = GS.open[grTab()], c = op && op.cur, s = S.tab === "gram" ? GZS.s : null;
    if (c) return c.done ? 0 : Object.keys(c.ans).length ? 2 : 1;
    return !s || s.phase !== "run" ? 0 : s.i > 0 || (s.items[s.i] && gzTouched(s.items[s.i])) ? 2 : 1;
  }
  return 0;
}
const navRoot = () => !RS.open && !$("#cel") && !document.querySelector("dialog[open]") && (API ? S.tab === "tasks" && !RD.les && !navAway() : S.tab === "dict");
/** another unit than the student's own is on the road */
function navAway() { const h = rdHere(); return !!RD.lv && !!h && (h.lv !== RD.lv || h.un !== RD.un); }
function navBack() {
  if ($("#cel")) { closeCel(); return; }
  const d = document.querySelector("dialog[open]");
  if (d) { if (!d.dataset.force) closeDlg("#" + d.id); setTimeout(navSync, 0); return; }      // closing the theme gallery also undoes the preview
  if (RS.open) { rsBack(); return; }
  const ex = exState(), gx = (S.tab === "gram" || S.tab === "func") && GS.open[grTab()];
  if (ex === 2) {
    if (Date.now() - backAt > 3000) { backAt = Date.now(); toast(L("Нажмите «Назад» ещё раз, чтобы закончить упражнение."), 3000); return; }
    backAt = 0; $("#toast").hidden = true;                                        // the second time = «Завершить»
    if (S.tab === "zone") vzQuit();
    else if (S.boss) { S.boss.phase = "done"; bossFinish(); renderBoss(); }
    else if (S.tab === "quiz") { S.qz.phase = "done"; renderQuiz(); }
    else if (gx) gxClose();
    else gzQuit();
    window.scrollTo(0, 0); return;
  }
  if (gx) { gxClose(); window.scrollTo(0, 0); }
  else if (S.tab === "quiz" && S.boss) bossExit();
  else if ((S.tab === "flash" || S.tab === "quiz") && S.hw) {                     // a homework that isn't finished can be continued from the road
    if (S.tab === "quiz" ? !ex : !(S.fc && S.fc.deck.length)) { S.hw = null; S.qz = null; S.fc = null; }
    setTab("tasks"); window.scrollTo(0, 0);
  }
  else if (S.tab === "gram" && GZS.s) { GZS.s = null; renderGz(); window.scrollTo(0, 0); setTimeout(navSync, 0); }
  else if (S.from) rdRet();
  else if (S.tab === "me") { setTab(GM.back && GM.back !== "me" ? GM.back : "tasks"); window.scrollTo(0, 0); }
  else if (S.tab === "func") { setTab("gram"); window.scrollTo(0, 0); }
  else if (S.tab === "zone" ? S.vz || S.zp : PRACTICE.indexOf(S.tab) >= 0) {      // cards and the test belong to Vocabulary; Vocabulary and Grammar lead back to the two badges
    if (S.tab === "gram" || (S.tab === "zone" && !S.vz)) S.zp = ""; else if (S.tab !== "zone") S.zp = "w";
    vzStop(); S.vz = null; S.qz = null; S.fc = null; setTab("zone"); window.scrollTo(0, 0);
  }
  else if (S.tab !== "tasks") { setTab("tasks"); window.scrollTo(0, 0); }
  else if (RD.les) rdClose();
  else { RD.lv = ""; RD.un = 0; RD.html = ""; fxReset("tasks"); renderView(); }
}
/** after every step: the «‹» button above a screen, Telegram's Back button, and a question before the app closes in the middle of an exercise */
function navSync() {
  tsSync();
  const b = $("#vz-back"); if (!b) return;
  const ex = exState(), gx = (S.tab === "gram" || S.tab === "func") && !!GS.open[grTab()], c = gx && GS.open[grTab()].cur;
  const show = S.tab === "dict" ? !!S.from : S.tab === "zone" ? !S.vz && !!S.zp : S.tab === "quiz" ? !S.hw && !S.boss : S.tab === "func" ? !gx || (!!S.from && !!c && c.done) : S.tab === "gram" && !gx && !GZS.s;
  b.hidden = !show; b.textContent = "‹ " + rdRetTxt();
  if (!inTG) return;
  try {
    const root = navRoot(), ok = v => !TG.isVersionAtLeast || TG.isVersionAtLeast(v);
    if (TG.BackButton && ok("6.1")) { if (root) TG.BackButton.hide(); else TG.BackButton.show(); }
    if (ok("6.2") && TG.enableClosingConfirmation) { if (ex === 2) TG.enableClosingConfirmation(); else TG.disableClosingConfirmation(); }
  } catch (e) {}
}

if (/[?&]debug\b/.test(location.search)) window.__rd = { S: S, RD: RD, GM: GM, gzHasPdf: gzHasPdf, HW: HW, LEVELS: LEVELS, W: W, L: L, I18N: I18N, TXT: TXT, TR: TR, words: words, profile: () => P, rdUnits: rdUnits, rdLessons: rdLessons, rdLesson: rdLesson, rdProg: rdProg, rdTitle: rdTitle, rdIdx: rdIdx, rdHere: rdHere, rdGap: rdGap, rdClass: rdClass, zoneFresh: zoneFresh,
  rdCode: rdCode, rdParse: rdParse, rdGo: rdGo, rdOpen: rdOpen, exState: exState, navBack: navBack, setTab: setTab, bossSize: bossSize, renderTasks: renderTasks, WS: () => WSL, ACH_UI: ACH_UI, ACH_RULE: ACH_RULE };
function renderAll() { renderHead(); renderTabs(); zoneTop(); renderView(); renderFoot(); }

/* ---------- profile dialog ---------- */
function openProfile(force) {
  const d = $("#dlg-prof");
  $("#pf-name").value = P.name || "";
  $("#pf-msg").textContent = ""; $("#pf-msg").className = "dlg-msg";
  $("#pf-cancel").hidden = !!force;
  d.dataset.force = force ? "1" : "";
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  setTimeout(() => { $("#pf-name").focus(); }, 40);
}
function profErr(sel, text) {
  const m = $("#pf-msg"); m.textContent = "⚠ " + text; m.className = "dlg-msg pf-err";
  const f = $(sel); if (f) { f.classList.add("bad"); f.focus(); f.addEventListener("input", () => f.classList.remove("bad"), { once: true }); f.addEventListener("change", () => f.classList.remove("bad"), { once: true }); }
}
function saveProfile() {
  const name = str($("#pf-name").value, 60);
  if (name.length < 2) { profErr("#pf-name", L("Напишите своё имя")); $("#pf-name").focus(); return; }
  closeDlg("#dlg-prof");
  saveName(name);
}
function saveName(name) {
  const changed = name !== P.name || !P.ok;
  P.name = name; P.ok = true;
  lsSet(K_PROF, P);
  if (changed) { HW.loaded = false; HW.list = []; }
  if (changed) lsSet(K_OPEN, "");
  dailyOpen();
  flush();
  loadTasks();
  loadGame();                        // the road waits for both (rdGap)
  renderAll();
}
function closeDlg(sel) { const d = $(sel); if (d.close) d.close(); else d.removeAttribute("open"); }

/* ---------- shell ---------- */
const TAB_ICON = {
  tasks: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/></svg>',
  dict: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5z"/><path d="M5 18.5A1.5 1.5 0 0 0 6.5 20H19M9 7.5h6"/></svg>',
  flash: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="12" height="15" rx="2.5"/><path d="M5 7v11a3 3 0 0 0 3 3h8"/></svg>',
  quiz: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 4"/><path d="M12 17.5h.01"/></svg>',
  gram: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18 7.5 6 12 18M4.8 13.5h5.4M15 9h6M15 13h6M15 17h4"/></svg>',
  func: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z"/><path d="M19 9h.5A1.5 1.5 0 0 1 21 10.5v6a1.5 1.5 0 0 1-1.5 1.5H19v3l-3.5-3H12a1.5 1.5 0 0 1-1.5-1.5V16"/></svg>',
  read: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7c-2-1.7-5-2.2-9-2v13c4-.2 7 .3 9 2 2-1.7 5-2.2 9-2V5c-4-.2-7 .3-9 2zM12 7v13"/></svg>',
  zone: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/><path d="M5 21h14"/></svg>',
  rank: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>',
};
const tabInner = (t, label, badge) => '<span class="tab-ic">' + TAB_ICON[t] + (badge ? '<span class="badge">' + badge + '</span>' : "") + '</span><span class="tab-tx">' + label + '</span>';
const tabBtn = (t, label) => '<button type="button" class="tab" data-act="tab" data-tab="' + t + '" aria-pressed="' + (t === S.tab) + '"' + ((t === "tasks" || t === "rank") && !API ? " hidden" : "") + '>' + tabInner(t, label) + '</button>';
function mountShell() {
  const app = document.getElementById("app");
  app.innerHTML =
    '<header class="masthead"><h1 class="sr">' + esc(SET.title) + '</h1><button type="button" class="hd-me" id="h-lvl" data-act="me"></button><button type="button" class="hd-st" id="h-total" data-act="streak"></button>' +
    '<button type="button" class="th-open" data-act="theme" aria-label="' + L("Оформление и язык") + '" title="' + L("Оформление и язык") + '">' + ICON.palette + '</button></header>' +
    ('<nav class="tabs" id="tabs" aria-label="' + L("Разделы") + '">') + tabBtn("tasks", L("Дорога")) + tabBtn("dict", L("Словарь")) + tabBtn("read", secName("read")) + tabBtn("zone", L("Практика")) + tabBtn("rank", L("Рейтинг")) + '</nav>' +
    '<div class="searchbar" id="searchbar"><div class="search" role="search">' + ICON.search +
    ('<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + L("Поиск: по-английски или по-русски") + '" aria-label="' + L("Поиск слова") + '">') +
    ('<button type="button" class="clear" id="q-clear" aria-label="' + L("Очистить поиск") + '" hidden>') + ICON.x + '</button></div></div>' +
    '<main><button type="button" class="btn btn-ghost btn-small vz-back" id="vz-back" data-act="nav-back" hidden></button><div id="zone-top" hidden></div><section id="v-tasks" hidden></section><section id="v-dict" hidden></section><section id="v-gram" hidden></section><section id="v-func" hidden></section><section id="v-read" hidden></section><section id="v-zone" hidden></section><section id="v-flash" hidden></section><section id="v-quiz" hidden></section><section id="v-rank" hidden></section><section id="v-me" hidden></section></main>' +
    '<footer class="foot" id="foot"></footer>';
  const extra = document.createElement("div");
  extra.innerHTML =
    '<div class="toast" id="toast" role="status" hidden></div>' +
    ('<dialog id="dlg-prof" aria-labelledby="pf-title"><div class="dlg-body">' + langSw("dlg-lang") + '<h2 class="dlg-title" id="pf-title">' + L("Давайте познакомимся") + '</h2>') +
    ('<p class="hint">' + L("Учитель будет видеть, какие задания вы выполнили. Напишите своё настоящее имя.") + '</p><div class="grid2">') +
    ('<label class="field span2">' + L("Ваше имя") + '<input id="pf-name" maxlength="60" autocomplete="name" placeholder="' + L("Имя") + '"></label></div>') +
    '<p class="dlg-msg" id="pf-msg" role="status"></p></div>' +
    ('<div class="dlg-actions"><span class="grow"></span><button type="button" class="btn btn-ghost" id="pf-cancel" data-act="pf-cancel">' + L("Отмена") + '</button>') +
    ('<button type="button" class="btn btn-primary" data-act="pf-save">' + L("Сохранить") + '</button></div></dialog>') +
    ('<dialog id="dlg-theme" aria-labelledby="th-title"><div class="wd-bar" aria-hidden="true"></div><div class="dlg-body"></div><div class="dlg-actions"><span class="grow"></span><button type="button" class="btn btn-ghost" data-act="th-cancel">' + L("Отмена") + '</button><button type="button" class="btn btn-primary" data-act="th-apply">' + L("Применить") + '</button></div></dialog>') +
    ('<dialog id="dlg-road" aria-labelledby="rd-pt"><div class="dlg-body"></div><div class="dlg-actions"><span class="grow"></span><button type="button" class="btn btn-ghost" data-act="rd-pkx">' + L("Закрыть") + '</button></div></dialog>') +
    ('<dialog id="dlg-ach" aria-label="' + L("Достижения") + '"><div class="dlg-body"></div><div class="dlg-actions"><span class="grow"></span><button type="button" class="btn btn-primary" data-act="ach-close">' + L("Закрыть") + '</button></div></dialog>');
  extra.insertAdjacentHTML("beforeend", '<dialog id="dlg-word" aria-labelledby="wd-w" tabindex="-1"><div class="wd-bar" aria-hidden="true"></div><div class="wd-body"></div><div class="wd-foot">' +
    '<button type="button" class="btn btn-ghost" id="wd-prev" data-act="wd-go" data-n="-1" aria-label="' + L("Предыдущее слово") + '">←</button><button type="button" class="btn btn-ghost" data-act="wd-close">' + L("Закрыть") + '</button>' +
    '<button type="button" class="btn btn-ghost" id="wd-next" data-act="wd-go" data-n="1" aria-label="' + L("Следующее слово") + '">→</button></div></dialog>' +
    '<dialog id="dlg-me" tabindex="-1"><div class="wd-bar" aria-hidden="true"></div><div class="me-body"></div><div class="wd-foot"><button type="button" class="btn btn-ghost" data-act="me-shut">' + L("Закрыть") + '</button></div></dialog>');      // the last one: Back closes the first open window, and a badge opens over this sheet
  while (extra.firstChild) document.body.appendChild(extra.firstChild);
}
function setTab(t) {
  if (t === "tasks" && !API) t = "dict";
  if (t !== S.tab && ME.open) closeDlg("#dlg-me");      // a button in a sheet led to another screen
  if ((t === "flash" || t === "quiz") && !S.hw && !S.boss && !(S.fc && S.fc.custom) && !(S.qz && S.qz.review) && zoneGap()) { t = "zone"; S.zp = "w"; }      // no level yet: the practice page asks for it
  if (t !== "gram" && GZS.s) gzLeave();   // leaving a grammar session: a practice is saved, an unfinished check is dropped
  if (t !== "zone" && S.vz) {             // leaving a practice session: a speed round ends, any session is saved
    vzStop();
    if (S.vz.phase === "run") { S.vz.phase = "done"; if (!S.vz.fin) S.vz.fin = vzFinish(); }
    S.vz = null;
  }
  if ((t === "flash" || t === "quiz") && S.hw) setUse(S.hw.level, S.hw.unit, S.hw.lesson);      // a homework uses its own word set
  else if (!S.from && !(t === "flash" && S.fc && S.fc.custom)) setBack();                       // … and the student's filters come back after it
  setDefault(t);
  if (t === "gram") gzSame();
  if (t === "tasks") RD.html = "";        // the road is drawn (and animated) again on every visit
  S.tab = t;
  if (t !== "tasks") document.documentElement.classList.remove("wl-on");
  fxReset(t);                             // this tab's bars and numbers animate again on the new visit
  renderTabs();
  $("#searchbar").hidden = t !== "dict" || !!S.from;
  zoneTop(); renderView(); tsSync();
  if (t === "tasks" && !HW.loading) loadTasks();
  if (t === "rank") loadRating();
  if (t === "tasks" || t === "me" || t === "zone" || t === "read") loadGame();
}
function keepTop() {
  const f = S.tab === "dict" ? $("#v-dict") : null, sb = $("#searchbar");
  if (!f) return;
  const top = f.getBoundingClientRect().top, bot = sb.hidden ? 0 : sb.getBoundingClientRect().bottom;
  if (top < bot) window.scrollBy(0, top - bot - 4);
}
/** the student changed the level, unit or lesson filter: from now on it is their own choice */
function setNew() {
  S.own = true; S.keep = null; S.from = null;
  S.shown = PAGE; S.fc = null; S.hw = null; S.boss = null; S.vz = null;
  if (S.qz && S.qz.phase !== "setup") S.qz = null;
}
function resetSets() {
  setNew(); savePrefs(); zoneTop(); renderView(); keepTop();
}

/* ---------- events ---------- */
document.addEventListener("click", ev => onAct(ev.target.closest ? ev.target.closest("[data-act]") : null));
function onAct(b) {
  if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === "rd-level" && !wlName()) return;
  if (wGate(a, b)) return;
  if (/^(vz|qz|boss|gz)-quit$/.test(a) && exState() === 1) { navBack(); return; }      // the cross before the first answer: nothing to finish, just go back
  if (a === "say" && !TS.held && b.closest("#ts-bar")) tsHold();      // listening to the word stops the bar
  if (a === "lang") {
    if (b.dataset.v !== LANG) { thKeep(); wlKeep(); setLang(b.dataset.v); }
    else if (!lsGet(K_LANG, "")) { lsSet(K_LANG, LANG); if (S.tab === "tasks") renderTasks(); }      // "this one is right": the first-visit switch goes away
    return;
  }
  if (a === "lang-tr") {
    if (b.dataset.v !== TR) { thKeep(); wlKeep(); setTr(b.dataset.v); }
    else if (!lsGet(K_TR, "")) { lsSet(K_TR, TR); if (S.tab === "tasks") renderTasks(); }
    return;
  }
  if (a === "tab") {
    const t = b.dataset.tab; if (t === "zone") S.zp = "";
    if (b.closest("#tabs")) {                 // the bottom bar leads to the main page of a section
      setBack();
      if (S.hw && (S.qz ? S.qz.phase === "done" : !!S.fc && !S.fc.deck.length)) { S.hw = null; S.qz = null; S.fc = null; }
      if (t === "tasks") { if (S.tab === "tasks" && !RD.les) { RD.lv = ""; RD.un = 0; } RD.les = null; }
      setTab(t); window.scrollTo(0, 0);
    } else {
      if (t === "gram") GS.open.g = null;
      if (t === "func" && S.tab === "gram" && GR[GZS.lv] && GS.lv !== GZS.lv) { GS.lv = GZS.lv; GS.un = 0; GS.open.f = null; }      // the level of the page Grammar
      setTab(t); if (t === "gram" || t === "func") window.scrollTo(0, 0);
    }
  }
  else if (a === "nav-back") navBack();
  else if (a.slice(0, 3) === "zn-") znAct(a, b);
  else if (a.slice(0, 3) === "rd-") rdAct(a, b);
  else if (a.slice(0, 3) === "rs-") rsAct(a, b);
  else if (a === "lv") { S.lv = b.dataset.lv; S.un = 0; S.les = ""; meClose(); resetSets(); }
  else if (a === "dc-sheet") dcSheet(b.dataset.k);
  else if (a === "dc-clear") { S.un = 0; S.les = ""; S.sk = ""; resetSets(); const f = $('[data-act="dc-sheet"][data-k="un"]'); if (f) f.focus({ preventScroll: true }); }
  else if (a === "un") { const nu = parseInt(b.dataset.un, 10) || 0; S.un = nu === S.un ? 0 : nu; S.les = ""; resetSets(); }
  else if (a === "les") { S.les = b.dataset.les || ""; resetSets(); }
  else if (a === "sk") { S.sk = b.dataset.sk || ""; S.les = ""; resetSets(); }
  else if (a === "sort") { S.sort = b.dataset.v; savePrefs(); renderDict(); }
  else if (a === "wd-open") wdOpen(b.dataset.id);
  else if (a === "wd-go") wdGo(b.dataset.n === "1" ? 1 : -1);
  else if (a === "wd-close") wdClose();
  else if (a === "more") { S.shown += PAGE; renderDict(); }
  else if (a === "say") { const it = byId[b.dataset.id]; if (it) speak(it.e[4]); }
  else if (a === "fc-flip") { if (FC.moved) FC.moved = false; else fcFlip(); }      // the end of a swipe is not a tap
  else if (a === "fc-know") fcGo(true);
  else if (a === "fc-again") fcGo(false);
  else if (a === "fc-set") fcSettings();
  else if (a === "fc-shuffle") { shuffle(S.fc.deck); S.fc.flipped = false; renderFlash(); meClose(); }
  else if (a === "fc-hard") { fcNew(Object.keys(S.fc.hard)); renderFlash(); }
  else if (a === "fc-restart") { S.fc = null; renderFlash(); }
  else if (a === "fcdir") { S.fcDir = b.dataset.v; S.fc = null; savePrefs(); renderFlash(); meClose(); }
  else if (a === "qzdir") { S.qzDir = b.dataset.v; savePrefs(); renderQuiz(); }
  else if (a === "qzlen") { S.qzLen = parseInt(b.dataset.v, 10) || 0; savePrefs(); renderQuiz(); }
  else if (a === "qz-start") { qzStart(); renderQuiz(); }
  else if (a === "qz-turn") qzTurn();
  else if (a === "qz-pick") qzPick(parseInt(b.dataset.i, 10));
  else if (a === "qz-next") qzNext();
  else if (a === "qz-quit") { S.qz.phase = "done"; renderQuiz(); }
  else if (a === "qz-new") {
    if (S.hw) { qzStart(null, parseInt(S.hw.questions, 10) || 0); } else S.qz = null;
    renderQuiz();
  }
  else if (a === "qz-review") {
    const missed = S.qz.qs.filter(q => q.pick >= 0 && q.opts && q.opts[q.pick] !== q.id).map(q => q.id);
    S.hw = null; fcNew(missed); S.qz = null; setTab("flash");
  }
  else if (a === "gx-open") gxOpen(GS.lv, b.dataset.l);
  else if (a === "gx-close") { gxClose(); window.scrollTo(0, 0); }
  else if (a === "gx-check") gxCheck();
  else if (a === "gx-retry") { gxOpen(GS.cur.lv, GS.cur.l); }
  else if (a === "gx-next") gxNext();
  else if (a === "gx-c") { if (GS.cur && !GS.cur.done) { GS.cur.ans[b.dataset.k] = parseInt(b.dataset.j, 10); haptic("light"); gxRefreshItem(b.dataset.k); } }
  else if (a === "gx-o") { if (GS.cur && !GS.cur.done) { const k = b.dataset.k; (GS.cur.ans[k] = GS.cur.ans[k] || []).push(parseInt(b.dataset.j, 10)); gxRefreshItem(k); } }
  else if (a === "gx-o-back") { if (GS.cur && !GS.cur.done) { const k = b.dataset.k; (GS.cur.ans[k] || []).splice(parseInt(b.dataset.p, 10), 1); gxRefreshItem(k); } }
  else if (a === "g-lv") { GS.lv = b.dataset.lv; GS.un = 0; renderGram(); }
  else if (a === "g-un") { GS.un = parseInt(b.dataset.un, 10) || 0; renderGram(); }
  else if (a === "say-t") speak(String(b.dataset.t || "").replace(/\([^)]*\)/g, "").replace(/\s—\s/g, ". "));
  else if (a === "g-words") {
    if (S.from) setUse(b.dataset.lv, b.dataset.un, b.dataset.les);
    else { S.own = true; S.keep = null; S.lv = b.dataset.lv; S.un = parseInt(b.dataset.un, 10) || 0; S.les = b.dataset.les || ""; S.sk = ""; }
    S.q = ""; S.shown = PAGE;
    const q = $("#q"); if (q) q.value = ""; const qc = $("#q-clear"); if (qc) qc.hidden = true;
    savePrefs(); setTab("dict"); window.scrollTo(0, 0);
  }
  else if (a === "vz-go") { if (!vzStart(b.dataset.m)) toast(b.dataset.m === "review" ? L("Сейчас повторять нечего.") : L("В этом наборе мало подходящих слов. Выберите другой уровень или юнит."), 4000); }
  else if (a === "vz-pick") vzPick(parseInt(b.dataset.i, 10));
  else if (a === "vz-check") vzCheck();
  else if (a === "vz-giveup") vzGiveUp();
  else if (a === "vz-hint") { const q = vzCur(); if (q && !q.done) { const inp = $("#vz-in"); if (inp) q.typed = inp.value; q.hints++; renderZone(); } }
  else if (a === "vz-intro") { const q = vzCur(); if (q) { q.intro = false; renderZone(); } }
  else if (a === "vz-tile") vzTile(parseInt(b.dataset.k, 10));
  else if (a === "vz-untile") vzUntile(parseInt(b.dataset.p, 10));
  else if (a === "vz-pl") vzPair("l", b.dataset.id);
  else if (a === "vz-pr") vzPair("r", b.dataset.id);
  else if (a === "vz-next") vzNext();
  else if (a === "vz-quit") vzQuit();
  else if (a === "vz-again") { const v = S.vz || { mode: "mix" }; S.vz = null; if (!vzStart(v.mode, v.ids, v.ids ? v.set : null)) { if (S.from) rdRet(); else { zoneTop(); renderZone(); } } }
  else if (a === "vz-missed") { const v = S.vz, ids = v ? Object.keys(v.res).filter(id => v.res[id] === 0) : []; S.vz = null; if (!vzStart("mix", ids, S.from && v ? v.set : null)) { if (S.from) rdRet(); else { zoneTop(); renderZone(); } } }
  else if (a === "vz-home") { setBack(); vzStop(); S.vz = null; S.qz = null; S.fc = null; setTab("zone"); window.scrollTo(0, 0); }
  else if (a === "hw-start") startTask(b.dataset.id);
  else if (a === "hw-reload") { HW.loaded = false; loadTasks(); }
  else if (a === "streak" || a === "flame") flOpen();
  else if (a === "fr-add") frAdd();
  else if (a === "fr-see") frSee();
  else if (a === "fr-more") { FRS.del = FRS.del === b.dataset.id ? "" : b.dataset.id; FRS.msg = ""; frDraw(); }
  else if (a === "fr-do") { b.disabled = true; frDo(b.dataset.do, b.dataset.id); }
  else if (a === "rk-reload") loadRating(true);
  else if (a === "rk-full") { RK.full = true; loadRating(true); }
  else if (a === "rk-period") { RK.period = ["week", "month", "all"].indexOf(b.dataset.v) >= 0 ? b.dataset.v : "week"; renderRank(); }
  else if (a === "rk-scope") { RK.scope = b.dataset.v === "group" ? "group" : "all"; renderRank(); }
  else if (a === "me") openMe();
  else if (a === "rk-who") rkWho(+b.dataset.rn);
  else if (a === "me-open") meOpen(b.dataset.me);
  else if (a === "me-shut") meClose();
  else if (a === "theme") openThemes();
  else if (a === "th-skin") thSet({ skin: b.dataset.v });
  else if (a === "th-mode") thSet({ mode: b.dataset.v });
  else if (a === "th-motion") { thMotion = thMotion === "on" ? "calm" : "on"; haptic("light"); renderThemes(); }
  else if (a === "th-cancel") { if (thDraft) { thDraft = null; TH.cancel(); } closeDlg("#dlg-theme"); }
  else if (a === "th-apply") thApply();
  else if (a === "me-back") { setTab(GM.back && GM.back !== "me" ? GM.back : "tasks"); window.scrollTo(0, 0); }
  else if (a === "me-reload") { GM.err = ""; loadGame(true); renderMe(); }
  else if (a === "mis-go") misGo(b.dataset.v);
  else if (a === "rv-go") reviewGo(false);
  else if (a === "boss") bossOpen(b.dataset.lv, b.dataset.un);
  else if (a === "boss-lv") { BS.lv = b.dataset.lv; renderView(); }
  else if (a === "boss-go" || a === "boss-again") { bossStart(); renderBoss(); window.scrollTo(0, 0); }
  else if (a === "boss-pick") bossPick(parseInt(b.dataset.i, 10));
  else if (a === "boss-next") bossNext();
  else if (a === "boss-quit") { if (S.boss) { S.boss.phase = "done"; bossFinish(); renderBoss(); window.scrollTo(0, 0); } }
  else if (a === "boss-cards") {
    const ids = S.boss ? S.boss.qs.filter(q => q.k === "w" && q.pick >= 0 && !bossOk(q)).map(q => q.id) : [];
    S.boss = null; S.hw = null; fcNew(ids); setTab("flash"); window.scrollTo(0, 0);
  }
  else if (a === "boss-exit") bossExit();
  else if (a === "ach") openAch(b.dataset.id, b.querySelector(".ach"));
  else if (a === "ach-close") closeDlg("#dlg-ach");
  else if (a === "cel-ok") closeCel();
  else if (a === "me-mistakes") {
    const set = {}; ((GM.data && GM.data.wrong) || []).forEach(w => { set[w[0]] = 1; });
    const ids = wEvery().filter(it => set[it.e[4]]).map(it => it.e[0]);
    if (ids.length) { S.hw = null; fcNew(ids); setTab("flash"); window.scrollTo(0, 0); }
  }
  else if (a === "hw-exit") { S.hw = null; S.qz = null; S.fc = null; setTab("tasks"); }
  else if (a === "prof") openProfile(false);
  else if (a.slice(0, 3) === "gz-") gzAct(a, b);
  else if (a.slice(0, 3) === "ts-") tsAct(a, b);
  else if (a === "pf-save") saveProfile();
  else if (a === "pf-cancel") closeDlg("#dlg-prof");
}
document.addEventListener("cancel", ev => {
  if (ev.target && ev.target.id === "dlg-prof" && ev.target.dataset.force) ev.preventDefault();
}, true);
document.addEventListener("keydown", ev => {
  if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if ($("#cel")) { if (ev.key === "Escape" || ev.key === "Enter") { ev.preventDefault(); closeCel(); } return; }
  if (wdDlg() && wdDlg().open) { if (ev.key === "ArrowRight") wdGo(1); else if (ev.key === "ArrowLeft") wdGo(-1); else if (ev.key === "Escape") { ev.preventDefault(); wdClose(); } return; }
  if (document.querySelector("dialog[open]")) { if (ev.key === "Enter" && $("#dlg-prof").open) { ev.preventDefault(); saveProfile(); } return; }
  if (RS.open) { if (ev.key === "Escape") { ev.preventDefault(); rsBack(); } return; }
  const t = ev.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  if (ev.key === "Enter" && t && t.classList && t.classList.contains("gx-in")) {
    ev.preventDefault();
    const all = [].slice.call(document.querySelectorAll(".gx-in:not(:disabled)")), nx = all[all.indexOf(t) + 1];
    if (nx) nx.focus(); else t.blur();
    return;
  }
  if (ev.key === "Enter" && t && t.id === "vz-in") { ev.preventDefault(); vzCheck(); return; }
  if (ev.key === "Enter" && t && t.classList && t.classList.contains("gz-in")) {
    ev.preventDefault();
    const all = [].slice.call(document.querySelectorAll("#v-gram .gz-in:not(:disabled)")), nx = all[all.indexOf(t) + 1];
    if (nx) nx.focus(); else if (gzIsCheck()) gzNext(); else gzSubmit();
    return;
  }
  if (ev.key === "/" && !typing && S.tab === "dict") { ev.preventDefault(); $("#q").focus(); return; }
  if (typing) return;
  if (S.tab === "gram" && GZS.s && GZS.s.phase === "run") {
    const q = gzCur(), map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 }, k = String(ev.key).toLowerCase();
    if (q && q.opts && !q.done && Object.prototype.hasOwnProperty.call(map, k) && map[k] < q.opts.length) { ev.preventDefault(); gzChoose(map[k]); }
    else if (q && ev.key === "Enter" && !(t && t.tagName === "BUTTON") && (q.done || (gzIsCheck() && gzAnswered(q)))) { ev.preventDefault(); gzNext(); }
    return;
  }
  if (S.tab === "zone" && S.vz && S.vz.phase === "run") {
    const q = vzCur(), map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 }, k = String(ev.key).toLowerCase();
    if (q && q.opts && !q.done && !q.intro && Object.prototype.hasOwnProperty.call(map, k) && map[k] < q.opts.length) { ev.preventDefault(); vzPick(map[k]); }
    else if (q && (q.done || q.intro) && ev.key === "Enter" && !(t && t.tagName === "BUTTON") && !S.vz.speed) { ev.preventDefault(); if (q.intro) { q.intro = false; renderZone(); } else vzNext(); }
    return;
  }
  if (S.tab === "flash" && S.fc && S.fc.deck.length && !ME.open) {
    if (ev.key === " " || ev.key === "Enter") {
      if (t && t.tagName === "BUTTON") return;
      ev.preventDefault(); fcFlip();
    } else if (ev.key === "ArrowRight") { ev.preventDefault(); fcGo(true); }
    else if (ev.key === "ArrowLeft") { ev.preventDefault(); fcGo(false); }
  } else if (S.tab === "quiz" && S.boss && S.boss.phase === "run") {
    const q = S.boss.qs[S.boss.i], map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    const k = String(ev.key).toLowerCase();
    if (q && q.pick < 0 && Object.prototype.hasOwnProperty.call(map, k) && map[k] < q.opts.length) { ev.preventDefault(); bossPick(map[k]); }
    else if (q && q.pick >= 0 && ev.key === "Enter" && !(t && t.tagName === "BUTTON")) { ev.preventDefault(); bossNext(); }
  } else if (S.tab === "quiz" && S.qz && S.qz.phase === "run") {
    const q = S.qz.qs[S.qz.i], map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    const k = String(ev.key).toLowerCase();
    if (q && q.pick < 0 && Object.prototype.hasOwnProperty.call(map, k)) { ev.preventDefault(); qzPick(map[k]); }
    else if (q && (q.pick >= 0 || q.out) && ev.key === "Enter" && !(t && t.tagName === "BUTTON")) { ev.preventDefault(); qzNext(); }
  }
});
document.addEventListener("change", ev => {
  const g = ev.target && ev.target.dataset ? ev.target.dataset.gx : null;
  if (g != null && GS.cur && !GS.cur.done) GS.cur.ans[g] = ev.target.value;
});
document.addEventListener("input", ev => {
  if (ev.target.dataset && ev.target.dataset.gx != null) { if (GS.cur && !GS.cur.done) GS.cur.ans[ev.target.dataset.gx] = ev.target.value; return; }
  if (ev.target.id === "vz-in") { const q = vzCur(); if (q && !q.done) q.typed = ev.target.value; return; }
  if (ev.target.classList && ev.target.classList.contains("gz-in")) { const q = gzCur(), i = +ev.target.dataset.gz; if (q && !q.done && q.t === "F") { q.txt = ev.target.value; return; } if (q && !q.done && q.t === "W" && i >= 0 && i < q.ans.length) q.ans[i] = ev.target.value; return; }
  if (ev.target.id === "q") {
    S.q = ev.target.value; S.shown = PAGE;
    $("#q-clear").hidden = !S.q;
    renderDict(); dictFresh(); keepTop();
  }
});
document.addEventListener("click", ev => {
  if (ev.target.closest && ev.target.closest("#q-clear")) { S.q = ""; $("#q").value = ""; $("#q-clear").hidden = true; renderDict(); dictFresh(); $("#q").focus(); }
});
/* the Back button follows every step */
["click", "keyup"].forEach(k => document.addEventListener(k, () => setTimeout(navSync, 0)));
document.addEventListener("close", () => setTimeout(navSync, 0), true);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
window.addEventListener("online", flush);

/* ---------- init ---------- */
/* ---------- theme gallery (palettes + saving live in themes.js) ---------- */
const TH = window.RMR_THEME || null;
let thDraft = null, thMotion = "on";        // the Animations choice is saved with «Применить» too
const thName = id => id === "telegram" ? "Telegram" : (TH.THEMES[id] || TH.THEMES.classic).name;
function thPrev(skin, mode) {
  const p = TH.palette(skin, mode);
  return '<span class="th-prev" aria-hidden="true" style="' + ["paper", "surface", "ink", "muted", "line", "acc", "acc2", "ok", "h1", "h2", "h3"].map(k => "--tp-" + k + ":" + p[k]).join(";") + '">' +
    '<span class="th-hero"></span><span class="th-sheet"><span class="th-l"></span><span class="th-l m"></span><span class="th-row"><span class="th-pill"></span><span class="th-bar"><i></i></span><span class="th-dot"></span></span></span></span>';
}
const TH_IC = [["light", '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'], ["dark", '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'], ["system", '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>']];
/** a low sheet: the app above it stays in sight and shows the theme that is tried on */
function renderThemes() {
  const d = $("#dlg-theme"); if (!d || !thDraft) return;
  const a = document.activeElement, f = a && d.contains(a) && a.dataset.act ? '[data-act="' + a.dataset.act + '"]' + (a.dataset.v ? '[data-v="' + a.dataset.v + '"]' : "") : "";
  const tg = thDraft.skin === "telegram", ids = TH.ORDER.concat(TH.hasTelegram() || tg ? ["telegram"] : []), was = d.querySelector(".th-all"), x = was ? was.scrollLeft : 0;
  const name = { light: L("Светлая"), dark: L("Тёмная"), system: inTG ? L("Как в Telegram") : L("Как в системе") }, row = (t, c) => '<div class="th-set"><b>' + t + '</b>' + c + '</div>';
  $("#dlg-theme .dlg-body").innerHTML = '<h2 class="sr" id="th-title">' + L("Оформление и язык") + '</h2>' +
    '<div class="th-all" role="group" aria-label="' + L("Тема") + '">' + ids.map(id =>
      '<button type="button" class="th-card" data-act="th-skin" data-v="' + id + '" aria-pressed="' + (thDraft.skin === id) + '">' + thPrev(id, TH.resolved({ skin: id, mode: thDraft.mode })) + '<span class="th-name" lang="en">' + esc(thName(id)) + '</span></button>').join("") + '</div>' +
    '<div class="th-modes" role="group" aria-label="' + L("Режим") + '">' + TH_IC.map(m => '<button type="button" data-act="th-mode" data-v="' + m[0] + '" aria-pressed="' + (!tg && thDraft.mode === m[0]) + '"' + (tg ? " disabled" : "") + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + m[1] + '</svg><span>' + name[m[0]] + '</span></button>').join("") + '</div>' +
    (tg ? '<p class="th-note">' + L("Цвета и режим берутся из Telegram.") + '</p>' : "") +
    row(L("Язык"), langSw()) + (LANG === "en" ? row(TR_LABEL, trSw()) : "") +
    row(L("Анимации"), '<button type="button" class="th-sw" role="switch" data-act="th-motion" aria-checked="' + (thMotion === "on") + '" aria-label="' + L("Анимации") + '"></button>');
  if (was) { d.querySelector(".th-all").scrollLeft = x; thMid(true); }
  if (f) { const el = d.querySelector(f); if (el) el.focus({ preventScroll: true }); }
}
/** the chosen theme moves to the middle of the row */
function thMid(slow) {
  const r = $("#dlg-theme .th-all"), on = r && r.querySelector('[aria-pressed="true"]'); if (!on) return;
  r.scrollTo({ left: on.offsetLeft - r.offsetLeft - (r.clientWidth - on.offsetWidth) / 2, behavior: slow && motionOK() ? "smooth" : "auto" });
}
function openThemes() {
  const d = $("#dlg-theme"); if (!TH || !d || d.open) return;
  if (ME.open) closeDlg("#dlg-me");            // the preview of a theme is seen on the whole app
  thDraft = Object.assign({}, TH.get());
  thMotion = CALM ? "calm" : "on";
  d.style.transform = ""; $("#dlg-theme .dlg-body").innerHTML = ""; renderThemes();
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  thMid(); rsSwipes(false);
}
/** the language loads the page again: what was tried on is kept */
function thKeep() { if (thDraft) { TH.save(thDraft); setCalm(thMotion === "calm"); } }
function thSet(patch) {
  if (!thDraft) return;
  Object.assign(thDraft, patch);
  TH.preview(thDraft); haptic("light");
  renderThemes();
}
function thApply() {
  if (thDraft) TH.save(thDraft);
  setCalm(thMotion === "calm");
  thDraft = null;
  closeDlg("#dlg-theme");
  if ($("#v-me") && S.tab === "me") renderMe();
  toast(L("Оформление сохранено"), 2500);
}
function themeMeCard() {
  const lang = '<div class="th-lang"><b>' + L("Язык приложения") + '</b>' + langSw() + '</div>' + (LANG === "en" ? '<div class="th-lang"><b>' + TR_LABEL + '</b>' + trSw() + '</div>' : "");
  if (!TH) return '<section class="gcard">' + lang + '</section>';
  const p = TH.get(), sh = TH.shown() || {};
  const mode = p.skin === "telegram" ? L("как в Telegram") : p.mode === "light" ? L("светлая") : p.mode === "dark" ? L("тёмная") : inTG ? L("как в Telegram") : L("как в системе");
  return '<section class="gcard"><div class="gc-head"><h3>' + L("Оформление") + '</h3></div><div class="th-me">' + thPrev(p.skin, sh.resolved || "light") +
    '<p><span lang="en">' + esc(thName(p.skin)) + '</span><br><small class="hint">' + mode + '</small></p><button type="button" class="btn btn-ghost btn-small" data-act="theme">' + L("Изменить") + '</button></div>' + lang + '</section>';
}
/* fallback when themes.js did not load: just follow Telegram light/dark */
function applyTheme() {
  if (!inTG) return;
  try { document.documentElement.dataset.theme = TG.colorScheme === "dark" ? "dark" : "light"; } catch (e) {}
}
/* Telegram: let the teacher's bot send reminder messages (asked once) */
function askWrite() {
  if (!inTG || !TG.requestWriteAccess || lsGet("rmr-wa-v1", "")) return;
  try { if (TG.isVersionAtLeast && !TG.isVersionAtLeast("6.9")) return; TG.requestWriteAccess(ok => lsSet("rmr-wa-v1", ok ? "yes" : "no")); } catch (e) {}
}
/** the words the first screen needs; without them there is nothing to show but "try again" */
async function wBoot() {
  const m = /^(A1|A2P?|B1|B2)-/.exec(rdLink().toUpperCase()), x = m && { lv: m[1].replace("P", "+") }, h = rdHere(), f = S.own ? S.lv || "*" : "", need = /[?&]debug\b/.test(location.search) && !/[?&]lazy\b/.test(location.search) ? ["*"] : [x ? x.lv : h ? h.lv : "", f === "*" ? "" : f].filter(Boolean);
  const app = document.getElementById("app");
  for (;;) {
    if (need.every(wHas)) return;
    app.innerHTML = '<p class="hint center" style="padding-top:40vh">' + L("Загружаем слова…") + '</p>';
    try { await Promise.all(need.map(wLoad)); } catch (e) {
      app.innerHTML = '<div style="padding-top:25vh">' + emptyBlock(L("Нет связи"), L("Не удалось загрузить слова. Проверьте интернет и попробуйте ещё раз."), '<button type="button" class="btn btn-primary" id="w-again">' + L("Повторить") + '</button>') + '</div>';
      await new Promise(ok => { document.getElementById("w-again").onclick = ok; });
    }
  }
}
/** a copy of the app on the phone, for weak internet (sw.js) */
async function keepCopy() {
  if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || /[?&]sw\b/.test(location.search))) return;
  try {
    await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready;
    const c = await caches.open("rmr-app-v1");                              // words that came before the copy was switched on
    for (const l of LEVELS) if (WON[l.k] && !(await c.match(wUrl(l.k)))) await c.add(wUrl(l.k));
  } catch (e) {}
}
let bootDone; window.__ready = new Promise(ok => { bootDone = ok; });
async function boot() {
  if (TG) { try { TG.ready(); TG.expand(); } catch (e) {} }
  if (inTG && TG.BackButton) { try { TG.BackButton.onClick(navBack); } catch (e) {} }
  if (!TH) { applyTheme(); if (TG && TG.onEvent) { try { TG.onEvent("themeChanged", applyTheme); } catch (e) {} } }
  loadPrefs();
  if (S.lv && !unitsOf(S.lv).length) { S.lv = ""; S.un = 0; S.les = ""; }
  await wBoot();                          // before rdStart: it looks for the lesson of a link among the words
  rdStart();
  mountShell();
  if (TH) {
    $("#dlg-theme").addEventListener("close", ev => { if (ev.target.open) return; rsSwipes(true); if (thDraft) { thDraft = null; TH.cancel(); } });
    TH.onChange(() => { const w = rsWin(); if (w) w.look(rsLook()); if (thDraft) renderThemes(); else if (S.tab === "me" && GM.data) renderMe(); });
  } else { const tb = $(".th-open"); if (tb) tb.hidden = true; }
  $("#searchbar").hidden = S.tab !== "dict";
  renderAll();
  setTimeout(rsWarm, 4000);
  setTimeout(() => wRest().then(() => { gzRest(); return keepCopy(); }), 600);
  bootDone();
  if (!API) return;
  askWrite();
  if (needProfile()) { if (!wlOn()) openProfile(true); }                // the first screen asks for the name itself
  else { dailyOpen(); flush(); loadTasks(); loadGame(); }
}
if (window.RMR_GONE) {}                   // index.html says so and offers to load again
else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
