/* Roadmap Dictionary — theme system (design tokens + palettes).
 *
 * One source of truth for every colour theme. Loaded in <head> right after the app CSS,
 * so the saved theme is applied before the first paint (no white flash).
 *
 *  - TOKENS maps short palette keys to the CSS custom properties the app uses.
 *  - BASE holds the shared semantic defaults (success / warning / error / info) per mode.
 *  - THEMES holds each theme's light + dark palette. A theme only lists what it changes.
 *  - To add a theme: add an entry to THEMES (light + dark), nothing else. The gallery,
 *    CSS, Telegram header colours and tests pick it up automatically.
 *
 * Preference: { skin, mode, t }  skin = theme id; mode = "system" | "light" | "dark";
 * t = time it was chosen (newest wins when syncing). Stored in localStorage and, inside
 * Telegram, in Telegram CloudStorage (syncs across the student's devices).
 */
(function () {
"use strict";
var TOKENS = {
  paper: "--paper", surface: "--surface", ink: "--ink", muted: "--muted", line: "--line", line2: "--line-strong",
  acc: "--lapis", onAcc: "--on-lapis", acc2: "--saffron", onAcc2: "--on-saffron", soft2: "--saffron-soft",
  ok: "--turq", onOk: "--on-turq", bad: "--danger", onBad: "--on-danger", warn: "--warn", onWarn: "--on-warn",
  info: "--info", vio: "--violet", onSt: "--on-st", h1: "--hero-1", h2: "--hero-2", h3: "--hero-3", onHero: "--on-hero", st1: "--stage-1", st2: "--stage-2", os: "--on-stage", artW: "--art-w", artG: "--art-g", artS: "--art-s",
  lv0: "--lv-a1", lv1: "--lv-a2", lv2: "--lv-a2p", lv3: "--lv-b1", lv4: "--lv-b1p", lv5: "--lv-b2", lv6: "--lv-b2p", lv7: "--lv-c", onLv: "--on-lv"
};
/* English-level colours (A1 … C) are a ramp between two colours of the theme ("lv": [from, to]).
   Classic lists its original 8 colours. Text on them must stay readable, so the ramp is adjusted to 4.5:1. */
var LV_CLASSIC = {
  light: ["#C2410C", "#B4311E", "#A12A36", "#8C2A4B", "#73305C", "#57356A", "#3E3569", "#26305A"],
  dark: ["#FF8C52", "#FF7A5E", "#F7707A", "#EC7599", "#D27EB6", "#B38BD2", "#989BE2", "#8DAAF0"]
};
var BASE = {
  light: { ok: "#15803D", onOk: "#FFFFFF", bad: "#B42318", onBad: "#FFFFFF", warn: "#B45309", onWarn: "#FFFFFF",
    info: "#2B6CB0", vio: "#7C5CC4", onSt: "#FFFFFF", onHero: "#FFFFFF" },
  dark: { ok: "#4ADE80", onOk: "#052E16", bad: "#FF8B7B", onBad: "#2A0B06", warn: "#FBBF24", onWarn: "#2B1700",
    info: "#7DB3F0", vio: "#B8A2F0", onSt: "#0B1020", onHero: "#FFFFFF" }
};
/* name: shown in the gallery (proper names, not translated). sw: 3 swatch colours for the card. */
var THEMES = {
  classic: { name: "Classic", light: {
      paper: "#F5F7FB", surface: "#FFFFFF", ink: "#15213B", muted: "#58647F", line: "#DDE4EF", line2: "#C3CEE2",
      acc: "#C9410B", onAcc: "#FFFFFF", acc2: "#E84E10", onAcc2: "#1E1602", soft2: "#FDEBE1",
      h1: "#E8590C", h2: "#C9410B", h3: "#9A2A1B", lv: LV_CLASSIC.light, onLv: "#FFFFFF" },
    dark: {
      paper: "#0E1528", surface: "#16203A", ink: "#E6ECF7", muted: "#9DAAC6", line: "#243352", line2: "#36496F",
      acc: "#FF8C52", onAcc: "#1D0C04", acc2: "#FF7A38", onAcc2: "#1E1602", soft2: "#3B1D0F",
      h1: "#D9480F", h2: "#B8320A", h3: "#7C2410", lv: LV_CLASSIC.dark, onLv: "#1A0C07" } },
  ocean: { name: "Ocean Breeze", light: {
      paper: "#F1F8FA", surface: "#FFFFFF", ink: "#0B2A3C", muted: "#4C6676", line: "#D5E6EC", line2: "#B3CEDA",
      acc: "#0E7490", onAcc: "#FFFFFF", acc2: "#14B8A6", onAcc2: "#042F2E", soft2: "#DCF4F2",
      info: "#1D4ED8", h1: "#0A8FB0", h2: "#0E7490", h3: "#164E63", lv: ["#0E7490", "#1E3A8A"] },
    dark: {
      paper: "#06171F", surface: "#0C2430", ink: "#E2F2F7", muted: "#8EB0BF", line: "#16384A", line2: "#244F69",
      acc: "#3CC8E0", onAcc: "#032029", acc2: "#2DD4BF", onAcc2: "#032925", soft2: "#0A3536",
      h1: "#0E7490", h2: "#155E75", h3: "#0F3B50", lv: ["#5EE0F0", "#93B4FF"] } },
  forest: { name: "Forest Calm", light: {
      paper: "#F4F6F0", surface: "#FFFFFF", ink: "#1D2A1F", muted: "#566858", line: "#DDE5D7", line2: "#C0CDB9",
      acc: "#3D7549", onAcc: "#FFFFFF", acc2: "#A3B04A", onAcc2: "#1F2508", soft2: "#EEF1DB",
      ok: "#0F766E", h1: "#6A8E6F", h2: "#4A7356", h3: "#2E4D39", lv: ["#5C7A12", "#1F4D3A"] },
    dark: {
      paper: "#101711", surface: "#19231A", ink: "#E4ECE0", muted: "#9CAF9E", line: "#253428", line2: "#364F3C",
      acc: "#8FCB9B", onAcc: "#0C2413", acc2: "#C6D46B", onAcc2: "#222906", soft2: "#2A3014",
      ok: "#5EEAD4", onOk: "#042F2E", h1: "#4A7356", h2: "#3A5E45", h3: "#21382A", lv: ["#C2DC72", "#7FD1B0"] } },
  sunset: { name: "Sunset Glow", light: {
      paper: "#FFF7F0", surface: "#FFFFFF", ink: "#3A1F16", muted: "#795849", line: "#F2E0D4", line2: "#E4C5B2",
      acc: "#C2381F", onAcc: "#FFFFFF", acc2: "#F59E0B", onAcc2: "#2B1700", soft2: "#FFEFD8",
      bad: "#9F1239", h1: "#EE6A43", h2: "#C9432A", h3: "#A12F27", lv: ["#C2410C", "#8A1C3F"] },
    dark: {
      paper: "#1B110E", surface: "#281A15", ink: "#F8E9E0", muted: "#C4A395", line: "#3A261F", line2: "#55382E",
      acc: "#FF9470", onAcc: "#2B0E06", acc2: "#FBBF5A", onAcc2: "#2B1700", soft2: "#3B2712",
      bad: "#FF7A9A", onBad: "#33050F", h1: "#D24A2C", h2: "#A12F27", h3: "#6A1F19", lv: ["#FFA16C", "#FF8FB0"] } },
  lavender: { name: "Lavender Dream", light: {
      paper: "#F7F5FC", surface: "#FFFFFF", ink: "#241B3A", muted: "#645A7E", line: "#E4DEF2", line2: "#CAC0E4",
      acc: "#6D46BE", onAcc: "#FFFFFF", acc2: "#C084FC", onAcc2: "#2A0A40", soft2: "#F2E8FD",
      vio: "#A21CAF", h1: "#9479D8", h2: "#7454C0", h3: "#53389A", lv: ["#8A4FC7", "#3F3A8C"] },
    dark: {
      paper: "#13101E", surface: "#1D192D", ink: "#ECE8F7", muted: "#A99FC4", line: "#2B2541", line2: "#40375D",
      acc: "#B9A2F5", onAcc: "#1C1236", acc2: "#E0A8FF", onAcc2: "#2A0A40", soft2: "#2F1F42",
      vio: "#F0ABFC", h1: "#6D4FB8", h2: "#563A9C", h3: "#382470", lv: ["#D9A8FF", "#9BA9F5"] } },
  midnight: { name: "Midnight Galaxy", light: {
      paper: "#F2F4FC", surface: "#FFFFFF", ink: "#10193D", muted: "#525D85", line: "#DAE0F3", line2: "#BDC6E6",
      acc: "#3A4DD6", onAcc: "#FFFFFF", acc2: "#4C9BFF", onAcc2: "#04153A", soft2: "#E2ECFF",
      info: "#0369A1", h1: "#4351D8", h2: "#2B3192", h3: "#151B4E", lv: ["#2F5FD0", "#2A2466"] },
    dark: {
      paper: "#060A1D", surface: "#0E142F", ink: "#E3E7FA", muted: "#97A0CC", line: "#1B2347", line2: "#2C3769",
      acc: "#7E8DFF", onAcc: "#090E33", acc2: "#4FC3FF", onAcc2: "#04203A", soft2: "#10264A",
      info: "#38BDF8", h1: "#3A40C0", h2: "#25297E", h3: "#121540", lv: ["#7FC4FF", "#B9A4FF"] } },
  sakura: { name: "Sakura Blossom", light: {
      paper: "#FFF5F7", surface: "#FFFFFF", ink: "#3A1B28", muted: "#7B5665", line: "#F4DEE5", line2: "#E6C2CD",
      acc: "#B32F61", onAcc: "#FFFFFF", acc2: "#F28AAE", onAcc2: "#3B0A1E", soft2: "#FDE6EE",
      bad: "#B91C1C", h1: "#D7668C", h2: "#BB4570", h3: "#8A2B50", lv: ["#C2386B", "#5E2A60"] },
    dark: {
      paper: "#1B0F14", surface: "#28161E", ink: "#F8E6EC", muted: "#C69DAD", line: "#3C232F", line2: "#573344",
      acc: "#FF8FB5", onAcc: "#3B0A1E", acc2: "#FFB3CB", onAcc2: "#3B0A1E", soft2: "#3D1A28",
      bad: "#FF9466", onBad: "#2E0E02", h1: "#B84A72", h2: "#8E2D52", h3: "#5A1934", lv: ["#FF9EBF", "#D7A2E8"] } },
  desert: { name: "Desert Earth", light: {
      paper: "#FAF5EC", surface: "#FFFDF8", ink: "#33261A", muted: "#6C5B47", line: "#EADFCB", line2: "#D7C6A7",
      acc: "#A44C2A", onAcc: "#FFFFFF", acc2: "#9AA04A", onAcc2: "#1F2208", soft2: "#F0EBD2",
      h1: "#C5714A", h2: "#A44C2A", h3: "#6B3920", lv: ["#A4532A", "#4F5A2A"] },
    dark: {
      paper: "#19140F", surface: "#241D16", ink: "#F3EADB", muted: "#BEAD94", line: "#392E22", line2: "#544432",
      acc: "#E89A6C", onAcc: "#2A1206", acc2: "#C7CC7A", onAcc2: "#22250A", soft2: "#2E2D16",
      h1: "#A44C2A", h2: "#7C3C21", h3: "#482515", lv: ["#F0A878", "#C7CC7A"] } },
  neon: { name: "Neon Pulse", light: {
      paper: "#F4F4F7", surface: "#FFFFFF", ink: "#18181F", muted: "#5A5A6A", line: "#E0E0E8", line2: "#C5C5D3",
      acc: "#7C3AED", onAcc: "#FFFFFF", acc2: "#06B6D4", onAcc2: "#032B33", soft2: "#DCF6FA",
      bad: "#BE123C", h1: "#6D28D9", h2: "#3E1F80", h3: "#1C1B29", lv: ["#7C3AED", "#0E6A84"] },
    dark: {
      paper: "#0E0E13", surface: "#191921", ink: "#EEEEF5", muted: "#A3A3B8", line: "#292935", line2: "#3C3C4E",
      acc: "#B794FF", onAcc: "#1E0A45", acc2: "#22E3F5", onAcc2: "#032B33", soft2: "#0D2B32",
      bad: "#FF7A93", onBad: "#33050F", h1: "#6D28D9", h2: "#3E1F80", h3: "#1C1B29", lv: ["#C4A2FF", "#5EE6F5"] } }
};
var ORDER = ["classic", "ocean", "forest", "sunset", "lavender", "midnight", "sakura", "desert", "neon"];
var DEFAULT = { skin: "classic", mode: "system" };
var KEY = "rmr-theme-v1";
var TG = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
var inTG = !!(TG && TG.initData);
var root = document.documentElement;

/* ---------- colour helpers (for Telegram's own colours and the contrast tests) ---------- */
function rgb(hex) { hex = String(hex || "").replace("#", ""); if (hex.length === 3) hex = hex.replace(/./g, "$&$&"); var n = parseInt(hex, 16); return isNaN(n) || hex.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hex(c) { return "#" + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join("").toUpperCase(); }
function mix(a, b, w) { var x = rgb(a), y = rgb(b); return x && y ? hex(x.map(function (v, i) { return v * (1 - w) + y[i] * w; })) : a; }
function lum(h) { var c = rgb(h); if (!c) return 0; c = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
/* move fg towards `to` until it reaches the ratio against bg */
function ensure(fg, bg, ratio, to) { var i = 0; while (contrast(fg, bg) < ratio && i++ < 20) fg = mix(fg, to, .12); return fg; }

/* Telegram's own colours (themeParams) mapped onto the same tokens */
function tgPalette() {
  var p = (TG && TG.themeParams) || {}, dark = TG && TG.colorScheme === "dark", b = BASE[dark ? "dark" : "light"];
  if (!p.bg_color || !p.text_color) return null;
  var surface = p.section_bg_color || p.bg_color, paper = p.secondary_bg_color || p.bg_color, ink = p.text_color;
  if (paper.toLowerCase() === surface.toLowerCase()) paper = mix(surface, ink, .04);
  var acc = p.button_color || p.link_color || "#2481CC", acc2 = p.accent_text_color || p.link_color || acc;
  var h2 = ensure(mix(acc, "#000000", .12), "#FFFFFF", 4.5, "#000000");
  return {
    paper: paper, surface: surface, ink: ink, muted: ensure(p.subtitle_text_color || p.hint_color || mix(ink, surface, .4), surface, 4.5, ink),
    line: p.section_separator_color || mix(surface, ink, .12), line2: mix(surface, ink, .22),
    acc: acc, onAcc: p.button_text_color || "#FFFFFF", acc2: acc2, onAcc2: lum(acc2) > .35 ? "#111111" : "#FFFFFF", soft2: mix(surface, acc2, .14),
    bad: p.destructive_text_color || b.bad, h1: mix(h2, "#FFFFFF", .12), h2: h2, h3: mix(h2, "#000000", .35)
  };
}

/* ---------- preference ---------- */
function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.skin) return norm(v); } catch (e) {} return norm(DEFAULT); }
function norm(v) {
  v = v || {};
  var skin = v.skin === "telegram" || THEMES[v.skin] ? v.skin : DEFAULT.skin;
  var mode = ["system", "light", "dark"].indexOf(v.mode) >= 0 ? v.mode : DEFAULT.mode;
  return { skin: skin, mode: mode, t: +v.t || 0 };
}
function sysDark() {
  if (inTG && TG.colorScheme) return TG.colorScheme === "dark";
  return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
}
/* the mode actually shown: Telegram's own colours always follow Telegram */
function resolved(pref) { return pref.skin === "telegram" || pref.mode === "system" ? (sysDark() ? "dark" : "light") : pref.mode; }
/* full palette for a theme + mode (shared defaults filled in) */
function palette(skin, mode) {
  var out = {}, k, b = BASE[mode], own = skin === "telegram" ? tgPalette() : THEMES[skin] && THEMES[skin][mode];
  if (!own) own = THEMES.classic[mode];
  for (k in b) out[k] = b[k];
  for (k in own) out[k] = own[k];
  /* level ramp: 8 steps between the two theme colours, readable under their text colour */
  var lv = own.lv || [out.acc, out.h3];
  if (!out.onLv) out.onLv = mode === "dark" ? out.paper : "#FFFFFF";
  for (var i = 0; i < 8; i++) {
    var c = lv.length === 8 ? lv[i] : mix(lv[0], lv[1], i / 7);
    out["lv" + i] = ensure(c, out.onLv, 4.5, mode === "dark" ? "#FFFFFF" : "#000000");
  }
  delete out.lv;
  /* the full screen of a test: light pastel or deep dark, both from the theme (st1, st2), the text on it (os), and the drawing
     behind it, whose colour tells the kind of test: words (the theme's own tone), grammar, speed round */
  if (mode === "dark") {
    out.os = "#FFFFFF";
    out.st1 = ensure(mix(out.h2, "#000000", .38), out.os, 8, "#000000");
    out.st2 = ensure(mix(out.h3, "#000000", .45), out.os, 8, "#000000");
    out.artW = ensure(mix(out.st1, "#FFFFFF", .13), out.os, 5.5, "#000000");
    out.artG = mix("#0B6B60", out.st1, .2); out.artS = mix("#8A5A00", out.st1, .2);
  } else {
    out.os = out.ink;
    out.st1 = ensure(mix(out.h2, "#FFFFFF", .9), out.os, 9, "#FFFFFF");
    out.st2 = ensure(mix(out.h2, "#FFFFFF", .82), out.os, 9, "#FFFFFF");
    out.artW = ensure(mix(out.h2, "#FFFFFF", .68), out.os, 7, "#FFFFFF");
    out.artG = "#A5E0CF"; out.artS = "#FFD98F";
  }
  return out;
}
function varsCss(pal, mode) {
  var s = "", k, c = rgb(pal.ink) || [21, 33, 59];
  for (k in TOKENS) if (pal[k]) s += TOKENS[k] + ":" + pal[k] + ";";
  s += "--shadow:" + (mode === "dark" ? "0 1px 2px rgba(0,0,0,.3),0 10px 28px rgba(0,0,0,.28)" : "0 1px 2px rgba(" + c + ",.06),0 10px 28px rgba(" + c + ",.07)") + ";";
  return s + "color-scheme:" + mode + ";";
}

/* ---------- apply ---------- */
/* .ts-l: the question card of a test is light in both modes; in the dark one a little softer than white */
var BOSS_BG = ["#4B1F48", "#120D24"];      /* the same colours stand in app.css: html.tst-boss */
var CARD_DARK = "#F1F4F9";
var styleEl = document.createElement("style");
styleEl.id = "theme-css";
(document.head || root).appendChild(styleEl);
(function () {
  var css = "";
  ORDER.forEach(function (id) {
    ["light", "dark"].forEach(function (m) { css += ':root[data-skin="' + id + '"][data-theme="' + m + '"]{' + varsCss(palette(id, m), m) + "}\n"; });
    css += ':root[data-skin="' + id + '"] .ts-l{' + varsCss(palette(id, "light"), "light") + "}\n" + ':root[data-skin="' + id + '"][data-theme="dark"] .ts-l{--surface:' + CARD_DARK + "}\n";
  });
  styleEl.textContent = css;
})();
var tgStyle = document.createElement("style");
tgStyle.id = "theme-css-tg";
(document.head || root).appendChild(tgStyle);

var cur = load(), shown = null, subs = [];
function apply(pref, opt) {
  pref = norm(pref); opt = opt || {};
  var mode = resolved(pref), pal = palette(pref.skin, mode);
  if (pref.skin === "telegram") tgStyle.textContent = ':root[data-skin="telegram"]{' + varsCss(pal, mode) + '}:root[data-skin="telegram"] .ts-l{' + varsCss(mode === "light" ? pal : palette("classic", "light"), "light") + (mode === "dark" ? "--surface:" + CARD_DARK : "") + "}";
  if (opt.animate && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    root.classList.add("theme-fade");
    clearTimeout(apply.t); apply.t = setTimeout(function () { root.classList.remove("theme-fade"); }, 450);
  }
  root.dataset.skin = pref.skin;
  root.dataset.theme = mode;
  shown = { skin: pref.skin, mode: pref.mode, resolved: mode };
  bars(pal);
  subs.forEach(function (f) { try { f(shown); } catch (e) {} });
}
/* browser bar + Telegram header / background / bottom bar follow the page; during a test (stage) they take its colours */
var stage = "";
function bars(pal) {
  var top = stage === "boss" ? BOSS_BG[0] : stage ? pal.st1 : pal.paper, low = stage === "boss" ? BOSS_BG[1] : stage ? pal.st2 : pal.surface;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; (document.head || root).appendChild(meta); }
  meta.content = top;
  if (TG) {
    var ok = function (v) { try { return !TG.isVersionAtLeast || TG.isVersionAtLeast(v); } catch (e) { return false; } };
    try { if (ok("6.1") && TG.setHeaderColor) TG.setHeaderColor(top); } catch (e) {}
    try { if (ok("6.1") && TG.setBackgroundColor) TG.setBackgroundColor(stage ? low : pal.paper); } catch (e) {}
    try { if (ok("7.10") && TG.setBottomBarColor) TG.setBottomBarColor(low); } catch (e) {}
  }
}
function save(pref) {
  pref = norm(pref); pref.t = Date.now(); cur = pref;
  try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {}
  if (cloudOk()) { try { TG.CloudStorage.setItem("theme", JSON.stringify(pref), function () {}); } catch (e) {} }
  apply(pref, { animate: true });
}
function cloudOk() { try { return inTG && TG.CloudStorage && (!TG.isVersionAtLeast || TG.isVersionAtLeast("6.9")); } catch (e) { return false; } }

apply(cur);

/* follow Telegram / the system when they change (only matters for "system" mode and the Telegram theme) */
function onSystem() { if (shown && (shown.mode === "system" || shown.skin === "telegram")) apply(shown, { animate: true }); }
if (TG && TG.onEvent) { try { TG.onEvent("themeChanged", onSystem); } catch (e) {} }
if (!inTG && window.matchMedia) {
  var mq = matchMedia("(prefers-color-scheme: dark)");
  try { mq.addEventListener("change", onSystem); } catch (e) { try { mq.addListener(onSystem); } catch (e2) {} }
}
/* the newest choice wins between this device and the student's other Telegram devices */
if (cloudOk()) {
  try {
    TG.CloudStorage.getItem("theme", function (err, val) {
      if (err || !val) { if (cur.t) TG.CloudStorage.setItem("theme", JSON.stringify(cur), function () {}); return; }
      var c; try { c = JSON.parse(val); } catch (e) { return; }
      if (!c || !c.skin || (+c.t || 0) <= cur.t) return;
      cur = norm(c);
      try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
      if (!window.RMR_THEME.previewing) apply(cur, { animate: true });
    });
  } catch (e) {}
}

window.RMR_THEME = {
  ORDER: ORDER, THEMES: THEMES, BASE: BASE, TOKENS: TOKENS, DEFAULT: DEFAULT,
  hasTelegram: function () { return inTG && !!tgPalette(); },
  get: function () { return cur; },          /* saved preference */
  shown: function () { return shown; },      /* what is on screen (may be a preview) */
  palette: palette, resolved: resolved, sysDark: sysDark,
  preview: function (pref) { window.RMR_THEME.previewing = true; apply(pref, { animate: true }); },
  cancel: function () { window.RMR_THEME.previewing = false; apply(cur, { animate: true }); },
  save: function (pref) { window.RMR_THEME.previewing = false; save(pref); },
  onChange: function (f) { subs.push(f); },
  contrast: contrast, mix: mix, lum: lum,
  /* "" = an ordinary page, "test" or "boss" = the full screen of a test */
  stage: function (kind) { if (kind === stage) return; stage = kind; bars(palette(shown.skin, shown.resolved)); },
  previewing: false
};
})();
