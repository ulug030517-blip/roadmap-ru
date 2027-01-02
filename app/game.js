/* Roadmap Dictionary, part 7 of 11: XP, missions, review queue, Unit Boss, profile, rating (docs/GAMIFICATION.md).
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- gamification: XP, game levels, achievements, missions, profile ---------- */
/* The server (Code.gs → profileFor / ratingFor) is the source of truth. Here we only show it,
   estimate XP right after an activity, and celebrate level-ups and new badges.
   Game levels are NOT English course levels (A1…): they are always shown as a hexagon with a number. */
const K_GAME = "rmr-game-v1", K_ATT = "rmr-att-v1";
const GM = { data: null, loading: false, at: 0, err: "", timer: 0, back: "tasks" };
const xpForLevel = l => l <= 1 ? 0 : Math.round(30 * Math.pow(l - 1, 1.9) / 10) * 10;
const TIERS = [["Newcomer", "#A0673A"], ["Explorer", "#2F8A6E"], ["Navigator", "#2B6CB0"], ["Pathfinder", "#6B46C1"], ["Trailblazer", "#C2410C"], ["Legend", "#B7791F"]];
const tierOf = lv => TIERS[Math.min(TIERS.length - 1, Math.floor((Math.max(1, lv) - 1) / 5))];
function lvBadge(lv, cls, fx) {
  const t = tierOf(lv);
  return '<span class="lvb' + (cls ? " " + cls : "") + '"' + (fx ? ' data-fxs="' + fx + '" data-v="' + lv + '"' : "") + ' style="--tc:' + t[1] + '" title="' + esc(L("Игровой уровень") + " " + lv + " · " + t[0]) + '"><b>' + lv + '</b></span>';
}
/* achievements: id → [category, tier 1–4 (bronze, silver, gold, diamond), icon, English name]; the server has the conditions (ACH in Code.gs) */
const ACH_UI = {
  v1: ["vocab", 1, "🌱", "First Words"], v2: ["vocab", 2, "📗", "First 100 Words"], v3: ["vocab", 3, "🧭", "Vocabulary Explorer"], v4: ["vocab", 4, "📚", "1,000 Words Learned"],
  z1: ["vocab", 1, "🌳", "Deep Roots"], z2: ["vocab", 2, "🔑", "Word Master"], z3: ["vocab", 3, "🏛️", "Lexicon Legend"],
  p1: ["acc", 1, "🎯", "Perfect Score"], p2: ["acc", 2, "🏹", "Sharpshooter"], p3: ["acc", 3, "✨", "Flawless"],
  g1: ["gram", 1, "✏️", "Grammar Starter"], g2: ["gram", 2, "🧩", "Grammar Pro"], g3: ["gram", 3, "🎓", "Grammar Master"],
  gs1: ["gram", 1, "⭐", "Star Student"], gs2: ["gram", 2, "🌠", "Grammar Constellation"], gs3: ["gram", 3, "🌌", "Grammar Galaxy"],
  gm1: ["gram", 1, "🩹", "Mistake Fixer"], gm2: ["gram", 2, "🛠️", "Error Hunter"], gm3: ["gram", 3, "🧠", "Lesson Learned"],
  f1: ["func", 1, "💬", "Conversation Starter"], f2: ["func", 2, "🗣️", "Smooth Talker"], f3: ["func", 3, "🤝", "Functional English Expert"],
  u1: ["units", 1, "🏁", "Unit Champion"], u2: ["units", 2, "🚩", "Unit Conqueror"], u3: ["units", 3, "🗺️", "Course Navigator"],
  b1: ["boss", 1, "⚔️", "Boss Slayer"], b2: ["boss", 2, "🐉", "Boss Hunter"], b3: ["boss", 3, "🏰", "Unit Legend"],
  s1: ["streak", 1, "🔥", "On a Roll"], s2: ["streak", 2, "📅", "7-Day Streak"], s3: ["streak", 3, "💪", "Two Weeks Strong"], s4: ["streak", 4, "🌟", "Consistency Master"], s5: ["streak", 4, "🚀", "Unstoppable"],
  m1: ["missions", 1, "✅", "Mission Ready"], m2: ["missions", 2, "🛰️", "Mission Specialist"], m3: ["missions", 3, "🎖️", "Mission Commander"],
  h1: ["hw", 1, "📝", "On Duty"], h2: ["hw", 2, "📋", "Reliable Student"], h3: ["hw", 3, "🏅", "Model Student"],
  l1: ["level", 1, "⬆️", "Rising Learner"], l2: ["level", 2, "🌄", "Seasoned Learner"], l3: ["level", 4, "👑", "Learning Legend"],
  c1: ["comp", 1, "🥉", "First Medal"], c2: ["comp", 2, "⭐", "Rising Star"], c3: ["comp", 3, "🥈", "Podium Master"], c4: ["comp", 4, "🏛️", "Hall of Fame"],
  ny27: ["event", 3, "🎄", "New Year Marathon"]                   // limited: CHALLENGE in Code.gs
};
/* conditions shown to students; keep in sync with ACH in Code.gs: [metric, need, XP] */
const ACH_RULE = {
  v1: ["mastered", 10, 10], v2: ["mastered", 100, 30], v3: ["mastered", 300, 60], v4: ["mastered", 1000, 150],
  z1: ["deep", 10, 15], z2: ["deep", 50, 40], z3: ["deep", 200, 80],
  p1: ["perfect", 1, 10], p2: ["perfect", 10, 30], p3: ["perfect", 50, 60],
  g1: ["gram", 3, 10], g2: ["gram", 15, 30], g3: ["gram", 40, 60],
  gs1: ["gstar", 5, 20], gs2: ["gstar", 20, 50], gs3: ["gstar", 50, 100],
  gm1: ["gfix", 10, 15], gm2: ["gfix", 50, 40], gm3: ["gfix", 150, 80],
  f1: ["func", 3, 10], f2: ["func", 10, 30], f3: ["func", 25, 60],
  u1: ["units", 1, 15], u2: ["units", 5, 40], u3: ["units", 12, 80],
  b1: ["bosses", 1, 15], b2: ["bosses", 5, 40], b3: ["bosses", 15, 80],
  s1: ["streak", 3, 10], s2: ["streak", 7, 25], s3: ["streak", 14, 50], s4: ["streak", 30, 100], s5: ["streak", 100, 250],
  m1: ["missions", 1, 10], m2: ["missions", 10, 30], m3: ["missions", 50, 60],
  h1: ["homework", 1, 10], h2: ["homework", 10, 30], h3: ["homework", 30, 60],
  l1: ["level", 5, 0], l2: ["level", 15, 0], l3: ["level", 30, 0],
  c1: ["prizes", 1, 0], c2: ["prizes", 3, 0], c3: ["prizes", 6, 0], c4: ["prizes", 10, 0],
  ny27: ["ny27", 5, 30]
};
/** a limited badge is listed only while its challenge is on, or if the student has it */
const achShown = id => ACH_UI[id][0] !== "event" || !!((GM.data && GM.data.ach) || {})[id] || !!(GM.data && GM.data.ch && GM.data.ch.id === id);
const ACH_CAT = [["vocab", "Словарный запас"], ["acc", "Точность"], ["gram", SEC.gram], ["func", "Functional English"], ["units", "Юниты"], ["boss", "Боссы юнитов"],
  ["streak", "Постоянство"], ["missions", "Миссии дня"], ["hw", "Домашние задания"], ["level", "Игровой уровень"], ["comp", "Соревнование"], ["event", "Праздничные значки"]];
const ACH_HOW = {
  mastered: "Слово выучено, когда вы правильно ответили на него в тесте в 3 разных дня без ошибок между ними.",
  deep: "Слово освоено в Практике: верно в 4 разных дня подряд без ошибок и хотя бы раз написано или собрано самостоятельно.",
  perfect: "Тест слов без единой ошибки (от 10 вопросов).",
  gram: "Упражнение по грамматике на 80% и выше (каждое упражнение считается один раз).",
  func: "Упражнение по функциям на 80% и выше (каждое упражнение считается один раз).",
  gstar: "Темы грамматики на ★★★: проверка без единой ошибки.",
  gfix: "Исправленные ошибки по грамматике: вопрос, в котором вы ошиблись, решён верно в 2 разных дня позже.",
  units: "Тест по всему юниту (от 20 вопросов) на 80% и выше.",
  bosses: "Победа над Боссом юнита (каждый юнит считается один раз).",
  streak: "Дни подряд, когда вы занимались (лучшая серия).",
  missions: "Дни, когда вы выполнили все 3 миссии дня.",
  homework: "Выполненные домашние задания от учителя.",
  level: "Игровой уровень за XP.",
  prizes: "Места 1–3 в рейтинге недели (медали).",
  ny27: "Занимайтесь в любые 5 дней новогоднего марафона. Потом этот значок получить нельзя."
};
const MIS_UI = {
  goal: ["🎯", "Дневная цель: {n} правильных ответов", "quiz"],
  quiz90: ["🏹", "Тест слов на 90%+ (от 10 вопросов)", "quiz"],
  gram: ["✏️", "Упражнение по грамматике на 70%+", "gram"],
  func: ["💬", "Упражнение по функциям на 70%+", "func"],
  cards: ["🃏", "Карточки: набор от 10 слов", "flash"],
  c40: ["⚡", "{n} правильных ответов за день", "quiz"],
  review: ["🔁", "Повторите {n} слов из очереди повторения", "review"]
};
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function avatarHtml(name, cls) {
  const u = tgUser(), photo = u && u.photo_url && /^https:\/\//.test(u.photo_url) ? u.photo_url : "";
  const ini = String(name || "?").trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join("").toUpperCase() || "?";
  return '<span class="ava' + (cls ? " " + cls : "") + '">' + (photo ? '<img src="' + esc(photo) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + '<i>' + esc(ini) + '</i></span>';
}
function xpBar(d, big) {
  const top = d.lvTo || d.xp, span = Math.max(1, top - d.lvFrom), pct = d.lvTo ? Math.max(3, Math.min(100, Math.round((d.xp - d.lvFrom) * 100 / span))) : 100;
  return '<div class="xpbar' + (big ? " big" : "") + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i data-fxw="' + fk("xpbar" + (big ? "b" : "")) + '" style="width:' + pct + '%"></i></div>' +
    '<p class="xpline"><b><span data-fxn="' + fk("xp" + (big ? "b" : "")) + '" data-v="' + d.xp + '">' + nf(d.xp) + '</span> XP</b><span>' + (d.lvTo ? L("ещё {n} XP до уровня {l}").replace("{n}", nf(d.lvTo - d.xp)).replace("{l}", d.level + 1) : L("Максимальный уровень!")) + '</span></p>';
}

/* ---- loading and celebrating ---- */
async function loadGame(force) {
  if (!API || needProfile() || GM.loading) return;
  if (!force && GM.data && Date.now() - GM.at < 60000) return;
  GM.loading = true;
  try {
    const res = await apiGet({ action: "profile", uid: P.uid });
    if (!res || !res.ok || typeof res.xp !== "number") throw new Error("bad");
    GM.data = res; GM.at = Date.now(); GM.err = "";
    if (!Q.length) { Object.keys(RV_DONE).forEach(k => delete RV_DONE[k]); Object.keys(BOSS_WON).forEach(k => delete BOSS_WON[k]); }   // the server has everything now
    celebrate(res);
  } catch (e) { GM.err = L("Не удалось загрузить профиль. Проверьте интернет и попробуйте ещё раз."); }
  await wHere();
  GM.loading = false;
  renderStreak();
  renderLvl();
  if (S.tab === "me") renderMe();
  else if (S.tab === "tasks") renderTasks();
  else if (S.tab === "read") { if (!RS.open) renderRead(); }
  else zoneFresh();
}
/** reloads the profile a moment after results reached the server */
function gameSoon(ms) { clearTimeout(GM.timer); GM.timer = setTimeout(() => loadGame(true), ms || 1500); }
const CEL = [];
function celebrate(d) {
  const old = lsGet(K_GAME, null), ach = Object.keys(d.ach || {}), t = d.titles || {}, tm = t.m || [0, 0, 0];
  lsSet(K_GAME, { uid: P.uid, level: d.level, ach: ach, t: { m: tm, d: t.d ? 1 : 0, at: t.at || 0 } });
  if (!old || old.uid !== P.uid) return;          // first visit (or after the update): no flood of old badges
  if (d.level > old.level) CEL.push({ type: "level", level: d.level });
  ach.filter(id => old.ach.indexOf(id) < 0 && ACH_UI[id]).forEach(id => CEL.push({ type: "ach", id: id }));
  if (old.t) {                                      // weekly medals and titles (no old record = just stored, nothing to show)
    tm.forEach((n, i) => { if (n > ((old.t.m || [])[i] || 0)) CEL.push({ type: "medal", place: i + 1 }); });
    if (t.d && !old.t.d) CEL.push({ type: "dia" });
    if (t.at && (!old.t.at || t.at < old.t.at)) CEL.push({ type: "at", at: t.at });
  }
  if (CEL.length && !$("#cel")) showCel();
}
function showCel() {
  const c = CEL.shift(); if (!c) return;
  let h;
  if (c.type === "level") {
    const t = tierOf(c.level);
    h = '<p class="cel-kicker">' + L("Новый уровень!") + '</p>' + lvBadge(c.level, "xl pop") + '<h2>' + L("Уровень") + ' ' + c.level + '</h2><p class="cel-sub">' + esc(t[0]) + '</p>' +
      (c.level % 5 === 1 && c.level > 1 ? '<p class="cel-note">' + L("Новый ранг: {t}! Цвет вашего значка изменился.").replace("{t}", esc(t[0])) + '</p>' : "");
  } else if (c.type === "ach") {
    const a = ACH_UI[c.id], r = ACH_RULE[c.id] || [];
    h = '<p class="cel-kicker">' + L("Новое достижение!") + '</p>' + achIcon(c.id, true, "xl pop") + '<h2 lang="en">' + esc(a[3]) + '</h2><p class="cel-sub">' + esc(L(ACH_HOW[r[0]] || "")) + ' ' + L("Цель:") + ' ' + nf(r[1]) + '</p>' +
      (r[2] ? '<p class="cel-xp">+' + r[2] + ' XP</p>' : "");
  } else if (c.type === "medal") {
    h = '<p class="cel-kicker">' + L("Награда недели!") + '</p>' + awardHtml(["🥇", "🥈", "🥉"][c.place - 1], ["gold", "silver", "bronze"][c.place - 1]) +
      '<h2>' + L("{n} место за неделю").replace("{n}", c.place) + '</h2><p class="cel-sub">' + L("Медаль останется в вашем профиле навсегда.") + '</p>';
  } else if (c.type === "dia") {
    h = '<p class="cel-kicker">' + L("Новый титул!") + '</p>' + awardHtml("💎", "dia") + '<h2>' + L("Алмаз") + '</h2><p class="cel-sub">' + L("У вас больше всех недельных побед!") + '</p>';
  } else {
    const name = L(["", "👑 Чемпион", "🌟 Серебряная звезда", "🔥 Бронзовый герой"][c.at]), sp = name.indexOf(" ");
    h = '<p class="cel-kicker">' + L("Новый титул!") + '</p>' + awardHtml(name.slice(0, sp), ["", "gold", "silver", "bronze"][c.at]) +
      '<h2>' + esc(name.slice(sp + 1)) + '</h2><p class="cel-sub">' + L("Вы в тройке лучших за всё время!") + '</p>';
  }
  const el = document.createElement("div");
  el.id = "cel"; el.className = "cel"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = '<div class="cel-card">' + h + '<button type="button" class="btn btn-primary" data-act="cel-ok">' + L("Продолжить") + '</button></div>';
  document.body.appendChild(el); navSync();
  confetti(c.type === "level" || c.type === "dia" || (c.type === "medal" && c.place === 1) || (c.type === "at" && c.at === 1)); haptic("success");
  setTimeout(() => { const b = el.querySelector("button"); if (b) b.focus(); }, 60);
}
/** the big animated award in a celebration: rays, glow, the icon dropping in, sparks around it */
function awardHtml(icon, metal) {
  let s = "";
  for (let i = 0; i < 8; i++) s += '<i class="aw-spark" style="--a:' + (i * 45 + 20) + 'deg;animation-delay:' + (i * .22).toFixed(2) + 's">✦</i>';
  return '<div class="aw aw-' + metal + '" aria-hidden="true"><span class="aw-rays"></span><span class="aw-icon">' + icon + '</span>' + s + '</div>';
}
function closeCel() { const el = $("#cel"); if (el) el.remove(); if (CEL.length) setTimeout(showCel, 250); else navSync(); }

/* ---- instant XP estimate (the server's number is authoritative) ---- */
function xpPop(n) {
  if (!(n > 0) || !API) return;
  const el = document.createElement("div");
  el.className = "xppop"; el.setAttribute("aria-live", "polite");
  el.textContent = "+" + n + " XP";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
function quizAttempt(set) {
  let A = lsGet(K_ATT, {}); if (!A || typeof A !== "object") A = {};
  const day = dkey(); Object.keys(A).forEach(k => { if (k.slice(0, 10) !== day) delete A[k]; });
  const k = day + "|" + set; A[k] = (A[k] || 0) + 1; lsSet(K_ATT, A);
  return A[k];
}

/* ---- pieces shared by the home page and the profile ---- */
function missionsCard() {
  const d = GM.data;
  if (!d || !Array.isArray(d.missions)) return "";
  const done = d.missions.filter(m => m.done).length;
  let h = '<section class="gcard mis"><div class="gc-head"><h3>' + L("Миссии дня") + '</h3><span class="gc-tag' + (done === 3 ? " ok" : "") + '">' + done + '/3</span></div><ul>';
  d.missions.forEach(m => {
    const ui = MIS_UI[m.id] || ["•", m.id, ""], pct = Math.round(Math.min(m.have, m.need) * 100 / m.need);
    h += '<li class="' + (m.done ? "done" : "") + '" data-fxs="mis.' + m.id + '" data-v="' + (m.done ? 1 : 0) + '" data-fxb="1"><span class="mi-ic" aria-hidden="true">' + (m.done ? "✓" : ui[0]) + '</span><span class="mi-tx"><span>' + esc(L(ui[1]).replace("{n}", m.need)) + '</span>' +
      (m.need > 1 && !m.done ? '<span class="mi-bar"><i data-fxw="' + fk("mis." + m.id) + '" style="width:' + pct + '%"></i></span><small>' + m.have + ' / ' + m.need + '</small>' : "") + '</span>' +
      (m.done ? '<span class="mi-xp ok">+' + m.xp + '</span>' : '<button type="button" class="btn btn-small mi-go" data-act="mis-go" data-v="' + ui[2] + '">+' + m.xp + ' XP</button>') + '</li>';
  });
  h += '</ul><p class="gc-foot">' + (d.allDone ? '🎉 ' + L("Все миссии выполнены! Бонус +{n} XP получен.").replace("{n}", d.allBonus) : L("Выполните все три — получите бонус +{n} XP.").replace("{n}", d.allBonus)) + ' ' + L("Новые миссии — каждый день.") + '</p></section>';
  return h;
}
function misGo(v) {
  if (v === "review") {
    if (reviewGo(true)) return;
    toast(L("Пока нечего повторять: пройдите тесты слов, и завтра здесь появятся слова для повторения."), 5000);
    v = "quiz";
  }
  if (v === "zone") S.zp = "w";                      // a mission is about words
  setTab(v === "boss" ? "quiz" : v); window.scrollTo(0, 0);
  const p = (v === "boss" || v === "quiz") && $("#v-quiz .qp"); if (p) p.scrollLeft = v === "boss" ? p.scrollWidth : 0;      // the poster of the Boss or of the test
}

/* ---- review queue: words that are due again (spaced repetition: Code.gs → SRS_DAYS, profileFor → words.due) ---- */
const RV_DONE = {};           // words reviewed in this session, until the server's queue is reloaded
const dueIds = () => ((GM.data && GM.data.words && GM.data.words.due) || []).filter(id => byId[id] && !RV_DONE[id]);
function reviewCard() {
  const w = GM.data && GM.data.words;
  if (!w || (!(w.l || []).length && !(w.m || []).length)) return "";
  const ids = dueIds(), n = Math.max(ids.length, (w.dueN || 0) - Object.keys(RV_DONE).length);
  return '<section class="gcard rv"><span class="rv-ic" aria-hidden="true">🔁</span><div class="rv-tx"><h3>' + L("Повторение слов") + '</h3><p>' +
    (ids.length ? L("Пора повторить: {n}").replace("{n}", "<b>" + words(n) + "</b>") : L("Всё повторено! Новые слова для повторения появятся завтра.")) + '</p></div>' +
    (ids.length ? '<button type="button" class="btn btn-primary btn-small" data-act="rv-go">' + L("Повторить", "review") + '</button>' : "") + '</section>';
}
/** starts a quiz with up to 20 due words; with `fallback` also words still being learned */
function reviewGo(fallback) {
  let ids = dueIds();
  if (!ids.length && fallback) ids = shuffle(((GM.data && GM.data.words && GM.data.words.l) || []).filter(id => byId[id]));
  if (!ids.length) return false;
  // the review now runs in the Vocabulary Zone: every word in a format that fits how well it is known
  if (dueIds().length && vzStart("review")) return true;
  ids = ids.slice(0, 12);
  if (vzStart("mix", ids)) return true;
  ids.forEach(id => { RV_DONE[id] = 1; });
  S.hw = null; S.boss = null; qzStart(ids, 0); setTab("quiz"); window.scrollTo(0, 0);
  return true;
}

/* ---- Unit Boss: a mixed fight (unit words + grammar/functions choices) with 3 hearts; Code.gs → playEvent "boss" ---- */
const BOSS = { N: 20, GX: 8, MIN: 15, HEARTS: 3, XP: 50 };
const BS = { lv: "" };
const BOSS_WON = {};          // wins of this session, until the server's profile is reloaded
const bossWords = (lv, un) => W.filter(it => it.e[1] === lv && Number(it.e[2]) === un && it.e[7]);
function bossGx(lv, un) {
  const out = [];
  "ABCD".split("").forEach(ch => {
    const d = gxData(lv, un + ch); if (!d) return;
    d.x.forEach((ex, ei) => {
      if (String(ex[0]).split("|")[0] !== "C") return;
      ex.slice(2).forEach((s, si) => { if (/\{[^}]*\*[^}]*\}/.test(s)) out.push({ s: s, seed: lv + un + ch + "-" + ei + "-" + si }); });
    });
  });
  return out;
}
function bossSize(lv, un) { const g = Math.min(BOSS.GX, bossGx(lv, un).length); return g + Math.min(BOSS.N - g, bossWords(lv, un).length); }
const BOSS_FACE = ["👾", "🐙", "👻", "🤖", "🦂", "🧟", "🦈", "🦖", "👹", "🐉"];      // one monster for each unit, the same at every level
const bossFace = un => BOSS_FACE[(Math.max(1, un) - 1) % BOSS_FACE.length];
const bossName = un => LANG === "en" ? "Unit " + un + " Boss" : L("Босс юнита") + " " + un;
const bossTxt = un => LANG === "en" ? "Fight the Unit " + un + " Boss" : L("Сразиться с Боссом юнита") + " " + un;
const bossBeaten = (lv, un) => !!BOSS_WON[lv + "|" + un] || ((GM.data && GM.data.stats && GM.data.stats.bosses) || []).indexOf(lv + "|" + un) >= 0;
function bossLevel() {
  if (BS.lv && LV[BS.lv]) return BS.lv;
  const here = rdHere(), lv = S.lv || (here ? here.lv : ""); // the student's own filter, else the level of the class
  return LV[lv] && unitsOf(lv).length ? lv : (LEVELS[0] || ALL_LEVELS[0]).k;
}
/** the sheet "Unit Bosses": whom to fight now on the big card (the unit of the class, else the first one not beaten yet), all the others under it */
function bossWho(lv) {
  const here = rdHere(), open = unitsOf(lv).filter(u => !bossBeaten(lv, u)), cls = here && here.lv === lv ? Number(here.un) : 0;
  return open.indexOf(cls) >= 0 ? cls : open.find(u => bossSize(lv, u) >= BOSS.MIN) || open[0] || 0;
}
function bossCard() {
  if (!GM.data) return "";
  const lv = bossLevel(), units = unitsOf(lv), won = units.filter(u => bossBeaten(lv, u)).length, un = bossWho(lv), size = un ? bossSize(lv, un) : 0;
  const at = u => ' data-act="boss" data-lv="' + esc(lv) + '" data-un="' + u + '"';
  return '<section class="gcard bs"><div class="gc-head"><h3>' + L("Боссы юнитов") + '</h3><span class="gc-tag' + (un ? "" : " ok") + '">' + L("Побеждено: {a} из {b}").replace("{a}", won).replace("{b}", units.length) + '</span></div>' +
    '<div class="bs-lvs" role="group" aria-label="' + L("Уровень") + '">' + LEVELS.filter(l => unitsOf(l.k).length).map(l => '<button type="button" data-act="boss-lv" data-lv="' + esc(l.k) + '" style="--c:var(' + l.c + ')" aria-pressed="' + (l.k === lv) + '">' + esc(l.n) + '</button>').join("") + '</div>' +
    (un ? '<div class="bs-now"><span class="bs-face" aria-hidden="true"><i>' + bossFace(un) + '</i></span><div><small>' + L("Следующий противник") + '</small><b>' + esc(bossName(un)) + '</b><p lang="en">' + esc(znTopic(lv, un)) + '</p></div>' +
      '<p class="bs-p"><span><span aria-hidden="true">❤️ </span>' + L("3 жизни") + '</span>' + (size >= BOSS.MIN ? '<span>' + L("{n} вопросов").replace("{n}", size) + '</span>' : "") + '<span>' + L("+{n} XP за первую победу").replace("{n}", BOSS.XP) + '</span></p>' +
      '<button type="button" class="bs-go"' + at(un) + '>' + L("В бой!") + '</button></div>'
      : '<div class="bs-now"><span class="bs-face" aria-hidden="true"><i>👑</i></span><div><b>' + L("Все Боссы уровня побеждены!") + '</b><p>' + L("С любым можно сразиться ещё раз — для тренировки.") + '</p></div></div>') +
    '<div class="bs-grid">' + units.map(u => {
      const w = bossBeaten(lv, u);
      return '<button type="button" class="bs-u' + (w ? " won" : u === un ? " now" : "") + '"' + at(u) + (bossSize(lv, u) >= BOSS.MIN ? "" : " disabled") +
        ' aria-label="' + esc(bossName(u) + (w ? " — " + L("побеждён") : "")) + '"><span aria-hidden="true">' + bossFace(u) + '</span>' + (w ? '<i aria-hidden="true">👑</i>' : "") + '<small>Unit ' + u + '</small></button>';
    }).join("") + '</div></section>';
}
function bossOpen(lv, un) {
  un = parseInt(un, 10) || 0;
  if (!LV[lv] || !un || bossSize(lv, un) < BOSS.MIN) { toast(L("Для этого юнита пока мало вопросов.")); return; }
  if (S.tab !== "quiz") BS.back = S.tab;
  S.hw = null; S.qz = null;
  S.boss = { lv: lv, un: un, phase: "intro", first: !bossBeaten(lv, un) };
  setTab("quiz"); window.scrollTo(0, 0);
}
function bossStart() {
  const b = S.boss; if (!b) return;
  const gx = shuffle(bossGx(b.lv, b.un)).slice(0, BOSS.GX), ws = shuffle(bossWords(b.lv, b.un).slice()).slice(0, BOSS.N - gx.length);
  const qs = ws.map((it, i) => ({ k: "w", id: it.e[0], dir: i % 2 ? "ru" : "en", pick: -1, opts: null }))
    .concat(gx.map(g => { const it = gxItem("C", g.s, g.seed); return { k: "g", pre: it.pre, post: it.post, opts: it.opts, right: it.right, pick: -1 }; }));
  Object.assign(b, { phase: "run", qs: shuffle(qs), i: 0, hearts: BOSS.HEARTS, score: 0, pts: 0, pod: null, t0: Date.now(), logged: false, won: false, first: !bossBeaten(b.lv, b.un) });
}
const bossOk = q => q.k === "w" ? q.opts[q.pick] === q.id : q.pick === q.right;
function bossPick(i) {
  const b = S.boss; if (!b || b.phase !== "run") return;
  const q = b.qs[b.i]; if (!q || q.pick >= 0 || b.hearts <= 0) return;
  q.pick = i;
  const ok = bossOk(q);
  tsPoints(b, q, ok);
  if (ok) { b.score++; addPoints(1); } else b.hearts--;
  haptic(ok ? "success" : "error");
  renderBoss(!ok);
  fxAnswer(ok, $("#v-quiz"));
}
function bossNext() {
  const b = S.boss; if (!b) return;
  if (b.hearts > 0 && b.i + 1 < b.qs.length) { b.i++; renderBoss(); keepTop(); }
  else { b.phase = "done"; bossFinish(); renderBoss(); window.scrollTo(0, 0); }
}
function bossFinish() {
  const b = S.boss; if (!b || b.logged) return;
  b.logged = true;
  const total = b.qs.length, done = b.qs.filter(q => q.pick >= 0), answered = done.length;
  if (!answered) return;
  b.won = answered === total && total - b.score < BOSS.HEARTS;       // same rule as the server: at most 2 mistakes
  const wq = done.filter(q => q.k === "w"), okW = wq.filter(bossOk).map(q => q.id), badW = wq.filter(q => !bossOk(q)).map(q => q.id);
  logEvent({ type: "boss", level: b.lv, unit: b.un, lesson: "", dir: "mix", total: total, answered: answered, correct: b.score,
    pct: Math.round(b.score * 100 / total), seconds: Math.round((Date.now() - b.t0) / 1000), hw: "", review: 0,
    wrong: badW.map(id => byId[id] && byId[id].e[4]).filter(Boolean), ok: okW, bad: badW });
  if (b.won) {
    if (b.first) xpPop(BOSS.XP);
    BOSS_WON[b.lv + "|" + b.un] = 1;
    confetti(true); haptic("success");
  }
}
function renderBoss(hit) {
  const el = $("#v-quiz"), b = S.boss, l = LV[b.lv] || ALL_LEVELS[0];
  const title = bossName(b.un);
  if (b.phase === "intro") {
    tsStart(el, { x: "boss-exit", sub: esc(l.n) + ' · Unit ' + b.un, face: bossFace(b.un), title: esc(title), act: "boss-go", go: L("В бой!"),
      text: '<ul class="ts-rules"><li><span aria-hidden="true">📚</span><span>' + L("{n} вопросов: слова, грамматика и функции этого юнита.").replace("{n}", bossSize(b.lv, b.un)) + '</span></li>' +
      '<li><span aria-hidden="true">❤️</span><span>' + L("3 жизни. Каждая ошибка отнимает одну, третья ошибка — бой проигран.") + '</span></li>' +
      '<li><span aria-hidden="true">🏆</span><span>' + (b.first ? L("Первая победа: +{n} XP и корона на юните.").replace("{n}", BOSS.XP) : L("Вы уже победили этого Босса. Можно сразиться ещё раз — для тренировки.")) + '</span></li></ul>' });
    return;
  }
  if (b.phase === "done") {
    const missW = b.qs.filter(q => q.pick >= 0 && q.k === "w" && !bossOk(q)).map(q => byId[q.id]).filter(Boolean);
    const missG = b.qs.filter(q => q.pick >= 0 && q.k === "g" && !bossOk(q));
    const tot = b.qs.length;
    tsDone(el, { run: b, key: "boss|" + b.lv + "|" + b.un, x: "boss-exit", title: (b.won ? "🏆 " + L("Босс побеждён!") : "💥 " + L("Босс оказался сильнее")), right: b.score, total: tot, xp: b.won && b.first ? BOSS.XP : 0, html:
      (b.won ? '<p class="ts-sub">' + (b.first ? L("Корона юнита {u} — ваша!").replace("{u}", b.un) : L("Отличная тренировка! XP за этого Босса уже получен.")) + '</p>'
        : '<p class="ts-sub">' + L("Повторите слова и грамматику юнита и попробуйте снова.") + '</p>') +
      (missW.length ? '<p class="missed-title">' + L("Слова с ошибками") + '</p><ul class="missed">' + missW.map(it => '<li><span lang="en">' + esc(it.e[4]) + '</span><span lang="' + TR + '">' + esc(it.e[7]) + '</span></li>').join("") + '</ul>' : "") +
      (missG.length ? '<p class="missed-title">' + L("Грамматика с ошибками") + '</p><ul class="missed">' + missG.map(q => '<li><span lang="en">' + esc(q.pre) + '<b>' + esc(q.opts[q.right]) + '</b>' + esc(q.post) + '</span></li>').join("") + '</ul>' : "") +
      '<div class="btnrow center"><button type="button" class="btn btn-primary" data-act="boss-again">' + L("Сразиться ещё раз") + '</button>' +
      (missW.length ? '<button type="button" class="btn btn-ghost" data-act="boss-cards">' + L("Повторить ошибки на карточках") + '</button>' : "") +
      '<button type="button" class="btn btn-ghost" data-act="boss-exit">' + L("Готово") + '</button></div>' });
    return;
  }
  const q = b.qs[b.i], n = b.qs.length, done = q.pick >= 0;
  const hp = Math.round((n - b.score) * 100 / n);
  const ok = done && bossOk(q), ms = ok ? TS_STAY.ok : TS_STAY.bad, shake = hit ? "boss-shake" : "";
  const extra = '<div class="boss-bar"><span aria-hidden="true">' + bossFace(b.un) + '</span><span class="boss-hp" role="progressbar" aria-label="' + L("Здоровье Босса") + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + hp + '"><i style="width:' + hp + '%"></i></span>' +
    '<span class="boss-hearts" role="img" aria-label="' + L("Жизни:") + ' ' + b.hearts + '">' + Array.from({ length: BOSS.HEARTS }, (_, k) => '<span' + (k < b.hearts ? "" : ' class="lost"') + '>❤️</span>').join("") + '</span></div>';
  const head = ok ? L("Верно!") : b.hearts > 0 ? L("Ошибка! Осталось жизней: {n}").replace("{n}", b.hearts) : L("Жизни закончились!");
  let card, body, bar = "";
  if (q.k === "w") {
    const it = byId[q.id]; if (!it) { b.qs.splice(b.i, 1); if (b.i >= b.qs.length) b.phase = "done"; renderBoss(); return; }
    if (!q.opts) q.opts = qzOpts(it, q.dir);
    const e = it.e;
    card = tsCard(q.dir === "en" ? L("Выберите перевод на русский:") : L("Выберите английский вариант:"), q.dir === "en" ? '<p class="qz-word" lang="en">' + esc(e[4]) + '</p>' + sayBtn(e[0], "btn btn-round") : '<p class="qz-word qz-uz" lang="' + TR + '">' + esc(e[7]) + '</p>', shake);
    body = qzTiles(q, q.dir, done, "boss-pick");
    if (done) bar = qzBar(q, ok ? "ok" : "bad", ms, "boss-next", head);
  } else {
    card = tsCard(L("Выберите правильный вариант:"), '<p class="boss-q" lang="en">' + esc(q.pre) + '<span class="bq-gap">' + (done ? esc(q.opts[q.right]) : "") + '</span>' + esc(q.post) + '</p>', shake);
    body = tsOpts(q.opts) + q.opts.map((o, i) => '<button type="button" class="opt' + (done ? (i === q.right ? " correct" : i === q.pick ? " wrong" : " dim") : "") + '" data-act="boss-pick" data-i="' + i + '"' + (done ? " disabled" : "") + '>' + tsKey(i) + '<span lang="en">' + esc(o) + '</span></button>').join("") + '</div>';
    if (done) bar = tsBar({ kind: ok ? "ok" : "bad", ms: ms, act: "boss-next", got: q.won, head: head, body: '<p class="ts-a" lang="en">' + esc(q.pre) + '<b>' + esc(q.opts[q.right]) + '</b>' + esc(q.post) + '</p>' });
  }
  el.innerHTML = tsPage({ card: card, body: body, extra: extra, bar: bar, top: tsTop({ x: "boss-quit", xl: L("Сдаться"), pct: Math.round((b.i + (done ? 1 : 0)) * 100 / n), n: b.i + 1, of: n, pts: b.pts || 0 }) });
  tsAfter(el, { run: b, q: q, done: done, ms: ms, next: bossNext });
}
function bossExit() {
  S.boss = null;
  const t = BS.back && BS.back !== "quiz" ? BS.back : "quiz";
  BS.back = "";
  setTab(t); window.scrollTo(0, 0);
}
/** header button: avatar in a ring (XP on the way to the next game level) with the level hexagon, name, group → profile */
function renderLvl() {
  const b = $("#h-lvl"); if (!b) return;
  if (!API) { b.disabled = true; b.innerHTML = '<span class="hd-who"><b>' + esc(SET.title) + '</b><small>' + esc(SET.sub) + '</small></span>'; return; }
  const d = GM.data, name = P.name || L("Ученик"), R = 2 * Math.PI * 21;
  const pct = !d ? 0 : d.lvTo ? Math.max(0.03, Math.min(1, (d.xp - d.lvFrom) / Math.max(1, d.lvTo - d.lvFrom))) : 1;
  b.innerHTML = '<span class="hd-ava"><svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle class="hd-ring" cx="23" cy="23" r="21"/>' +
    (d ? '<circle class="hd-ring v" cx="23" cy="23" r="21" stroke-dasharray="' + R.toFixed(1) + '" stroke-dashoffset="' + (R * (1 - pct)).toFixed(1) + '" transform="rotate(-90 23 23)"/>' : "") + '</svg>' +
    avatarHtml(name) + (d ? lvBadge(d.level, "", "lv.hdr") : "") + '</span><span class="hd-who"><b>' + esc(name) + '</b><small>' + esc(P.group || SET.sub) + '</small></span>';
  b.setAttribute("aria-label", L("Мой профиль") + ": " + name + (d ? ", " + L("уровень") + " " + d.level + ", " + d.xp + " XP" : ""));
}
/** the sheet "Your English": learned words on the way to the next goal, the accuracy and the levels as rings. Real knowledge, no XP. */
const EN_GOALS = [10, 50, 100, 200, 300, 500, 1000, 1500, 2000, 3000, 4000];
function enRing(k, r, w, col, inner) {
  const c = 2 * Math.PI * r, z = 2 * r + w, at = z / 2;
  return '<span class="en-r" style="width:' + z + 'px;height:' + z + 'px;--c:var(' + col + ');--l:' + c.toFixed(1) + '"><svg viewBox="0 0 ' + z + ' ' + z + '" stroke-width="' + w + '" aria-hidden="true"><circle cx="' + at + '" cy="' + at + '" r="' + r + '"/>' +
    (k ? '<circle class="v" cx="' + at + '" cy="' + at + '" r="' + r + '" transform="rotate(-90 ' + at + ' ' + at + ')" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.min(1, Math.max(.03, k)))).toFixed(1) + '"/>' : "") + '</svg><b>' + inner + '</b></span>';
}
function engCard() {
  const d = GM.data, s = d.stats || {}, wm = (d.words && d.words.m) || [], wl = (d.words && d.words.l) || [], n = wm.length, goal = EN_GOALS.find(x => x > n), A = Math.PI * 100, k = goal ? n / goal : 1, cnt = levelCounts(), ml = {};
  wm.forEach(id => { const it = byId[id]; if (it && it.e[2]) ml[it.e[1]] = (ml[it.e[1]] || 0) + 1; });      // a Curious word is in no unit: it is no part of the course
  const arc = 'd="M20 120A100 100 0 0 1 220 120"', skill = (v, name, a, col, unit) => { const p = a && a[1] ? Math.round(a[2] * 100 / a[1]) : null;
    return '<button type="button" data-act="mis-go" data-v="' + v + '">' + enRing((p || 0) / 100, 36, 9, col, p == null ? "—" : p + "%") + '<strong>' + name + '</strong><small>' + (a && a[0] ? a[0] + " " + unit : L("ещё не начато")) + '</small></button>'; };
  return '<section class="gcard en"><div class="gc-head"><h3>' + L("Ваш английский") + '</h3></div><p class="gc-note">' + L("Это ваши настоящие знания, а не игровые очки.") + '</p>' +
    '<div class="en-g" style="--l:' + A.toFixed(1) + '"><svg viewBox="0 0 240 134" aria-hidden="true"><path ' + arc + '/>' + (n ? '<path class="v" ' + arc + ' stroke-dasharray="' + A.toFixed(1) + '" stroke-dashoffset="' + (A * (1 - Math.max(.02, k))).toFixed(1) + '"/>' : "") + '</svg>' +
    '<div><b data-fxn="' + fk("wm") + '" data-v="' + n + '">' + nf(n) + '</b><span>' + L("слов выучено") + '</span></div>' + (goal ? '<p>' + L("Следующая цель: {n} слов").replace("{n}", nf(goal)) + '</p>' : "") +
    '<p class="en-p"><span>' + L("слов в процессе") + ': ' + nf(wl.length) + '</span><span>' + L("юнитов сдано") + ': ' + (s.units || []).length + '</span></p></div>' +
    '<h4>' + L("Точность") + '</h4><div class="en-3">' + skill("quiz", L("Тесты слов"), s.quiz, "--lapis", L("тестов")) + skill("gram", secName("gram"), s.gram, "--info", L("упражн.")) + skill("func", secName("func"), s.func, "--violet", L("упражн.")) + '</div>' +
    '<h4>' + L("Курс по уровням (выучено слов)") + '</h4><div class="en-5">' + LEVELS.map(l => { const have = ml[l.k] || 0, all = cnt[l.k] || 1; return '<div>' + enRing(have / all, 22, 6, l.c, esc(l.n)) + '<small><b>' + nf(have) + '</b> / ' + nf(all) + '</small></div>'; }).join("") + '</div>' +
    '<p class="gc-foot">' + L(ACH_HOW.mastered) + '</p></section>';
}
/** the badges in series, one metric each: [metric, name], in the order of the sheet */
const achSer = () => [["streak", L("Дни подряд")], ["mastered", L("Выучено слов")], ["units", L("Сдано юнитов")], ["gram", secName("gram")], ["perfect", L("Тесты без ошибок")], ["bosses", L("Боссы юнитов")], ["missions", L("Миссии дня")], ["homework", L("Домашние задания")],
  ["deep", L("Освоено слов")], ["func", secName("func")], ["gstar", L("Темы на ★★★")], ["gfix", L("Исправленные ошибки")], ["level", L("Игровой уровень")], ["prizes", L("Медали недели")], ["ny27", L("Новогодний марафон")]];
const achOf = metric => Object.keys(ACH_UI).filter(id => ACH_RULE[id][0] === metric && achShown(id));
/** the sheet "Achievements": the closest badge on the orange card, then one big medal for each series; the ring shows the way to its next badge */
function achCard(near, n, all) {
  const got = GM.data.ach || {}, m = GM.data.metrics || {}, SER = achSer(), R = 38, C = 2 * Math.PI * R, cnt = (a, b) => L("Значки: {a} из {b}").replace("{a}", a).replace("{b}", b);
  let h = '<section class="gcard ac"><div class="gc-head"><h3>' + L("Достижения") + '</h3><span class="gc-tag">' + cnt(n, all) + '</span></div><p class="ac-h">' + L("В каждой медали — несколько значков. Нажмите на медаль, чтобы их увидеть.") + '</p>';
  if (near) {
    const r = ACH_RULE[near], have = Math.min(r[1], m[r[0]] || 0);
    h += '<button type="button" class="ac-n" data-act="ach" data-id="' + near + '">' + achIcon(near, true) + '<span class="ac-t"><small>' + L("Ближе всего") + '</small><b lang="en">' + esc(ACH_UI[near][3]) + '</b><span class="mi-bar"><i data-fxw="' + fk("na." + near) + '" style="width:' + Math.max(4, Math.round(have * 100 / r[1])) + '%"></i></span>' +
      '<small>' + (SER.find(x => x[0] === r[0]) || ["", ""])[1] + ': ' + nf(have) + ' / ' + nf(r[1]) + (r[2] ? ' · <span class="nw">+' + r[2] + ' XP</span>' : "") + '</small></span></button>';
  }
  return h + '<div class="ac-g">' + SER.map(x => {
    const ids = achOf(x[0]), mine = ids.filter(id => got[id]), next = ids.find(id => !got[id]), need = next && ACH_RULE[next][1], have = next ? Math.min(need, m[x[0]] || 0) : 0, k = next ? have / need : 1, show = mine[mine.length - 1] || ids[0];
    return !ids.length ? "" : '<button type="button" class="ac-m' + (next ? "" : " done") + '" data-act="ach" data-id="' + show + '" data-fxs="ach.' + x[0] + '" data-v="' + mine.length + '" data-fxb="1"><span class="ac-r"><svg viewBox="0 0 86 86" aria-hidden="true"><circle cx="43" cy="43" r="' + R + '"/>' +
      (k ? '<circle class="v" cx="43" cy="43" r="' + R + '" transform="rotate(-90 43 43)" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - k)).toFixed(1) + '"/>' : "") + '</svg>' + achIcon(show, !!got[show]) + '</span><b>' + x[1] + '</b><small>' + (next ? '<b>' + nf(have) + '</b> / ' + nf(need) : '✓ ' + L("всё собрано")) + '</small>' +
      '<span class="ac-s" aria-hidden="true">' + ids.map(id => '<i' + (got[id] ? ' class="t' + ACH_UI[id][1] + '"' : "") + '></i>').join("") + '</span><small class="ac-c">' + cnt(mine.length, ids.length) + '</small></button>';
  }).join("") + '</div></section>';
}
function achIcon(id, got, cls) {
  const a = ACH_UI[id];
  return '<span class="ach t' + a[1] + (got ? "" : " locked") + (cls ? " " + cls : "") + '" aria-hidden="true"><span>' + a[2] + '</span></span>';
}

/* ---- profile page ---- */
function openMe() {
  if (S.from) rdRet();                         // from a lesson's words or grammar: back to that lesson afterwards
  if (S.tab !== "me") GM.back = S.tab;
  setTab("me"); window.scrollTo(0, 0);
}
function renderMe() {
  const el = $("#v-me"); if (!el) return;
  const d = GM.data, name = P.name || L("Ученик");
  let h = '<div class="me-top"><button type="button" class="btn btn-ghost btn-small" data-act="me-back">‹ ' + L("Назад") + '</button><button type="button" class="btn btn-ghost btn-small" data-act="prof">' + L("Изменить имя") + '</button></div>';
  if (!d) {
    el.innerHTML = h + (GM.err ? emptyBlock(L("Нет связи"), GM.err, '<button type="button" class="btn btn-primary" data-act="me-reload">' + L("Повторить") + '</button>') : '<p class="hint center">' + L("Загружаем профиль…") + '</p>');
    if (!GM.loading && !GM.err) loadGame(true);
    return;
  }
  const t = tierOf(d.level), r = d.rank || {}, st = d.streak || {};
  // hero: identity + game progress
  h += '<section class="me-hero" style="--tc:' + t[1] + '">' + avatarHtml(name, "lg") + '<div class="mh-id"><h2>' + esc(name) + '</h2>' + (d.group || P.group ? '<p>' + esc(d.group || P.group) + '</p>' : "") + '</div>' +
    '<div class="mh-lv">' + lvBadge(d.level, "lg", "lv.hero") + '<div><p class="mh-tier">' + esc(t[0]) + '</p><p class="mh-lvl">' + L("Игровой уровень") + ' ' + d.level + ' / ' + (d.maxLevel || 30) + '</p></div></div>' + xpBar(d, true) +
    '<div class="mh-stats">' +
    '<div><b>🔥 <span data-fxn="' + fk("streak") + '" data-v="' + (st.now || 0) + '">' + (st.now || 0) + '</span></b><small>' + L("серия, дней") + '</small></div>' +
    '<div><b>' + (r.week ? "#" + r.week : "—") + '</b><small>' + L("место за неделю") + '</small></div>' +
    '<div><b data-fxn="' + fk("week") + '" data-v="' + (d.week || 0) + '">' + nf(d.week || 0) + '</b><small>' + L("XP за неделю") + '</small></div></div></section>';
  // the page itself is short: every section below is a tile or a row, its full text stands in a sheet (ME.html)
  const top = h, tiles = {}, tileOf = (k, cls, inner) => '<button type="button" class="me-t' + cls + '" data-act="me-open" data-me="' + k + '" aria-haspopup="dialog">' + inner + '</button>', H = ME.html = {}, num = (n, sub) => '<span class="me-n">' + n + '</span><small>' + sub + '</small>';
  H.mis = missionsCard(); H.boss = bossCard(); h = "";
  { const lv = bossLevel(), un = unitsOf(lv); tiles.boss = tileOf("boss", "", '<span class="me-h">' + L("Боссы юнитов") + '</span>' + num(un.filter(u => bossBeaten(lv, u)).length + ' <i>/ ' + un.length + '</i>', esc(LV[lv] ? LV[lv].n : lv))); }
  // this week
  const max = Math.max(10, ...(d.last7 || []).map(x => x[1]));
  h += '<section class="gcard"><div class="gc-head"><h3>' + L("Последние 7 дней") + '</h3><span class="gc-tag">' + L("сегодня") + ' +' + ((d.today && d.today.xp) || 0) + ' XP</span></div><div class="wk">' +
    (d.last7 || []).map((x, i) => {
      const dt = new Date(x[0] + "T12:00:00"), wd = L(WEEKDAYS[(dt.getDay() + 6) % 7]);
      return '<div class="wk-d' + (i === 6 ? " now" : "") + '"><span class="wk-v">' + (x[1] || "") + '</span><span class="wk-b"><i data-fxh="' + fk("wk" + i) + '" style="height:' + Math.round(x[1] * 100 / max) + '%"></i></span><small>' + wd + '</small></div>';
    }).join("") + '</div>' +
    '<p class="gc-sub">' + L("Активность за 4 недели") + '</p><div class="heat" aria-label="' + L("Активность за 4 недели") + '">' + (d.act28 || []).map(a => '<i class="' + (a ? "on" : "") + '"></i>').join("") + '</div>' +
    '<p class="gc-foot">' + L("Дней с занятиями за 4 недели:") + ' <b>' + (d.act28 || []).filter(Boolean).length + '</b> / 28</p></section>';
  H.week = h; h = "";
  tiles.week = tileOf("week", "", '<span class="me-h">' + L("Последние 7 дней") + '</span><span class="me-bars" aria-hidden="true">' + (d.last7 || []).map(x => '<i style="height:' + Math.round(x[1] * 100 / max) + '%"></i>').join("") + '</span><small>' + nf((d.last7 || []).reduce((n, x) => n + x[1], 0)) + ' XP</small>');
  // achievements
  const got = d.ach || {}, ids = Object.keys(ACH_UI).filter(achShown), n = ids.filter(id => got[id]).length, m = d.metrics || {};
  const prog = id => { const rule = ACH_RULE[id]; return Math.min(rule[1], m[rule[0]] || 0) / rule[1]; };
  const mine = ids.filter(id => got[id]).sort((a, b) => String(got[b]).localeCompare(String(got[a])));
  // the 3 locked badges closest to being unlocked (competition badges are excluded: they depend on others)
  const next = ids.filter(id => !got[id] && ACH_UI[id][0] !== "comp").sort((a, b) => prog(b) - prog(a)).slice(0, 3);
  H.ach = achCard(next[0], n, ids.length);
  { const n1 = next[0], ru = n1 && ACH_RULE[n1], show = mine.slice(0, 5).concat(next).slice(0, 5);      // a new student sees the three nearest badges, still grey
    tiles.ach = tileOf("ach", " wide", '<span class="me-hr"><b>' + L("Достижения") + '</b><span class="gc-tag">' + n + ' / ' + ids.length + '</span></span><span class="me-b">' + show.map(id => achIcon(id, !!got[id])).join("") + '</span>' +
      (n1 ? '<small>' + L("Ближайшие цели") + ': <b lang="en">' + esc(ACH_UI[n1][3]) + '</b> · ' + nf(Math.min(ru[1], m[ru[0]] || 0)) + ' / ' + nf(ru[1]) + '</small>' : "")); }
  // learning progress (real English, separate from XP)
  const s = d.stats || {}, wm = (d.words && d.words.m) || [];
  const acc = a => a && a[1] ? Math.round(a[2] * 100 / a[1]) : null;
  H.eng = engCard(); h = "";
  tiles.eng = tileOf("eng", "", '<span class="me-h">' + L("Ваш английский") + '</span>' + num(nf(wm.length), L("слов выучено")));
  // personal bests
  h += '<section class="gcard"><div class="gc-head"><h3>' + L("Личные рекорды") + '</h3></div><div class="pbs">' +
    '<div><span>🔥</span><b data-fxn="' + fk("pb1") + '" data-v="' + (st.best || 0) + '">' + (st.best || 0) + '</b><small>' + L("лучшая серия, дней") + '</small></div>' +
    '<div><span>⚡</span><b data-fxn="' + fk("pb2") + '" data-v="' + (s.bestDay || 0) + '">' + nf(s.bestDay || 0) + '</b><small>' + L("XP за лучший день") + '</small></div>' +
    '<div><span>🎯</span><b data-fxn="' + fk("pb3") + '" data-v="' + (s.perfect || 0) + '">' + (s.perfect || 0) + '</b><small>' + L("тестов без ошибок") + '</small></div>' +
    '<div><span>⏱</span><b data-fxn="' + fk("pb4") + '" data-v="' + Math.round(s.min || 0) + '">' + nf(s.min || 0) + '</b><small>' + L("минут занятий") + '</small></div></div></section>';
  H.best = h; h = "";
  tiles.best = tileOf("best", "", '<span class="me-h">' + L("Личные рекорды") + '</span>' + num('🔥 ' + (st.best || 0), L("лучшая серия, дней")));
  // what to work on
  const skills = [["quiz", L("тесты слов")], ["gram", SEC.gram], ["func", SEC.func]].filter(x => s[x[0]] && s[x[0]][1] >= 10).sort((a, b) => acc(s[a[0]]) - acc(s[b[0]]));
  const wrong = (d.wrong || []).filter(w => w[0]);
  h += '<section class="gcard"><div class="gc-head"><h3>' + L("Над чем поработать") + '</h3></div>';
  if (!skills.length && !wrong.length) h += '<p class="gc-note">' + L("Пройдите несколько тестов и упражнений — здесь появятся советы.") + '</p>';
  if (skills.length) {
    const w = skills[0];
    h += '<p class="gc-note">' + (acc(s[w[0]]) >= 85 ? L("Отлично! Точность везде выше 85%. Попробуйте новый юнит или уровень.") : L("Самая низкая точность: {s} ({p}%). Уделите этому больше времени.").replace("{s}", w[1]).replace("{p}", acc(s[w[0]]))) + '</p>';
  }
  if (wrong.length) {
    h += '<p class="gc-sub">' + L("Частые ошибки за 30 дней") + '</p><div class="wchips">' + wrong.map(w => '<span lang="en">' + esc(w[0]) + (w[1] > 1 ? ' <small>×' + w[1] + '</small>' : "") + '</span>').join("") + '</div>' +
      '<div class="btnrow"><button type="button" class="btn btn-primary btn-small" data-act="me-mistakes">' + L("Повторить эти слова на карточках") + '</button></div>';
  }
  h += '</section>';
  H.work = h; h = "";
  // recent activity
  const TY = { quiz: L("Тест слов"), grammar: SEC.gram, gpractice: L("Практика грамматики"), function: SEC.func, cards: L("Карточки"), boss: L("Босс юнита"), practice: L("Практика слов"), reading: SEC.read };
  if ((d.recent || []).length) {
    h += '<section class="gcard"><div class="gc-head"><h3>' + L("Последняя активность") + '</h3></div><ul class="rec">' + d.recent.slice(0, 8).map(x => {
      const sy = x[1] === "reading" && rsGet(x[2], parseInt(x[3], 10)) || cuBy(x[3]);      // a story or an article: its title instead of the code "5R" or "Curious 1"
      return '<li><span class="rec-t"><b>' + esc(TY[x[1]] || x[1]) + '</b> <small>' + esc([x[2], sy ? sy.t : x[3]].filter(Boolean).join(" · ")) + '</small><small>' + (x[0] ? fmtDate(x[0]) : "") + '</small></span><span class="rec-s">' +
        (x[1] === "cards" ? x[5] + " " + L("карт.") : x[4] + "/" + x[5]) + '</span><span class="rec-x' + (x[6] ? "" : " zero") + '">+' + (x[6] || 0) + ' XP</span></li>';
    }).join("") + '</ul></section>';
  }
  H.rec = h; H.look = themeMeCard(); H.xp = xpCard();
  const row = (k, name, tag) => H[k] ? '<button type="button" class="me-row" data-act="me-open" data-me="' + k + '" aria-haspopup="dialog">' + name + (tag ? ' <span class="gc-tag">' + tag + '</span>' : "") + '</button>' : "";
  el.innerHTML = top + meToday() + '<section class="me-grid">' + tiles.ach + tiles.eng + tiles.week + tiles.boss + tiles.best + '</section>' +
    '<section class="me-list">' + row("work", L("Над чем поработать"), wrong.length) + row("rec", L("Последняя активность")) + row("look", L("Оформление")) + row("xp", L("Как получить XP")) + '</section>' +
    '<div class="btnrow center"><button type="button" class="btn btn-ghost btn-small" data-act="me-reload">' + L("Обновить") + '</button></div>';
  if (ME.open) meFill();                       // drawn again under an open sheet
  fxEnter(el, "me.enter");
}
/** the missions as three rings, the words to repeat as one button */
function meToday() {
  const d = GM.data, ms = Array.isArray(d.missions) ? d.missions : [];
  if (!ms.length) return reviewCard();
  const COL = ["--lapis", "--info", "--violet"], C = 2 * Math.PI * 33, w = d.words || {}, due = dueIds(), n = Math.max(due.length, (w.dueN || 0) - Object.keys(RV_DONE).length), done = ms.filter(m => m.done).length;
  return '<section class="me-day"><button type="button" class="me-hr" data-act="me-open" data-me="mis" aria-haspopup="dialog"><b>' + L("Миссии дня") + '</b><span class="gc-tag' + (done === ms.length ? " ok" : "") + '">' + done + '/' + ms.length + '</span></button><div class="me-rings">' + ms.map((m, i) => {
    const ui = MIS_UI[m.id] || ["•", m.id, ""], k = m.done ? 1 : Math.min(1, m.have / m.need), name = L(ui[1]).replace("{n}", m.need);
    return '<button type="button" class="me-m' + (m.done ? " done" : "") + '" ' + (m.done ? 'data-act="me-open" data-me="mis"' : 'data-act="mis-go" data-v="' + ui[2] + '"') + ' aria-label="' + esc(name + ": " + Math.min(m.have, m.need) + " / " + m.need) + '" title="' + esc(name) + '">' +
      '<span class="me-ring" style="--c:var(' + (m.done ? "--turq" : COL[i % 3]) + ')"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33"/>' + (k ? '<circle class="v" cx="38" cy="38" r="33" transform="rotate(-90 38 38)" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - k)).toFixed(1) + '"/>' : "") + '</svg>' + (m.done ? "✓" : ui[0]) + '</span>' +
      '<b>' + Math.min(m.have, m.need) + ' / ' + m.need + '</b><small>+' + m.xp + ' XP</small></button>';
  }).join("") + '</div>' + (due.length ? '<button type="button" class="btn btn-primary" data-act="rv-go">' + L("Пора повторить: {n}").replace("{n}", words(n)) + '</button>' : (w.l || []).length || (w.m || []).length ? '<p class="gc-foot">' + L("Всё повторено! Новые слова для повторения появятся завтра.") + '</p>' : "") + '</section>';
}

/* ---------- the sheet of the profile: the full text of a tile ---------- */
const ME = { html: {}, open: "", from: "", out: false, y: null, dy: 0 };
/** the sheets of the profile, of the rating, of the cards, of the home page, of Practice and of the dictionary */
const meText = k => ME.html[k] || RK.html[k] || FC.html[k] || TD.html[k] || VC.html[k] || DC.html[k];
function meFill() {
  const b = $(".me-body"), y = b.scrollTop, way = b.querySelector(".xr") && (b.querySelector(".xr [open]") || { dataset: {} }).dataset.k;
  if (!meText(ME.open)) { closeDlg("#dlg-me"); return; }
  b.innerHTML = meText(ME.open); b.scrollTop = y;
  if (way !== null) b.querySelectorAll(".xr details").forEach(e => { e.open = e.dataset.k === way; });      // fresh data: the open row stays open
}
/** `from`: what gets the focus back, when it is not the button of k */
function meOpen(k, from) {
  const d = $("#dlg-me"); if (d.open || !meText(k)) return;
  ME.open = k; ME.from = "#v-" + S.tab + " " + (from || '[data-me="' + k + '"]'); ME.out = false; ME.y = null; d.style.transform = ""; $(".me-body").innerHTML = ""; $(".me-body").classList.remove("fx-in"); meFill();
  d.setAttribute("aria-label", ($(".me-body h3") || {}).textContent || L("Мой профиль"));
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  $(".me-body").scrollTop = 0; d.focus({ preventScroll: true }); rsSwipes(false); navSync();
  if (k === "ach" || k === "eng") fxEnter($(".me-body"), "me." + k);      // the rings are drawn, once per visit
}
function meClose() {
  const d = $("#dlg-me"); if (!d.open || ME.out) return;
  ME.out = true; shOut("#dlg-me");
}
function meClosed() {
  if ($("#dlg-me").open) return;
  const b = $(ME.from), here = ME.from.indexOf("#v-" + S.tab + " ") === 0; ME.open = ""; ME.out = false; $("#dlg-me").style.transform = ""; $(".me-body").innerHTML = ""; rsSwipes(true); navSync();
  if (b && here) b.focus({ preventScroll: true });
}
document.addEventListener("close", ev => { if (ev.target && ev.target.id === "dlg-me") meClosed(); }, true);
document.addEventListener("click", ev => {      // a tap beside the sheet
  const d = ev.target; if (!d || d.id !== "dlg-me" || !ev.detail) return;
  if (ev.clientY < d.getBoundingClientRect().top) meClose();
});
document.addEventListener("pointerdown", ev => { const th = ev.target.closest("#dlg-theme .wd-bar"); if (!ev.button && (th || (ME.open && !ME.out && ev.target.closest("#dlg-me .wd-bar,#dlg-me .gc-head,#dlg-me .rn-who")))) { ME.d = th ? "#dlg-theme" : "#dlg-me"; ME.y = ev.clientY; ME.dy = 0; ME.id = ev.pointerId; } });
document.addEventListener("pointermove", ev => { if (ME.y === null || ev.pointerId !== ME.id) return; ME.dy = Math.max(0, ev.clientY - ME.y); $(ME.d).style.transform = "translateY(" + ME.dy + "px)"; });
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, ev => {
  if (ME.y === null || ev.pointerId !== ME.id) return;
  ME.y = null; const d = $(ME.d);
  if (t === "pointerup" && ME.dy > Math.min(120, d.offsetHeight * .3)) { if (ME.d === "#dlg-me") meClose(); else shOut(ME.d); return; }
  const from = d.style.transform; d.style.transform = "";
  if (ME.dy && motionOK() && d.animate) d.animate([{ transform: from }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
}));
/** "How to get XP", one sheet for the rating and the profile: eight ways, a tap opens the rules of one. The numbers are the rules of Code.gs (XP).
    [key, colour of the tile, name, XP, for what, rules, where the button leads (misGo), icon] */
const xpWays = () => [
  ["boss", 0, L("Босс юнита"), 50, L("за юнит"), [L("За первую победу"), L("Не больше 2 ошибок")], "boss", '<path d="M4 18h16M4 15L3 7l5 4 4-7 4 7 5-4-1 8z"/>'],
  ["test", 1, L("Тест слов"), 25, L("за юнит"), [L("Тест всего юнита на 80%, от 20 вопросов"), L("+1 за верный ответ, один тест до 3 раз в день"), L("+5 без ошибок, от 10 вопросов")], "quiz", ZN_IC.quiz],
  ["hw", 0, L("Домашнее задание"), 15, L("за задание"), [L("Выполните задание учителя")], "tasks", '<path d="M4 11l8-7 8 7v9H4z"/><path d="M9 14l2.2 2.2L15.5 12"/>'],
  ["read", 3, secName("read"), 10, L("за текст"), [L("Впервые 4 верных ответа из 5"), L("+2 за каждый новый верный ответ")], "read", '<path d="M12 7c-2-1.7-5-2.2-9-2v13c4-.2 7 .3 9 2 2-1.7 5-2.2 9-2V5c-4-.2-7 .3-9 2zM12 7v13"/>'],
  ["mis", 2, L("Миссии дня"), 45, L("максимум в день"), [L("+10 за каждую миссию"), L("+15, если выполнены все три")], "tasks", '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>'],
  ["prac", 1, L("Практика слов"), 60, L("максимум в день"), [L("+1 за слово, +2, если вы сами его написали или собрали"), L("Сверх этого: +10 за умное повторение от 10 слов, +2 за выученное слово, +3 за освоенное")], "zone", ZN_IC.gram],
  ["gram", 3, secName("gram"), 30, L("максимум в день"), [L("+1 за верный ответ, +2 за исправленную ошибку"), L("Сверх этого: Lesson Check и Functions, +2 за каждый новый верный ответ и +10 за первые 80%")], "gram", '<path d="M3 18L7.5 6 12 18M4.8 13.5h5.4M15 9h6M15 13h6M15 17h4"/>'],
  ["cards", 2, L("Карточки"), 10, L("максимум в день"), [L("+1 за каждые 10 карточек")], "flash", ZN_IC.flash]
];
const xpCard = () => '<section class="gcard xr"><div class="gc-head"><h3>' + L("Как получить XP") + '</h3></div>' +
  xpWays().map((w, i) => '<details name="xr" data-k="' + w[0] + '"' + (i ? "" : " open") + '><summary><i style="--t:var(--ts-' + w[1] + ')" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + w[7] + '</svg></i><b>' + w[2] + '</b><strong>+' + w[3] + '<small>' + w[4] + '</small></strong></summary>' +
    '<div class="xr-d"><ul>' + w[5].map(x => '<li>' + x + '</li>').join("") + '</ul><button type="button" class="btn btn-primary btn-small" data-act="mis-go" data-tab="' + (w[6] === "boss" ? "quiz" : w[6]) + '" data-v="' + w[6] + '">' + L("Начать") + '</button></div></details>').join("") +
  '<p class="gc-note">' + L("Достижения тоже дают XP.") + ' ' + L("Игровой уровень показывает вашу активность. Уровень английского (A1, B1…) — это отдельно.") + '</p></section>';
/** a row opened at the lower end of the sheet comes into sight */
document.addEventListener("toggle", e => { if (e.target.open && e.target.closest(".xr")) e.target.scrollIntoView({ block: "nearest", behavior: motionOK() ? "smooth" : "auto" }); }, true);
/** `from`: the badge that was tapped. It flies from its place to the middle and turns once. */
function achFly(from) {
  const t = $("#dlg-ach .ach.xl"); if (!from || !t || !t.animate || !motionOK()) return;
  const r = from.getBoundingClientRect(), q = t.getBoundingClientRect(), x = r.left + r.width / 2 - q.left - q.width / 2, y = r.top + r.height / 2 - q.top - q.height / 2;
  t.animate([{ transform: "perspective(600px) translate(" + x + "px," + y + "px) scale(" + r.width / q.width + ") rotateY(0)" }, { transform: "perspective(600px) translate(0,0) scale(1.12) rotateY(330deg)", offset: .75 }, { transform: "perspective(600px) translate(0,0) scale(1) rotateY(360deg)" }], { duration: 750, easing: "cubic-bezier(.2,.7,.3,1)" });
  [...t.parentNode.children].filter(e => e !== t).forEach((e, i) => e.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 350 + i * 50, fill: "backwards" }));
}
function openAch(id, from) {
  const a = ACH_UI[id], rule = ACH_RULE[id]; if (!a || !rule) return;
  const d = GM.data || {}, got = (d.ach || {})[id], have = Math.min(rule[1], (d.metrics || {})[rule[0]] || 0);
  const dlg = $("#dlg-ach"), ser = achOf(rule[0]), mine = d.ach || {}, was = dlg.open;
  dlg.querySelector(".dlg-body").innerHTML = '<div class="achd">' + achIcon(id, !!got, "xl") + '<h2 lang="en">' + esc(a[3]) + '</h2><p class="achd-cat">' + esc(L((ACH_CAT.filter(c => c[0] === a[0])[0] || [])[1] || "")) + ' · ' + esc(L(["", "бронза", "серебро", "золото", "бриллиант"][a[1]])) + '</p>' +
    '<p>' + esc(L(ACH_HOW[rule[0]])) + '</p><p class="achd-need">' + L("Цель:") + ' <b>' + nf(rule[1]) + '</b>' + (rule[2] ? ' · ' + L("награда") + ' <b>+' + rule[2] + ' XP</b>' : "") + '</p>' +
    (got ? '<p class="task-state ok">✓ ' + L("Получено") + ' ' + esc(fmtDate(got)) + '</p>' :
      '<div class="xpbar"><i style="width:' + Math.max(3, Math.round(have * 100 / rule[1])) + '%"></i></div><p class="hint">' + L("Прогресс:") + ' ' + nf(have) + ' / ' + nf(rule[1]) + '</p>') +
    (ser.length > 1 ? '<div class="ac-x">' + ser.map(x => '<button type="button" data-act="ach" data-id="' + x + '" aria-label="' + esc(ACH_UI[x][3]) + ', ' + nf(ACH_RULE[x][1]) + '"' + (x === id ? ' aria-current="true"' : "") + '>' + achIcon(x, !!mine[x], "sm") + nf(ACH_RULE[x][1]) + '</button>').join("") + '</div>' : "") + '</div>';
  if (was) { const b = dlg.querySelector('[aria-current]'); if (b) b.focus({ preventScroll: true }); return; }      // another badge of the series, in the same window
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  achFly(from);
}

/* ---------- rating (leaderboard) ---------- */
const RK = { period: "week", scope: "all", loading: false, err: "", data: null, at: 0, html: {}, rows: [], who: null, full: false, fresh: false, up: 0, climb: false };
async function loadRating(force) {
  if (!API || RK.loading) return;
  if (!force && RK.data && Date.now() - RK.at < 60000) return;      // setTab has just drawn it
  RK.loading = true; RK.err = "";
  if (S.tab === "rank") renderRank();
  try {
    const res = await apiGet(Object.assign({ action: "rating", uid: P.uid }, RK.full ? { all: 1 } : {}));
    if (!res || !res.ok) throw new Error("bad");
    RK.data = res; RK.at = Date.now(); RK.fresh = true;
  } catch (e) { RK.err = L("Не удалось загрузить рейтинг. Проверьте интернет и попробуйте ещё раз."); }
  RK.loading = false;
  if (S.tab === "rank") renderRank();
}
/* dynamic titles: all-time top 3 (t.at), most weekly wins (t.d) + weekly medals (t.m) */
const RK_AT = ["", "👑 Чемпион", "🌟 Серебряная звезда", "🔥 Бронзовый герой"];
const RK_MD = ["🥇", "🥈", "🥉"];
/** the signs of the titles beside a name; the words stand in the sheet of the student */
const rkTitles = t => t ? (t.d ? ["💎 " + L("Алмаз")] : []).concat(t.at ? [L(RK_AT[t.at])] : []) : [];
function rkSigns(t) {
  const a = rkTitles(t);
  return a.length ? '<span class="rn-s" role="img" aria-label="' + esc(a.map(x => x.replace(/^\S+ /, "")).join(", ")) + '">' + a.map(x => x.split(" ")[0]).join("") + '</span>' : "";
}
function rkMedals(t) {
  const m = ((t && t.m) || []).map((n, i) => n ? RK_MD[i] + (n > 1 ? "×" + n : "") : "").filter(Boolean).join(" ");
  return m ? '<span class="rn-b"><span class="rk-b">' + m + '</span></span>' : "";
}
const rkFace = n => '<span class="rn-a" aria-hidden="true">' + (esc(String(n || "").trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join("").toUpperCase()) || "?") + '</span>';
/** the day in Nukus as a UTC date: the week of the rating starts there on Monday */
const rkDay = () => new Date(Date.now() + 18e6);
const rkLeft = () => 8 - (rkDay().getUTCDay() || 7);
/** Fresh numbers of the week: how many places up since the last visit? The place is kept on this phone, for this week and this student only. */
function rkSeen() {
  const d = rkDay(); d.setUTCDate(d.getUTCDate() + rkLeft() - 7);
  const wk = d.toISOString().slice(0, 10), was = lsGet("rmr-rank-v1", null), me = ((RK.data || {}).week || {}).me;
  RK.fresh = false; RK.up = me && was && was.uid === P.uid && was.wk === wk ? Math.max(0, was.rank - me.rank) : 0; RK.climb = RK.up > 0;
  if (me) lsSet("rmr-rank-v1", { uid: P.uid, wk: wk, rank: me.rank });
}
/** the next place and the XP it takes; for the first: how far ahead */
function rkGoal(top, me) {
  if (!me) return '<button type="button" class="rn-goal" data-act="tab" data-tab="zone"><span>' + L("Вас пока нет в этом рейтинге — выполните тест или упражнение, чтобы получить XP!") + '</span></button>';
  const above = top.filter(r => !r.me && r.score > me.score), next = above[above.length - 1], other = top.filter(r => !r.me && r.score <= me.score)[0], lead = me.score - (other ? other.score : 0);
  const text = next || !lead ? L("До {n} места: {x} XP").replace("{n}", next ? next.rank : 1).replace("{x}", nf(next ? next.score - me.score + 1 : 1)) : L("Вы впереди на {x} XP").replace("{x}", nf(lead));
  return '<button type="button" class="rn-goal" data-act="tab" data-tab="zone"><span>' + text + '<b>#' + me.rank + '</b></span><i style="--w:' + (next ? Math.max(3, Math.min(97, Math.round(me.score * 100 / (next.score + 1)))) : 100) + '%"></i></button>';
}
function renderRank() {
  const el = $("#v-rank");
  if (!API) { el.innerHTML = ""; return; }
  if (RK.fresh) rkSeen();
  const grp = RK.data && RK.data.group;
  if (!grp && RK.scope === "group") RK.scope = "all";
  let h = '<div class="rn-head"><h2>' + L("Рейтинг") + '</h2>' + (grp ? seg("rk-scope", [["all", L("Все")], ["group", L("Моя группа")]], RK.scope) : "") + '</div><div class="rn-per">' +
    seg("rk-period", [["week", L("Неделя")], ["month", L("Месяц")], ["all", L("Всё время")]], RK.period) + '</div>';
  if (RK.loading && !RK.data) { el.innerHTML = h + '<p class="hint center">' + L("Загружаем рейтинг…") + '</p>'; return; }
  if (RK.err && !RK.data) { el.innerHTML = h + emptyBlock(L("Нет связи"), RK.err, '<button type="button" class="btn btn-primary" data-act="rk-reload">' + L("Повторить") + '</button>'); return; }
  const P0 = (RK.data && RK.data[RK.period]) || {}, grpView = RK.scope === "group", top = (grpView ? P0.g : P0.top) || [], me = grpView ? P0.gme : P0.me, week = RK.period === "week";
  const far = me && !top.some(r => r.me), rows = RK.rows = far ? top.concat([me]) : top, name = r => esc(r.name || L("Ученик"));
  if (!top.length) {
    el.innerHTML = h + emptyBlock(L("Пока здесь пусто"), RK.period === "all" ? L("Пройдите тест — и вы появитесь в рейтинге.") : L("За этот период ещё никто не получил XP. Станьте первым!"),
      '<button type="button" class="btn btn-primary" data-act="tab" data-tab="quiz">' + L("Начать тест") + '</button>');
    return;
  }
  const at = r => (r.me ? " me" : "") + '" data-act="rk-who" data-rn="' + rows.indexOf(r) + '" aria-haspopup="dialog"' + (r.me ? ' aria-current="true"' : "");
  h += '<section class="rn-pod">' + (RK.period === "all" ? "" : '<p class="rn-left">' + (week ? L("Осталось дней: {n}").replace("{n}", rkLeft()) : L("XP считаем с {d}").replace("{d}", fmtDate(rkDay().toISOString().slice(0, 8) + "01"))) + '</p>') + '<div class="rn-3">' + top.slice(0, 3).map((r, i) =>
    '<button type="button" class="rn-p p' + (i + 1) + at(r) + '><span class="rn-crown" aria-hidden="true">' + (r.rank === 1 ? "👑" : "") + '</span>' + rkFace(r.name) + '<span class="rn-nm"><b>' + name(r) + '</b>' + rkSigns(r.t) + '</span>' + rkMedals(r.t) +
    '<span class="rn-xp">' + nf(r.score) + ' XP</span><span class="rn-st">' + r.rank + '</span></button>').join("") + '</div></section>' + rkGoal(top, me);
  const row = r => '<li><button type="button" class="rn-r' + at(r) + '><span class="rn-k">' + r.rank + '</span>' + rkFace(r.name) + '<span class="rn-w"><span class="rn-n"><b>' + name(r) + '</b>' + rkSigns(r.t) + (r.me && RK.up && week && !grpView ? '<em>▲ ' + RK.up + '</em>' : "") + '</span>' + rkMedals(r.t) + '</span>' +
    '<span class="rn-x">' + nf(r.score) + ' <small>XP</small></span></button></li>';
  if (rows.length > 3) h += '<ol class="rn-l">' + top.slice(3).map(row).join("") + (far ? '<li class="rn-gap" aria-hidden="true">· · ·</li>' + row(me) : "") + '</ol>';
  if ((grpView ? P0.gn : P0.n) > top.length) h += '<button type="button" class="btn btn-ghost rn-all" data-act="rk-full"' + (RK.loading ? " disabled" : "") + '>' + (RK.loading && RK.full ? L("Загружаем рейтинг…") : L("Показать всех: {n}").replace("{n}", nf(grpView ? P0.gn : P0.n))) + '</button>';
  RK.html.rkm = '<section class="gcard xprules"><div class="gc-head"><h3>' + L("Медали и титулы") + '</h3></div><ul>' +
    '<li>' + L("Недельный рейтинг начинается заново каждый понедельник, но ваш XP не пропадает — он копится в рейтинге «Всё время» и в вашем уровне.") + '</li>' +
    '<li>🥇🥈🥉 ' + L("Медаль — за 1, 2 или 3 место в рейтинге недели. Медали остаются навсегда и открывают значки «Соревнование» в профиле.") + '</li>' +
    '<li>' + RK_AT.slice(1).map(n => L(n)).join(", ") + ' — ' + L("сейчас 1, 2 и 3 место в рейтинге за всё время.") + '</li>' +
    '<li>💎 ' + L("Алмаз") + ' — ' + L("у кого больше всех побед (1 мест) за недели.") + '</li></ul></section>';
  RK.html.rkx = xpCard();
  const more = (k, t) => '<button type="button" class="me-row" data-act="me-open" data-me="' + k + '" aria-haspopup="dialog">' + t + '</button>';
  h += '<section class="me-list">' + more("rkm", L("Медали и титулы")) + more("rkx", L("Как получить XP")) + '</section><div class="btnrow center"><button type="button" class="btn btn-ghost btn-small" data-act="rk-reload">' + L("Обновить") + '</button></div>';
  el.innerHTML = h;
  fxEnter(el, "rank.enter");
  if (RK.climb && week && !grpView) { RK.climb = false; rkClimb(); }
}
/** the student's row climbs from its old place and the rows it passes make room; the page glides there first */
function rkClimb() {
  if (!motionOK()) return;
  const me = $("#v-rank .rn-r.me");
  if (!me) { setTimeout(() => { if (S.tab === "rank") fxBurst($("#v-rank .rn-p.me .rn-a")); }, 1000); return; }
  if (!me.animate) return;
  const all = [...document.querySelectorAll("#v-rank .rn-l .rn-r")], i = all.indexOf(me), n = Math.min(RK.up, all.length - 1 - i), box = me.getBoundingClientRect();
  if (box.top < 90 || box.bottom > innerHeight - 110) setTimeout(() => { if (S.tab === "rank" && me.isConnected && !document.querySelector("dialog[open]")) scrollTo({ top: me.getBoundingClientRect().top + scrollY - innerHeight * .42, behavior: "smooth" }); }, 700);
  if (n < 1) return;
  const dy = all[i + n].getBoundingClientRect().bottom - box.bottom, o = { duration: 900, delay: 1300, easing: "cubic-bezier(.3,1.25,.5,1)", fill: "backwards" };
  me.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "translateY(" + dy / 2 + "px) scale(1.03)" }, { transform: "none" }], o);
  for (let k = 1; k <= n; k++) all[i + k].animate([{ transform: "translateY(" + -box.height + "px)" }, { transform: "none" }], Object.assign({}, o, { delay: 1300 + (n - k) * Math.min(180, 500 / n), duration: 420 }));
}
/** a tap on a student: only what the rating shows to everybody, with the titles in words */
function rkWho(i) {
  const r = (RK.rows || [])[i]; if (!r) return;
  RK.who = r; FRS.msg = ""; RK.html.rkp = rkCard(r); meOpen("rkp", '[data-rn="' + i + '"]');
}
function rkFill() { RK.html.rkp = rkCard(RK.who); meFill(); }
function rkCard(r) {
  const m = (r.t && r.t.m) || [0, 0, 0], t = r.t || {};
  return '<div class="rn-who">' + rkFace(r.name) + '<div><h3>' + esc(r.name || L("Ученик")) + '</h3><p>' + esc(r.group || "") + '</p></div>' + (r.lv ? lvBadge(r.lv, "lg") : "") + '</div>' +
    '<div class="rn-md">' + RK_MD.map((x, k) => '<div' + (m[k] ? "" : ' class="no"') + '>' + x + '<b>' + m[k] + '</b></div>').join("") + '</div>' +
    (rkTitles(t).length ? '<div class="rk-titles">' + (t.d ? '<span class="rk-b rk-dia">💎 ' + L("Алмаз") + '</span>' : "") + (t.at ? '<span class="rk-b rk-at">' + L(RK_AT[t.at]) + '</span>' : "") + '</div>' : "") +
    '<p class="rn-sum"><b>#' + r.rank + '</b> · ' + nf(r.score) + ' XP</p>' + (r.me ? '<button type="button" class="btn btn-primary" data-act="me">' + L("Мой прогресс") + '</button>' : "") + frRank(r);
}
