'use strict';
// Posledný živý večer na nábreží (iba úvod): svetlo z guľky ich na chvíľu vráti, ticho ich odnesie. Líška kúpila dva rožky, sadla si a čaká. Nikto to nevysvetľuje.
window.makeEve = G => {
  const { A, P, E, clamp, lerp, rnd, sc, spr } = G, TAU = Math.PI * 2; let K = 43;
  const M = /*EV*/{"fs":[0.00293,0.00872,0.12012,0.52326,1.673,2.455,0.345],"fw0":[0.12305,0.00872,0.24805,0.51744,1.773,2.427,0.095],"fw1":[0.25098,0.00872,0.37598,0.49709,1.773,2.336,0.095],"ma":[0.37891,0.00872,0.48145,0.49709,1.464,2.327,0.159],"ju":[0.48438,0.00872,0.57812,0.47384,1.327,2.218,0.127],"w2":[0.58105,0.00872,0.6748,0.47384,1.336,2.22,0.0],"mo":[0.67773,0.00872,0.77832,0.46512,1.427,2.182,-0.005],"wr":[0.78125,0.00872,0.89551,0.4593,1.618,2.155,-0.036],"w1":[0.00293,0.53198,0.1084,0.97674,1.501,2.127,0.0],"w0":[0.11133,0.53198,0.21875,0.96802,1.531,2.086,0.005],"w3":[0.22168,0.53198,0.33594,0.96221,1.624,2.056,0.0],"ba":[0.33887,0.53198,0.44141,0.95349,1.455,2.018,0.118],"o0":[0.44434,0.53198,0.53809,0.95349,1.327,2.009,0.0],"o1":[0.54102,0.53198,0.66406,0.95349,1.755,2.009,0.068],"w5":[0.66699,0.53198,0.78906,0.94186,1.737,1.963,0.005],"w4":[0.79199,0.53198,0.93066,0.89244,1.973,1.716,0.0]}/*EV*/;
  // obrázok, kde stojí (u mesta), ako blízko kraja, kam sa díva, čo robí
  const CAST = [['w2', .296, .862, 1, 'sway'], ['ma', .345, .864, 1, 'sway'], ['wr', .402, .872, 1, 'hop'], ['w5', .436, .864, -1, 'hop'], ['o0', .468, .859, 1, 'play'], ['ba', .566, .861, 1, 'sway'], ['w4', .592, .881, 1, 'dog'], ['w1', .619, .864, 1, 'sway'], ['w0', .650, .876, -1, 'hop'], ['w3', .680, .862, 1, 'sway'], ['mo', .712, .872, -1, 'wave']];
  const SEAT = .507, BUY = .372, EYE = [[-.127, 1.595], [.195, 1.595]];
  let on = 0, t = 0, gone = 0, l = [], fox = null, juno = null, open = 0;
  const X = u => G.spotX({ u, v: .86 }), Y = v => G.spotY({ u: .5, v }), load = () => G.loadT('eve', 'eve.webp');
  const start = (x, y) => { // vlna svetla ide od guľky; koho zastihne, ten sa objaví
    if (!G.T.eve) { on = 0; return; } on = 1; t = 0; gone = 0; open = 0; K = 43 * Math.max(.8, G.L.tw / 2300); const at = u => .12 + Math.hypot(X(u) - x, Y(.86) - y) / 1250; l = CAST.map(([n, u, v, f, a], i) => ({ n, u, v, f, a, i, in: at(u) + rnd(.12), ph: i * 1.7, k: 0, l: 0, al: 0, d: 1e9 }));
    fox = { u: BUY, in: at(BUY), k: 0, l: 0, al: 0, d: 1e9 }; juno = { u: .76, v: .857, in: 1.5, k: 1, l: 1, al: 0, d: 1e9 };
  };
  const hush = () => { gone = t; for (const o of [...l, juno, fox].filter(Boolean)) o.d = t + (o === fox ? 2.2 : .30 + 1.7 * clamp((.74 - o.u) / .46) + rnd(.12)); }; // zhasínajú sprava, tak ako okná
  const off = () => { on = 0; l = []; fox = juno = null; open = 0; G.freeT?.('eve'); };
  function tick(dt) {
    if (!on) return; t += dt; const e = 1 - Math.exp(-dt * 9);
    for (const o of [...l, fox, juno]) {
      if (t < o.in) continue; if (!o.al && !o.s) { o.s = 1; if (o !== juno) for (let i = 0; i < 3; i++) P('dot', X(o.u) + rnd(-26, 26), Y(.85) - rnd(10, 70), rnd(-30, 30), rnd(-90, -20), rnd(.4, .9), rnd(3, 7), [2.2, 1.5, .7], { tw: 1 }); }
      const dead = t > o.d; o.l = lerp(o.l, dead ? 0 : 1, dead ? 1 - Math.exp(-dt * 7) : e); o.k = Math.min(1, o.k + dt / .42); const q = t - o.d - .55, a = dead && o !== fox ? 1 - clamp(q / .75) : 1; o.al = a; if (dead && o !== fox && q > 0 && a > .02 && Math.random() < dt * 26) P('dot', X(o.u) + rnd(-20, 20), Y(.85) - rnd(0, 80), rnd(-150, -50), rnd(-50, 0), rnd(.4, .9), rnd(2, 5), [.35, .45, .95], { tw: 1 });
    }
    if (t > 1.0 && fox) fox.u = lerp(BUY, SEAT, E.io(clamp((t - 1.0) / 2.5))); if (juno && t > juno.in && !gone) juno.u = .76 - .56 * (t - juno.in) / 3.4;
  }
  const col = o => { const k = o.l; return [lerp(.15, 1.14, k), lerp(.17, 1.06, k), lerp(.36, 1.02, k)]; };
  function put(n, o, x, y, f, s, rot = 0, hop = 0, sq = 0) {
    const m = M[n], k = o.k < 1 ? E.back(o.k) : 1, w = m[4] * K * s / 2 * (1 - sq * .6), h = m[5] * K * s / 2 * (1 + sq) * k, c = col(o), dx = t > o.d + .55 && o !== fox ? -58 * E.in(clamp((t - o.d - .55) / .75)) : 0;
    G.R.quad(x + dx + f * m[6] * K * s + Math.sin(rot) * h, y - hop - h, w, h, rot, m[f > 0 ? 0 : 2], m[1], m[f > 0 ? 2 : 0], m[3], c[0], c[1], c[2], o.al, 0, .5);
  }
  function draw() {
    if (!on || !G.T.eve) return; const R = G.R, party = clamp((t - 1) / .5) * (1 - clamp(gone ? (t - gone) / .4 : 0)), sit = fox && fox.u >= SEAT - .0005, all = [...l.map(o => [o.v, 0, o]), fox && [.884, 1, fox], juno && [juno.v, 2, juno]].filter(q => q && q[2].al > .01 && t > q[2].in).sort((a, b) => a[0] - b[0]);
    R.mode('sprite', G.T.fx); for (const [v, k, o] of all) spr(A.shadow, X(o.u), Y(v) + 2, 40, 9, 0, [1, 1, 1], .55 * o.al * clamp(o.k * 2)); for (const [v, , o] of all) if (o.n === 'w0') spr(A.glow, X(o.u) - 26, Y(v) - 34, 46, 46, 0, [1.1 * o.l * o.al, .75 * o.l * o.al, .25 * o.l * o.al], 1, 0, 0, 1);
    R.mode('sprite', G.T.eve); for (const [v, k, o] of all) {
      const x = X(o.u), y = Y(v), s = 1 + (v - .864) * 3.5;
      if (k === 1) { if (sit) { const q = clamp((t - 3.5) / .3); put('fs', o, x, y, 1, 1.04, 0, 0, .10 * Math.sin(q * Math.PI) + .008 * Math.sin(t * 1.7)); } else { const w = t > 1, st = Math.sin(t * 13); put(w && st > 0 ? 'fw1' : 'fw0', o, x, y, -1, 1.04, w ? .035 * st : 0, w ? Math.abs(st) * 5 : 0); } continue; }
      if (k === 2) { const st = Math.sin(t * 15); put('ju', o, x, y, -1, s, -.10 + .03 * st, Math.abs(st) * 9); continue; }
      const f = o.a, hop = f === 'hop' ? Math.abs(Math.sin(t * 4.2 + o.ph)) * (10 + 16 * party) : party * Math.max(0, Math.sin(t * 5.2 + o.ph)) * 7, live = o.l;
      put(f === 'play' ? Math.sin(t * 5.4) > 0 ? 'o1' : 'o0' : o.n, o, x, y, o.f, s, (f === 'dog' ? .05 * Math.sin(t * 17) : f === 'wave' ? .07 * Math.sin(t * 7) : .035 * Math.sin(t * 2.6 + o.ph)) * live, hop * live, f === 'hop' ? -.05 * Math.cos(t * 8.4 + o.ph * 2) * live : 0);
    }
    if (open > .02 && fox) { R.mode('sprite', G.T.fx); const x = X(SEAT), y = Y(.884); for (const [a, b] of EYE) { const px = x + a * K * 1.04, py = y - b * K * 1.04; spr(A.glow, px, py, 15, 15 * open, 0, [.10, .55, .55], open, 0, 0, 1); spr(A.dot, px, py, 4.2, 5.4 * open, 0, [.9, 2.0, 1.9], 1, 0, 0, 1); } }
  }
  return { load, start, hush, off, tick, draw, get on() { return on; }, peek: v => { open = v; }, get fox() { return { x: X(SEAT), y: Y(.884) - 1.5 * K }; }, get cast() { return l; }, get t() { return t; } };
};
