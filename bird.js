// Kukučka z Barnabyho hodín. Domček sedí na ráme nad jedným stĺpcom a na ciferníku má, o koľko ťahov zakuká.
// Pri nule vyletí a zavolá farbu guľky, ktorá je práve pod jej dverami: všetky guľky tej farby prasknú. Hráč teda chystá, čo pod dverami bude.
window.makeBird = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, COL, st, sc, lvl, at, cx, cy, P, A, hot, wait, tween, spr } = G, S = Sound, EVERY = 3;
  const F = { shut: [2, 2, 227, 332], call: [233, 2, 369, 334], house: [606, 2, 377, 407], open: [987, 2, 377, 407], ring: [1368, 2, 128, 119] }, TW = 1500, TH = 411, uv = (n, flip) => { const [x, y, w, h] = F[n], u = [x / TW, y / TH, (x + w) / TW, (y + h) / TH]; return flip ? [u[2], u[1], u[0], u[3]] : u; };
  let door = 0, out = 0, wob = 0, flip = 0, shownN = EVERY, peekN = 0, sung = -9, next = null, beat = 0, digit = null;
  const has = () => lvl.def?.cuckoo !== undefined, col = () => lvl.def.cuckoo, S_ = () => G.world_.S, data = () => S_().cu ||= { n: 0 }, told = k => G.world_.told('ck' + k);
  const hx = () => cx(col()), hy = () => G.L.by - 526 + 26, SC = () => (G.WIDE ? 210 : 244) / 377; // spodok domčeka stojí na ráme

  // ---------- zvuky ----------
  const coo = (v = 1, far) => { const o = { type: 'sine', att: .02, wet: far ? .7 : .35, lp: far ? 700 : 3200 }; S.tone(784, 0, .22, .30 * v, o); S.tone(1568, 0, .12, .06 * v, o); S.noise(0, .05, .10 * v, 1500, 900, { wet: .2 }); S.tone(659, .27, .42, .30 * v, o); S.tone(1318, .27, .2, .05 * v, o); S.noise(.27, .05, .08 * v, 1200, 800, { wet: .2 }); };
  const clack = v => { S.clink(.8 * v, has() ? hx() / 520 : 0); S.noise(0, .05, .30 * v, 900, 300, { wet: .1 }); S.tone(170, 0, .08, .25 * v, { to: 90, wet: .05 }); };
  const boing = () => { for (let i = 0; i < 7; i++) S.tone(260 + (i % 2 ? 150 : 0) - i * 12, i * .045, .06, .12 * (1 - i / 8), { type: 'triangle', to: 330 + (i % 2 ? 60 : 160), lp: 2200, wet: .2 }); };

  // ---------- čo zavolá ----------
  const common = () => { const n = [0, 0, 0, 0, 0]; for (const m of G.marbles) if (m.k < 5 && !m.dead) n[m.k]++; return n.indexOf(Math.max(...n)); };
  const called = () => { const m = at(0, col()); return m && m.k < 5 ? m.k : common(); }, all = k => G.marbles.filter(m => m.k === k && !m.dead);
  function start() { door = out = wob = flip = peekN = beat = 0; next = null; lvl.bird = shownN = EVERY; if (G.WIDE && !!G.L.hud.x !== has()) G.layout(); if (has()) G.loadT('ck', 'cuckoo.webp'); }
  async function turn() { // po každom vlastnom ťahu
    if (!has() || lvl.done()) return; next = null; lvl.bird--; flip = 1; S.tock(); if (lvl.bird > 0) { wob = lvl.bird === 1 ? 1 : .4; if (lvl.bird === 1) { clack(.4); if (told('2') && Math.random() < .28) return tease(); } return; }
    await call();
  }
  async function tease() { // Fibs ju napodobní, kukučka sa ide pozrieť, kto to bol
    G.pose('happy', 2); G.chat(any(['Cuckoo! ...That was me.', 'Cuckoo! Ha. She hates that.', 'Cu-ckoo! See? Easy job.']), 2.8); S.tone(700, 0, .16, .18, { type: 'triangle', wet: .3 }); S.tone(560, .24, .3, .18, { type: 'triangle', wet: .3 }); await wait(.55); clack(.7); await tween(.14, t => { door = t; peekN = t; }, E.out); wob = .8; await wait(.6); S.no(); await tween(.12, t => { door = 1 - t; peekN = 1 - t; }); clack(.8);
  }
  async function call() {
    const first = !data().n; data().n++; G.count('cuckoo'); const m = at(0, col()), k = called(), odd = m && m.k > 4 && m.k < 7 ? m : null; wob = 1.4; for (let i = 0; i < 3; i++) { clack(.35 + i * .15); await wait(.09); }
    door = 1; clack(1.1); boing(); G.shake(5); G.cam.zv += .05; const X = hx(), Y = hy() - 96; for (let i = 0; i < 16; i++) { const a = rnd(TAU), v = rnd(120, 520); P(i % 3 ? 'dot' : 'flare', X, Y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, .9), i % 3 ? rnd(5, 10) : rnd(18, 34), [2.4, 1.6, .6], { drag: 2.4, tw: 1 }); }
    tween(.42, t => { out = t; }, E.back); await wait(.16); coo(); sung = G.time; G.pose('wow', 1.4); G.word_('CUCKOO!', G.L.by - 60, first ? 1.25 : .95, first ? 4 : 2, { col: COL[k] }); const l = all(k), d = z => Math.hypot(z.r + .6, z.c - col());
    for (const z of l) { z.glowTo = .9; wait(d(z) * .03).then(() => { z.sv += 12; z.flash = .3; tween(.2, t => { z.flash = .3 * (1 - t); }); }); } await wait(.27); sung = G.time; for (const z of l) z.sv -= 9; P('ring', ...beakAt(), 0, 0, .7, 60, hot(COL[k], 1.5, .1), { grow: 6 }); G.shock(...beakAt(), 16, 1200); await wait(.17);
    if (lvl.def.job === 'hour') lvl.strike = l.filter(m => m.r > 1 && m.r < 5 && m.c > 1 && m.c < 5).length; /* odbije hodinu za každú guľku v strede */ if (l.length > 9) G.shake(6); await G.blast([...l.map(z => ({ m: z, d: d(z) * .062, pw: .7 })), ...(odd ? [{ m: odd, d: 0, pw: .8 }] : [])], 2); wait(.35).then(() => { S.whoosh?.(); tween(.24, t => { out = 1 - t; }, E.in).then(() => { door = 0; clack(1); wob = .7; }); });
    lvl.bird = EVERY; flip = 1; await G.settle(); await G.cascade(); if (first) { G.pose('advise', 3); G.soon('She calls the colour under her door. Plan for it.', 5); told('2'); } else if (l.length > 10) G.chat(any([`${l.length} at once. Barnaby counted.`, 'She has been saving that since the lights went out.', 'Loud. Rude. Punctual. I like her.']), 3);
  }
  function hello() { if (has() && !told('1')) { G.say(lvl.bird === 2 ? 'Two more moves. That colour under her door? She will pop it all.' : 'She calls the colour under her door. All of it pops.', 5.5); G.pose('advise', 3); wob = 1; coo(.5, 1); return true; } }
  function see(pr) { next = null; if (!has() || !pr) return; const [a, b, gs] = pr; if (!gs.length) return; const m = at(0, col()); next = gs.some(g => g.set.has(m)) ? -1 : m.k < 5 ? m.k : null; } // volá sa, keď sú guľky v myšlienkach už prehodené
  const worth = (g, value) => { if (!has() || lvl.bird !== 1) return 0; const m = at(0, col()); if (!m || m.k > 4 || g.some(q => q.set.has(m))) return 0; let v = 0; for (const z of all(m.k)) v += .35 + .6 * value(z); return v; };
  function tap(p) {
    if (!has() || Math.abs(p.x - hx()) > 118 || p.y > hy() + 6 || p.y < hy() - 236) return false; wob = 1.2; clack(.6); if (st.busy) return true; if (lvl.bird === 1) coo(.35, 1); G.pose('advise', 2.4);
    G.say(lvl.bird === 1 ? any(['After this move she calls whatever sits under her door.', 'One more move. Check under her door.']) : `${['', 'One', 'Two', 'Three'][lvl.bird]} more moves. Then she calls the colour under her door.`, 4); return true;
  }

  // ---------- obraz ----------
  const spot = () => G.WIDE ? [-526 - 138, G.L.by - 300] : [hx() + 2.05 * C, hy() - 196], from = () => [hx(), hy() - 74];
  function way(t) { const [x0, y0] = from(), [x1, y1] = spot(); return [lerp(x0, x1, t), lerp(y0, y1, t) - Math.sin(clamp(t) * Math.PI) * 26, lerp(.30, 1, t)]; }
  const beakAt = () => { const [x, y] = way(out); return [x, y - 10]; };
  const nums = () => { if (digit) return digit; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 384; c.height = 128; g.font = '800 116px "Baloo 2","Nunito",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillText(i + 1, 64 + i * 128, 72); return digit = G.R.texture(c, { mip: true }); };
  function tick(dt) {
    if (!has()) return; wob *= Math.exp(-3.4 * dt); if (flip > 0) { flip -= dt * 4.5; if (flip < .5) shownN = lvl.bird || EVERY; } else shownN = lvl.bird || EVERY; if (lvl.bird === 1 && !st.busy && !st.over && sc.board > .95 && (beat += dt) > 1.7) { beat = 0; wob = .8; clack(.13); }
  }
  function draw() {
    if (!has() || !G.T.ck || sc.board < .001) return; const R = G.R, time = G.time, soon = lvl.bird === 1 && !st.over, x = hx(), y = hy(), w0 = Math.sin(time * 34) * .05 * wob, br = 1 + .012 * Math.sin(time * 2.2) + (soon ? .02 * Math.sin(time * 9) : 0), k = st.over ? -1 : next ?? called(), lit = k >= 0 ? COL[k] : [1, .8, .5];
    R.mode('sprite', G.T.fx); { const m = at(0, col()); if (m && !st.over) { const e = .55 + .45 * Math.sin(time * (soon ? 8 : 3)), q = soon ? 1 : .55; spr(A.glow, m.px, m.py, 112, 112, 0, hot(lit, .5 * q * (.6 + .4 * e)), 1, 0, 0, 1); spr(A.ring, m.px, m.py, C * .60 + e * 4, C * .60 + e * 4, 0, [2.0 * q, 1.35 * q, .45 * q], 1, 0, 0, 1); for (let i = 0; i < 3; i++) { const f = (time * .9 + i / 3) % 1; spr(A.dot, x, lerp(y + 4, m.py - C * .5, f), 9, 9, 0, hot(lit, 1.4 * Math.sin(f * Math.PI) * q, .3), 1, 0, 0, 1); } }
      if (soon && k >= 0 && !st.busy) { let i = 0; for (const z of G.marbles) if (z.k === k && !z.dead && z !== m) { const e = .5 + .5 * Math.sin(time * 6 - Math.hypot(z.r, z.c - col()) * .9); spr(A.ring, z.px, z.py, C * .53 + 5 * e, C * .53 + 5 * e, 0, hot(lit, .35 + .55 * e, .12), 1, 0, 0, 1); i++; } } }
    const H = 407 * SC() / 2, W = 377 * SC() / 2; R.mode('sprite', G.T.fx); spr(A.shadow, x + 6, y - 4, W * 1.15, 26, 0, [1, 1, 1], .8); if (soon) spr(A.glow, x, y - H, 210, 210, 0, hot(lit, .32 + .14 * Math.sin(time * 8)), 1, 0, 0, 1); R.mode('sprite', G.T.ck); R.quad(x + H * w0, y - H * br, W * (2 - br), H * br, w0, ...uv(door > .5 ? 'open' : 'house'), 1.04, 1.02, 1.04, 1, 0, .6);
    if (door > .5 && peekN > 0 && out <= 0) R.quad(x, y - 78 + 40 * (1 - peekN), 227 * .20, 332 * .20, .06 * Math.sin(time * 5), ...uv('shut'), 1, .98, 1, clamp(peekN * 3), 0, .5);
    { const s = Math.abs(Math.cos(flip * Math.PI)), n = clamp(shownN, 1, 3) - 1, c = soon ? [.86, .10, .24] : [.20, .09, .42], z = 37 * (soon ? 1 + .10 * Math.sin(time * 9) : 1), a = w0, px = x + (H * 2 * .587) * Math.sin(a) + 1, py = y - 2 * H * br * .587; R.mode('sprite', nums()); R.quad(px, py, z * s, z, a, n / 3, 0, (n + 1) / 3, 1, ...c, 1, 0, 0); }
    R.mode('sprite', G.T.fx);
  }
  function drawBird() { // nad všetkým: pružina a ona
    if (!has() || !G.T.ck || out <= .001) return; const R = G.R, time = G.time, sing = clamp(1 - (time - sung) / .24), [x, y, s] = way(out), jig = Math.sin(time * 26) * 5 * (1 - clamp((time - sung) / .8)), flipX = G.WIDE; R.mode('sprite', G.T.ck);
    for (let i = 0; i < 11; i++) { const t = out * (i + .5) / 11.5, [X, Y, z] = way(t), q = 27 * lerp(.55, 1.25, z); R.quad(X + Math.sin(time * 24 + i) * 2.5 * z, Y + 34 * z + 62 * z * z * (i / 11), q, q * .62, Math.atan2(spot()[1] - from()[1], spot()[0] - from()[0]) * .3, ...uv('ring'), 1, 1, 1, 1, 0, .4); }
    const a = 'call', h = 334 * .44 * s, w = 369 * .44 * s; R.quad(x + jig, y - sing * 12, w * (1 + .06 * sing), h * (1 - .05 * sing + .06 * Math.sin(time * 14) * (1 - sing)), .05 * Math.sin(time * 9) + (flipX ? -.06 : .06), ...uv(sing > 0 || out < .9 ? a : 'call', flipX), 1.05, 1.03, 1.05, 1, sing * .15, .6); R.mode('sprite', G.T.fx);
  }
  // ---------- v meste: z veže zakuká toľkokrát, koľko je naozaj hodín ----------
  function home(H) {
    const U = .5464, V = .3880; let go = 0, o = 0, last = 0, sing = -9; const s = () => H.S.cu, alive = () => !!s()?.n, NAMES = ['Twelve', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'], pos = () => [G.spotX({ u: U }), G.spotY({ v: V })];
    async function strike(own) { // own = celá hodina, vyletela sama
      if (go) return; go = 1; await G.loadT('ck', 'cuckoo.webp'); const d = new Date(), h = d.getHours() % 12, n = h || 12, [x, y] = pos(); clack(.8); boing(); await tween(.36, t => { o = t; }, E.back);
      for (let i = 0; i < n && H.m.on; i++) { coo(.8); sing = G.time; const [X, Y] = tip(); P('ring', X, Y, 0, 0, .5, 30, [1.6, 1.2, .5], { grow: 4 }); for (let j = 0; j < 3; j++) P('flare', X + rnd(-20, 20), Y - rnd(0, 30), rnd(-160, 160), rnd(-220, -60), rnd(.5, .9), rnd(16, 28), [2.2, 1.7, .7], { tw: 1, drag: 1.5 }); await wait(n > 4 ? .40 : .62); }
      const m = d.getMinutes(), key = Math.floor(d / 36e5); if (H.m.on && !H.m.sheet) { G.pose('advise', 3); G.say(own ? `${NAMES[h]}. On the dot. She lives for this.` : any([`${NAMES[h]}, she says. ${m < 5 ? 'Exactly' : m < 31 ? 'And a bit' : 'Nearly the next one'}. She hates the bits.`, `${NAMES[h]}. You could have looked. She prefers to be asked.`, `${NAMES[h]} times. Barnaby cried a little. He says it is the dust.`]), 4.4); if (own || s().h !== key) { s().h = key; H.B.gain(own ? 10 : 2, x, y); H.save(); } }
      await wait(.25); await tween(.22, t => { o = 1 - t; }, E.in); clack(.6); go = 0;
    }
    const tip = () => { const [x, y] = pos(), t = o; return [x + 132 * t, y - 66 * t - 24 * Math.sin(clamp(t) * Math.PI)]; };
    function tap(x, y) { if (!alive()) return false; const [X, Y] = pos(); if (Math.hypot(x - X, y - Y) > 78) return false; s().t = 1; strike(); return true; }
    function draw() {
      if (!alive() || sc.map < .3 || sc.lane > .5) return; const d = new Date(), key = Math.floor(d / 36e5); if (H.m.on && !H.m.sheet && !go && sc.map > .98 && d.getMinutes() === 0 && s().h !== key && G.time - last > 5) { last = G.time; strike(1); }
      if (o <= .001 || !G.T.ck) return; const R = G.R, [x0, y0] = pos(), [x, y] = tip(), a = clamp(sc.map * 2 - 1), z = lerp(.12, .52, clamp(o)), q = clamp(1 - (G.time - sing) / .24); R.mode('sprite', G.T.ck); for (let i = 0; i < 7; i++) { const t = (i + .5) / 7.5; R.quad(lerp(x0, x, t), lerp(y0, y + 48, t) + Math.sin(G.time * 24 + i) * 1.5, 17, 12, -.35, ...uv('ring'), 1, 1, 1, a, 0, .4); }
      R.quad(x, y - 12 * q, 369 * z * .5 * (1 + .06 * q), 334 * z * .5 * (1 - .05 * q), .06 * Math.sin(G.time * 9), ...uv('call'), 1.03, 1, 1.04, a, 0, .6); R.mode('sprite', G.T.fx);
    }
    return { tap, draw, strike };
  }
  return { home, start, turn, hello, see, worth, tap, tick, draw, drawBird, has, get state() { return { n: lvl.bird, door, out, k: has() ? called() : -1 }; }, every: EVERY };
};
