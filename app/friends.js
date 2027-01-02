/* Flames with friends: one flame for two students, it grows on days when both finished an exercise. The server (Code.gs → friendAct, friendsFor)
   knows the pairs and counts the days; here: the circles on the home page, the part of the window of the flame, the buttons. */
const FRS = { del: "", msg: "", busy: false };      // del = the friend whose ⋯ is open. A friend is invited in the rating: a tap on a student, then the button (frRank)
const frData = () => GM.data && GM.data.fr || null;
const frFirst = name => esc(String(name).trim().split(/\s+/)[0] || "?");
/** a friend's flame as it is now: with an exercise of this phone that the server does not know yet. st: both / wait (for the friend) / turn (mine) / none / out (can be saved) */
function frNow(x) {
  const t = dkey(), d = GM.data, fresh = d.last7 && d.last7[6] && d.last7[6][0] === t, me = Math.max(fresh ? x.me : 0, Math.min(FLAME.save, EXD[t] || 0)), you = fresh ? x.you : 0, f = Math.min(me, you);
  if (fresh && x.save && f < FLAME.save) return { n: x.save, st: "out", me: me, you: you };
  if (fresh && x.save) return { n: x.save + 1, st: "both", me: me, you: you };
  return { n: (fresh || x.today ? x.n : 0) + (f && !(fresh && x.today) ? 1 : 0), st: f ? "both" : me ? "wait" : you ? "turn" : "none", me: me, you: you };
}
const frCls = f => f.st === "out" || !f.n ? "off" : f.st === "both" ? "on" : "low";
const frSayOf = f => f.st === "out" ? (f.me >= FLAME.save ? L("Вы готовы, ждём друга") : L("Вчера погас. Закончите оба по 2 упражнения, и он вернётся!")) : f.st === "both" ? L("Сегодня позанимались оба!")
  : f.st === "wait" ? L("Вы готовы, ждём друга") : f.st === "turn" ? L("Друг уже позанимался. Ваша очередь!") : L("Сегодня ещё никто не занимался");
const frAva = (x, cls) => '<span class="fl-a" style="--c:var(--ts-' + [...String(x.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 4 + ')">' + (cls ? flSvg(cls) : "") + '<em>' + esc((String(x.name).trim()[0] || "?").toUpperCase()) + '</em></span>';
const frBtn = (what, x, text, cls) => '<button type="button" class="btn btn-small ' + cls + '" data-act="fr-do" data-do="' + what + '" data-id="' + esc(x.id) + '">' + text + '</button>';
/** "… invites you to light a flame" with two buttons */
const frInv = x => '<div class="fl-inv">' + frAva(x) + '<p><b>' + esc(x.name) + '</b> ' + L("зовёт вас зажечь общий огонёк") + '</p><span>' + frBtn("accept", x, L("Принять"), "btn-primary") + frBtn("decline", x, L("Нет"), "btn-ghost") + '</span></div>';
const frPlus = () => '<button type="button" class="fl-plus" data-act="fr-add"><i aria-hidden="true">+</i><small>' + L("Друг") + '</small></button>';
/** the row of the home page: the own flame with the seven days; with friends the own flame and theirs */
function flTop() {
  const fr = frData(), f = flameNow(), n = flNum(f);
  if (!fr) return flRow();
  const inv = fr.inv.length ? frInv(fr.inv[0]) : "";
  if (!fr.list.length) return '<div class="fl-line">' + flRow() + frPlus() + '</div>' + inv;
  return '<div class="fl-many"><button type="button" class="fl-me" data-act="flame" data-me="flame" aria-haspopup="dialog" aria-label="' + esc(L("Ваш огонёк") + ": " + n + " " + daysWord(n) + ". " + flSay(f)) + '">' + flSvg(flState(f), n) + '<small><b>' + L("Вы") + '</b></small></button>' +
    fr.list.map(x => { const y = frNow(x); return '<button type="button" data-act="fr-see" aria-haspopup="dialog" aria-label="' + esc(x.name + ": " + y.n + " " + daysWord(y.n) + ". " + frSayOf(y)) + '">' + frAva(x, frCls(y)) + '<small><span>' + frFirst(x.name) + '</span> <b>' + nf(y.n) + '</b></small></button>'; }).join("") +
    (fr.list.length + fr.out.length < fr.max ? frPlus() : "") + '</div>' + inv;
}
/** the part of the window under the own flame */
function frSheet() {
  const fr = frData(); if (!fr) return "";
  let h = '<div class="fl-h"><h4>' + L("Огоньки с друзьями") + '</h4><span class="gc-tag">' + fr.list.length + ' / ' + fr.max + '</span></div>' + (FRS.msg ? '<p class="fl-msg" role="status">' + esc(FRS.msg) + '</p>' : "") + fr.inv.map(frInv).join("");
  h += '<ul class="fl-fr">' + fr.list.map(x => {
    const y = frNow(x), ask = y.me && y.you < (y.st === "out" ? FLAME.save : 1);
    return '<li>' + frAva(x, frCls(y)) + '<div><b>' + esc(x.name) + '</b><small>' + frSayOf(y) + '</small>' + (ask ? x.rem ? '<small class="fl-ok">✓ ' + L("Напоминание отправлено") + '</small>' : frBtn("remind", x, L("Напомнить"), "btn-ghost") : "") + '</div><strong class="' + frCls(y) + '">' + nf(y.n) + '</strong>' +
      '<button type="button" class="fl-dots" data-act="fr-more" data-id="' + esc(x.id) + '" aria-expanded="' + (FRS.del === x.id) + '" aria-label="' + esc(L("Ещё")) + '">⋯</button>' +
      (FRS.del === x.id ? '<p class="fl-del"><span>' + L("Погасить огонёк? Дни не вернутся.") + '</span>' + frBtn("end", x, L("Погасить"), "btn-ghost") + '<button type="button" class="btn btn-small btn-primary" data-act="fr-more" data-id="">' + L("Оставить") + '</button></p>' : "") + '</li>';
  }).join("") + fr.out.map(x => '<li>' + frAva(x) + '<div><b>' + esc(x.name) + '</b><small>' + L("Приглашение отправлено") + '</small></div>' + frBtn("cancel", x, L("Отменить"), "btn-ghost") + '</li>').join("") + '</ul>';
  if (fr.list.length + fr.out.length < fr.max) h += '<button type="button" class="fl-ask" data-act="fr-add">+ ' + L("Выбрать друга в рейтинге") + '</button>';
  return h + '<p class="gc-foot">' + L("Общий огонёк растёт в те дни, когда позанимались вы оба. Если день пропущен, раз в неделю его можно спасти: на следующий день оба заканчивают по 2 упражнения.") + '</p>';
}
/** in the window of a student of the rating: the shared flame, the invitation, or the button to invite */
function frRank(r) {
  const fr = frData(); if (!fr || !r.id || r.me) return "";
  const is = l => l.filter(x => x.id === r.id)[0], on = is(fr.list), inv = is(fr.inv), out = is(fr.out), y = on && frNow(on), name = { id: r.id, name: r.name || L("Ученик") };
  return '<div class="fl-rk">' + (on ? '<p>' + frAva(on, frCls(y)) + '<span><b>' + L("Ваш общий огонёк") + ': ' + nf(y.n) + '</b><small>' + frSayOf(y) + '</small></span></p>' : inv ? frInv(name) : out ? '<p class="fl-ok">✓ ' + L("Приглашение отправлено") + '</p>' + frBtn("cancel", name, L("Отменить"), "btn-ghost") : frBtn("invite", name, "🔥 " + L("Зажечь общий огонёк"), "btn-primary")) +
    (FRS.msg ? '<p class="fl-msg" role="status">' + esc(FRS.msg) + '</p>' : "") + '</div>';
}
function frDraw() { TD.html.flame = flSheet(); if (ME.open === "rkp") rkFill(); else if (ME.open === "flame") meFill(); if (S.tab === "tasks") renderTasks(); }
/** a message: in the open window (it lies over the toast), else as a toast */
function frSay(t) { if (ME.open === "flame" || ME.open === "rkp") { FRS.msg = t; frDraw(); } else toast(t); }
const frErr = e => ({ many: L("Сегодня вы отправили уже много приглашений. Продолжите завтра."), full: L("У вас уже 5 друзей или приглашений."), full2: L("У друга уже 5 огоньков."), later: L("Этот человек недавно отказался. Попробуйте через неделю."), gone: L("Этого приглашения уже нет."),
  sent: L("Сегодня вы уже напомнили."), done: L("Друг уже позанимался!"), off: L("Друг отключил сообщения бота."), blocked: L("Бот не может написать этому другу."), "no bot": L("Бот не может написать этому другу."), night: L("Ночью бот не пишет. Напомните утром."), "not from telegram": L("Откройте приложение в Telegram.") })[e] || L("Не получилось. Проверьте интернет и попробуйте ещё раз.");
async function frDo(what, id) {
  if (FRS.busy || !API) return;
  FRS.busy = true; FRS.msg = ""; let r;
  try { r = await apiPost({ action: "friend", auth: auth(), do: what, to: id || "" }); } catch (e) {}
  FRS.busy = false; FRS.del = "";
  if (!r || !r.ok) { frSay(frErr(r && r.error)); if (r) loadGame(true); return; }
  if (GM.data) GM.data.fr = r.fr;
  const say = { invite: L("Приглашение отправлено"), accept: L("Ваш общий огонёк готов!"), remind: L("Бот напомнит другу в Telegram") }[what];
  if (what === "accept") { haptic("success"); confetti(false); }
  if (say && ME.open !== "rkp") frSay((what === "accept" ? "🔥 " : "✓ ") + say);      // the window of the rating shows the new state itself
  frDraw();
}
/** a tap on a friend: the window opens at the friends */
function frSee() { flOpen(); const h = $(".me-body .fl-h"); if (h) $(".me-body").scrollTop += h.getBoundingClientRect().top - $(".me-body").getBoundingClientRect().top - 8; }
/** the plus: friends are chosen in the rating */
function frAdd() { setTab("rank"); window.scrollTo(0, 0); toast("🔥 " + L("Нажмите на студента, с которым хотите зажечь огонёк"), 5000); }
