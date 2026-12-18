"use strict";
/* Where a Rift window opens: always wholly on a screen that's connected now, never bigger than that screen's free area
   (taskbar and menu bar left out), and never with a minimum size the screen can't hold. Pure, so the tests can feed it any screens. */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const num = v => Number.isFinite(v) ? v : undefined;

/* saved: what Rift stored last time ({x, y, width, height, max}); displays: screen.getAllDisplays(); primary: screen.getPrimaryDisplay();
   want: the size to use when nothing is saved; least: the smallest size the window is useful at */
function fit(saved, displays, primary, want = { width: 1320, height: 880 }, least = { width: 390, height: 560 }) {
  const s = saved && typeof saved === "object" ? saved : {}, list = (displays || []).filter(d => d && d.workArea && d.workArea.width > 0 && d.workArea.height > 0);
  const main = primary && primary.workArea ? primary : list[0];
  if (!main) return { width: want.width, height: want.height, minWidth: least.width, minHeight: least.height };
  const sx = num(s.x), sy = num(s.y), sw = num(s.width) > 0 ? s.width : want.width, sh = num(s.height) > 0 ? s.height : want.height;
  /* the screen the window was on: the one it covered most; if it's gone (unplugged, resolution changed) use the main screen */
  let on = null;
  if (sx !== undefined && sy !== undefined) { let most = 0; for (const d of list) { const o = overlap({ x: sx, y: sy, width: sw, height: sh }, d.workArea); if (o > most) { most = o; on = d; } } }
  const wa = (on || main).workArea;
  const minWidth = Math.min(least.width, wa.width), minHeight = Math.min(least.height, wa.height);
  const width = Math.round(clamp(sw, minWidth, wa.width)), height = Math.round(clamp(sh, minHeight, wa.height));
  const x = on ? Math.round(clamp(sx, wa.x, wa.x + wa.width - width)) : Math.round(wa.x + (wa.width - width) / 2);
  const y = on ? Math.round(clamp(sy, wa.y, wa.y + wa.height - height)) : Math.round(wa.y + (wa.height - height) / 2);
  return { x, y, width, height, minWidth, minHeight, max: !!s.max };
}

/* is a window wholly on screen? Spanning two monitors is fine; a part hanging off every screen isn't (a few pixels of slack for window shadows) */
function shown(b, displays, slack = 8) {
  const area = b.width * b.height; if (!(area > 0)) return false;
  const seen = (displays || []).filter(d => d && d.workArea).reduce((n, d) => n + overlap(b, { x: d.workArea.x - slack, y: d.workArea.y - slack, width: d.workArea.width + 2 * slack, height: d.workArea.height + 2 * slack }), 0);
  return seen >= area * 0.995;
}

module.exports = { fit, shown };
