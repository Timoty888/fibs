'use strict';
// Čo v uličkách žije samo: Clockmakers' Steps je hodinová veža, ktorej kolesá sa roztočia, keď za ich dverami niekomu pomôžeš.
// Saltwater Steps je skalná zátoka: s každými dverami sa vráti voda do jedného jazierka a tečie dolu do ďalšieho.
window.makeSteps = (G, H) => {
  const { rnd, clamp, lerp, any, P, sc, st, spr, say, pose, E } = G, L = () => H.lane;
  // koleso: stred u, v, polomer (v šírke obrázka), dvere, ktoré ho poháňajú, smer, pootočenie zubov (z Blenderu: clk2.py)
  const GEAR = [[.303, .7793, .0796, 0, 1, 0], [.2036, .7506, .0432, 0, -1.85, .12], [.4478, .646, .0472, 1, -1, 0], [.5797, .6919, .0329, 1, 1.4, .1], [.5518, .5371, .0468, 2, 1, .05], [.4209, .5834, .0327, 2, -1.4, 0], [.4487, .4296, .0464, 3, -1, .1], [.5784, .4762, .0323, 3, 1.4, 0], [.5509, .324, .046, 4, 1, 0], [.4079, .3699, .032, 4, -1.4, .08]], PEND = [.1317, .3053, .1348];
  const g_ = GEAR.map(() => ({ a: rnd(0, 6), v: 0, on: 0, kick: 0 })), pd = { ph: 0, amp: 0, kick: 0, side: 1 }; let ld = 0, ls = 0, n = 0, last = 0;
  const load = () => { if (!ld) { ld = 1; G.loadT('gear', 'st_gear.webp'); G.loadT('pend', 'st_pend.webp'); } }, loadSea = () => { if (!ls) { ls = 1; G.loadT('ball', 'st_ball.webp'); G.loadT('fish', 'st_fish.webp'); } };
  // koľko svieti dom i: vyhraté dvere, alebo ten, pre ktorý sa práve hrá (podľa toho, koľko z úlohy je hotové)
  const lit = i => { const ln = L().ln; return i === ln.bd - 1 ? clamp(ln.mix) : L().isDone(L().STREET[ln.k].levels[i].id) && i !== ln.extra ? 1 : 0; };
  function clk(X, top, w, h, al, cut) {
    load(); const T = G.T, R = G.R, A = G.A, dt = Math.min(.05, Math.max(0, G.time - last)); last = G.time; if (!T.gear || !T.pend) return; let c = 0;
    GEAR.forEach(([u, v, r, i, dir, ph], j) => {
      const s = g_[j], on = lit(i), x = X + (u - .5) * w, y = top + v * h, q = r * w; if (on && j % 2 === 0) c++; if (on > .5 && s.on < .5 && sc.lane > .5 && !G.calm) { s.kick = 7; for (let k = 0; k < 12; k++) { const a = rnd(0, 6.28); P(k % 2 ? 'flare' : 'dot', x + Math.cos(a) * q, y + Math.sin(a) * q, Math.cos(a) * 130, Math.sin(a) * 130 - 40, rnd(.5, 1), k % 2 ? 16 : 6, [2.4, 1.7, .6], { tw: 1, drag: 2 }); } }
      s.on = on; s.v = lerp(s.v, on * .42, 1 - Math.exp(-dt * 1.6)); s.kick *= Math.exp(-dt * 1.3); s.a += dt * (s.v + s.kick) * dir; const a = al * clamp((cut - y - q) / 60 + 1); if (a < .02 || y < -q * 2 || y > G.H + q * 2) return;
      R.mode('sprite', T.fx); spr(A.shadow, x + q * .10, y + q * .16, q * 1.12, q * 1.12, 0, [1, 1, 1], .55 * a); R.mode('sprite', T.gear); const z = q * 1.06 * 1.06, k = [lerp(.40, 1.08, on), lerp(.38, 1.16, on), lerp(.58, .92, on)]; R.quad(x, y, z, z, s.a + ph, 0, 0, 1, 1, ...k, a, 0, 0, 0, 0);
      if (on > .05) { R.mode('sprite', T.fx); spr(A.glow, x - q * .25, y - q * .3, q * 1.1, q * .9, 0, [.20 * on * a, .13 * on * a, .04 * on * a], 1, 0, 0, 1); }
    });
    // kyvadlo: čím viac dverí, tým väčší rozkmit; keď hrá divadlo, kýve sa celé mesto s ním
    n = c; const all = lit(5), goal = Math.min(.20, .035 * c + .06 * all); pd.amp = lerp(pd.amp, goal, 1 - Math.exp(-dt * .8)); pd.kick *= Math.exp(-dt * .7); pd.ph += dt * 1.9; const sw = Math.sin(pd.ph), ang = sw * (pd.amp + pd.kick), x = X + (PEND[0] - .5) * w, y = top + PEND[1] * h, ln_ = PEND[2] * h, H_ = ln_ / .7273, a = al * clamp((cut - y - ln_) / 60 + 1); if (sw * pd.side < 0) { pd.side *= -1; if (sc.lane > .9 && pd.amp + pd.kick > .05 && y > -ln_ && !H.m.sheet) Sound.tone(pd.side > 0 ? 620 : 500, 0, .05, .012, { wet: .5 }); }
    if (a < .02) return; const zc = .5 - .0568, cx = x - Math.sin(ang) * zc * H_, cy = y + Math.cos(ang) * zc * H_, on = Math.min(1, .15 + c * .22), k = [lerp(.42, 1.10, on), lerp(.38, 1.10, on), lerp(.58, .95, on)]; R.mode('sprite', T.pend); R.quad(cx, cy, H_ * .1455, H_ / 2, ang, 0, 0, 1, 1, ...k, a, 0, 0, 0, 0); if (c) { R.mode('sprite', T.fx); spr(A.glow, x - Math.sin(ang) * ln_, y + Math.cos(ang) * ln_, w * .13, w * .12, 0, [.32 * on * a, .15 * on * a, .06 * on * a], 1, 0, 0, 1); }
  }
  // jazierko: stred, polomer x, y; vodopád z jazierka k do k - 1: hore, dole, polovica šírky (z Blenderu: sea2.py)
  const POOL = [[.5733, .8424, .1623, .0245], [.4414, .682, .1154, .0164], [.5537, .5682, .1073, .0123], [.4533, .4662, .0968, .0089], [.542, .3741, .0887, .0063]], FALL = [[.4399, .6974, .7836, .0349], [.5549, .5797, .661, .0329], [.4524, .4745, .5514, .0311], [.5427, .38, .4529, .0296]], TIE = [.3159, .262], LAMP = [.5, .1115];
  const pl = POOL.map((_, k) => ({ on: 0, f: k * .37, r: rnd(0, 3) })), fish = { k: -1, t: 0, d: 1, next: 4, dir: 1 }, bl = { on: 0, kick: 0, a: 0 };
  function sea(X, top, w, h, al, cut) {
    loadSea(); const T = G.T, R = G.R, A = G.A, t = G.time, dt = Math.min(.05, Math.max(0, t - last)); last = t; const at = (u, v) => [X + (u - .5) * w, top + v * h], vis = y => al * clamp((cut - y) / 60), q = w / 1080, live = sc.lane > .5 && !G.calm; R.mode('sprite', T.fx);
    POOL.forEach(([u, v, rx, ry], k) => {
      const s = pl[k], on = lit(k), [x, y] = at(u, v), a = vis(y) * (s.on = lerp(s.on, on, 1 - Math.exp(-dt * 2.2))); if (on > .5 && !s.was && live) { splash(x, y, w * rx, 1); } s.was = on > .5; if (a < .02 || y < -200 || y > G.H + 300) return; const f = .8 + .2 * Math.sin(t * 1.7 + k * 1.3);
      spr(A.glow, x, y, rx * w * 1.5, ry * h * 2.6, 0, [.03 * f * a, .30 * f * a, .28 * f * a], 1, 0, 0, 1); s.r += dt / 2.6; if (s.r > 1) { s.r = 0; s.x = rnd(-.5, .5); s.y = rnd(-.4, .4); } const e = E.out(s.r), z = .12 + .42 * e, m = (1 - s.r) * a * .55; spr(A.ring, x + (s.x || 0) * rx * w, y + (s.y || 0) * ry * h, rx * w * z, ry * h * z * 1.05, 0, [.5 * m, 1.1 * m, 1.0 * m], 1, 0, 0, 1);
      for (let i = 0; i < 4; i++) { const g = Math.max(0, Math.sin(t * (1.3 + i * .37) + i * 2.4 + k)) ** 6 * a; if (g > .04) spr(A.flare, x + Math.sin(i * 2.3 + k) * rx * w * .7, y + Math.cos(i * 3.1 + k) * ry * h * .6, 26 * q, 26 * q, 0, [1.2 * g, 2 * g, 1.9 * g], 1, 0, 0, 1); }
    });
    FALL.forEach(([u, v0, v1, hw], i) => {
      const [x, y0] = at(u, v0), [, y1] = at(u, v1), a = al * pl[i + 1].on * clamp((cut - y1) / 60 + 1); if (a < .02 || y1 < -100 || y0 > G.H + 100) return; const H_ = y1 - y0;
      for (let j = 0; j < 9; j++) { const p = (t * (.62 + .05 * (j % 3)) + j * .377 + i * .2) % 1, ox = Math.sin(j * 2.4) * hw * w * (.70 + .16 * p), y = y0 + H_ * p ** 1.35, g = a * Math.sin(Math.PI * Math.min(1, p * 1.04)) * .55; if (y > cut) continue; spr(A.streak, x + ox, y, H_ * .17, 5.5 * q, Math.PI / 2, [.65 * g, 1.15 * g, 1.1 * g], 1, 0, 0, 1); }
      for (let j = 0; j < 4; j++) { const p = (t * .9 + j / 4) % 1, g = a * (1 - p) * .34; spr(A.glow, x + Math.sin(j * 2.1 + i) * hw * w * .8, y1 - 6 * q - 16 * p * q, (26 + 26 * p) * q, (16 + 14 * p) * q, 0, [.6 * g, 1 * g, .95 * g], 1, 0, 0, 1); }
      if (live && Math.random() < dt * 5 * a) P('dot', x + rnd(-1, 1) * hw * w, y1 - 4, rnd(-50, 50), rnd(-120, -40), rnd(.3, .6), rnd(3, 6) * q + 1, [1.0, 1.7, 1.6], { g: 420 });
    });
    for (let i = 0; i < 14; i++) { const u = .06 + .9 * ((i * .618) % 1), g = Math.max(0, Math.sin(t * .9 + i * 2.7)) ** 8 * al, [x, y] = at(u, .952 + .04 * ((i * .381) % 1)); if (g > .04 && y < cut) spr(A.flare, x, y, 30 * q, 12 * q, 0, [1.3 * g, 1.1 * g, .8 * g], 1, 0, 0, 1); }
    { const on = lit(5) * al, [x, y] = at(...LAMP); if (on > .02 && y < cut) { const f = on * (.75 + .25 * Math.sin(t * 1.4)); spr(A.glow, x, y, 260 * q, 220 * q, 0, [.8 * f, .58 * f, .24 * f], 1, 0, 0, 1); spr(A.flare, x, y, 150 * q, 150 * q, t * .1, [1.1 * f, .85 * f, .5 * f], .8, 0, 0, 1); } }
    // balón leteckej pošty: vyrastie zo strechy, keď listy odletia
    bl.on = lerp(bl.on, lit(4), 1 - Math.exp(-dt * 1.5)); bl.kick *= Math.exp(-dt * .8); if (bl.on > .02 && T.ball) { const [x, y] = at(...TIE), k = E.io(clamp(bl.on)), sw = Math.sin(t * .8) * .035 + bl.kick * Math.sin(t * 5), up = (150 + 100 * k + 9 * Math.sin(t * 1.1) + 260 * bl.kick) * q, bh = 168 * q * (.35 + .65 * k), bx = x - 14 * q + Math.sin(t * .6) * 10 * q, by = y - up, a = vis(by) * Math.min(1, bl.on * 2.5); if (a > .02) { R.mode('sprite', T.fx); const x1 = bx, y1 = by + bh * .92, dx = x1 - x, dy = y1 - y, l = Math.hypot(dx, dy); if (l > 4) spr(A.white, (x + x1) / 2, (y + y1) / 2, l / 2, 1.3 * q, Math.atan2(dy, dx), [.95, .86, .72], .8 * a); R.mode('sprite', T.ball); R.quad(bx, by, bh * .75, bh, sw, 0, 0, 1, 1, 1, 1, 1, a, 0, 0, 0, 0); R.mode('sprite', T.fx); spr(A.glow, bx, by + bh * .45, bh * .8, bh * .7, 0, [.34 * a, .18 * a, .07 * a], 1, 0, 0, 1); } }
    // rybka: občas vyskočí z jazierka, do ktorého sa vrátila voda
    if ((fish.next -= dt) < 0 && fish.k < 0) { const l = POOL.map((_, k) => k).filter(k => lit(k) > .9); fish.next = rnd(5, 9); if (l.length && sc.lane > .5) jump(any(l)); }
    if (fish.k >= 0 && T.fish) { const [u, v, rx] = POOL[fish.k], [x, y] = at(u, v); fish.t += dt / .85; const p = fish.t, X_ = x + fish.dir * (p - .5) * rx * w * .9, Y_ = y - Math.sin(p * Math.PI) * 105 * q, z = 34 * q, sl = -Math.cos(p * Math.PI) * 1.05 * fish.dir, a = vis(Y_); if (p >= 1) { if (sc.lane > .5) splash(X_, y, rx * w * .3, .4); fish.k = -1; } else { R.mode('sprite', T.fish); R.quad(X_, Y_, z, z, fish.dir > 0 ? sl : sl, fish.dir > 0 ? 0 : 1, 0, fish.dir > 0 ? 1 : 0, 1, 1.1, 1.1, 1.1, a, 0, 0, 0, 0); if (Math.random() < .5) P('dot', X_, Y_ + 10, rnd(-20, 20), rnd(0, 40), .35, 4 * q + 1, [1, 1.7, 1.6], { g: 500 }); } }
  }
  const splash = (x, y, r, k) => { for (let i = 0; i < 26 * k + 6; i++) { const a = rnd(-2.6, -.5); P('dot', x + rnd(-.5, .5) * r, y, Math.cos(a) * rnd(60, 260) * (.5 + k * .5), Math.sin(a) * rnd(120, 380) * (.5 + k * .5), rnd(.4, .8), rnd(3, 8), [.9, 1.7, 1.6], { g: 760 }); } P('ring', x, y, 0, 0, .5, 16 + 14 * k, [.4, 1.0, .9], { grow: 1.6, add: 1 }); Sound.noise(0, .22, .05 + .06 * k, 1400, 500); if (k > .6) { Sound.bell(4, .05, .05); Sound.bell(8, .16, .05); Sound.bell(11, .28, .04); } }, jump = k => { fish.k = k; fish.t = 0; fish.dir = Math.random() < .5 ? -1 : 1; const g = L().geo(); splash((POOL[k][0] - .5) * g.w - fish.dir * POOL[k][2] * g.w * .45, g.top + POOL[k][1] * g.h, 30, .3); };
  function tapSea(px, py, at) {
    for (let k = 0; k < POOL.length; k++) { const [u, v, rx, ry] = POOL[k], g = L().geo(), [x, y] = at(u, v); if (Math.abs(px - x) > rx * g.w || Math.abs(py - y) > Math.max(ry * g.h, 34)) continue; if (!lit(k)) { Sound.clink(.3); pose('l_u', 1.6); say(any(['No tide in that one yet. It comes back door by door.', 'I left a duck in there once. Four years ago. He is fine.']), 2.8); } else if (fish.k < 0) jump(k); return 1; }
    const [x, y] = at(...TIE); if (bl.on > .5 && Math.hypot(px - x, py - (y - 250 * L().geo().k)) < 110) { bl.kick = .32; Sound.lift ? Sound.tone(300, 0, .5, .06, { to: 520 }) : 0; return 1; } return 0;
  }
  // Baker's Row: z komínov domov, kde sa zase pečie, ide dym; veľká pec hore blčí
  const CHIM = [[.361, .568], [.759, .450], [.375, .349], [.724, .265], [.391, .187]], OVEN = [.547, .226];
  function bak(X, top, w, h, al, cut) {
    const A = G.A, t = G.time, q = w / 1080, R = G.R; R.mode('sprite', G.T.fx);
    CHIM.forEach(([u, v], i) => { const on = lit(i) * al; if (on < .02) return; const x = X + (u - .5) * w, y = top + v * h; if (y > cut || y < -60 || y > G.H + 200) return; for (let j = 0; j < 6; j++) { const p = (t * .16 + j / 6 + i * .13) % 1, a = on * Math.sin(Math.PI * Math.min(1, p * 1.25 + .06)) * (1 - p) * 1.1; if (a < .01) continue; const z = (20 + 62 * p) * q; spr(A.glow, x + (Math.sin(t * .7 + j * 1.9 + i) * 10 * p + 46 * p * p) * q, y - (6 + 170 * p) * q, z * 1.15, z, 0, [1, .90, .92], a); } });
    { const on = lit(5) * al, x = X + (OVEN[0] - .5) * w, y = top + OVEN[1] * h; if (on > .02 && y < cut && y > -200) { const f = on * (.7 + .18 * Math.sin(t * 9.1) * Math.sin(t * 3.7) + .12 * Math.sin(t * 14.3)); spr(A.glow, x, y, 250 * q, 220 * q, 0, [.62 * f, .28 * f, .06 * f], 1, 0, 0, 1); spr(A.glow, x + Math.sin(t * 6) * 8 * q, y + 14 * q, 86 * q, 80 * q, 0, [.9 * f, .55 * f, .18 * f], 1, 0, 0, 1); if (sc.lane > .5 && Math.random() < .12) P('dot', x + rnd(-40, 40) * q, y + rnd(-10, 40) * q, rnd(-20, 20), rnd(-120, -50), rnd(.8, 1.6), rnd(2, 5), [2.4, 1.2, .3], { tw: 1 }); } }
  }
  // ťuknutie: koleso sa pretočí, kyvadlo dostane šťuchanec, z jazierka vyskočí rybka
  function tap(px, py) {
    const ln = L().ln; if (ln.k !== 'clk' && ln.k !== 'sea') return 0; const g = L().geo(), at = (u, v) => [(u - .5) * g.w, g.top + v * g.h]; if (ln.k === 'sea') return tapSea(px, py, at); for (let j = 0; j < GEAR.length; j++) { const [u, v, r, i] = GEAR[j], [x, y] = at(u, v); if (Math.hypot(px - x, py - y) > Math.max(r * g.w, 44)) continue; if (!lit(i)) { Sound.clink(.4); Sound.tone(120, 0, .12, .10, { to: 90 }); g_[j].kick = .8; pose('l_u', 1.6); say(any(['Stuck. It turns when somebody behind that door does.', 'It is asleep. Like the door above it.']), 2.8); return 1; } g_.forEach((s, k) => { if (GEAR[k][3] === i) s.kick = 9; }); for (let k = 0; k < 7; k++) Sound.tone(1500 + 90 * k, k * .055, .03, .035, { wet: .2 }); Sound.bell(3 + i * 2, .38, .07); return 1; }
    const [x, y] = at(PEND[0], PEND[1] + PEND[2]); if (Math.hypot(px - x, py - y) < 90) { pd.kick = .28; Sound.bell(1, 0, .12); Sound.bell(5, .06, .05); return 1; } return 0;
  }
  // prvý vyhratý dom v ulici: Fibs ukáže, čo sa pohlo
  const first = { bak: 'Smoke. Out of a chimney. First time in four years.', clk: 'Did you see that? The wheels. They MOVED.', sea: 'Water! In the pool! It came BACK!' };
  // čo sa má okrem domu rozsvietiť s ním: jazierko a vodopád z neho
  const holes = (k, i) => k !== 'sea' || i > 4 ? [] : [[POOL[i][0], POOL[i][1], POOL[i][2] * 1.45, POOL[i][3] * 2.2 + .012], ...(i ? [[FALL[i - 1][0], (FALL[i - 1][1] + FALL[i - 1][2]) / 2, FALL[i - 1][3] * 3.4, (FALL[i - 1][2] - FALL[i - 1][1]) * .85]] : [])];
  return { first, holes, POOL, FALL, fish, bl, draw: (k, ...a) => { if (k === 'clk') clk(...a); else if (k === 'sea') sea(...a); else if (k === 'bak') bak(...a); }, tap, GEAR, PEND, g_, pd };
};
