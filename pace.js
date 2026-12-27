'use strict';
// Tempo mesta: kedy sa ktorá vedľajšia vec objaví prvý raz. V prvej kapitole je pokoj na príbeh, uličky a stavby; potom vždy len jedna novinka a medzi dvoma aspoň GAP výhier.
// Čo už hráč raz stretol, to mu ostáva; staré uloženia si doplnia, čo poznajú.
window.makePace = (G, H) => {
  const S = () => H.S, GAP = 3, LIST = [ // k, od koľkej výhry, podľa čoho sa v starom uložení pozná, že to hráč už pozná
    ['roof', 13, s => s.rf?.n], ['tin', 16, s => s.tin?.n], ['dare', 19, s => s.dn?.length || s.dare], ['paper', 22, s => s.np?.n],
    ['tall', 24, s => s.tall], ['fair', 27, s => s.fr?.n], ['fav', 30, s => s.kin?.l?.some(o => o.n)], ['ride', 33, s => s.wd?.n], ['table', 36, s => s.tb?.g], ['magic', 39, s => s.mg?.n], ['pair', 42, s => s.kin?.p?.length]
  ], wins = () => H.kin.total(), guest = () => H.post.guest || H.dare.guest;
  const known = () => { const s = S(); if (!s.ps) { s.ps = {}; for (const [k, , had] of LIST) if (had(s) || s.met?.[k]) s.ps[k] = 0; s.d0 = s.lv ? 0 : H.dare.day(); } return s.ps; };
  // pri každom príchode do mesta alebo do ulice: smie dnes pribudnúť niečo nové?
  function step() { if (guest()) return; const p = known(), n = wins(); if (n - Math.max(-9, ...Object.values(p)) < GAP) return; const o = LIST.find(([k, at]) => !(k in p) && n >= at); if (o) { p[o[0]] = n; H.save(); } }
  return { LIST, step, ok: k => !guest() && k in known(), get day0() { known(); return S().d0; } };
};
