'use strict';
// Sedem tajomstiev mesta: niektoré veci odpovedia až na tretie ťuknutie. Barnabyho žena si ich kedysi zapísala do zápisníka (notes.js), ktorý leží za uvoľneným kameňom na nábreží.
// Prvé sa má stať náhodou; až potom jeden kameň znie duto. Nové tajomstvo príde najviac jedno medzi dvoma výhrami. Po každom ostane v meste jedna malá tichá živá vec.
// Nikde sa nič nepočíta a nič sa nesľubuje: kto o tom nevie, o nič neprišiel.
// Uložené v S.sec = { f: nájdené v poradí, w: výhry pri poslednom, at: čas posledného, w0: výhry pri prvom, h: ktoré vety už Fibs povedala (bity), s: 1 = kameň je vonku, c: miesta (loď, strom), r: čo už hráč v zápisníku videl, p: strana, ln: hráčov riadok, e: 'b' dal ho Barnabymu, 'w' vrátil do múra, ew: výhry vtedy }
window.makeSecret = (G, H) => {
  const { A, P, E, clamp, lerp, rnd, sc, spr, wait, pose, spotX, spotY } = G, S = () => H.S, D = () => S().sec ||= { f: [], c: {} }, has = id => !!S().sec?.f.includes(id), n = () => S().sec?.f.length || 0, total = () => H.kin.total();
  const KERB = 12, STONE = 13, WATER = 16, BOAT = 15, TREE = 7, CHIM = 4, HILL = 1, SKY = 0, TOWER = 8, SPIRE = 9, IDS = ['moon', 'smoke', 'boat', 'tree', 'water', 'hill', 'tower'];
  const BOATS = [[.134, .934], [.268, .933], [.660, .940], [.815, .933], [.974, .941]], TREES = [[.606, .372], [.453, .400], [.499, .533], [.584, .562]], SMOKE = { 3: [.195, .506], 5: [.380, .518], 6: [.471, .465], 7: [.653, .501], 8: [.742, .421], 20: [.794, .239] }, HATCH = { u: .5437, v: .262 };
  const guest = () => H.post?.guest || H.dare?.guest, live = () => H.m.on && !H.m.sheet && sc.map > .95 && sc.lane < .02 && !guest(), pan = x => clamp(x / G.W * 1.4, -1, 1), F = (c, r) => [c / 8, r / 4, (c + 1) / 8, (r + 1) / 4], flip = q => [q[2], q[1], q[0], q[3]];
  let last = null, ev = null, peek = 0 /* mesiac sa tvári, že spí */, face = 0, ph = 0 /* kde plávajú kačky */, smoke = null, rid = 0, rat = 0, knock = null, up = null /* periskop, ktorý vykukol sám */, tell = null /* veta, ktorá čaká, kým Fibs dohovorí tú predošlú */, upT = 40;

  // ---------- čo je pod prstom ----------
  const nearest = (l, x, y, r) => { const q = l.map((p, i) => [i, Math.hypot(spotX({ u: p[0] }) - x, spotY({ v: p[1] }) - y)]).sort((a, b) => a[1] - b[1])[0]; return q && q[1] < r ? q[0] : -1; };
  const open = () => { const [x, y] = G.moon(); return [[0, 0], [-46, 0], [46, 0], [0, 46], [0, -40]].every(d => H.eye.at(x + d[0], y + d[1]).k === SKY); }; // nezakrýva mesiac strecha alebo veža?
  function kind(x, y) {
    const [mx, my] = G.moon(); if (Math.hypot(x - mx, y - my) < 84 && open()) return { id: 'moon', x: mx, y: my, r: 400 };
    const q = H.eye.what(x, y), b = nearest(BOATS, x, y, 125); if (q.k === BOAT || b >= 0 && y > spotY({ v: .90 }) && q.k !== KERB && q.k !== STONE) return { id: 'boat', i: b >= 0 ? b : nearest(BOATS, x, y, 1e9), r: 220 };
    if (y > G.L.wy + 6 && y < G.L.wy + 260 && q.k === WATER || q.k === WATER && q.v < 1) return { id: 'water', r: 260 };
    if (q.k === CHIM) return { id: 'smoke', g: q.g, u: q.u, v: q.v, r: 90 };
    if (q.k === TREE) { const i = nearest(TREES, x, y, 170); return i < 0 ? null : { id: 'tree', i, r: 170 }; }
    if (q.k === TOWER || q.k === SPIRE) return { id: 'tower', r: 320 }; if (q.k === HILL) return { id: 'hill', r: 300, q }; return null;
  }
  const late = () => { const d = S().sec; return !d?.f.length || total() > d.w || Date.now() - d.at > 6 * 3600e3; }, may = id => has(id) || (S().lv || 0) >= 1 && late() && (id !== 'tower' || n() >= 6);
  function tap(x, y) { // volá sa pred obyčajnými odpoveďami mesta; 0 = nech odpovie mesto
    if (!live() || !H.eye.map) return 0; const q = kind(x, y); if (!q) { last = null; return 0; }
    const same = last && last.id === q.id && G.time - last.t < 7 && Math.hypot(last.x - x, last.y - y) < q.r; last = { ...q, x, y, n: same ? last.n + 1 : 1, t: G.time }; if (ev && ev.id === q.id && ev.t < ev.d * .8) return 1;
    if (q.id === 'moon') moonTap(q, last.n); const third = last.n % 3 === 0; if (third && may(q.id)) { fire(q.id, { ...q, x, y }); return 1; }
    if (third && !has(q.id) && S().sec?.s && !late() && !(D().h & 8)) wait(1.8).then(() => { if (live() && G.chat('Never two in one evening. It says so. I did not read it.', 4.2)) { D().h |= 8; H.save(); pose('l_u', 4); } }); return q.id === 'moon' ? 1 : 0;
  }
  function moonTap(q, k) { G.idle = 0; Sound.bell(k > 1 ? 2 : 0, 0, .1, pan(q.x)); P('ring', q.x, q.y, 0, 0, .8, 52, [1.3, 1.25, .9], { grow: 1.5 }); if (k > 1) peek = 7; H.eye.touched(); }

  // ---------- tajomstvo ----------
  const SAY = { moon: 'It winked at you. It has never winked at me. I do not mind. Much.', smoke: () => `${/^[AEFHILMNORSX8]/.test(let_()) ? 'An' : 'A'} ${let_()}. In smoke. I taught it that. No, I did not.`, boat: 'Ducks. Do not tell Moss. He knows. Do not tell him you know.', tree: 'That owl owes me money.', water: 'Somebody winds that. Sundays. I name no names. He owns forty clocks.', hill: 'It never says that to me. To me it says: not you again.', tower: 'Swallows. Out of a clock. And they say I make things up.' };
  const LOOK = { moon: 'l_ur', smoke: 'l_u', boat: 'l_r', tree: 'l_ur', water: 'l_r', hill: 'l_ur', tower: 'l_u' }, DUR = { moon: 5.2, smoke: 6.4, boat: 5, tree: 5, water: 6.6, hill: 4, tower: 6 }, AT = { moon: 2.6, smoke: 3, boat: 2.4, tree: 2.4, water: 4, hill: 3.2, tower: 2.2 };
  const let_ = () => (H.badge.first(S().name || 'Keeper') || 'K');
  const song = (v = .075, k = 5) => [4, 6, 7, 6, 9, 8, 7, 6].slice(0, k).forEach((q, i) => Sound.bell(q, i * .24, v)); // jej pesnička, tá, ktorú naučila Otta
  function fire(id, q) {
    const first = !has(id), d = D(); if (first) { d.f.push(id); d.w = total(); d.at = Date.now(); d.w0 ??= d.w; } G.idle = 0; ev = { id, t: 0, d: DUR[id], u: H.eye.at(q.x, q.y).u, x: q.x, y: q.y, q, s: 0 }; START[id]?.(ev, q, d); H.eye.touched(); H.nx.still(); H.save(); Feel.buzz(12);
    if (first) wait(AT[id]).then(() => { if (!H.m.on) return; song(); const x = id === 'moon' ? G.moon()[0] : spotX(ev || { u: .5 }); H.B.gain(10, x, id === 'moon' ? G.moon()[1] : q.y); wait(1.5).then(() => { const t = SAY[id]; tell = { t: t.call ? t() : t, p: LOOK[id], n: 30 }; }); });
  }
  const ONCE = 'It did that once before. For somebody else. She wrote it down. She wrote everything down.'; // pri prvom tajomstve to povie sama o chvíľu; kto odišiel, počuje to nabudúce
  const START = {
    moon: () => { Sound.tone(392, .5, .5, .05, { to: 440, wet: .7 }); Sound.bell(9, 1.9, .10); Sound.bell(11, 2.02, .07); },
    smoke: (e, q) => { const c = H.eye.at(q.x, q.y), l = H.badge.strokes(let_()), o = [], k = G.WIDE ? .72 : 1; let len = 0; for (const s of l) for (let i = 1; i < s.length; i++) len += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); const gap = Math.max(.052, len / 64); for (const s of l) { let r = 0; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], w = Math.hypot(b[0] - a[0], b[1] - a[1]); while (r < w) { o.push([lerp(a[0], b[0], r / w) * 190 * k, lerp(a[1], b[1], r / w) * 240 * k, rnd(6.28), rnd(.8, 1.2)]); r += gap; } r -= w; } } smoke = { l: o, u: q.u ?? c.u, v: (q.v ?? c.v) - .012, k }; Sound.noise(0, 1.6, .07, 300, 700, { wet: .6, pan: pan(q.x), att: .5 }); Sound.tone(150, 0, .22, .07, { to: 230, pan: pan(q.x) }); },
    boat: (e, q, d) => { d.c.b = q.i; ph = -.2; [.35, .55, 1.5].forEach(t => Sound.tone(430, t, .11, .06, { to: 300, type: 'sawtooth', lp: 1300, pan: pan(q.x) })); [1.0, 1.12, 1.24].forEach(t => Sound.tone(900, t, .06, .035, { to: 1100, type: 'triangle', pan: pan(q.x) })); },
    tree: (e, q, d) => { d.c.t = q.i; leaves(q.x, q.y, 12); [.9, 1.5].forEach((t, i) => Sound.tone(330, t, i ? .5 : .22, .10, { to: 300, wet: .6, pan: pan(q.x) })); },
    water: (e, q) => { e.v = 0; Sound.noise(0, .9, .06, 400, 900, { wet: .4, pan: pan(q.x) }); [1.2, 2.5, 3.7].forEach(t => [0, .06, .12].forEach(k => Sound.noise(t + k, .02, .05, 3200, 2600, { pan: pan(q.x) }))); for (let i = 0; i < 3; i++) P('ring', q.x, q.y, 0, 0, 1 + i * .3, 20 + i * 14, [.6, .7, 1.3], { grow: 2.4 }); },
    hill: (e, q) => { H.eye.hill(H.eye.at(q.x, q.y), 3); const x = q.x * .6, y = q.y - 40; wait(2.7).then(() => { if (!live()) return; H.eye.shout('...you first.', x, y, 1.06); Sound.tone(294, 0, .22, .07, { to: 330, wet: .9 }); Sound.tone(262, .26, .5, .07, { to: 220, wet: .9 }); }); },
    tower: () => { Sound.tock(); Sound.noise(.1, .3, .05, 500, 260, { q: 3, wet: .3 }); for (let i = 0; i < 16; i++) Sound.noise(.35 + i * .07, .04, .05, 1700, 900, { pan: rnd(-.5, .5) }); for (let i = 0; i < 9; i++) Sound.tone(rnd(2300, 3100), .5 + i * .17, .07, .02, { to: rnd(2600, 3600), type: 'triangle', wet: .5, pan: rnd(-.6, .6) }); }
  };
  const leaves = (x, y, k) => { Sound.noise(0, .30, .06, 2600, 1200, { wet: .3, pan: pan(x) }); for (let i = 0; i < k; i++) P('shard2', x + rnd(-30, 30), y + rnd(-26, 26), rnd(-60, 60), rnd(-60, 30), rnd(.9, 1.8), rnd(4, 7), [.20, .55, .34], { g: 46, drag: .8, rot: rnd(6.28), vr: rnd(-5, 5), add: .1 }); };

  // ---------- kameň, ktorý nevie spievať ----------
  const ST = { get u() { return .0644 + (G.WIDE && G.L.R[1] < 0 ? 22 : 11) * .0363; }, v: .9182 }, onStone = (x, y, r = 1) => Math.abs(x - spotX(ST)) < Math.max(46, G.L.R[2] * .0172 * r) && Math.abs(y - spotY(ST)) < 34;
  const row = (x, y) => Math.abs(y - spotY(ST)) < 34 && Math.abs(x - spotX(ST)) < G.L.R[2] * .0172 * 5;
  function stone(x, y) {
    if (!n()) return 0; const d = D(); if (!onStone(x, y)) { if (!d.s && row(x, y)) wait(.12).then(() => { rat = 1; Sound.noise(0, .05, .05, 500, 260, { q: 3 }); Sound.noise(.08, .04, .04, 460, 240, { q: 3 }); }); return 0; } G.idle = 0; last = null; H.eye.touched(); // susedné kamene zahrajú tón a tento pri tom hrkne
    if (d.s) { Sound.noise(0, .25, .06, 300, 160, { q: 2 }); H.nbk.open(); return 1; }
    const X = spotX(ST), Y = spotY(ST), k = knock && G.time - knock.t < 9 ? knock.n + 1 : 1; knock = { n: k, t: G.time }; H.nx.still(); rat = 1.4; Sound.tone(96, 0, .22, .34, { to: 72, wet: .5 }); Sound.tone(410, 0, .05, .16, { to: 300 }); Sound.noise(0, .10, .10, 700, 240, { q: 1, wet: .6 }); Feel.buzz(14); for (let i = 0; i < 6 + k * 4; i++) P('dot', X + rnd(-50, 50), Y + 12, rnd(-40, 40), rnd(-30, 20), rnd(.5, 1.1), rnd(3, 6), [.62, .52, .5], { g: 200, add: .25 });
    if (k > 2) { d.s = 1; H.save(); ev = { id: 'stone', t: 0, d: 1.5, u: ST.u, y: Y, s: 0 }; Sound.noise(.1, .9, .12, 260, 130, { q: 2, wet: .4 }); wait(1.35).then(() => { if (H.m.on) H.nbk.open(1); }); } return 1;
  }

  // ---------- kreslenie ----------
  const eyes = () => G.R.mode('sprite', G.T.eyes);
  function draw() {
    if (sc.map < .02 || sc.lane > .98 || !G.T.eyes || guest() || !n() && !ev && !peek) return; const a0 = clamp(sc.map * 1.6 - .6) * (1 - sc.lane), t = G.time, e = ev; if (a0 < .02) return; const wide = G.W / 2 + 90, is = id => e && e.id === id ? e : null, d = S().sec, z = G.L.R[2] / 3380, zz = Math.max(.8, z);
    if (face > .01) { const m = is('moon'), [x, y] = G.moon(), f = !m ? 5 : m.t < .55 ? 5 : m.t < 1.9 ? 6 : m.t < 2.6 ? 7 : m.t < 3.9 ? 6 : 5, b = m && f !== 5 ? 1 + .06 * Math.sin(clamp((m.t - .55) / .3) * Math.PI) : 1; eyes(); spr(F(f, 3), x, y, 54 * b, 54 * b, m ? .05 * Math.sin(m.t * 2.2) : 0, [1.75, 1.68, 1.12], a0 * face, 0, 0, 0); }
    if (rid && has('hill')) { const x = spotX(rid), y = spotY(rid); if (Math.abs(x) < wide) { G.R.mode('sprite', G.T.fx); const q = .85 + .15 * Math.sin(t * 1.3) * Math.sin(t * 3.1); spr(A.glow, x, y, 26 * zz, 24 * zz, 0, [1.3 * q, .72 * q, .24 * q], a0 * .6, 0, 0, 1); spr(A.white, x - 3.2 * zz, y, 2.6 * zz, 4.4 * zz, 0, [2.1 * q, 1.3 * q, .5 * q], a0, 0, 0, .3); spr(A.white, x + 3.2 * zz, y, 2.6 * zz, 4.4 * zz, 0, [2.1 * q, 1.3 * q, .5 * q], a0, 0, 0, .3); } }
    tower_(a0, t, is('tower'), zz); smoke_(a0, t, is('smoke'), zz); if (d?.c?.t !== undefined && has('tree')) owl(a0, t, is('tree'), TREES[d.c.t], zz); if (d?.s || rat > 0 || is('stone')) stone_(a0, t, is('stone')); if (d?.c?.b !== undefined && has('boat')) ducks(a0, t, is('boat'), BOATS[d.c.b], zz); const w = is('water') || up; if (w) scope(a0, w);
  }
  function smoke_(a0, t, e, z) {
    if (has('smoke')) { const c = SMOKE[H.home()?.g] || SMOKE[6], x = spotX({ u: c[0] }), y = spotY({ v: c[1] - .022 }); if (Math.abs(x) < G.W / 2 + 60 && !e) { G.R.mode('sprite', G.T.fx); for (let i = 0; i < 4; i++) { const q = (t * .17 + i / 4) % 1; spr(A.glow, x + 16 * Math.sin(t * .7 + i * 2) * q + 26 * q, y - 120 * z * q, (14 + 34 * q) * z, (13 + 28 * q) * z, 0, [.62, .56, .80], a0 * .42 * Math.min(1, q * 6) * (1 - q), 0, 0, .1); } } }
    if (!e || !smoke) return; const k = smoke.k, x0 = spotX(smoke), y0 = spotY(smoke), cx = clamp(x0, -G.W / 2 + 130, G.W / 2 - 130), cy = Math.max(G.L.st + 330 * k, y0 - 270 * k), N = smoke.l.length, out = clamp((e.t - 4.2) / 2); G.R.mode('sprite', G.T.fx);
    smoke.l.forEach((q, i) => { const o = e.t - .1 - i / N * 1.7; if (o < 0) return; const p = clamp(o / 1.1), m = E.out(p), w = Math.sin(t * 1.3 + q[2]) * 3, x = lerp(x0, cx + q[0], m) + w + out * out * (90 + 60 * q[3]) + (1 - m) * 26 * Math.sin(p * 7 + q[2]), y = lerp(y0, cy + q[1], m) - out * 70 * q[3] + w * .6, s = (10 + 15 * m + out * 34) * k * q[3]; spr(A.glow, x, y, s * 1.9, s * 1.9, 0, [.95, .90, 1.12], a0 * .62 * Math.min(1, o / .15) * (1 - out), 0, 0, .12); });
  }
  function owl(a0, t, e, tr, z) {
    const x = spotX({ u: tr[0] }), y0 = spotY({ v: tr[1] }), s = 47 * z; if (Math.abs(x) > G.W / 2 + 60) return; const q = e ? clamp((e.t - .15) / .5) : 1, seen = G.time - (H.eye.last?.t ?? -99) < 5 || G.time - (last?.t ?? -99) < 5, at = last && G.time - last.t < 5 ? last : H.eye.last, bl = (t * .23) % 1 < .03, f = e ? e.t < 1 ? 1 : e.t < 1.9 ? 2 : e.t > 2.7 && e.t < 2.85 || bl ? 1 : 0 : seen ? bl ? 1 : 0 : 1; const rot = e ? .16 * Math.sin(clamp((e.t - 1.9) / .5) * Math.PI) : seen && at ? clamp((at.x - x) / 500, -1, 1) * .16 : .02 * Math.sin(t * .6), pop = e ? 1 + .22 * Math.sin(clamp((e.t - 1.9) / .35) * Math.PI) : 1; eyes(); spr(F(f, 2), x, y0 - s * .1 + (1 - E.out(q)) * 30, s * pop * (.6 + .4 * q), s * pop * (.6 + .4 * q), rot, [1.5, 1.32, 1.45], a0 * q, 0, .2, 0);
  }
  function ducks(a0, t, e, b, z) {
    const bx = spotX({ u: b[0] }), y0 = spotY({ v: b[1] }) + 92 * z; if (Math.abs(bx) > G.W / 2 + 330) return; eyes(); for (let i = 3; i >= 0; i--) { const p = ph - i * .26, on = e ? clamp((e.t - .3 - i * .35) / .5) : 1; if (on <= 0) continue; const vx = Math.cos(p), x = bx + Math.sin(p) * 175 * z, y = y0 + (1 - Math.abs(vx)) * 9 * z + Math.sin(t * 2.4 + i * 1.7) * 2.2, s = (i ? 23 : 40) * z, look = Math.abs(vx) < .36, q = F(i ? look ? 1 : 0 : look ? 7 : 6, i ? 3 : 2); spr(vx < 0 ? flip(q) : q, x, y - s * .42 + (1 - on) * 8, s, s, .03 * Math.sin(t * 2.4 + i), i ? [1.5, 1.36, 1.3] : [1.5, 1.4, 1.6], a0 * on, 0, .2, 0); }
  }
  function scope(a0, w) { // periskop vykukne len po vodu: z obrázka sa kreslí iba to, čo je nad hladinou
    const q = w.t, d = w.d, r = Math.min(E.out(clamp(q / 1)), 1 - clamp((q - d + .9) / .8)); if (r < .02) return; const x = spotX(w), h = 74, y = w.y + 8, k = (q - 1) / (d - 2); /* doprava, doľava a potom na teba */ const f = k < .06 ? 0 : k < .13 ? 1 : k < .33 ? 2 : k < .39 ? 1 : k < .43 ? 0 : k < .49 ? -1 : k < .68 ? -2 : k < .74 ? -1 : 0, c = F(2 + Math.abs(f), 3), v1 = lerp(c[1], c[3], r * .985); eyes(); spr(f < 0 ? [c[2], c[1], c[0], v1] : [c[0], c[1], c[2], v1], x, y - h * r + Math.sin(G.time * 2) * 1.5, h, h * r, 0, [1.55, 1.45, 1.5], a0, 0, .1, 0); G.R.mode('sprite', G.T.fx); spr(A.ring, x, y, 26 + 3 * Math.sin(G.time * 3), 7, 0, [.6, .7, 1.3], a0 * .5 * r, 0, 0, .8);
  }
  function tower_(a0, t, e, z) {
    if (!has('tower')) return; const x = spotX(HATCH), y = spotY(HATCH); if (Math.abs(x) > G.W / 2 + 260) return; const o = e ? E.out(clamp((e.t - .1) / .4)) : 1, w = 15 * z, hh = 21 * z; G.R.mode('sprite', G.T.fx); spr(A.white, x, y, w + 3 * z, hh + 3 * z, 0, [.13, .008, .022], a0, 0, 0, 0); spr(A.white, x, y, w, hh, 0, [.012, .004, .02], a0, 0, 0, 0); if (o < 1) spr(A.white, x - w * o, y, w * (1 - o), hh, 0, [.40, .02, .05], a0, 0, 0, 0); spr(A.white, x + w + w * .55 * o, y + 2 * z, w * .55 * o, hh, 0, [.33, .02, .05], a0, 0, 0, 0);
    eyes(); const N = e ? 11 : 3; for (let i = 0; i < N; i++) { const age = e ? e.t - .35 - i * .09 : 9; if (age < 0) continue; const stay = i < 3, p = t * (.85 + i * .06) + i * 2.1, g = E.io(clamp(age / 1.6)), cxx = x + Math.cos(p) * (165 + i * 16) * z, cyy = y - (10 - i * 26) * z + Math.sin(p) * 40 * z, back = Math.sin(p) < 0; let X, Y, f, dir, al = 1, s = 33 * z * (1 + .16 * Math.sin(p)); if (stay) { X = lerp(x, cxx, g); Y = lerp(y, cyy, g); dir = -Math.sin(p) > 0 ? 1 : -1; if (g < 1) dir = cxx > x ? 1 : -1; if (back && g > .9 && Math.abs(X - x) < 74 * z) continue; } else { const a = i * 2.4 + .3, q = age / 1.5; X = x + Math.cos(a) * 620 * q * z + Math.sin(q * 6 + i) * 30; Y = y - Math.abs(Math.sin(a)) * 330 * q * z + Math.sin(q * 5 + i) * 34; dir = Math.cos(a) > 0 ? 1 : -1; al = clamp(2.6 - q * 1.7); s = 38 * z; } if (al <= 0) continue; const fl = ((t * 11 + i * 1.7) | 0) % 4, glide = stay && (t * .6 + i * .37) % 1 > .5; const qf = F(4 + (glide ? 1 : [0, 1, 2, 1][fl]), 1); spr(dir < 0 ? flip(qf) : qf, X, Y, s, s, dir * -.10 * Math.cos(p), [6.5, 5.6, 6.6], a0 * al * Math.min(1, age / .15), 0, .2, 0); }
  }
  function stone_(a0, t, e) {
    const x = spotX(ST), y = spotY(ST), w = G.L.R[2] * .0192, r = rat > 0 ? Math.sin(t * 46) * .03 * rat : 0, o = e ? E.io(clamp((e.t - .15) / 1.1)) : D().s ? 1 : 0; if (Math.abs(x) > G.W / 2 + 80) return; G.R.mode('sprite', G.T.fx); const hw = G.L.R[2] * .0168, hh = G.L.R[3] * .0094; spr(A.white, x, y, hw, hh, 0, [.012, .006, .03], a0, 0, 0, 0); eyes(); spr(F(7, 1), x + o * 9, y + o * 7 + r * 60, w * (1 + o * .05), w * (1 + o * .05), r + o * .05, [1.35 + o * .25, 1.2 + o * .2, 1.4 + o * .2], a0, 0, .1, 0);
  }
  function tick(dt) {
    if (ev && (ev.t += dt) > ev.d) { if (ev.id === 'smoke') smoke = null; ev = null; } peek = Math.max(0, peek - dt); if (tell && live() && (tell.n -= dt) < 0) tell = null; else if (tell && live() && G.chat(tell.t, tell.d || 5)) { pose(tell.p, tell.d || 5); const k = tell.k; tell = null; if (k) { D().h = (D().h || 0) | 1; H.save(); } else if (!(D().h & 1) && n() === 1) wait(7.5).then(() => { if (live() && !(D().h & 1)) tell = { t: ONCE, p: 'l_u', n: 25, d: 6.5, k: 1 }; }); } rat = Math.max(0, rat - dt * 2.2); if (sc.map < .5) return;
    const m = ev?.id === 'moon', want = (m || peek > 0 || has('moon')) && H.eye.map && open() ? m ? 1 : peek > 0 ? .85 : .55 : 0; face += clamp(want - face, -dt * 3, dt * 2.4); if (has('boat')) ph += dt * (ev?.id === 'boat' ? .42 : .15);
    if (!rid && H.eye.map && has('hill')) rid = ridge(); if (has('water') && live() && !ev) { if (up) { if ((up.t += dt) > up.d) { up = null; upT = rnd(45, 80); } } else if ((upT -= dt) < 0) { const x = rnd(-.1, .42) * G.W; up = { t: 0, d: 6.2, u: H.eye.at(x, 0).u, y: G.L.wy + rnd(60, 120) }; } } else if (ev) up = null;
  }
  function ridge() { for (const u of [.62, .61, .63, .60, .64, .59, .65, .68, .42, .40]) for (let v = .12; v < .5; v += .005) { const k = H.eye.at(spotX({ u }), spotY({ v })).k; if (k === HILL && [.02, .035].every(d => H.eye.at(spotX({ u }), spotY({ v: v + d })).k === HILL)) return { u, v: v + .016 }; if (k !== SKY && k !== HILL) break; } return 0; }
  function enter() { last = null; ev = null; peek = 0; knock = null; up = null; upT = rnd(25, 60); smoke = tell = null; if (n()) G.loadT('eyes', 'eyes.webp').catch(() => {}); }
  // jedna veta za návštevu; prvá povie, že to už raz niekto zbadal, druhá pomôže tomu, kto kameň nenašiel
  function hint() {
    const d = S().sec; if (!d?.f.length || guest() || ev) return 0; const say = (b, t, s, q) => { d.h = (d.h || 0) | b; H.save(); pose(q, s); G.say(t, s); return 1; };
    if (!(d.h & 1)) return say(1, ONCE, 6.5, 'l_u');
    if (!d.s && !(d.h & 2) && total() >= d.w0 + 3) return say(2, 'One stone on the quay cannot sing. I did not say that.', 5, 'l_r');
    if (d.e === 'w' && third() && !(d.h & 4)) return say(4, 'Somebody moved your stone. With clean hands. I know nobody like that.', 5, 'l_ur');
    if (d.e === 'b' && !(d.h & 16) && total() > d.ew) { d.h |= 16; H.save(); H.nbk.counter(); return 1; } return 0;
  }
  const third = () => S().sec?.e === 'w' && total() >= S().sec.ew + 12, looksUp = () => S().sec?.e === 'b' || third(); // hodinár zdvihne hlavu, nech zápisník dostal z ruky, alebo si ho našiel sám
  return { tap, rock: (x, y) => live() && H.eye.map ? stone(x, y) : 0 /* skôr než susedia, čo stoja nad ním */, say: (t, p, d = 0) => { wait(d).then(() => { tell = { t, p, n: 30 }; }); }, tick, draw, enter, hint, has, n, third, looksUp, song, IDS, ST, get ev() { return ev; }, get last() { return last; }, get up() { return up; }, set upT(v) { upT = v; }, fire, kind };
};
