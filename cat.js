// Mačka na doske. Spí medzi guľkami; keď pri nej niečo praskne, otvorí jedno oko. Druhýkrát sa rozbehne preč od hluku
// cez celý rad alebo stĺpec, čo je v ceste, praskne, a na konci si zase ľahne. Smer si teda vyberá hráč tým, z ktorej strany ju vyruší.
// Mesto o nej: je všetkých a ničia, každý ju volá inak. Hráč jej dá svoje meno (cat vo fp_save2).
window.makeCat = G => { const $c = id => document.getElementById(id);
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, grid, at, cx, cy, P, A, hot, wait, tween, spr } = G, S = Sound, K = 11, NB = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const TW = 1505, TH = 292, FR = { sleep: [2, 2, 271, 219], look: [277, 2, 271, 219], sit: [552, 2, 215, 288], run1: [771, 2, 364, 234], run2: [1139, 2, 364, 234] }, uv = (n, flip) => { const [x, y, w, h] = FR[n], u = [x / TW, y / TH, (x + w) / TW, (y + h) / TH]; return flip ? [u[2], u[1], u[0], u[3]] : u; };
  let noise = new Map(), tip = null, prints = [];
  const cats = () => G.marbles.filter(m => m.k === K && !m.dead), data = () => { const s = G.world_.S; return s.cat ||= { n: 0 }; }, told = k => G.world_.told('cat' + k), name = () => G.world_.S.cat?.name || '';
  const load = () => { G.loadT('cat', 'cat.webp'); };

  // ---------- zvuky ----------
  const meow = (v = 1) => { const f = rnd(.94, 1.08); S.tone(520 * f, 0, .20, .15 * v, { type: 'sawtooth', to: 860 * f, glide: .15, lp: 1900, att: .03, wet: .3 }); S.tone(850 * f, .16, .36, .15 * v, { type: 'sawtooth', to: 400 * f, glide: .34, lp: 1500, att: .02, wet: .4 }); };
  const mrrp = () => { for (let i = 0; i < 6; i++) S.tone(300 + i * 34, i * .034, .05, .13, { type: 'triangle', to: 380 + i * 40, lp: 1700, wet: .2 }); };
  const purr = (n = 1) => { for (let i = 0; i < 22 * n; i++) S.noise(i * .045, .035, .12 * Math.sin(Math.min(1, i / 4) * 1.57) * (i > 22 * n - 5 ? .4 : 1), 190, 120, { type: 'lowpass', wet: .08 }); };
  const jingle = n => { for (let i = 0; i < n; i++) { S.tone(3000 + rnd(700), i * .06, .09, .05, { wet: .4 }); S.tone(4700 + rnd(600), i * .06 + .02, .05, .03, { wet: .4 }); S.tone(150, i * .06, .04, .12, { to: 90, wet: .05 }); } };

  // ---------- kam sa rozbehne ----------
  function path(m, dr, dc) { const l = []; let r = m.r + dr, c = m.c + dc; while (r >= 0 && c >= 0 && r < N && c < N) { l.push([r, c]); r += dr; c += dc; } for (;;) { const e = l[l.length - 1], q = e && at(e[0], e[1]); if (q && q.k > 6) l.pop(); else break; } return l; } // na cesto, kabínku ani list si neľahne, len ich preskočí
  function plan(m, dr, dc) { // preč od hluku; keď niet kam, tak naopak; keď je hluk z oboch strán, dlhšou cestou
    const a = Math.abs(dr), b = Math.abs(dc), one = a > b ? [[Math.sign(dr), 0]] : b > a ? [[0, Math.sign(dc)]] : a ? [[Math.sign(dr), 0], [0, Math.sign(dc)]] : NB, best = l => l.map(d => ({ d, l: path(m, ...d) })).sort((x, y) => y.l.length - x.l.length)[0];
    let p = best(one); if (!p.l.length) p = best(one.map(([r, c]) => [-r, -c])); return p.l.length ? p : best(NB);
  }
  const push = (m, set) => { let r = 0, c = 0, n = 0; for (const q of set) if (Math.abs(q.r - m.r) + Math.abs(q.c - m.c) === 1) { r += m.r - q.r; c += m.c - q.c; n++; } return n ? [r, c] : null; };
  function poke(m, dr, dc, hard) { const v = noise.get(m) || { r: 0, c: 0, hard: 0 }; v.r += dr; v.c += dc; if (hard) v.hard = 1; noise.set(m, v); }
  const heard = m => { for (const [a, b] of NB) { const q = at(m.r + a, m.c + b); if (q?.k === K) poke(q, a, b); } }; // vedľa nej práve praskla guľka

  // ---------- po každej vlne: otvorí oko alebo beží ----------
  async function turn() {
    if (!noise.size) return false; let ran = false; const l = [...noise]; noise.clear(); tip = null;
    for (const [m, v] of l) { if (m.dead || at(m.r, m.c) !== m || m.k !== K) continue; if (!m.hp && !v.hard) stir(m); else { await run(m, v); ran = true; } } return ran;
  }
  function stir(m) {
    m.hp = 1; m.sv += 10; m.eye = G.time; mrrp(); P('ring', m.px, m.py - 20, 0, 0, .45, 44, [1.6, 1.4, 1], { grow: 1.6 }); told('1'); if (told('2')) return; const n = G.world_.S.cat?.name; G.pose('wow', 1.6); G.say(n ? `One eye open. Careful, ${n}.` : 'One eye open. Pop beside her again and she runs.', 4.4);
  }
  async function run(m, v) {
    const p = plan(m, v.r, v.c), [dr, dc] = p.d, n = p.l.length, d = data(); m.hp = 1; meow(); if (!n) { m.sv += 14; m.hp = 0; return; } d.n++; G.count('cat'); const o = m.cat = { dr, dc, q: 0, s: 0, go: 0, f: 0 };
    await tween(.17, t => { o.s = Math.sin(t * Math.PI * .5); }); grid[m.r][m.c] = null; o.go = 1; jingle(n + 1); G.pose('wow', 1.4); if (n > 3 || d.n === 1) G.word_('ZOOMIES!', cy(m.r) - (m.r > 1 ? 150 : -170), .95, 3);
    const x0 = cx(m.c), y0 = cy(m.r), [r1, c1] = p.l[n - 1], x1 = cx(c1), y1 = cy(r1); let i = 0; const lv = Math.max(1, Math.min(5, G.chain));
    for (let k = 0; k < 8; k++) P('dot', x0 + rnd(-30, 30), y0 + 40, -dc * rnd(60, 300) + rnd(-60, 60), -dr * rnd(60, 300) - rnd(0, 120), rnd(.3, .7), rnd(8, 18), [.7, .66, .8], { drag: 3, add: .6, a: .6, grow: .8 });
    await tween(.12 + .066 * n, t => {
      o.q = t * n; o.s = 0; o.f = Math.floor(o.q * 1.7) % 2; m.x = m.px = lerp(x0, x1, t); m.y = m.py = lerp(y0, y1, t); m.ox = m.oy = 0;
      while (i < n && (o.q >= i + 1.3 || t >= 1)) { const [r, c] = p.l[i], z = at(r, c); prints.push({ x: cx(c), y: cy(r), a: Math.atan2(dr, dc), t: 0, s: i % 2 ? 1 : -1 }); if (z) G.hitCell(z, lv + (i >> 1), .5, true); i++; }
    }, t => t < .8 ? t * 1.06 : .848 + (1 - (1 - (t - .8) / .2) ** 2) * .152);
    const was = at(r1, c1); if (was && was !== m && !was.fired) G.hitCell(was, lv, .5, true); m.r = r1; m.c = c1; grid[r1][c1] = m; m.x = m.px = x1; m.y = m.py = y1; m.cat = null; m.hp = 0; m.sv += 13; S.land(1, x1 / 520); G.shake(3);
    if (!told('3')) G.soon('She runs away from the noise. So you choose which way.', 5); else if (d.n % 6 === 0) { G.pose('happy', 1.4); G.chat(any(['I trained her. No I did not.', 'She knocked that off on purpose. Respect.', 'Nobody tells her what to do. I am taking notes.', 'She only has one speed. Two, if you count asleep.']), 3); }
    await wait(.06);
  }
  // ---------- hráč ----------
  function pet(m) { // pohladiť ju ťah nestojí
    m.sv += 7; purr(); for (let i = 0; i < 5; i++) P('glow', m.px + rnd(-50, 50), m.py - rnd(10, 50), rnd(-20, 20), rnd(-120, -50), rnd(.5, .9), rnd(12, 22), [1.6, .5, .8], { tw: 1 }); const n = name();
    G.say(!told('1') ? 'She is asleep. Pop a marble beside her and see.' : m.hp ? 'Pop beside her. She runs the other way.' : any(n ? [`${n} is dreaming. Of fish. Or of you.`, `Shh. ${n} works nights too.`] : ['Purrr.', 'She likes you. She has no standards.', 'Shh. She works nights too.']), 3);
  }
  function see(set) { // ťah pod prstom: ukáž stopy tam, kadiaľ by bežala
    const was = tip; tip = null; if (!set) return; for (const m of cats()) { const v = push(m, set); if (!v) continue; m.sv += was?.m === m ? 0 : 3; if (!m.hp) continue; const p = plan(m, ...v); if (!p.l.length) continue; tip = { m, p, set: [...set].map(q => q.r * N + q.c) }; for (const [r, c] of p.l) { const z = at(r, c); if (z) z.glowTo = Math.max(z.glowTo || 0, .42); } return; }
  }
  const worth = (sets, value) => { let v = 0; for (const m of cats()) { const all = new Set(sets.flatMap(g => [...g.set])), q = push(m, all); if (!q) continue; if (!m.hp) { v += 1.2; continue; } for (const [r, c] of plan(m, ...q).l) { const z = at(r, c); if (z && !all.has(z)) v += z.k === 7 ? 3 : z.k > 6 ? 0 : z.k > 4 ? 4 : .8 + value(z); } } return v; };
  function dry(gone) { // to isté nanečisto na kópii dosky: G.peek
    for (const row of grid) for (const m of row.slice()) { if (m?.k !== K || m.skip) continue; const v = push(m, gone); if (!v) continue; if (!m.hp) { m.hp = 1; continue; } const p = plan(m, ...v); if (!p.l.length) continue; for (const [r, c] of p.l) if (at(r, c) && at(r, c).k < 7) grid[r][c] = null; grid[m.r][m.c] = null; [m.r, m.c] = p.l[p.l.length - 1]; grid[m.r][m.c] = m; m.hp = 0; }
  }
  function put(l) { load(); for (const [r, c] of l) { const m = at(r, c); m.k = K; m.hp = 0; } noise.clear(); tip = null; prints = []; }
  function hello() { if (cats().length && !told('1')) { G.say('Shh. Somebody is asleep on your board.', 4); G.pose('advise', 2.6); return true; } }
  function bye() { // po výhre odbehne domov
    for (const m of cats()) { const s = m.c < 3 ? -1 : 1, o = m.cat = { dr: 0, dc: s, q: 0, s: 0, go: 1, f: 0, home: 1 }, x0 = m.px, y0 = m.py; grid[m.r][m.c] = null; mrrp(); jingle(6); tween(.95, t => { o.f = Math.floor(t * 9) % 2; m.x = m.px = lerp(x0, s * (G.W / 2 + 260), t * t * .5 + t * .5); m.y = m.py = y0 - Math.sin(Math.min(1, t * 1.6) * Math.PI) * 130; }).then(() => { m.dead = true; const i = G.marbles.indexOf(m); if (i >= 0) G.marbles.splice(i, 1); }); }
  }

  // ---------- obraz ----------
  const SK = 85 / 135.5; // mierka: spiaca je o kúsok väčšia než políčko
  function one(m, over) {
    const o = m.cat, R = G.R, time = G.time; if (!!o?.go !== over) return; const e = o?.home ? 1 : clamp((3.5 * C + 20 - Math.max(Math.abs(m.py - G.L.by), Math.abs(m.px))) / 46); if (e <= 0) return;
    if (o?.go) { const [, , w, h] = FR.run1, v = o.dr ? 1 : 0, hop = Math.abs(Math.sin(o.q * 2.7)) * 16, x = m.px, y = m.py - (v ? 0 : 14 + hop); R.mode('sprite', G.T.fx); spr(A.shadow, m.px, m.py + (v ? 20 : 48), v ? 60 : 92, v ? 92 : 22, 0, [1, 1, 1], .55 * e); R.mode('sprite', G.T.cat); R.quad(x + (v ? Math.sin(o.q * 5) * 5 : 0), y, w * .5 * SK, h * .5 * SK, v ? o.dr * Math.PI / 2 : 0, ...uv(o.f ? 'run2' : 'run1', o.dc < 0), 1.1, 1.08, 1.08, e, 0, .6); return; }
    for (const dx of m.wrap ? [0, -N * C] : [0]) {
      const a = m.hp ? 'look' : 'sleep', [, , w, h] = FR[a], br = Math.sin(time * (m.hp ? 2.6 : 1.7)), q = m.sq, c = o?.s || 0, sx = 1 - q * .4 + c * .10 - br * .006, sy = 1 + q * .4 - c * .20 + br * .016, H = h * .5 * SK, x = m.px + m.ox + dx + (c ? Math.sin(time * 60) * 2.5 : 0), y = m.py + m.oy + 58 - H * sy;
      R.mode('sprite', G.T.fx); spr(A.shadow, x, m.py + m.oy + 48, 78, 24, 0, [1, 1, 1], .7 * e); if (m.glow > .02 || m.hp) spr(A.glow, x, y, 120, 105, 0, hot([1, .62, .30], .22 * (m.hp ? 1 + .25 * br : 0) + m.glow * .4), e, 0, 0, 1);
      R.mode('sprite', G.T.cat); R.quad(x, y, w * .5 * SK * sx, H * sy, m.tx * .05 + (m.hp ? Math.sin(time * 1.9) * .02 : 0), ...uv(a), 1.08, 1.06, 1.06, e * m.a, m.flash * .6, .6);
      if (!m.hp && e > .9) { R.mode('sprite', G.T.fx); for (let i = 0; i < 2; i++) { const f = (time * .42 + i * .5 + m.c * .13) % 1, z = 10 + f * 13; spr(A.zed, x + 14 + f * 34 + Math.sin(f * 7) * 5, y - 40 - f * 62, z, z, .12, [1, .96, 1], Math.sin(f * Math.PI) * .95); } }
    }
  }
  function paws(x, y, a, s, al, k = 1) { const n = [-Math.sin(a), Math.cos(a)], f = [Math.cos(a), Math.sin(a)]; for (const j of [-1, 1]) { const px = x + n[0] * 19 * j * s + f[0] * 26 * j, py = y + n[1] * 19 * j * s + f[1] * 26 * j; spr(A.paw, px + 2, py + 4, 27 * k, 27 * k, a + Math.PI / 2, [.12, .05, .32], al * .75); spr(A.paw, px, py, 22 * k, 22 * k, a + Math.PI / 2, [1, .95, .82], al); } }
  function draw(over) {
    if (!G.T.cat || sc.board < .001) return; const R = G.R, time = G.time; if (over) {
      if (tip && (G.dragging() || st.busy)) { R.mode('sprite', G.T.fx); const { p } = tip, a = Math.atan2(p.d[0], p.d[1]); p.l.forEach(([r, c], i) => { const w = .5 + .5 * Math.sin(time * 9 - i * 1.1); paws(cx(c), cy(r), a, i % 2 ? 1 : -1, .55 + .45 * w, 1.05 + .15 * w); }); }
      R.mode('sprite', G.T.fx); for (const q of prints) paws(q.x, q.y, q.a, q.s, .7 * (1 - q.t / .9));
    } for (const m of G.marbles) if (m.k === K) one(m, !!over);
  }
  function tick(dt) { for (let i = prints.length - 1; i >= 0; i--) if ((prints[i].t += dt) > .9) prints.splice(i, 1); }

  // ---------- v meste: zakaždým sedí inde a každý ju volá inak ----------
  const CALL = [
    { k: 'mabel', u: .447, n: 'Biscuit', l: ['Biscuit! Off the dough. ...Fine. Five minutes.', 'She only comes for the warm wall. I pretend it is for me.'] },
    { k: 'wren', u: .335, n: 'Tiger', l: ['That is TIGER. She beat a pigeon once. Almost.', 'Tiger is faster than me. Only a bit.'] },
    { k: 'barn', u: .618, n: 'Tuesday', l: ['Tuesday. She comes on Tuesdays. And on all the other days.', 'She has never once been late. She has never once been on time.'] },
    { k: 'otto', u: .672, n: 'Da Capo', l: ['Da... Capo. She leaves. She. Comes back.', 'She sings. Worse than. Me.'] },
    { k: 'moss', u: .742, n: 'First Mate', l: ['First Mate. Never sailed. Gives orders.', 'She watches the water. Same as me.'] },
    { k: 'juno', u: .80, n: 'Stamp', l: ['Stamp! She sat on every letter today. Every! One!', 'She weighs four letters and a parcel. I checked.'] },
    { k: 'fibs', u: .474, n: 'Counsel', l: ['My lawyer. We are not at liberty to talk.', 'She knows things about me. I pay her in fish.'] }];
  // ako blízko si mačka hráča pustila: rastie prvým pohladením pri každom návrate do mesta, nikdy neklesá. Na konci si vyberie jeho okno a chodí spať na parapet vedľa Fibs
  const BOND = ['Lets you look at her', 'Lets you stroke her once', 'Looks up when you come back', 'Sleeps at your window'], NEED = [0, 1, 4, 7];
  const NAP = [n => `${n} is on your side of the glass now. That is official.`, () => 'She snores. Small. Like a kettle far away.', () => 'I asked her to move. She looked at me. I moved.', () => 'Nobody told her she could. That is how you know.', () => 'I sat there first. I would like that written down.', n => `Seven names, one window. ${n} did the maths.`, () => 'She kicks when she dreams. She is winning.', () => 'Do not get up. If you get up, she gets up. Those are the rules.'];
  function home(H) {
    const s = () => H.S.cat, ui = () => H.B.ui, V = .869; let where = null, bob = 0, busy = 0, hits = 0, du = 0, vis = 0, look = 0, last = 0;
    const alive = () => !!s()?.n, fresh = () => alive() && !s().in && (s().hi || 0) < 3 /* predstaví sa najviac pri dvoch návratoch; kto si ju nevšíma, do Version 140 počul tú istú vetu pri každom návrate a nič iné v meste sa mu už neponúklo */, list = () => CALL.filter(q => H.F.met(q.k)), known = () => (s().nm || []).length;
    const step = () => { const b = s()?.b || 0; return NEED.filter(n => b >= n).length - 1; }, her = () => s().name || 'She', guest = () => H.post.guest || H.dare.guest; let sill = 0, up = 0;
    const bed = () => { const L = G.L; return [G.WIDE ? L.ox + 236 : L.ox - 244, L.B - 116 + L.bench]; }, lift = () => G.L.lift * sc.card; // naležato leží vpravo od taniera, na výšku na mieste hračky (tá sa na ten čas odloží)
    function desk() { // na parapete spí; po pohladení zdvihne hlavu
      if (!sill || !G.T.cat || guest()) return; const a = clamp(sc.map * 2 - 1) * (1 - clamp(sc.lane * 2)); if (a < .01) return; const [x, y] = bed(), R = G.R, on = G.time < up, [, , w, h] = FR.sleep, z = .62, br = Math.sin(G.time * (on ? 2.4 : 1.5)) * .018, dt = clamp(G.time - last, 0, .5), sy = 1 + br - bob * .10; last = G.time; bob *= Math.exp(-5 * dt);
      R.mode('sprite', G.T.fx); spr(A.shadow, x, y - 1, 104, 17, 0, [1, 1, 1], .75 * a); R.mode('sprite', G.T.cat); R.quad(x, y - h * z * sy / 2 + 7, w * z / 2 * (1 + bob * .06 - br * .4), h * z * sy / 2, 0, ...uv(on ? 'look' : 'sleep', true), 1, .95, 1, a, 0, .5);
    }
    function nap(x, y) {
      if (!sill || !G.T.cat || guest()) return false; const [X, Y] = bed(); if (Math.hypot(x - X, y - Y + 58 + lift()) > 96) return false; const o = s(), d = H.dare.day(), gift = o.d !== d, toy = H.crate.on(); hits++; bob = 1; up = G.time + 4; hits === 1 ? mrrp() : purr(); for (let i = 0; i < 8; i++) P('glow', X + rnd(-60, 60), Y - lift() - rnd(30, 110), rnd(-20, 20), rnd(-130, -50), rnd(.6, 1.1), rnd(12, 22), [1.7, .5, .8], { tw: 1 }); const c = chose(); if (c) { G.say(c, 4.4); return true; } if (hits > 1) { names(); return true; }
      if (gift) { o.d = d; H.save(); wait(.8).then(() => bring(X, Y - lift() - 60, d)); return true; } G.pose(any(['kind', 'l_r', 'happy']), 3); if (!G.WIDE && toy >= 0 && !o.tm) { o.tm = 1; G.say(`She moved your ${H.crate.TOYS[toy].t.toLowerCase()}. To lie there. It will be back when she is not.`, 4.4); } else { const i = o.sn = (o.sn ?? -1) + 1; G.say(NAP[i % NAP.length](her()), 4); } H.save(); return true;
    }
    const chose = () => { const o = s(); if (!sill || o.sd) return ''; o.sd = 1; H.save(); up = G.time + 5; wait(.4).then(() => mrrp()); G.pose('wow', 3); return `Do not move. Look down. ${o.name ? `${o.name} picked your window.` : 'She picked your window.'}`; };
    function enter() { sill = 0; if (!alive()) return; load(); const l = list(), o = s(), v = o.v = (o.v || 0) + 1; o.b ??= o.in ? Math.min(5, known() + (o.name ? 1 : 0)) : 0; if (step() > 2 && !guest() && (!o.sd || v % 3 === 0)) { sill = 1; up = 0; } if (!o.in) o.hi = Math.min(9, (o.hi || 0) + 1); const un = l.filter(q => !(o.nm || []).includes(q.k)); where = fresh() ? l[0] : un.length && v % 2 ? un[0] : l[v * 5 % l.length]; hits = du = vis = busy = 0; look = -9; }
    const pos = () => [G.spotX({ u: where.u + du }), G.spotY({ v: V })];
    const free = d => { const x = G.spotX({ u: where.u + d }), y = G.spotY({ v: V }); return ![...$c('pins').children].some(b => { if (!b.at || !/pin|sd/.test(b.className)) return false; const [X, Y] = b.at(), big = b.classList.contains('pin'), w = (big ? 34 : (b.w || 120) / 2 + 6) / G.S; return Math.abs(X - x) < w + 46 && Y > y - 118 && Y - (big ? 84 : 40) / G.S < y; }); }; // nikdy nie za značkou
    function draw() {
      if (!alive() || sill || !where || !G.T.cat || sc.map < .3 || sc.lane > .5) return; const [x, y] = pos(), R = G.R; if (Math.abs(x) > G.W / 2 + 90) return; const dt = clamp(G.time - last, 0, .5); last = G.time; bob *= Math.exp(-5 * dt); if (G.time - look > .3 || G.time < look) { look = G.time; if (!free(du)) busy = 1; } if (busy) { vis -= dt * 6; if (vis <= 0) { vis = busy = 0; du = [0, .034, -.034, .052, -.052, .07, -.07, .09, -.09].find(free) ?? 0; } } else vis = Math.min(1, vis + dt * 4); const nap = hits > 2, [, , w, h] = FR[nap ? 'sleep' : 'sit'], z = nap ? .46 : .50, br = Math.sin(G.time * 1.9) * .012, sy = 1 + br - bob * .12, a = clamp(sc.map * 2 - 1) * clamp(vis);
      R.mode('sprite', G.T.fx); if (fresh()) { const k = .5 + .5 * Math.sin(G.time * 3); spr(A.glow, x, y - 62, 150, 150, 0, [.9 + .4 * k, .55 + .2 * k, .25], a, 0, 0, 1); } spr(A.shadow, x + 6, y, 64, 14, 0, [1, 1, 1], .7 * a); R.mode('sprite', G.T.cat); R.quad(x, y - h * z * sy / 2 + 5, w * z / 2 * (1 + bob * .08), h * z * sy / 2, 0, ...uv(nap ? 'sleep' : 'sit'), .98, .92, 1, a, 0, .6);
    }
    function tap(x, y) {
      if (!alive() || sill || !where || !G.T.cat || busy) return false; const [X, Y] = pos(); if (Math.hypot(x - X, y - Y + 58) > 88) return false; const o = s(), first = !o.in, un = !(o.nm ||= []).includes(where.k); o.in = 1; if (un) o.nm.push(where.k); hits++; const st0 = step(); if (hits === 1) o.b = (o.b || 0) + 1; const closer = step() === 2 && st0 === 1; bob = 1; hits === 1 ? mrrp() : purr(); for (let i = 0; i < 7; i++) P('glow', X + rnd(-34, 34), Y - rnd(20, 90), rnd(-20, 20), rnd(-130, -50), rnd(.6, 1.1), rnd(12, 22), [1.7, .5, .8], { tw: 1 }); $c('say').classList.remove('on');
      const d = H.dare.day(), gift = !first && o.d !== d; if (gift) o.d = d; H.save(); if (hits > 1 && !gift) { names(); return true; }
      H.F.bubble(where.k, un || !o.name || Math.random() < .6 ? where.l[un ? 0 : 1] : where.k === 'fibs' ? `${o.name}? She told me it was Fibs Junior.` : `Wren says she is ${o.name} now. So. ${o.name}.`, X, Y - 128);
      if (gift) wait(2.6).then(() => bring(X, Y - 60, d)); else if (closer) wait(3).then(() => { if (H.m.on && !H.m.sheet) { G.pose('l_r', 3); G.say(`${her()} looked up when you came. I saw it. ${o.name ? 'She' : 'Cats'} will deny it.`, 4); } }); else if (!o.name && !o.no && (first || known() > 1)) wait(2.9).then(() => { if (H.m.on && !H.m.sheet) names(1); }); if (known() === CALL.length && !o.all) { o.all = 1; H.save(); wait(3).then(() => { G.pose('happy', 3); G.say('Seven names. One cat. Nobody ever asked her.', 5); H.B.gain(30, X, Y - 60); }); } return true;
    }
    function bring(x, y, d) { // raz za deň niečo prinesie; čo, to vie len ona
      if (!H.m.on) return; const i = (d * 7 + 3) % 5; mrrp(); if (i === 0 && H.wick.n() < H.wick.MAX) { H.wick.give(); G.say('She brought you a candle. Slightly chewed.', 4); } else if (i === 1) G.say('She brought you a leaf. She is very proud of the leaf.', 4); else if (i === 2) { H.B.gain(12, x, y); G.say('Look what she had under her paw. That is a lot of light.', 4); } else { H.B.gain(6, x, y); G.say(any(['She brought you some light. No idea where from.', 'A bit of light. And some fur.']), 4); } H.save();
    }
    function names(ask) {
      const { h, btn, img, panel, close } = ui(), o = s(), kids = [h('div', 'who', img('face_cat'), h('div', '', h('span', 'vow', h('q', '', o.name ? step() > 2 ? `${o.name}.` : `${o.name}. For now.` : 'Mrrp.')), h('small', '', BOND[step()])), pips())]; kids.push(h('div', 'calls', ...CALL.map(q => { const on = (o.nm || []).includes(q.k), e = h('span', on ? 'y' : '', img('face_' + q.k), h('b', '', on ? q.n : '?')); return e; })));
      const inp = document.createElement('input'); inp.className = 'nm'; inp.maxLength = 12; inp.placeholder = 'your name for her'; inp.value = o.name || ''; inp.autocomplete = 'off'; inp.enterKeyHint = 'done'; inp.setAttribute('aria-label', 'Your name for her');
      const done = () => { const n = inp.value.replace(/[^\p{L}\p{N} '.-]/gu, '').trim().slice(0, 12); if (!n) { inp.classList.remove('no'); void inp.offsetWidth; inp.classList.add('no'); return Sound.no(); } const was = o.name; o.name = n; H.save(); inp.blur(); close(); if (was === n) return; Sound.star(1); mrrp(); bob = 1; const up = n.toUpperCase(); if (/^[A-Z '.-]+$/.test(up)) G.word_(up + '!', G.WIDE ? 210 : G.H * .16, 1.2, 6, { free: 1, max: G.WIDE ? 1700 : 1080 }); wait(1.4).then(() => { if (H.m.on && !H.m.sheet) { G.pose('advise', 3); G.say(was ? `${n} now? She did not even look up.` : `${n}. Good. She will ignore that one too.`, 4); } }); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(); }); kids.push(inp, btn('cta', done, o.name ? 'That is her name' : 'Call her that')); if (ask && !o.name) kids.push(btn('txt', () => { o.no = 1; H.save(); close(); }, 'She has enough names')); panel('Whose cat is she?', o.sd ? 'Nobody knew. Then she picked a window.' : known() > 1 ? 'Nobody knows. So everybody named her.' : 'Nobody knows. Everybody calls her something else.', ...kids); purr();
    }
    const pips = () => H.B.ui.h('span', 'pips', ...[1, 2, 3].map(k => H.B.ui.h('i', k <= step() ? 'y' : '')));
    return { enter, draw, tap, names, desk, nap, chose, pips, bond: () => BOND[step()], get known() { return !!s()?.in; }, get sill() { return !!sill; }, get fresh() { return fresh(); }, get u() { return where ? where.u + du : undefined; }, get where() { return where?.k; }, set where(k) { where = CALL.find(q => q.k === k); } };
  }
  return { home, K, FR, uv, load, put, poke, heard, turn, pet, see, worth, dry, hello, bye, draw, tick, meow, mrrp, purr, jingle, name, clear: () => { tip = null; }, get tip() { return tip; } };
};
