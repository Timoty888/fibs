'use strict';
// Ľad (Sir Flip): namiesto výmeny dvoch guliek sa pohne celý rad alebo stĺpec. Ťahá sa prstom, čo vyjde na jednom konci, vojde na druhom.
window.makeSlide = G => {
  const { N, C, rnd, clamp, lerp, E, st, sc, lvl, cx, cy, P, A, wait, tween, spr, grid } = G, S = Sound, mod = v => ((v % N) + N) % N;
  const line = (h, i) => [...Array(N)].map((_, j) => h ? grid[i][j] : grid[j][i]);
  function shift({ h, i, k }) { const l = line(h, i); l.forEach((m, j) => { const z = mod(j + k); if (h) { grid[i][z] = m; m.r = i; m.c = z; } else { grid[z][i] = m; m.r = z; m.c = i; } }); }
  const back = q => shift({ ...q, k: -q.k }), NONE = null;
  function place(l, h, i, off) { l.forEach((m, j) => { const q = mod(j + off + .5) - .5, x = h ? cx(q) : cx(i), y = h ? cy(i) : cy(q), g = q < 0 ? N * C : q > N - 1 ? -N * C : 0; m.x = m.px = x; m.y = m.py = y; m.pvx = m.pvy = 0; m.gh = g ? [[0, 0], h ? [g, 0] : [0, g]] : NONE; }); }
  function rest(l) { for (const m of l) { m.gh = NONE; m.x = m.px = cx(m.c); m.y = m.py = cy(m.r); m.pvx = m.pvy = 0; } }
  function glow(q) { for (const m of G.marbles) m.glowTo = 0; if (!q || !mod(q.k)) return 0; shift(q); const gs = G.matches(); back(q); for (const g of gs) for (const m of g.set) m.glowTo = .95; return gs.length; }
  const free = (h, i) => line(h, i).every(m => m && m.k < 7 && !m.ice);
  function drag(d, dx, dy) { // prst ťahá rad; os sa dá zmeniť, kým sa rad takmer nepohol
    const ax = Math.abs(dx), ay = Math.abs(dy); d.m.liftTo = 0; if (d.h === undefined || Math.abs(d.off || 0) < .22 && Math.max(ax, ay) > 12) { const h = ax >= ay; if (h !== d.h) { if (d.l) rest(d.l); d.h = h; d.i = h ? d.m.r : d.m.c; d.l = free(h, d.i) ? line(h, d.i) : null; d.k = 0; } }
    if (!d.l) return; const was = d.off || 0; d.off = clamp((d.h ? dx : dy) / C, -N + 1, N - 1); place(d.l, d.h, d.i, d.off); const v = d.off - was; if (Math.abs(v) > .03) { for (const m of d.l) if (d.h) m.tvx -= v * 3; else m.tvy -= v * 3; if (Math.random() < .5) { const m = d.l[Math.random() * N | 0]; P('flare', m.x + rnd(-40, 40), m.y + 56, -v * rnd(200, 700) * d.h, rnd(-90, -10), rnd(.3, .6), rnd(12, 24), [1.4, 1.8, 2.4], { tw: 1 }); } }
    const k = Math.round(d.off); if (k !== d.k) { d.k = k; S.clink(.5, d.m.x / 520); S.noise(0, .07, .035, 2600, 4600, { pan: d.m.x / 520 }); d.hit = glow({ h: d.h, i: d.i, k }); if (d.hit) S.bell(6, 0, .05); }
  }
  async function drop(d) {
    const { m } = d; m.liftTo = 0; for (const q of G.marbles) q.glowTo = 0; if (!d.l) { const q = m.sld; if (!d.n || !q) { G.tricks.touch(m); return; } Object.assign(d, { h: q.h, i: q.i, l: line(q.h, q.i), off: 0, k: q.k }); } // bez ťahania: ťah skúšobného hráča
    const { h, i, l, off } = d, k = d.k ?? Math.round(off), q = { h, i, k }, home = async to => { await tween(.10 + Math.abs(off - to) * .10, t => place(l, h, i, lerp(off, to, t)), E.out); }; if (Math.abs(off) < .12 && !k) { rest(l); return G.tricks.touch(m); }
    st.busy = true; let ok = 0; if (mod(k)) { shift(q); ok = G.matches().length; back(q); } if (!ok) { if (mod(k)) S.no(); await tween(.18 + Math.abs(off) * .05, t => place(l, h, i, off * (1 - t)), E.io); rest(l); st.busy = false; return; }
    if (!d.n && Math.abs(k) > 2 && !flip.on) whee(h, i, k); await home(k); G.keep(l.map(m => [m.r, m.c])); shift(q); rest(l); S.swap(); S.clink(1.1, m.x / 520); for (const z of l) { z.sv -= 2; if (h) z.ovx += Math.sign(k) * 120; else z.ovy += Math.sign(k) * 120; } G.shake(2); G.spend(); G.kit(); await G.cascade(l); return G.afterMove();
  }
  function moves(value) { // každý rad a stĺpec, každá vzdialenosť
    const out = []; for (const h of [true, false]) for (let i = 0; i < N; i++) { if (!free(h, i)) continue; const l = line(h, i); for (let k = 1; k < N; k++) { const q = { h, i, k: k > 3 ? k - N : k }; shift(q); const gs = G.matches(); if (gs.length) { let v = 0, best = gs[0]; for (const g of gs) { v += g.set.size + [...g.set].reduce((a, m) => a + value(m), 0) + (g.max > 4 || g.n > 1 ? 12 : g.max === 4 ? 6 : 0); if (g.set.size > best.set.size) best = g; } out.push({ v, g: best, n: gs.length, sh: q, l }); } back(q); } }
    for (const o of out) { const { h, i, k } = o.sh, j = l3(o, k); o.a = o.l[j]; o.b = o.l[j + Math.sign(k)]; Object.defineProperty(o.a, 'sld', { value: o.sh, writable: true, configurable: true, enumerable: false }); } return out;
  }
  const l3 = (o, k) => { const j = o.l.findIndex((m, j) => o.g.set.has(m) && o.l[j + Math.sign(k)]); return j < 0 ? 3 : j; };
  function nudge(o) { const s = Math.sign(o.sh.k); for (const m of o.l) if (o.sh.h) m.ovx += s * 330; else m.ovy += s * 330; }

  // ---------- Sir Flip sa po dlhom kĺzaní zvezie po bruchu ----------
  const flip = { on: 0, x: 0, y: 0, a: 0, s: 1 };
  function whee(h, i, k) { flip.on = 1; const s = Math.sign(k), e = 3.5 * C + 150; S.whoosh?.(); S.tone?.(520, .05, .35, .05, { type: 'triangle', to: 980 }); tween(.95, t => { flip.on = t < 1 ? 1 : 0; const p = lerp(-e * s, e * s, t); flip.x = h ? p : cx(i); flip.y = h ? cy(i) : G.L.by + p; flip.a = h ? s * Math.PI / 2 : s > 0 ? Math.PI : 0; flip.s = s; flip.v = Math.sin(t * Math.PI); if (Math.random() < .7) P('flare', flip.x - (h ? s * 60 : 0) + rnd(-20, 20), flip.y - (h ? 0 : s * 60) + rnd(-20, 30), rnd(-60, 60), rnd(-80, 40), .5, 22, [1.5, 1.9, 2.5], { tw: 1 }); }, E.io); if (!G.world_.told('whee')) G.chat('Wheee! He does that. Do not tell him it is undignified.', 4.4); }

  // ---------- ľad pod guľkami, inovať na ráme ----------
  let ice = null, frost = null; const cv = (w, f) => { const c = document.createElement('canvas'); c.width = c.height = w; f(c.getContext('2d'), w); return G.R.texture(c, { mip: true }); };
  const mkIce = () => cv(512, (g, w) => { const q = g.createLinearGradient(0, 0, w, w); q.addColorStop(0, '#bfe6ff'); q.addColorStop(.5, '#7db8f2'); q.addColorStop(1, '#a8d4ff'); g.fillStyle = q; g.beginPath(); g.roundRect(4, 4, w - 8, w - 8, 14); g.fill(); g.save(); g.clip(); const r = G.lcg(77); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * w, l = 40 + r() * 160, a = r() * 6.3; g.strokeStyle = `rgba(255,255,255,${.12 + r() * .3})`; g.lineWidth = .8 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 14, y + Math.sin(a) * l * .5 + r() * 14, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(-60 + i * 130, 0); g.lineTo(10 + i * 130, 0); g.lineTo(-170 + i * 130, w); g.lineTo(-250 + i * 130, w); g.fill(); } g.restore(); });
  const mkFrost = () => cv(1024, (g, w) => { const r = G.lcg(5), m = 52; g.lineCap = 'round'; const crystal = (x, y, a, l, n) => { if (n < 0 || l < 5) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.lineWidth = .7 + n * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); for (let k = 1; k < 5; k++) for (const s of [-1, 1]) crystal(lerp(x, x1, k / 5), lerp(y, y1, k / 5), a + s * 1.02, l * (.44 - k * .06), n - 1); }; g.shadowColor = '#dff2ff'; g.shadowBlur = 7; for (let i = 0; i < 60; i++) { const s = i % 4, u = m + r() * (w - 2 * m), e = m - 6 + r() * 14, [x, y, a] = [[u, e, Math.PI / 2], [w - e, u, Math.PI], [u, w - e, -Math.PI / 2], [e, u, 0]][s]; g.strokeStyle = `rgba(236,248,255,${.4 + r() * .45})`; crystal(x, y, a + (r() - .5) * 1.3, 24 + r() * r() * 92, 2); } for (const [x, y] of [[m, m], [w - m, m], [w - m, w - m], [m, w - m]]) for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(242,250,255,.72)'; crystal(x, y, Math.atan2(w / 2 - y, w / 2 - x) + (r() - .5) * 1.7, 46 + r() * 70, 2); } });
  const rule = {
    start(d) { G.loadT('kin', 'kin.webp'); flip.on = 0; }, value: (d, m) => 0, keep: d => ({ mine: d.mine }), back(d, q) { d.mine = q.mine; for (const m of G.marbles) m.gh = NONE; }, async turn(d) { d.mine++; },
    tick(d, dt) { if (!st.busy && !st.over && Math.random() < dt * 1.6) P('flare', rnd(-3.4, 3.4) * C, G.L.by + rnd(-3.4, 3.4) * C, 0, 0, rnd(.5, .9), rnd(16, 30), [1.3, 1.7, 2.3], { tw: 1 }); },
    draw(d) { const R = G.R; R.mode('sprite', ice ||= mkIce()); const F = 3.5 * C - 2; spr([0, 0, 1, 1], 0, G.L.by, F, F, 0, [.62, .80, 1.05], .62); R.mode('sprite', G.T.fx); },
    drawTop(d) { const R = G.R, F = 526 + 14; R.mode('sprite', frost ||= mkFrost()); spr([0, 0, 1, 1], 0, G.L.by, F, F, 0, [1.1, 1.2, 1.35], .9); R.mode('sprite', G.T.fx); if (flip.on && G.T.kin) { const i = 12, u0 = (i % 8 + .004) / 8, u1 = (i % 8 + .996) / 8, s = 118; spr(A.shadow, flip.x + 10, flip.y + 46, s, s * .7, 0, [1, 1, 1], .7); R.mode('sprite', G.T.kin); R.quad(flip.x, flip.y - 10, s * .8, s, flip.a + Math.sin(G.time * 20) * .06, u0, .502, u1, .998, 1.05, 1.0, 1.08, 1, 0, .4, 0, 0); R.mode('sprite', G.T.fx); } },
    hello: 'Ice! Pull a marble. The whole row slides with it.'
  };
  return { drag, drop, moves, shift, nudge, rule };
};
