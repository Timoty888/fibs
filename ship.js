// Loďky na doske. Plávajú len doprava a len keď je pred nimi voľno: praskne guľka pred provou a loďka sa posunie do jej miesta,
// kométa v jej rade jej vyčistí celú cestu naraz. Za posledným stĺpcom je prístav. Ďalšia loďka čaká vľavo pri ráme,
// takže vidno, do ktorého radu po ťahu vpláva; celý rad pred sebou potlačí o jedno políčko.
window.makeShip = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, grid, at, cx, cy, P, A, hot, wait, tween, spr } = G, S = Sound, K = 13;
  const TW = 960, TH = 244, SW = 300, uv = v => [v * SW / TW, 0, (v + 1) * SW / TW, 1], PUP = [902 / TW, 2 / TH, 958 / TW, 58 / TH], EYE = [[96, 115], [143, 116]]; // okná na obrázku sú jej oči
  const NAMES = ['LATE AGAIN', 'MAYBE', 'SALTY BUN', 'SECOND CHANCE', 'NOT TODAY', 'GOOD ENOUGH', 'SORRY MUM', 'TUESDAY', 'HONEST MISTAKE', 'THE OTHER ONE', 'ALMOST HOME', 'BIG WORDS', "DON'T ASK", 'WET SOCK', 'SMALL MIRACLE', 'PLAN B', 'STILL FLOATS', 'MY EX'];
  let bag = [], o = { next: null, i: 0 }, see_ = new Map(), blink = 0;
  const on = () => lvl.def?.job === 'ship', ships = () => G.marbles.filter(m => m.k === K && !m.dead), told = k => G.world_.told('shp' + k), name = () => { if (!bag.length) bag = NAMES.slice().sort(() => Math.random() - .5); return bag.pop(); };
  const fresh = () => ({ v: o.i++ % 3, nm: name(), p: rnd(TAU) }), who = m => m.sh ||= fresh(), img = new Image(), load = () => { G.loadT('ships', 'ships.webp'); if (!img.src) img.src = 'assets/ships.webp'; };

  // ---------- zvuk: každá loďka má vlastnú trúbu, spolu spievajú pieseň hmlového rohu ----------
  const TUNE = [[0, 4], [0, 4], [7, 5], [4, 2, 4], [0, 4], [0, 4, 0]], horn = (f, t, len, v = 1, pan = 0) => { S.tone(f, t, len, .13 * v, { type: 'sawtooth', att: .035, lp: 900, wet: .45, pan }); S.tone(f * 1.006, t, len, .10 * v, { type: 'square', att: .05, lp: 620, wet: .4, pan }); S.tone(f / 2, t, len, .16 * v, { type: 'triangle', att: .04, wet: .3, pan }); };
  const base = v => [196, 233, 165][v % 3], honk = (m, v = 1) => { const f = base(who(m).v); horn(f, 0, .16, v, m.px / 520); horn(f, .20, .34, v, m.px / 520); };
  const phrase = n => { const q = TUNE[(n - 1) % TUNE.length]; let t = .05; q.forEach((k, i) => { const len = i === q.length - 1 ? .62 : .24; horn(174.6 * 2 ** (k / 12), t, len, 1.1, .4); t += i === q.length - 1 ? len : .27; }); };

  // ---------- pravidlá ----------
  const free = (r, c) => c < N && !at(r, c);
  async function sail() { // po vlne: každá pláva, kým má pred sebou voľno; tá najviac vpravo prvá
    if (!on()) return false; const l = ships().sort((a, b) => b.c - a.c).map(m => { let c = m.c; while (free(m.r, c + 1)) c++; const n = c - m.c, out = c === N - 1; if (n) { grid[m.r][m.c] = null; m.c = c; if (!out) grid[m.r][c] = m; } return { m, n, out }; }).filter(q => q.n || q.out); see_.clear(); if (!l.length) return false;
    await Promise.all(l.map(async ({ m, n, out }) => { const x0 = m.x, x1 = cx(m.c), y = cy(m.r), z = who(m); z.go = 1; if (n > 2) { honk(m); G.word_('FULL SPEED!', cy(m.r) - (m.r > 1 ? 150 : -170), .95, 3); G.pose('wow', 1.3); G.count('sail'); } else S.wave(); await tween(.15 + .085 * n, t => { m.x = m.px = lerp(x0, x1, t); m.y = m.py = y; m.pvx = 0; z.tilt = Math.sin(t * Math.PI) * (n > 2 ? -.16 : -.09); wake(m, n); }, n > 2 ? E.in : E.io); z.go = z.tilt = 0; m.sv += 6; if (out) await dock(m); })); return true;
  }
  function wake(m, n) { for (let i = 0; i < (n > 2 ? 2 : 1); i++) P('dot', m.px - rnd(40, 70), m.py + rnd(26, 50), rnd(-190, -40), rnd(-130, -10), rnd(.3, .7), rnd(6, 14), [1.0, 1.5, 1.9], { g: 480, tw: 1, add: .8 }); }
  async function dock(m) { // do prístavu: prepláva cez rám, zatrúbi a letí k úlohe
    const z = who(m); if (at(m.r, m.c) === m) grid[m.r][m.c] = null; m.dead = true; const i = G.marbles.indexOf(m); if (i >= 0) G.marbles.splice(i, 1); G.gain(); const n = lvl.have, y = m.py, q = { ...z, x: m.px, y, s: 1 }; outs.push(q); phrase(n); G.word_(z.nm, clamp(y, G.L.by - 2.2 * C, G.L.by + 2.2 * C), .92, 3); const w = lvl.def.words?.[n - 1]; if (w) { G.pose(n >= lvl.need ? 'happy' : 'kind', 2.4); G.say(`\u266A ${w}`, 3.4); }
    st.lit += 3; G.addLit(q.x, y, 3, .1, 0); G.addLit(q.x, y, 3, .2, 3); G.shock(q.x, y, 10); for (let k = 0; k < 16; k++) P(k % 3 ? 'dot' : 'flare', q.x + rnd(-40, 50), y + rnd(0, 50), rnd(-80, 260), rnd(-420, -60), rnd(.5, 1.1), rnd(7, 18), [1.1, 1.6, 2], { g: 900, tw: 1 });
    await tween(.26, t => { q.x = lerp(m.px, 3.5 * C + 34, t); q.s = 1 + .14 * t; }, E.out); outs.splice(outs.indexOf(q), 1); G.flyers.push({ k: K, sh: z, x: q.x, y, t: 0 });
  }
  let outs = [];
  async function arrive() { const l = ships().filter(m => m.c === N - 1); if (!l.length) return false; for (const m of l) await dock(m); return true; } // potlačil ju príliv alebo iná loďka
  const row = () => { const l = [1, 2, 3, 4, 5].filter(r => !ships().some(m => m.r === r && m.c < 2) && r !== o.last); return o.last = any(l.length ? l : [2, 3, 4]); };
  const wants = () => on() && !lvl.done() && lvl.have + ships().length < lvl.need;
  function plan() { if (!wants()) o.next = null; else if (!o.next) o.next = { r: row(), sh: fresh(), t: 0 }; else if (at(o.next.r, 0)?.k > 6) o.next.r = row(); }
  async function enter() { // na konci ťahu vpláva tá, čo čakala; celý rad potlačí, posledná obyčajná guľka z neho praskne
    if (!on()) return; plan(); if (!o.next || ships().length >= (lvl.def.max || 2)) return; const { r, sh } = o.next, g = grid[r]; let e = N - 1; while (e >= 0 && !(g[e] && g[e].k < 5)) e--; if (e < 0) { while (++e < N && g[e].k > 6); if (e >= N) return; }
    o.next = null; const z = g[e]; g[e] = null; G.popped(z); G.kill(z, 1, 0, .4, true); const l = []; for (let c = e; c > 0; c--) { const m = g[c] = g[c - 1]; if (m) { m.c = c; l.push(m); } } const m = g[0] = G.marble(K, r, 0); m.sh = sh; sh.go = 1; m.x = m.px = WAIT; m.sv = -5; honk(m, .8); G.shake(2);
    await tween(.34, t => { m.x = m.px = lerp(WAIT, cx(0), t); m.y = m.py = cy(r); sh.tilt = -.10 * Math.sin(t * Math.PI); l.forEach((q, i) => { q.x = lerp(cx(q.c - 1), cx(q.c), clamp(t * 1.5 - (l.length - i) * .06)); q.y = cy(r); }); wake(m, 1); }, E.out); sh.go = sh.tilt = 0; for (const q of l) { q.x = cx(q.c); q.sv += 4; } m.sv += 8; S.land(.8, -.7); plan(); if (!told('3')) { G.pose('advise', 2); G.soon('The next one waits on the left. She will push that whole row.', 4.6); }
    if (await arrive()) await G.settle(); await G.cascade();
  }
  function dry() { for (const r of grid) for (let c = N - 1; c >= 0; c--) { const m = r[c]; if (m?.k !== K) continue; let e = c; while (e + 1 < N && !r[e + 1]) e++; r[c] = null; if (e < N - 1) { r[e] = m; m.c = e; } } } // nanečisto: G.peek
  const value = m => { for (let c = m.c - 1, d = 0; c >= 0; c--, d++) if (at(m.r, c)?.k === K) return [2.6, .9, .6, .4, .3, .2][d]; return 0; }; // čím bližšie pred provou, tým lepšie

  // ---------- hráč ----------
  function see(set) { // ťah pod prstom: ktorá loďka by sa pohla a o koľko
    see_.clear(); if (!set || !on()) return; const s = new Set(set); for (const m of ships()) { let n = 0; while (m.c + n + 1 < N && s.has(at(m.r, m.c + n + 1))) n++; if (n) see_.set(m, n); }
  }
  function tap(m) { honk(m); m.sv += 7; m.ovx += 160; puff(m, 5); G.say(told('1') ? any([`"${who(m).nm}". Somebody painted that on in the dark.`, 'Pop the marble in front of her.', 'She only goes right. I respect that.', 'She honks at everybody. It is not you.']) : 'Pop the marble in front of her. She sails right.', 3); }
  function hello() { if (on() && !told('2')) { G.say('She only goes right. Pop the marble in front of her.', 5); G.pose('advise', 3); return true; } }
  function put(l) { load(); bag = []; o = { next: null, i: Math.random() * 3 | 0 }; see_.clear(); outs = []; } // samotné loďky postaví fill() podľa def.at
  const start = () => { if (on()) { put(); } else { o.next = null; outs = []; } };
  const keep = () => on() ? { l: ships().map(m => [m.r, m.c, who(m)]), next: o.next && { ...o.next }, i: o.i } : null, back = q => { if (!q) return; for (const [r, c, z] of q.l) { const m = at(r, c); if (m) m.sh = z; } o.next = q.next && { ...q.next }; o.i = q.i; see_.clear(); };

  // ---------- obraz ----------
  const WAIT = -3.5 * C - 74, PX = 162 / 294; // šírka loďky v jednotkách dosky
  function body(z, x, y, s, a = 1, tilt = 0, sx = 1, sy = 1, fl = 0) {
    const R = G.R, w = SW * PX * .5 * s * sx, h = TH * PX * .5 * s * sy, ca = Math.cos(tilt), sa = Math.sin(tilt); R.mode('sprite', G.T.ships); R.quad(x, y, w, h, tilt, ...uv(z.v), 1.08, 1.06, 1.08, a, fl, .5);
    const shut = Math.sin(G.time * .9 + z.p) > .985 || z.nap, p = G.ptr, on_ = p.on, dx = on_ ? clamp((p.x - x) / 260, -1, 1) : z.go ? 1 : .55 + .35 * Math.sin(G.time * .5 + z.p), dy = on_ ? clamp((p.y - y) / 260, -1, 1) : .1; for (const [ex, ey] of EYE) { const ux = (ex - SW / 2) * PX * s * sx + dx * 3.6 * s, uy = (ey - TH / 2) * PX * s * sy + dy * 3.4 * s, r = 7.4 * s; R.quad(x + ux * ca - uy * sa, y + ux * sa + uy * ca, r, r * (shut ? .16 : 1), tilt, ...PUP, 1, 1, 1, a, 0, .4); }
  }
  const puff = (m, n) => { for (let i = 0; i < n; i++) P('dot', m.px - 38 + rnd(-6, 6), m.py - 62, rnd(-50, -10), rnd(-90, -40), rnd(.6, 1.2), rnd(10, 20), [.85, .82, .95], { add: .3, a: .55, grow: 1.3, drag: 1.2 }); };
  function draw() {
    if (!on() || !G.T.ships || sc.board < .001) return; const R = G.R, t = G.time; for (const m of ships()) {
      const z = who(m), y = m.py + m.oy, e = clamp((3.5 * C + 20 - Math.max(Math.abs(y - G.L.by), 0)) / 46); if (e <= 0) continue; const n = see_.get(m) || 0, q = m.sq, bob = Math.sin(t * 2.1 + z.p) * 3.2, lean = n ? Math.sin(t * 34) * 1.6 + 5 : 0, x = m.px + m.ox + lean, tl = (z.tilt || 0) + Math.sin(t * 1.7 + z.p) * .035 + m.tx * .05 - (n ? .06 : 0);
      R.mode('sprite', G.T.fx); spr(A.shadow, x, y + 52, 76, 20, 0, [1, 1, 1], .6 * e); if (m.glow > .02 || n) spr(A.glow, x + 30, y - 24, 120, 100, 0, hot([1, .75, .35], .35 * (n ? 1 : 0) + m.glow * .4), e, 0, 0, 1);
      body(z, x, y - 4 + bob, m.s, e * m.a, tl, 1 - q * .4, 1 + q * .4, m.flash * .6); foam(x, y + 50, 70, t + z.p, e);
      if (n && Math.random() < .25) puff(m, 1);
    }
  }
  function foam(x, y, w, t, a) { const R = G.R; R.mode('sprite', G.T.fx); for (let i = 0; i < 5; i++) { const f = i / 4 * 2 - 1, k = .75 + .25 * Math.sin(t * 3 + i * 1.7); spr(A.dot, x + f * w * .8 + Math.sin(t * 1.3 + i) * 5, y + Math.sin(t * 2.4 + i * 1.3) * 3 + f * f * -5, 22 * k, 11 * k, 0, [.75, .95, 1.1], .55 * a); } }
  function drawTop() { // nad rámom: tá, čo čaká, tá, čo práve pristáva, a šípky pred provou, keď by sa pohla
    if (!on() || !G.T.ships || sc.board < .9) return; const R = G.R, t = G.time; for (const [m, n] of see_) if (!m.dead) { R.mode('sprite', G.T.fx); for (let i = 1; i <= n; i++) { const w = .5 + .5 * Math.sin(t * 9 - i * 1.2); chev(cx(m.c + i), cy(m.r), 1 + .15 * w, .5 + .5 * w); } }
    const q = o.next; if (q) { q.t = Math.min(1, (q.t || 0) + .03); const y = cy(q.r), full = ships().length >= (lvl.def.max || 2), k = E.out(q.t), x = WAIT - 90 * (1 - k) + Math.sin(t * 1.6) * 4; R.mode('sprite', G.T.fx); const p = .5 + .5 * Math.sin(t * 3.2); spr(A.glow, x + 40, y - 14, 130, 110, 0, [1.0, .62 + .2 * p, .25], (full ? .3 : .55) * k, 0, 0, 1); q.sh.nap = full; body(q.sh, x, y - 4 + Math.sin(t * 2 + q.sh.p) * 3, .96, k, Math.sin(t * 1.5) * .03); foam(x, y + 46, 66, t, k); if (!full) { R.mode('sprite', G.T.fx); chev(-3.5 * C + 44, y, .62 + .1 * p, .55 + .45 * p); } }
    for (const z of outs) { body(z, z.x, z.y - 4, z.s, 1, -.10); }
  }
  function chev(x, y, s, a) { for (const [w, c, al] of [[15, [.20, .08, .42], .7], [8, [1.25, 1.1, .7], 1]]) for (const d of [-1, 1]) { const L = 24 * s; spr(A.streak || A.dot, x + 2 * s, y + d * 11 * s, L, w * s, d * -.0 + (d < 0 ? .72 : -.72), c, a * al); } }
  const fly = (q, x, y, s) => body(q.sh, x, y, s / 80, 1, Math.sin(G.time * 5) * .10);
  function tick(dt) { if (!on() || sc.board < 1) return; if (!o.next && !st.busy) plan(); for (const m of ships()) if (Math.random() < dt * (who(m).go ? 26 : .7)) puff(m, 1); }
  return { K, load, img, start, sail, arrive, enter, dry, value, see, clear: () => see_.clear(), tap, hello, keep, back, draw, drawTop, fly, tick, honk, get next() { return o.next; }, set next(v) { o.next = v; }, ships };
};
