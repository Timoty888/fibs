'use strict';
// Prvé zoznámenie s mestom. Po prvom dodržanom slove si ho hráč obzrie: koľko striech treba opraviť, prečo je stále desať minút pred druhou a čo to bliká za vodou.
// Fibs tvrdí, že hviezda. Kto na ňu ťukne, tomu odpovie: toľkokrát, koľkokrát zablikal. Kto to naozaj je, dozvie sa až na druhom brehu.
window.makeHello = (G, H) => {
  const { $, A, P, E, clamp, lerp, rnd, any, sc, spr, wait, say, pose, fox } = G, S = () => H.S, me = () => S().bk ||= {}, guest = () => H.post?.guest || H.dare?.guest;
  const STAR = { u: .966, v: .46 }, TOWER = .5464, bm = () => G.L.b.m, lim = u => clamp(u, .5 - bm(), .5 + bm());
  let ph = 0, taps = 0, tapT = 0, ans = null, glow = 0, on = 0, own = 0, idle = 0, skip = 0, gl = null, el = null, fl = [], k = 0;

  // ---------- svetielko za vodou ----------
  const shown = () => (S().lv || 0) > 0 && !H.far.open() && !guest() && !(G.town.past > 0) ? clamp(sc.map * 1.6 - .6) * (1 - sc.lane) : 0;
  const short = t => { const c = ((t - ph) % 4.2 + 4.2) % 4.2; return c < .24 || c > .54 && c < .78 || c > 1.08 && c < 1.9 ? 1 : 0; }; // krátko, krátko, dlho: rovnako ako neskôr naozaj (far.js)
  const now = t => { if (!ans) return taps ? 0 : short(t); const q = t - ans.t; return q > 0 && q < ans.n * .46 && q % .46 < .23 ? 1 : 0; };
  const at = () => [G.spotX(STAR), G.spotY(STAR) - 8];
  function draw() {
    const al = shown(); if (al < .02) return; const [x, y] = at(); if (Math.abs(x) > G.W / 2 + 90) return; const t = G.time; glow = lerp(glow, now(t), .35); const f = al * (.12 + .88 * glow), z = 1 + .35 * k; G.R.mode('sprite', G.T.fx);
    spr(A.glow, x, y, 60 * z, 60 * z, 0, [1.05 * f, .82 * f, .46 * f], 1, 0, 0, 1); spr(A.dot, x, y, 5.5 * z, 5.5 * z, 0, [3 * f, 2.6 * f, 1.8 * f], 1, 0, 0, 1); if (glow > .3) { const q = al * glow; spr(A.flare, x, y, 70 * z, 70 * z, 0, [1.2 * q, 1.0 * q, .65 * q], .9, 0, 0, 1); spr(A.glow, x, y + 34, 9, 30, 0, [.5 * q, .4 * q, .2 * q], 1, 0, 0, 1); }
    for (const o of fl) { const a = al * (1 - o.t / .5) ** 1.5; spr(A.glow, o.x, o.y, 90, 90, 0, [1.5 * a, 1.0 * a, .45 * a], 1, 0, 0, 1); spr(A.flare, o.x, o.y, 80, 80, 0, [1.6 * a, 1.3 * a, .8 * a], 1, 0, 0, 1); }
  }
  const lie = () => { fox.evR = -2.4; wait(.26).then(() => { fox.evR = -2; }); }; // pri lži jej myklo uchom, tak ako vždy
  const AFTER = [['...Stars do that.', 'tense'], ['It is a very polite star.', 'l_r'], ['Do not teach it anything.', 'l_ul'], ['Some nights I check if it is still a star.', 'l_ur'], ['It never says good night first. I tried.', 'kind']];
  function tap(x, y) { // hráčovo svetielko: zabliká pod prstom, a tam vonku si to niekto všimne
    if (shown() < .9 || ans) return 0; const [X, Y] = at(); if (Math.hypot(x - X, y - Y) > 86) return 0; taps = Math.min(9, taps + 1); tapT = G.time; fl.push({ x: X + rnd(-10, 10), y: Y + 46, t: 0 }); if (fl.length > 4) fl.shift(); Sound.bell(9, 0, .10, clamp(X / G.W * 1.4, -1, 1)); Feel.buzz(8); idle = 0; return 1;
  }
  function tick(dt) {
    fl = fl.filter(o => (o.t += dt) < .5); k = lerp(k, ans || taps ? 1 : 0, 1 - Math.exp(-dt * 6)); const t = G.time;
    if (taps && t - tapT > .9) { ans = { n: taps, t: t + .55 }; taps = 0; for (let i = 0; i < ans.n; i++) wait(.55 + i * .46).then(() => Sound.bell(12, 0, .085, .8)); const q = me(), n = ans.n; wait(.9 + n * .46).then(() => { ans = null; ph = G.time + 1.2; if (!H.m.on || H.m.sheet) return; q.k = n; q.n = (q.n || 0) + 1; H.save(); const l = AFTER[Math.min(q.n, AFTER.length) - 1]; pose(l[1], 3.4); if (q.n === 1) lie(); say(l[0], 3.4); idle = -2; }); }
    const q = S().bk; if (q?.n && !q.w && H.F.met('wren')) { q.w = 1; H.F.echo('wren', 'There is a star over the water that COUNTS! I showed it four fingers! It did FOUR!', 14); H.save(); } // Fibs tomu hovorí hviezda, Wren vie počítať
    if (!on) return; idle += dt; if (H.m.drag) { own = 1; idle = 0; gl = null; el?.classList.remove('on'); } else if (gl) { gl.t += dt; const q = clamp(gl.t / gl.d); sc.cu = lerp(gl.a, gl.b, E.io(q)); H.m.v = 0; if (q >= 1) gl = null; }
  }

  // ---------- prvý pohľad na mesto ----------
  const due = () => (S().lv || 0) === 1 && (S().n || 0) < 2 && S().name && !S().bk?.l && !guest(), live = () => H.m.on && !H.m.sheet && sc.lane < .02;
  const see = u => Math.abs(G.spotX({ u, v: .5 })) < G.W * .40;
  async function pause(s) { for (let t = 0; t < s && live() && !skip; t += .05) await wait(.05); skip = 0; }
  async function reach(u) { // pohľad sa posúva sám, kým ho hráč nechytí; potom ho vedie prst a sám sa pohne, až keď prst dlhšie mlčí
    skip = 0; while (live() && !see(u)) { if (!gl && !H.m.drag && idle > (own ? 2.4 : 0) && Math.abs(H.m.v) < .02) { const b = lim(u); gl = { a: sc.cu, b, t: 0, d: 1.0 + 2.6 * Math.abs(b - sc.cu) }; if (Math.abs(b - sc.cu) < .004) return; } if (skip && gl) { gl.t = Math.max(gl.t, gl.d * .55); skip = 0; } await wait(.05); }
  }
  async function look(ready) { // po prvej vete príde aj karta: kto je netrpezlivý, môže ísť ďalej, prehliadka beží pod ňou
    const q = me(); q.l = 1; H.save(); on = 1; own = skip = 0; idle = 0; gl = null; const left = 31 - (S().ru?.length || 4); if (!el) { el = document.createElement('div'); el.id = 'swp'; el.innerHTML = '<i>\u2039</i><span>Look around</span><i>\u203a</i>'; $('ui').append(el); }
    try {
      pose('advise', 3); say(`One mended. ${left} to go. I counted.`, 3.4); await pause(2.4); if (!live()) return; ready?.(); if (bm() > .05) el.classList.add('on');
      await reach(TOWER); if (!live()) return; pose('l_ur', 3.4); say('Ten to two. Every clock. Four years now.', 3.8); await pause(2.7); if (!live()) return;
      await reach(STAR.u); if (!live()) return; ph = G.time + .35; await pause(2.1); if (!live()) return; if (!q.n && !taps && !ans) { pose('l_r', 3.4); lie(); say('That? That is a star.', 3.4); } await pause(2.5); while (live() && (taps || ans)) await wait(.1); if (q.n) await pause(2.4);
    } finally { on = 0; gl = null; el?.classList.remove('on'); }
  }
  return { due, look, draw, tap, tick, poke: () => { if (on) skip = 1; }, get on() { return on; }, get n() { return S().bk?.n || 0; }, get k() { return S().bk?.k || 0; }, get seen() { return !!S().bk?.l; }, get times() { return ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times'][S().bk?.k || 0]; }, at };
};
