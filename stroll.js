'use strict';
// Čo bude so zápisníkom ďalej. Kto ho dal Barnabymu, vidí, ako sa v jednom okne rozsvieti lampa, a odvtedy je to okno, čo svieti najdlhšie.
// Kto ho vrátil do múra, tomu Barnaby raz za návštevu prejde s lampášom po nábreží, zastane jeden kameň pred tým uvoľneným, pozrie na vodu a ide ďalej. Po dvanástich výhrach pozrie dolu, a potom hore.
// Obrázok assets/barnw.webp (blender/kin.py barn0..2, barnpack.py): ide, pozerá dolu, pozerá hore.
window.makeStroll = (G, H) => {
  const { A, P, E, clamp, lerp, rnd, sc, spr, wait, pose, spotX, spotY } = G, S = () => H.S, D = () => S()?.sec, live = () => H.m.on && !H.m.sheet && sc.map > .95 && sc.lane < .02 && !H.post?.guest && !H.dare?.guest, pan = x => clamp(x / G.W * 1.4, -1, 1);
  const DOOR = .660, V = .8990, HG = 80;
  let lamp = 0 /* koľko sekúnd ubehlo od chvíle, keď zápisník dostal; 0 = dnes ho nedostal */, man = null, due = 0;

  // ---------- jedno okno ----------
  const own = () => H.homes.stg('clk') > 9; /* strecha s vikierom už stojí; dovtedy svieti v jeho starom okne */
  const pane = () => { if (own()) { const g = H.homes.geo('clk'); return [g.x - .540 * g.w, g.y - .955 * g.w, .070 * g.w, .070 * g.w, 1]; } const q = H.place(1); return [spotX(q), spotY(q), 22, 26, 0]; };
  const at = () => { const [x, y] = pane(); return own() ? [spotX({ u: .652 }), spotY({ v: .66 })] : [x, y - 40]; };
  const read = () => { lamp = .001; };

  // ---------- večerná prechádzka ----------
  function go(first) {
    if (man || !live()) return 0; const st = H.sec.ST.u, k = st < DOOR ? 1 : -1, found = H.sec.third(); G.loadT('barnw', 'barnw.webp').catch(() => {}); man = { t: 0, u: DOOR, a: 0, ph: 0, d: -k, f: 0, k, to: st + k * (found ? .046 : .060), end: st - k * .085, v: Math.abs(DOOR - st - k * .06) / 7, s: 0, hop: -9, found, first };
    if (first) { const a = sc.cu, b = clamp((DOOR + st) / 2, .5 - G.L.b.m, .5 + G.L.b.m); H.nx.still(); if (Math.abs(b - a) > .01) { let off = 0; void G.tween(1.5, t => { if (H.m.drag || !live()) off = 1; if (!off) sc.cu = lerp(a, b, t); }, E.io); } }
    return 1;
  }
  function walk(dt) {
    const q = man, step = () => { q.s += dt; if (q.s > .42) { q.s = 0; if (Math.abs(spotX(q)) < G.W * .5) Sound.noise(0, .05, .018, 520, 300, { q: 2, pan: pan(spotX(q)) }); } }; q.t += dt; if (!G.T.barnw) return; if (q.first) H.sec.quiet();
    if (q.ph === 0) { q.a = Math.min(1, q.a + dt * 2); const l = q.to - q.u, s = q.v * dt; step(); if (Math.abs(l) <= s) { q.u = q.to; q.ph = 1; q.w = 0; } else q.u += Math.sign(l) * s; return; }
    if (q.ph === 1) { q.w += dt; q.f = q.w < .5 ? 0 : q.found && q.w > 1.9 ? 2 : 1; if (q.w > (q.found ? 4.6 : 2.6)) { q.ph = 2; q.f = 0; if (q.first && live()) { pose('l_ur', 5); G.say('He walks past it every night. Every. Night.', 5); } } return; }
    step(); q.u += Math.sign(q.end - q.u) * q.v * dt; if (Math.abs(q.end - q.u) < .03) q.a -= dt * 1.4; if (q.a <= 0) man = null;
  }
  const tap = (x, y) => { if (!man || man.a < .5 || Math.abs(x - spotX(man)) > 62 || y > spotY({ v: V }) + 16 || y < spotY({ v: V }) - 190) return false; man.hop = G.time; Sound.tock(); G.idle = 0; H.F.bubble('barn', 'Good evening. I am not out for a walk. I am early for tomorrow.', spotX(man), spotY({ v: V }) - 180); return true; };

  function draw() {
    const d = D(), a0 = clamp(sc.map * 1.6 - .6) * (1 - sc.lane), t = G.time; if (a0 < .02 || !d || H.post?.guest || H.dare?.guest) return; const { R, T } = G;
    if (d.e === 'b' && !(G.town.past > 0)) { const [x, y, w, h, rd] = pane(), k = !lamp ? .55 : lamp < 1.2 ? 0 : E.out(clamp((lamp - 1.2) / .35)) * (lamp < 1.75 ? .55 + .45 * Math.abs(Math.sin(lamp * 23)) : 1) * (1 + .5 * Math.exp(-(lamp - 1.2) * 1.4)); if (Math.abs(x) < G.W / 2 + 120) { R.mode('sprite', T.fx); if (lamp && lamp < 1.6) spr(rd ? A.dot : A.white, x, y, w * (rd ? 1.5 : 1), h * (rd ? 1.5 : 1), 0, [.05, .03, .12], a0 * .86 * clamp(lamp * 6) * (1 - clamp((lamp - 1.2) / .35)), 0, 0, 0); if (k > 0) { const f = 1 + .05 * Math.sin(t * 7.1) * Math.sin(t * 2.3); spr(A.glow, x, y, w * 3.4 * f, h * 3.4 * f, 0, [1.05 * k, .58 * k, .17 * k], a0 * .85, 0, 0, 1); spr(A.dot, x, y, w * 1.1, h * 1.1, 0, [1.5 * k, 1.0 * k, .42 * k], a0 * .5 * k, 0, 0, .7); } } }
    if (man && T.barnw && man.a > 0) { const q = man, x = spotX(q), y = spotY({ v: V }), go_ = q.ph !== 1, w = go_ ? Math.abs(Math.sin(t * 7)) : 0, e = (t - q.hop) / .5, j = e > 0 && e < 1 ? Math.sin(e * Math.PI) * 26 : 0, br = go_ ? 0 : Math.sin(t * 2) * .012, a = a0 * clamp(q.a), hw = HG * .8, lx = x - q.d * -HG * .56, ly = y - HG * .50 - w * 6 - j; if (Math.abs(x) > G.W / 2 + 160) return;
      R.mode('sprite', T.fx); spr(A.glow, x + q.d * HG * .56, ly, 150, 130, 0, [.72, .42, .14], a * (.8 + .12 * Math.sin(t * 5.3)), 0, 0, 1); spr(A.shadow, x, y - 2, hw * .62, 11, 0, [1, 1, 1], .62 * a); R.mode('sprite', T.barnw); const u0 = (q.f + .004) / 3, u1 = (q.f + .996) / 3; R.quad(x, y - HG * (1 + br) + HG * .066 - w * 6 - j, hw * (1 - br), HG * (1 + br), go_ ? Math.sin(t * 7) * .04 : 0, q.d > 0 ? u0 : u1, .002, q.d > 0 ? u1 : u0, .998, 1.02, .97, 1.02, a, 0, .3, 0, 0); R.mode('sprite', T.fx); spr(A.glow, x + q.d * HG * .56, ly, 34, 34, 0, [1.5, .95, .32], a * .8, 0, 0, 1); }
  }
  function tick(dt) {
    if (lamp) lamp += dt; if (man) walk(dt); else if (due > 0 && live() && !H.sec.hush && !G.$('map').classList.contains('news')) { const x = spotX({ u: DOOR }), z = spotX(H.sec.ST); if (Math.max(x, z) > -G.W * .5 && Math.min(x, z) < G.W * .5 && (due -= dt) <= 0) go(0); }
  }
  function enter() { lamp = 0; man = null; const d = D(); due = d?.e === 'w' && d.h & 32 ? rnd(16, 30) : 0; if (d?.e === 'w') G.loadT('barnw', 'barnw.webp').catch(() => {}); }
  return { draw, tick, enter, tap, go, read, at, get man() { return man; }, get lamp() { return lamp; } };
};
