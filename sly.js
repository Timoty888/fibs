'use strict';
// Dve tiché Fibsine chvíle na doske. V prvej klame hráč jej, v druhej neklame nikto.
// 1. „Schovaj mi gombík“: Fibs si zakryje oči, hráč schová jej gombík za ktorúkoľvek guľku a ona potom tri ťahy sleduje jeho prsty. Ukáže na miesto, od ktorého sa držal najďalej. Kto hrá pri gombíku, ten ju oklame.
// 2. Vrabec: sadne si na hornú guľku a Fibs je na chvíľu iba zviera. Hráč ho odoženie ťuknutím, alebo ona po dvoch ťahoch skočí, minie a pomieša deväť guliek pod sebou.
// Uložené v S.sl = { b: výhry pri poslednom vrabcovi, bn: koľko ich bolo, h: koľkých hráč odohnal (toľko vtákov navyše sedí na strechách), k: výhry pri poslednom gombíku, kn: koľkokrát, kw: koľkokrát ju oklamal, kf: naposledy ju oklamal tým, že hral pri ňom }
window.makeSly = (G, K) => {
  const { A, P, E, L, C, N, TAU, rnd, any, clamp, lerp, st, sc, lvl, spr, wait, tween, pose, say, fox, at, cx, cy, word, burst, shock, COL } = G, R = G.R, W = [1, 1, 1], S = () => G.world?.S, D = () => S().sl ||= {}, pan = x => clamp(x / 540, -1, 1);
  let want = '', d = null, dx = 0, dy = 0, plume = null, held = null, idx = 0;
  const plain = m => m && m.k < 5 && !m.dead && !m.ice, wins = () => S().n || 0, top = () => L.by - 541, floor = () => { const s = G.pal?.slots?.(); return s?.[0]?.[1] !== undefined && s[0][1] < 5e4 ? s[0][1] + 34 : L.B - 158 + L.bench - 6; };
  const NO = ['tide', 'dig', 'theory', 'ship', 'song', 'lant', 'bridge', 'duel', 'seek', 'table', 'dance', 'cards', 'hour'];
  function reset(def) {
    want = ''; d = null; dx = dy = 0; plume = held = null; if (!S() || st.tut) return; const n = wins(), o = S().sl || {}; if (n < 21 || !(def.lane || def.id === 'night') || def.calm || def.fib || def.fog || def.dark || def.slide || def.rush || def.move?.wheel || def.bird || def.song || NO.includes(def.job) || G.fresh || G.world_?.far?.cast || G.world_?.table?.seat || G.chair?.on || G.frame?.want || G.pal?.want) return;
    const due = (w, gap) => !w || n - w >= gap + 3 || n - w >= gap && Math.random() < .5, l = []; if (n - Math.max(o.b || 0, o.k || 0) < 2) return;
    if (due(o.b, 5) && !G.WIDE && top() >= 560 /* na nízkom displeji nie je nad doskou miesto */) l.push('bird'); if (n >= 24 && due(o.k, 6)) l.push('btn'); if (!l.length) return; want = l.length < 2 ? l[0] : (o.b || 0) <= (o.k || 0) ? 'bird' : 'btn'; load();
  }
  const load = () => want === 'bird' ? G.loadT('sparrow', 'sparrow.webp') : Promise.all([G.loadT('fox3', 'fox3.webp'), G.loadT('corner', 'corner.webp')]);
  // po ťahu; vráti 1, keď sa niečo dialo a iný trik má počkať
  async function turn() {
    if (d) return d.k === 'bird' ? hunt() : watch(); if (!want || st.over || lvl.done() || G.fibs.ask || G.pal?.p || G.frame?.busy || G.chair?.on || st.played < 2) return 0; const w = want; if (st.moves < (w === 'bird' ? 6 : 7) || w === 'bird' && !G.T.sparrow || w === 'btn' && !(G.T.fox3 && G.T.corner)) { want = ''; return 0; } want = ''; K.rest(6); if (w === 'btn') { await ask(); return 1; } land(); return 1;
  }

  // ---------- 1. schovaj mi gombík ----------
  const cellOf = p => Math.abs(p.x) < C * 3.5 && Math.abs(p.y - L.by) < C * 3.5 ? at(Math.round((p.y - L.by) / C + 3), Math.round(p.x / C + 3)) : null, but = (x, y, s, rot = 0, al = 1) => { R.mode('sprite', G.T.corner); spr([1 / 9 + .002, .01, 2 / 9 - .002, .99], x, y, s, s, rot, W, al, 0, 0, 0); };
  const ring = (x, y, s = 74) => P('ring', x, y, 0, 0, .5, s, [2.2, 1.2, .4], { grow: 1.5 });
  async function ask() {
    const o = K.cur = { type: 'btn' }, s = D(), x0 = L.fx + 20 * L.fs, y0 = L.fy - 30 * L.fs, x1 = L.fx + 158 * L.fs, y1 = floor() - 12, here = () => K.cur === o; s.k = wins(); s.kn = (s.kn || 0) + 1; K.hush(); held = { x: x0, y: y0, s: 14, r: 0, a: 1 }; pose('scarf', .7); Sound.noise(0, .14, .10, 1500, 700); await wait(.35);
    await tween(.42, t => { held.x = lerp(x0, x1, t); held.y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 130; held.s = lerp(14, 42, t); held.r = t * 6.6; }); Sound.clink(.6, pan(x1)); Sound.tock(); pose('nolook', 30); say(s.kn < 3 ? 'Hide my button. Any marble. I will not look.' : any(['My button. Hide it. My eyes are shut.', 'Again. Hide it better than last time.']), 10); await wait(.3); if (!here()) return end();
    const v = K.auto !== undefined ? any(G.marbles.filter(plain)) : await K.tapWait(10, p => Math.abs(p.x - L.fx) < 150 * L.fs && p.y > L.fy - 170 * L.fs ? 'no' : cellOf(p) || undefined);
    if (!here()) return end(); if (!v || v === 'no') { pose('pout', 2.4); say('No? Fine. It is a good button anyway.', 3); await pocket(); return end(); }
    const hx = held.x, hy = held.y, X = cx(v.c), Y = cy(v.r); Sound.whoosh?.(); Feel.buzz(8); v.liftTo = .8; await tween(.40, t => { held.x = lerp(hx, X, t); held.y = lerp(hy, Y, t) - Math.sin(t * Math.PI) * 90; held.s = lerp(42, 60, t); held.r = 6.6 + t * 6; }, E.io); v.liftTo = 0; held = null; d = { k: 'btn', r: v.r, c: v.c, mv: [], n: 0, a: 0 }; Sound.clink(.7, pan(X)); Sound.tock(); ring(X, Y); v.sv += 6; await wait(.35); end(); pose('happy', 1.8); say(s.kn < 3 ? 'Done? Now play. I only watch your fingers.' : 'Done? Play. I am watching your fingers.', 3.2); G.world_.keepSave();
    function end() { if (K.cur === o) K.cur = null; if (!d) held = null; }
  }
  const pocket = async () => { const o = held; if (!o) return; const x = o.x, y = o.y, s = o.s; await tween(.4, t => { o.x = lerp(x, L.fx + 20 * L.fs, t); o.y = lerp(y, L.fy - 30 * L.fs, t) - Math.sin(t * Math.PI) * 90; o.s = lerp(s, 12, t); o.r -= .15; }, E.io); if (held === o) held = null; Sound.tock(); fox.sv += 4; };
  // čo o hráčových prstoch naozaj platí: z miest, kde doteraz ťahal
  function habit(l) { const r = l.map(q => q[0]), c = l.map(q => q[1]); return Math.min(...r) > 2 ? 'You keep away from the top. Interesting.' : Math.max(...r) < 4 ? 'You keep away from the bottom. Interesting.' : Math.min(...c) > 2 ? 'You keep away from the left. Interesting.' : Math.max(...c) < 4 ? 'You keep away from the right. Interesting.' : 'First there, then over there. Interesting.'; }
  const near = (r, c) => Math.min(...d.mv.map(([a, b]) => Math.max(Math.abs(a - r), Math.abs(b - c)))), far_ = (r, c) => Math.min(...d.mv.map(([a, b]) => Math.hypot(a - r, b - c)));
  async function watch() {
    if (st.over || lvl.done()) { d = null; return 0; } d.mv.push(...(st.at || [])); d.n++; if (!d.mv.length) { d = null; return 0; } if (d.n === 1) { pose('l_u', 2.2); say('Hm.', 1.8); return 1; } if (d.n === 2) { pose('l_ul', 2.6); say(habit(d.mv), 3.2); return 1; }
    const o = K.cur = { type: 'btn' }, b = d, s = D(), close = near(b.r, b.c) < 2, fool = close !== !!s.kf; /* kto ju raz oklamal blízkosťou, tomu nabudúce hľadá rovno pod prstami */ let q = [b.r, b.c]; if (fool) { const l = G.marbles.filter(m => !m.dead && m.k < 9 && near(m.r, m.c) > 0 && (m.r !== b.r || m.c !== b.c)); if (!l.length) { d = null; K.cur = null; return 1; } const m = l.reduce((a, z) => (far_(z.r, z.c) > far_(a.r, a.c)) !== !!s.kf ? z : a); q = [m.r, m.c]; }
    pose('l_u', 1.6); say('You played here. And here. So...', 2.4); for (let i = 0; i < b.mv.length; i += 2) { ring(cx(b.mv[i][1]), cy(b.mv[i][0]), 60); Sound.tick(pan(cx(b.mv[i][1]))); await wait(.26); } await wait(.75); if (K.cur !== o) { d = null; return 1; }
    const X = cx(q[1]), Y = cy(q[0]), m = at(...q), px = L.fx + 118 * L.fs, py = L.fy - 66 * L.fs; pose('paw', 1.2); await tween(.42, t => { for (let i = 0; i < 2; i++) P('dot', lerp(px, X, t) + rnd(-9, 9), lerp(py, Y, t) - Math.sin(t * Math.PI) * 60 + rnd(-9, 9), rnd(-20, 20), rnd(-20, 20), .5, rnd(5, 10), [2.2, 1.2, .5], { tw: 1 }); }); if (m) { m.liftTo = 1; m.glowTo = .8; m.sv += 6; } ring(X, Y, 80); Sound.lift(); await wait(.5);
    if (fool) {
      Sound.no(); pose('wow', 1.6); say('Not there?! You fibbed. With your fingers.', 3); await wait(1.5); if (m) { m.liftTo = 0; m.glowTo = 0; } const BX = cx(b.c), BY = cy(b.r); d = null; held = { x: BX, y: BY, s: 62, r: 0, a: 1 }; Sound.bell(5, 0, .12, pan(BX)); Sound.bell(9, .12, .12, pan(BX)); await tween(.45, t => { held.y = BY - 70 * E.out(t); held.r = t * 3.1; held.s = 62 + 16 * Math.sin(t * Math.PI); });
      const z = plain(at(b.r, b.c)) ? at(b.r, b.c) : any(G.marbles.filter(plain)); s.kw = (s.kw || 0) + 1; s.kf = s.kf ? 0 : 1; K.pay(); if (z) { const x = held.x, y = held.y, zx = cx(z.c), zy = cy(z.r); await tween(.24, t => { held.x = lerp(x, zx, t); held.y = lerp(y, zy, t); held.s = lerp(62, 30, t); }, E.in); z.k = 5; z.fired = false; z.flash = 1; z.sv += 10; Sound.special(); burst(zx, zy, COL[1], 1.3); shock(zx, zy, 13); tween(.45, t => { z.flash = 1 - t; }); } held = null; word('FIBBED!', L.by - 60, 1.2, 4); await wait(.5); pose('kind', 3); say(s.kw < 3 ? 'Keep it. You fib like family.' : any(['Keep it. I have no idea who taught you.', 'Again?! I taught you too well.']), 3.2);
    } else { Sound.star?.(1); held = { x: X, y: Y, s: 60, r: 0, a: 1 }; d = null; if (m) { m.liftTo = 0; m.glowTo = 0; } pose('happy', 3); say(close ? 'There. Under your fingers. Like last time.' : s.kn < 3 ? 'There! You never went near it.' : any(['There! You kept away from it.', 'There. Your fingers told me.']), 3.2); s.kf = 0; await pocket(); }
    K.cur = null; G.world_.keepSave(); return 1;
  }

  // ---------- 2. vrabec ----------
  const SIZE = 108, roost = m => [m.px, m.py - 142], tops = () => { const l = []; for (let c = 0; c < N; c++) for (let r = 0; r < 3; r++) { const m = at(r, c); if (m && !m.dead) { if (plain(m)) l.push(m); break; } } return l; };
  function fly(x, y, s, then, arc = 60) { d.fl = { x0: d.x, y0: d.y, x, y, t: 0, s, then, arc }; d.f = x < d.x ? -1 : 1; [0, .09, .18, .27].filter(q => q < s).forEach(q => Sound.noise(q, .05, .06, 1500, 700, { pan: pan(d.x) })); }
  function land() {
    const l = tops().filter(m => m.c > 0 && m.c < N - 1), m = any(l); if (!m) return; const s = D(); s.b = wins(); s.bn = (s.bn || 0) + 1; const side = m.c > 3 ? 1 : -1; d = { k: 'bird', m, x: side * (G.W / 2 + 120), y: top() - 210, f: -side, n: 0, p: 0, t: .8, st: 'come' }; const [x, y] = roost(m); fly(x, y, 1.15, () => { d.st = 'sit'; m.sv += 5; Sound.tock(); cheep(); still(); }, 40); G.world_.keepSave();
  }
  const cheep = () => { const p = pan(d.x); Sound.tone(2300, 0, .06, .05, { to: 3100, pan: p }); Sound.tone(2700, .10, .07, .05, { to: 3500, pan: p }); };
  // Fibs sa prikrčí za stôl a prestane hovoriť nahlas
  async function still() { const o = d; await wait(.35); if (d !== o || o.st !== 'sit' || st.over) return; o.low = 1; pose('stare', 60); Sound.whisper?.(); say(D().bn < 3 ? 'Shh. A sparrow. Do NOT tap it.' : any(['Shh. It is back.', 'Shh. Small. Round. Mine.']), 3); await tween(.3, t => { if (d === o && o.low) fox.duck = .20 * t; }, E.out); }
  const rise = () => { if (!d?.low) return; d.low = 0; const k = fox.duck || 0; tween(.25, t => { fox.duck = k * (1 - t); }, E.out); };
  function shoo() { const s = D(), o = d; o.st = 'rim'; s.h = (s.h || 0) + 1; rise(); Feel.buzz(8); cheep(); fly(clamp(o.x + (o.x > 0 ? -150 : 150), -330, 330), top() - 61, .5, () => { o.t = 1; }, 90); pose('pout', 2.4); say(s.h < 3 ? 'I was only looking at it.' : any(['We were having a moment.', 'I had a plan. It was a good plan.']), 3); G.world_.keepSave(); }
  function leave() { const o = d; if (!o || o.st === 'gone') return; rise(); o.st = 'gone'; if (fox.cur === 'stare') pose('l_ur', 1.6); fly((o.x > 0 ? 1 : -1) * (G.W / 2 + 160), top() - 260, .9, () => { if (d === o) d = null; }, 30); }
  async function hunt() {
    if (d.st !== 'sit') return d.st === 'rim' ? 0 : 1; if (st.over || lvl.done() || st.moves < 4) { leave(); return 0; } if (++d.n === 1) { pose('stare', 60); wait(.4).then(() => tween(.9, t => { dx = Math.sin(t * 34) * 9 * Math.sin(t * Math.PI); })).then(() => { dx = 0; }); Sound.noise(.4, .5, .05, 700, 900); return 1; } await pounce(); return 1;
  }
  async function pounce() {
    const o = K.cur = { type: 'bird' }, c = clamp(d.m.c, 1, N - 2), X = cx(c), Y = cy(1), tx = X - L.fx - 26 * L.fs, ty = Y + 90 - L.fy, bx = d.x; pose('stare', 9); await wait(.25); rise(); fox.duck = 0; d.low = 0; d.st = 'gone'; cheep(); fly((bx > 0 ? 1 : -1) * (G.W / 2 + 160), top() - 260, .8, () => { d = null; }, 30); pose('wow', 1.2); Sound.whoosh?.(); Sound.lift(); await tween(.40, t => { dx = tx * t; dy = ty * t - Math.sin(t * Math.PI) * 170; }, E.io);
    // dopad: deväť guliek pod ňou vyskočí a sadne si inak; zo šiestich zamiešaní sa vezme to, čo spojí najmenej, ale niečo (je to náhoda, nie darček)
    Sound.boom(.32); Sound.land(1, pan(X)); Feel.buzz(22); G.shake(9); shock(X, Y, 15); fox.sv += 12; const l = []; for (let r = 0; r < 3; r++) for (let q = c - 1; q < c + 2; q++) { const m = at(r, q); if (plain(m) && G.pal?.p?.m !== m) l.push(m); } const ks = l.map(m => m.k); let best = null, bs = 99; for (let i = 0; i < 6; i++) { const p = l.map((_, j) => j).sort(() => Math.random() - .5); l.forEach((m, j) => { m.k = ks[p[j]]; }); const s = G.matches().reduce((a, g) => a + g.set.size, 0) || 50; if (s < bs) { bs = s; best = p; } } l.forEach((m, j) => { m.k = ks[best[j]]; });
    const from = best.map(j => [cx(l[j].c), cy(l[j].r)]); for (let i = 0; i < 14; i++) P('dot', X + rnd(-150, 150), Y + rnd(-60, 100), rnd(-300, 300), rnd(-420, -60), rnd(.4, .8), rnd(5, 10), [1.6, 1.2, .8], { g: 900 }); Sound.noise(0, .3, .18, 500, 1600); l.forEach((_, j) => Sound.clink(.35 + .05 * (j % 3), pan(X), .1 + j * .04));
    await tween(.52, t => l.forEach((m, j) => { m.x = lerp(from[j][0], cx(m.c), t); m.y = lerp(from[j][1], cy(m.r), t) - Math.sin(t * Math.PI) * (90 + 22 * (j % 4)); }), E.io); for (const m of l) { m.x = cx(m.c); m.y = cy(m.r); m.sv += 5; } plume = { x: clamp(bx, -300, 300), y: top() - 300, r: 0, t: 0, y1: top() + 12 };
    pose('ah', .8); await wait(.35); await tween(.5, t => { dx = tx * (1 - t); dy = ty * (1 - t) - Math.sin(t * Math.PI) * 120; }, E.io); dx = dy = 0; fox.sv += 8; Sound.tock(); if (K.cur === o) K.cur = null; pose('pout', 2.6); say(D().bn - (D().h || 0) < 3 ? 'Missed. I meant to. Write nothing down.' : any(['It moved. That is cheating.', 'I let it go. I am famous for it.']), 3.2); G.zero(); await G.cascade(); G.zero();
  }

  // ---------- dotyk, čas, kreslenie ----------
  function tap(p) {
    if (st.tut || sc.map > .02 || sc.lane > .02) return false; if (d?.k === 'bird' && d.st === 'sit' && !d.fl && Math.abs(p.x - d.x) < 74 && p.y > d.y - 92 && p.y < d.y + 78) { shoo(); return true; }
    if (d?.k === 'bird' && d.st === 'rim' && !d.fl && Math.hypot(p.x - d.x, p.y - d.y) < 66) { d.p = 2; d.t = .5; cheep(); Feel.buzz(5); return true; }
    if (plume && plume.t > 1.5 && !st.busy && Math.abs(p.x - plume.x) < 60 && Math.abs(p.y - plume.y) < 40) { const o = plume; Sound.collect(.4); Feel.buzz(6); pose('kind', 2.4); say('It gave me that. We are friends now.', 3); const x = o.x, y = o.y; o.t = -9; tween(.5, t => { o.x = lerp(x, L.fx + 20 * L.fs, t); o.y = lerp(y, L.fy - 40 * L.fs, t) - Math.sin(t * Math.PI) * 80; o.r += .12; }, E.io).then(() => { if (plume === o) plume = null; }); return true; } return false;
  }
  function tick(dt) {
    if (plume && plume.t >= 0) { const o = plume; o.t += dt; const u = clamp(o.t / 1.4); o.y = lerp(o.y1 - 300, o.y1, u); o.r = Math.sin(o.t * 4.2) * .7 * (1 - u) + .12; o.sx = Math.sin(o.t * 4.2) * 46 * (1 - u); }
    if (sc.map > .5 && (d || plume)) { if (d?.low) { fox.duck = 0; if (fox.cur === 'stare') pose('blink', .3); } d = plume = null; return; } /* odchod domov uprostred levelu */
    if (d?.k === 'btn') d.a = Math.min(1, d.a + dt * 4); if (d?.k !== 'bird') return; const o = d;
    if (o.fl) { const f = o.fl; f.t += dt; const u = clamp(f.t / f.s), e = E.io(u); if (o.st === 'come' || o.st === 'sit') [f.x, f.y] = roost(o.m); o.x = lerp(f.x0, f.x, e); o.y = lerp(f.y0, f.y, e) - Math.sin(u * Math.PI) * f.arc; if (u >= 1) { o.fl = null; f.then?.(); } return; }
    if (o.st === 'sit') { if (st.over || lvl.done()) return leave(); const m = o.m, gone = m.dead || !G.marbles.includes(m) /* po Undo sú guľky nové */, up = !gone && (m.r < 1 || !at(m.r - 1, m.c)); if (gone || !up && !st.busy) { const l = tops(), z = l.filter(q => q.c === m.c)[0] || l.sort((a, b) => Math.abs(a.c - m.c) - Math.abs(b.c - m.c))[0]; if (!z) return leave(); o.m = z; const [x, y] = roost(z); fly(x, y, .34, () => { z.sv += 4; Sound.tock(); }, 46); if (m.dead && !o.hint) { o.hint = 1; wait(.6).then(() => { if (d === o && o.st === 'sit') say('Stop helping it.', 2.2); }); } return; } const [x, y] = roost(m), k = 1 - Math.exp(-dt * 22); o.x += (x - o.x) * k; o.y += (y - o.y) * k; }
    if ((o.t -= dt) < 0) { o.p = o.p ? 0 : any([1, 2, 2]); o.t = o.p === 2 ? .26 : o.p ? rnd(.6, 1.1) : rnd(.35, 1.1); if (o.p === 2) wait(.05).then(() => { if (d === o && o.st === 'sit') { Sound.tick(pan(o.x)); o.m.sv += 2; } }); if (o.p === 0 && Math.random() < .25) o.f *= -1; }
  }
  function under() { if (d?.k !== 'btn' || !G.T.corner) return; const s = 91 + 1.6 * Math.sin(G.time * 3); but(cx(d.c), cy(d.r), s * E.out(d.a), .2); } // pod guľkou: vidno z neho len tenký oranžový okraj
  function draw() {
    if (d?.k === 'bird' && G.T.sparrow) { const o = d, f = o.fl ? 3 + (o.fl.t * 15 | 0) % 2 : o.p, u0 = f / 5 + .002, u1 = (f + 1) / 5 - .002; if (!o.fl && o.st !== 'rim') { R.mode('sprite', G.T.fx); spr(A.shadow, o.x, o.y + 82, 50, 11, 0, W, .5); } R.mode('sprite', G.T.sparrow); spr(o.f < 0 ? [u1, .01, u0, .99] : [u0, .01, u1, .99], o.x, o.y, SIZE, SIZE, o.fl ? -.10 * o.f : 0, [1.06, 1.03, 1.05], 1, 0, 0, 0); }
    if (plume && G.T.corner !== undefined) { const o = plume; R.mode('sprite', quill()); spr(G.U1 || [0, 0, 1, 1], o.x + (o.sx || 0), o.y, 46, 23, o.r, W, 1, 0, 0, 0); }
  }
  function over() { if (held && G.T.corner) { R.mode('sprite', G.T.fx); if (held.s > 30 && held.y > L.by + C * 3.6) spr(A.shadow, held.x + 3, floor() + 26, 40, 8, 0, W, .6); but(held.x, held.y, held.s, held.r, held.a); } }
  let qt = null; function quill() { // pierko
    if (qt) return qt; const c = document.createElement('canvas'), g = c.getContext('2d'), r = G.lcg(5); c.width = 256; c.height = 128; const f = g.createLinearGradient(30, 0, 240, 0); f.addColorStop(0, '#f6dfbd'); f.addColorStop(.35, '#b87a48'); f.addColorStop(1, '#6b3a22'); g.fillStyle = f; g.beginPath(); g.moveTo(52, 74); g.bezierCurveTo(80, 28, 170, 10, 240, 40); g.bezierCurveTo(222, 84, 130, 112, 52, 74); g.fill(); g.globalCompositeOperation = 'source-atop'; g.lineWidth = 1.6; for (let i = 0; i < 60; i++) { const x = 56 + i * 3.1, y = 74 - (x - 52) * .15; g.strokeStyle = i % 2 ? 'rgba(60,28,14,.20)' : 'rgba(255,236,205,.20)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + s * 18, x + 34 + r() * 8, y + s * 40); g.stroke(); } } g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; for (const [x, y, a] of [[128, 100, 26], [176, 20, -26], [196, 88, 24]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y - a); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff3dc'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(14, 82); g.quadraticCurveTo(120, 62, 226, 44); g.stroke(); return qt = R.texture(c, { mip: true });
  }
  return { reset, turn, tap, tick, under, draw, over, ask, land, load, habit, get dx() { return dx; }, get dy() { return dy; }, get d() { return d; }, set d(v) { d = v; }, get want() { return want; }, set want(v) { want = v; if (v) load(); }, get plume() { return plume; }, get on() { return !!d && !(d.k === 'bird' && d.st === 'rim'); } };
};
