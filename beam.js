'use strict';
// Maják: lampa v strede dosky svieti do dvoch protiľahlých strán a po každom vlastnom ťahu sa otočí o osminu kruhu.
// Ráta sa len to, čo praskne vo svetle. Kde bude svietiť nabudúce, je vždy vidno, takže sa dá chystať dopredu.
// Od druhého levelu sa lampa plní: za každých def.flash guliek zo svetla blikne a vezme všetko, na čo práve svieti.
window.makeBeam = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, at, cx, cy, P, A, hot, wait, tween, spr } = G, S = Sound, M = N >> 1, W8 = TAU / 8, n = 56;
  let d = 0, ang = 0, fill = 0, shown = 0, flare = 0, blaze = 0, hum = 0, was = -1, lens = null, cone = null, cv, cg, id, tex = null, hintT = 0;
  const has = () => !!lvl.def?.move?.beam && !st.tut, full = () => lvl.def?.flash || 0, told = k => G.world_.told('bm' + k), Y = () => G.L.by;
  const off = (r, c, a) => { if (r === M && c === M) return 9; let q = Math.atan2(r - M, c - M) - a; q -= Math.PI * Math.round(q / Math.PI); return Math.abs(q); }; // uhol políčka od osi svetla
  const lit = (r, c, k = d) => off(r, c, k * W8) < W8 / 2 + .01, cells = () => G.marbles.filter(m => m.k < 7 && !m.dead && lit(m.r, m.c));

  function start() { d = lvl.def?.beam0 || 0; ang = d * W8; fill = shown = flare = blaze = 0; was = -1; hintT = 0; }
  function pop(m) { // guľka praskla vo svetle
    if (!has() || !lit(m.r, m.c)) return false; const x = m.px, y = m.py, j = lvl.def.job === 'beam'; flare = Math.min(1.4, flare + .22); if (full() && !blaze) fill = Math.min(full(), fill + 1); const cnt = j && lvl.have < lvl.need, q = G.L.hud.w / 1560;
    if (cnt || full() && !blaze) { /* svetlo najprv do lampy a odtiaľ na počítadlo; iná úloha nech ráta svoje, lampa sa len plní */ const x1 = cnt ? G.L.hud.x - G.L.hud.w / 2 + 204 * q : 0, y1 = cnt ? G.L.hud.y + 178 * q : Y(); G.orbs.push({ x, y, x0: x, y0: y, x1, y1, cxp: cnt ? rnd(-90, 90) : x * .5 + rnd(-80, 80), cyp: cnt ? Y() + rnd(-60, 60) : (y + Y()) / 2 + rnd(-80, 80), t: -rnd(.10), d: cnt ? rnd(.52, .72) : rnd(.28, .42), col: [1.5, 1.35, .9], kind: cnt ? 'job' : 'fx', k: 1, n: 1, f: () => { flare = Math.min(1.6, flare + .18); } }); if (!cnt) S.bell(Math.min(16, fill + 2), 0, .05, x / 520); }
    for (let i = 0; i < 3; i++) P('dot', x + rnd(-24, 24), y + rnd(-24, 24), rnd(-40, 40), rnd(-120, -30), rnd(.4, .9), rnd(4, 9), [2.2, 2.1, 1.7], { tw: 1 }); return true;
  }
  async function burst() { // plná lampa blikne
    if (!has() || !full() || fill < full() || lvl.done()) return false; const first = !told('f'); blaze = 1; S.inhale(.42); G.pose('wow', 1.5); await tween(.42, t => { flare = 1 + t * 1.4; hum = t; }, E.in);
    G.word_('FLASH!', Y(), 1.15, 3, { col: [1, .84, .46] }); S.boom(.5); S.special(); G.shake(9); G.cam.zv += .08; if (!G.calm) G.cam.flash = .16; G.shock(0, Y(), 18, 1300); flare = 3.2; fill = 0; const l = cells().map(m => ({ m, d: (Math.hypot(m.r - M, m.c - M) - 1) * .07, pw: .8 })); for (let i = 0; i < 34; i++) { const a = ang + (i % 2 ? Math.PI : 0) + rnd(-W8, W8) / 2, v = rnd(500, 1300); P(i % 3 ? 'streak' : 'flare', Math.cos(a) * 60, Y() + Math.sin(a) * 60, Math.cos(a) * v, Math.sin(a) * v, rnd(.3, .6), i % 3 ? 26 : 22, [2.4, 2.1, 1.3], { drag: 2, st: i % 3 ? 1 : 0 }); }
    if (l.length) await G.blast(l, 2); tween(.5, t => { hum = 1 - t; }); blaze = 0; await G.settle(); await G.cascade(); if (first) { G.pose('advise', 3); G.say('A full lamp takes everything it shines on. Fill it. Aim it.', 5); } return true;
  }
  async function turn() { // po ťahu sa svetlo otočí
    if (!has() || lvl.done()) return; const a0 = ang; d = (d + 1) % 4; S.whoosh?.(); S.tone(196, 0, .5, .10, { type: 'sine', to: 262, wet: .5 }); await tween(.46, t => { ang = a0 + W8 * (t < .85 ? 1.05 * E.io(t / .85) : 1.05 - .05 * E.io((t - .85) / .15)); }); ang = d * W8; S.clink(.35);
  }
  function hello() { if (has() && !told('1')) { G.pose('advise', 3.4); G.say('Only what pops in the light counts. Then the light turns.', 5.5); hintT = 5; return true; } if (has() && full() && !told('2')) { G.pose('advise', 3.4); G.say(`${full()} lights fill the lamp. A full lamp flashes. Stand back.`, 5.5); return true; } }
  function tap(p) { if (!has() || Math.hypot(p.x, p.y - Y()) > C * .5) return false; S.clink(.8); flare = 1.2; hintT = 3; if (st.busy) return true; G.pose('advise', 2.4); G.say(full() ? `${full() - fill} more lights and it flashes. Then it turns, as always.` : any(['After your move it turns this way. Plan for it.', 'One slice of light. Two, if you count the other side.']), 4); return true; }
  const value = m => has() && lit(m.r, m.c) ? (lvl.def.job === 'beam' ? 2 : full() ? .9 : 0) : 0;

  // ---------- obraz ----------
  function mask() { // mimo svetla je noc; počíta sa, len keď sa svetlo pohne
    if (Math.abs(was - ang) < 1e-4 && tex) return; was = ang; if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = n; cg = cv.getContext('2d'); id = cg.createImageData(n, n); id.data.fill(255); } const I = [...Array(N)].map((_, r) => [...Array(N)].map((_, c) => { if (r === M && c === M) return 1; const s = clamp((off(r, c, ang) - W8 * .46) / (W8 * .20)); return 1 - s * s * (3 - 2 * s); }));
    const q = n / N; for (let i = 0, o = 3; i < n; i++) for (let j = 0; j < n; j++, o += 4) { const fy = (i + .5) / q - .5, fx = (j + .5) / q - .5, r0 = Math.round(fy), c0 = Math.round(fx), sh = v => { const s = Math.sign(v), a = Math.abs(v); return a < .40 ? 0 : s * (a - .40) / .2; }, dy = sh(fy - r0), dx = sh(fx - c0), g = (r, c) => I[clamp(r, 0, N - 1)][clamp(c, 0, N - 1)], a = lerp(lerp(g(r0, c0), g(r0, c0 + Math.sign(dx)), Math.abs(dx)), lerp(g(r0 + Math.sign(dy), c0), g(r0 + Math.sign(dy), c0 + Math.sign(dx)), Math.abs(dx)), Math.abs(dy)); id.data[o] = 255 * (1 - a); }
    cg.putImageData(id, 0, 0); tex = G.R.texture(cv, { into: tex });
  }
  function make() { // kužeľ svetla a šošovka sa nakreslia raz
    const c = document.createElement('canvas'), z = 512, g = c.getContext('2d'); c.width = c.height = z; const im = g.createImageData(z, z); for (let y = 0, o = 0; y < z; y++) for (let x = 0; x < z; x++, o += 4) { const X = (x + .5) / z * 2 - 1, Y_ = (y + .5) / z * 2 - 1, r = Math.hypot(X, Y_), a = Math.abs(Math.atan2(Math.abs(Y_), Math.abs(X))), e = clamp((W8 * .56 - a) / (W8 * .22)), s = e * e * (3 - 2 * e), k = r > 1 ? 0 : s * (1 - r) ** .55 * (.62 + .38 * Math.exp(-((a / (W8 * .16)) ** 2))) * (.90 + .10 * Math.sin(a * 60)); im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = 255 * clamp(k); } g.putImageData(im, 0, 0); cone = G.R.texture(c, { mip: true });
    const l = document.createElement('canvas'), h = l.getContext('2d'); l.width = l.height = 256; h.translate(128, 128); const disc = (r, a, b, y = 0) => { const q = h.createLinearGradient(-r * .5, -r, r * .4, r); q.addColorStop(0, a); q.addColorStop(1, b); h.fillStyle = q; h.beginPath(); h.arc(0, y, r, 0, TAU); h.fill(); }; h.shadowColor = 'rgba(8,3,30,.8)'; h.shadowBlur = 14; h.shadowOffsetY = 6; disc(112, '#8a5218', '#4d280a'); h.shadowColor = 'transparent'; disc(108, '#fff0bd', '#a8641c'); disc(96, '#7a4614', '#c98a34'); disc(90, '#2b2470', '#141048');
    for (let i = 0; i < 12; i++) { h.save(); h.rotate(i * TAU / 12); const q = h.createLinearGradient(0, -84, 0, -30); q.addColorStop(0, '#bfe0ff'); q.addColorStop(.5, '#f6fbff'); q.addColorStop(1, '#8fb4f0'); h.fillStyle = q; h.beginPath(); h.moveTo(-17, -80); h.quadraticCurveTo(0, -88, 17, -80); h.lineTo(8, -36); h.quadraticCurveTo(0, -32, -8, -36); h.closePath(); h.globalAlpha = .82; h.fill(); h.restore(); }
    disc(33, '#fff8dc', '#ffcf6a'); h.fillStyle = 'rgba(255,255,255,.5)'; h.beginPath(); h.ellipse(-34, -62, 34, 12, -.5, 0, TAU); h.fill(); lens = G.R.texture(l, { mip: true });
  }
  function tick(dt) { if (!has()) return; flare *= Math.exp(-dt * 2.6); shown = lerp(shown, fill, 1 - Math.exp(-dt * 9)); hintT = Math.max(0, hintT - dt); if (sc.board > .95 && Math.random() < dt * 7) { const a = ang + (Math.random() < .5 ? Math.PI : 0) + rnd(-W8, W8) * .42, r = rnd(.7, 3.2) * C; P('dot', Math.cos(a) * r, Y() + Math.sin(a) * r, rnd(-12, 12), rnd(-22, -4), rnd(.8, 1.8), rnd(3, 6), [1.6, 1.5, 1.2], { tw: 1 }); } }
  function draw() { // nad guľkami: noc, kužeľ, kam sa otočí, šošovka a jej náplň
    if (!has() || sc.board < .001) return; if (!lens) make(); mask(); const R = G.R, t = G.time, F = 3.5 * C + 6, full_ = full(), rdy = full_ && fill >= full_, br = 1 + .035 * Math.sin(t * 2.4) + .28 * flare;
    R.mode('sprite', tex); R.quad(0, Y(), F, F, 0, 0, 0, 1, 1, .016, .010, .075, .64, 0, 0, 0, 0);
    R.mode('sprite', cone); const z = 3.62 * C; if (!st.busy && !st.over) { const w = (.055 + .03 * Math.sin(t * 3)) * (hintT > 0 ? 2.4 : 1); R.quad(0, Y(), z, z, ang + W8, 0, 0, 1, 1, .55 * w * 2, .70 * w * 2, 1.2 * w * 2, 1, 0, 0, 0, 1); } R.quad(0, Y(), z, z, ang, 0, 0, 1, 1, .46 * br, .42 * br, .29 * br, 1, 0, 0, 0, 1);
    R.mode('sprite', G.T.fx); spr(A.glow, 0, Y(), 150 + 90 * flare, 150 + 90 * flare, 0, [.62 * br, .52 * br, .28 * br], 1, 0, 0, 1);
    R.mode('sprite', lens); const s = 63 * (1 + .05 * flare + (rdy ? .04 * Math.sin(t * 12) : 0)); R.quad(0, Y(), s, s, ang, 0, 0, 1, 1, 1, 1, 1, 1, Math.min(.5, flare * .16), .4, 0, 0);
    R.mode('sprite', G.T.fx); if (full_) for (let i = 0; i < full_; i++) { const a = -TAU / 4 + (i + .5) / full_ * TAU, on = clamp(shown - i), x = Math.cos(a) * 71, y = Y() + Math.sin(a) * 71; spr(A.dot, x, y, 8.5, 8.5, 0, [.10, .07, .28], .95); if (on > .02) { spr(A.glow, x, y, 24, 24, 0, [1.1 * on, .72 * on, .2 * on], 1, 0, 0, 1); spr(A.dot, x, y, 7 * on, 7 * on, 0, [2.3, 1.8, .8], 1, 0, 0, 1); } }
    spr(A.glow, 0, Y(), 62, 62, 0, [1.0 * br, .86 * br, .5 * br], 1, 0, 0, 1); spr(A.flare, 0, Y(), 84 + 60 * flare, 84 + 60 * flare, t * .3, [.9 * br, .8 * br, .5 * br], .8, 0, 0, 1);
    for (let i = 0; i < 2; i++) { const f = (t * .55 + i * .5) % 1, a = ang + W8 * (.55 + f * .7) + i * Math.PI, r = C * .98; if (!st.busy && !st.over) spr(A.dot, Math.cos(a) * r, Y() + Math.sin(a) * r, 7 * Math.sin(f * Math.PI), 7 * Math.sin(f * Math.PI), 0, [1.0, 1.4, 2.2], 1, 0, 0, 1); } // bodky ukazujú smer otáčania
  }
  const keep = () => ({ d, fill }), back = q => { if (!q) return; d = q.d; ang = d * W8; fill = q.fill; }; // Barnaby vracia aj svetlo
  return { keep, back, has, start, pop, burst, turn, hello, tap, value, lit, tick, draw, cells, get d() { return d; }, get fill() { return fill; } };
};
