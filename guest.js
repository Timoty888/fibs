'use strict';
// Hry susedov: každý, kto sa vrátil domov, prinesie na dosku jedno vlastné pravidlo. Tu je, ako sa hrajú; kto a kedy s nimi príde, je vo fav.js.
// seek = medveď sa schováva pod guľkami a políčka ukazujú, ako je blízko; lamps = rozsvietiť celú dosku, vietor po jednej zháša;
// smash = počíta sa všetko; secret = nepovie, ktorú farbu chce, a potom si to rozmyslí; def.flip = po každom ťahu sa obráti hore a dole.
window.makeGuest = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, cx, cy, P, A, hot, COL, wait, tween, spr } = G, S = Sound, KEYS = ['seek', 'lamps', 'smash', 'secret'];
  const job = () => !st.tut && KEYS.includes(lvl.def?.job) ? lvl.def.job : '', D = () => lvl.gs, map = v => [...Array(N)].map(() => Array(N).fill(v)), free = (r, c) => !G.shape.on(r, c), told = k => G.world_.told('gs' + k), bubble = (i, t) => { const L = G.L; G.world_.F.bubble('k' + i, t, G.WIDE ? 0 : 60, job() === 'secret' && !G.WIDE ? G.shelfY() - 56 : L.by - 3.1 * C); };
  const bear = new Image(); let tile = null, darkT = null, dcv, dcx;

  function start(def) {
    const j = KEYS.includes(def.job) ? def.job : ''; lvl.gs = null; lvl.flipK = 1; if (!j) return; const d = lvl.gs = { a: map(0), dry: 0, mine: 0, said: 0 };
    if (j === 'seek') { G.loadT('bear', 'bear.webp'); if (!bear.src) bear.src = 'assets/bear.webp'; bear.onload = () => G.hud(); d.h = map(0); d.near = 0; d.gig = 3; hide(); } if (j === 'lamps') { d.on = map(0); d.k = 0; } if (j === 'secret') { d.k = Math.random() * 5 | 0; d.tried = [0, 0, 0, 0, 0]; d.known = 0; d.got = 0; d.pop = [0, 0, 0, 0, 0]; } if (j === 'smash') d.sorry = 0;
  }

  // ---------- schovávačka ----------
  function hide() { // vždy inde než naposledy a nikdy nie pod výplňou
    const d = D(), l = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (free(r, c) && (d.r === undefined || Math.max(Math.abs(r - d.r), Math.abs(c - d.c)) > 2)) l.push([r, c]); [d.r, d.c] = any(l); d.h = map(0); d.near = d.dry = 0; d.cand = null;
  }
  const near = (r, c, a, b) => { const q = Math.max(Math.abs(r - a), Math.abs(c - b)); return q < 2 ? 3 : q < 3 ? 2 : 1; };
  function cand() { const d = D(); if (d.cand) return d.cand; const s = new Set(), l = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.h[r][c]) l.push([r, c, d.h[r][c]]); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (free(r, c) && !d.h[r][c] && l.every(([a, b, k]) => near(a, b, r, c) === k)) s.add(r * N + c); return d.cand = s; }
  const TEMP = [null, [.13, .40, 1.05], [1.25, .52, .07], [1.75, .13, .08]];
  function spot(r, c) { // políčko, kde nie je, povie, ako ďaleko je
    const d = D(), k = near(r, c, d.r, d.c); d.h[r][c] = k; d.a[r][c] = 0; d.near = Math.max(d.near, k); d.cand = null; const x = cx(c), y = cy(r); if (k > 2) { for (let i = 0; i < 8; i++) P('dot', x + rnd(-46, 46), y + rnd(0, 46), rnd(-30, 30), rnd(-210, -60), rnd(.4, .9), rnd(6, 13), [2.4, .8, .2], { tw: 1 }); S.sizzle?.(); } else if (k < 2) P('flare', x + rnd(-30, 30), y + rnd(-30, 30), 0, 20, .5, 26, [.7, 1.4, 2.4], { tw: 1 });
  }
  async function found() {
    const d = D(), x0 = cx(d.c), y0 = cy(d.r), o = d.out = { x: x0, y: y0, z: .2, a: 0, g: 0 }; G.gain(); d.fly = (async () => {
      S.inhale(.2); S.special(); G.shake(5); G.shock(x0, y0, 16); P('ring', x0, y0, 0, 0, .6, 70, [2.4, 1.5, .6], { grow: 2.4 }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P(i % 2 ? 'flare' : 'dot', x0, y0, Math.cos(a) * rnd(200, 460), Math.sin(a) * rnd(200, 460), rnd(.5, 1), i % 2 ? 26 : 10, hot(COL[i % 5], 1.6, .4), { drag: 2, tw: 1 }); }
      G.word_(lvl.done() ? 'GOTCHA!' : any(['FOUND YOU!', 'THERE HE IS!', 'GOT HIM!']), G.L.by - 2.2 * C, 1.1, 4); giggle(2); const x1 = lerp(x0, 0, .5), y1 = lerp(y0, G.L.by, .6);
      await tween(.46, t => { o.x = lerp(x0, x1, t); o.y = lerp(y0, y1, t) - Math.sin(Math.min(1, t) * Math.PI) * 120; o.z = lerp(.2, 1, t); o.a = Math.sin(t * Math.PI) * .4; o.g = clamp(t); }, E.back); await tween(.62, t => { o.a = Math.sin(t * TAU * 1.5) * .16; o.y = y1 - Math.abs(Math.sin(t * TAU)) * 46; });
      const q = G.L.hud, x2 = q.x - q.w / 2 + 204 * q.w / 1560, y2 = q.y + 178 * q.w / 1560; S.whoosh?.(); await tween(.42, t => { o.x = lerp(x1, x2, t); o.y = lerp(y1, y2, t) - Math.sin(t * Math.PI) * 80; o.z = lerp(1, .22, t); o.a = t * 6.2; o.g = 1 - t; }, E.io); d.out = null; d.back = 1; lvl.shown = Math.min(lvl.have, lvl.shown + 1); st.hit = 1; G.hud(); S.star(Math.min(2, lvl.shown - 1)); P('ring', x2, y2, 0, 0, .5, 46, [2.2, 1.5, .6], { grow: 2 });
    })();
  }
  const giggle = (n = 1, pan = 0) => { for (let i = 0; i < 3 + n; i++) S.tone?.(640 + (i % 2) * 190 + i * 26, i * .075, .07, .045, { type: 'triangle', pan }); };
  const SIDE = { l: 'left', r: 'right', t: 'top', b: 'bottom' }, LINE = { plain: ['He is on the $ side. I saw an ear.', 'Bear? $ side. He owes me a bun.', 'I am good at hiding. So I know. $ side.'], sweet: ['For you, darling. He is on the $ side.', 'Would I lie about a bear? $ side.', 'Cross my heart. $ side.'] };
  async function seekTurn() {
    const d = D(); if (d.fly) { await d.fly; d.fly = null; if (lvl.done()) return; const r0 = d.r, c0 = d.c; S.wave(); hide(); for (let i = 0; i < 3; i++) { const l = i ? [Math.random() * N | 0, Math.random() * N | 0] : [r0, c0]; for (let k = 0; k < 7; k++) P('dot', cx(l[1]) + rnd(-40, 40), cy(l[0]) + rnd(-40, 40), rnd(-60, 60), rnd(-160, -30), rnd(.4, .8), rnd(8, 18), [1.6, 1.1, .7], { drag: 2, tw: 1 }); } giggle(1); await wait(.35); if (!told('again')) G.say('He is off again. Somewhere else. The colours start over.', 4.6); return; }
    d.dry++; d.mine++; const k = d.near; d.near = 0; if (k && !lvl.done()) { G.word_(k > 2 ? any(['HOT!', 'SO CLOSE!']) : k > 1 ? 'WARM' : any(['COLD', 'BRRR']), G.L.by - 2.4 * C, .8, k); if (k > 2) S.heart(.7); await wait(.3); }
    if (d.dry > 3 && st.moves > 0) { d.ear = 1; giggle(1, (d.c - 3) / 4); tween(1.5, t => { d.ear = 1 - t; }); if (!told('ear')) G.say('Did you hear that? He giggled. There. An ear!', 4.4); } // kto dlho hľadá, tomu sa medveď sám prezradí
    if (d.said || d.mine < 2 || st.moves < 3 || G.fibs.ask || lvl.def.calm || cand().size < 5) return; const w = []; if (d.c !== 3) w.push(d.c < 3 ? ['l', 'r'] : ['r', 'l']); if (d.r !== 3) w.push(d.r < 3 ? ['t', 'b'] : ['b', 't']); if (!w.length) return; d.said = 1;
    const [yes, no] = any(w), lie = Math.random() < .5, side = SIDE[lie ? no : yes], auto = G.tricks.auto; document.querySelectorAll('.mini').forEach(e => e.remove()); G.clearHint(); const v = auto !== undefined ? { right: Math.random() < auto, note: '' } : await G.tells.claim(0, lie, { t: 'dig', text: Object.fromEntries(Object.entries(LINE).map(([k, q]) => [k, q.map(s => s.replace('$', side)).map(s => s.replace(/(^|[.?!] )([a-z])/g, (z, a, b) => a + b.toUpperCase()))])), no: 'A fib!' }); if (!v) return true; G.fibs.cool = Math.max(G.fibs.cool, 3);
    if (v.right) { // prekukol si ju: ukáže ti jedno políčko hneď vedľa neho
      G.word_(lie ? 'CAUGHT!' : 'TRUE!', G.L.by - 60, 1.25, 4); S.star(lie ? 2 : 1); G.pose(lie ? 'tense' : 'wow', 2.4); G.say(lie ? `Fine! He is on the ${SIDE[yes]} side. There. Happy?` : 'You believed me! Here, I will point.', 4.6, v.note); const l = []; for (let r = d.r - 1; r <= d.r + 1; r++) for (let c = d.c - 1; c <= d.c + 1; c++) if ((r !== d.r || c !== d.c) && r >= 0 && c >= 0 && r < N && c < N && free(r, c) && !d.h[r][c]) l.push([r, c]); if (l.length) { const [r, c] = any(l), x0 = G.L.fx + 90, y0 = G.L.fy - 60; await tween(.5, t => { const x = lerp(x0, cx(c), t), y = lerp(y0, cy(r), t) - Math.sin(t * Math.PI) * 170; P('glow', x, y, 0, 0, .3, 56, [1.5, 1.0, .4]); P('flare', x + rnd(-18, 18), y + rnd(-18, 18), 0, 40, .5, 24, [2.4, 1.8, .8], { tw: 1 }); }, E.io); spot(r, c); d.near = 0; G.shock(cx(c), cy(r), 10); } await wait(.5);
    } else { G.pose('happy', 2.6); G.fox.hv = -420; S.no(); G.say(lie ? any(['Nope! Other side. He told me to say that.', 'You went with it! Bear, they went with it!']) : any(['It WAS true. Ask Bear. If you ever find him.', 'I tell the truth once a week and THIS happens.']), 4.6, v.note); await wait(.9); }
    return true;
  }

  // ---------- lampy: praskne = svieti, po ťahu vietor jednu sfúkne ----------
  async function lampTurn() {
    const d = D(); d.mine++; if (lvl.done()) return; const l = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.on[r][c]) l.push([r, c]); if (l.length < 6) return; const [r, c] = any(l), x = cx(c), y = cy(r); S.whisper?.(x / 520); S.noise(0, .35, .10, 900, 300, { wet: .3 }); for (let i = 0; i < 10; i++) P('streak', x - 260 + rnd(-40, 40), y + rnd(-40, 40), rnd(500, 800), rnd(-30, 30), rnd(.3, .5), rnd(20, 40), [.35, .45, .8], { st: 1 }); await wait(.28);
    d.on[r][c] = 0; lvl.have = Math.max(0, lvl.have - 1); lvl.shown = Math.min(lvl.shown, lvl.have); G.hud(); for (let i = 0; i < 6; i++) P('dot', x, y, rnd(20, 120), rnd(-120, -30), rnd(.5, .9), rnd(14, 28), [.30, .28, .42], { grow: .6, a: .5, add: .4 }); if (!told('wind')) { G.pose('tense', 2.4); G.say('The wind got one. That was the wind. Not me. I was over here.', 4.8); } await wait(.2);
  }

  // ---------- pán Nikto: farbu nepovie, a keď ju uhádneš, časom si to rozmyslí ----------
  const PART = 8, NAME = ['hearts', 'stars', 'clovers', 'drops', 'moons'];
  async function secretTurn() {
    const d = D(); if (d.known === 1) { d.known = 2; S.star(1); bubble(3, any(['Yes. That one.', 'How did you know?', 'Hm. Correct.'])); await wait(.5); } if (!d.swap || lvl.done()) return; d.swap = 0; const was = d.k; do d.k = Math.random() * 5 | 0; while (d.k === was); Object.assign(d, { known: 0, tried: [0, 0, 0, 0, 0], got: 0 }); d.tried[was] = 1; G.hud(); S.hush(); bubble(3, any(['Not that one any more. I would rather not say why.', 'Enough of those. Now the other one. You will see.'])); await wait(1.1);
    if (d.said || st.moves < 2 || G.fibs.ask || lvl.def.calm) return; d.said = 1; const lie = Math.random() < .5, w = [0, 1, 2, 3, 4].filter(k => k !== d.k && k !== was), k = lie ? any(w) : d.k, auto = G.tricks.auto; document.querySelectorAll('.mini').forEach(e => e.remove()); const v = auto !== undefined ? { right: Math.random() < auto, note: '' } : await G.tells.claim(NAME[k], lie, { t: 'dig', text: { plain: ['He wants $. He told me. By accident.', 'It is $. I read it in his pocket.'], sweet: ['I should not say. But it is you. He wants $.', 'Our secret, darling. He wants $.'] }, no: 'A fib!' }); if (!v) return true; G.fibs.cool = Math.max(G.fibs.cool, 3);
    if (v.right) { G.word_(lie ? 'CAUGHT!' : 'TRUE!', G.L.by - 60, 1.25, 4); S.star(lie ? 2 : 1); G.pose(lie ? 'tense' : 'wow', 2.4); d.known = 2; lvl.def.col = d.k; G.hud(); G.say(lie ? `All right! ${cap(NAME[d.k])}. It is ${NAME[d.k]}. You are no fun.` : `Told you. ${cap(NAME[d.k])}. I even said it nicely.`, 4.6, v.note); } else { G.pose('happy', 2.6); G.fox.hv = -420; S.no(); if (lie) d.tried[k] = 1; G.say(lie ? `It is not ${NAME[k]}. I made that up. Just now.` : 'I said it. Out loud. It was TRUE.', 4.6, v.note); if (!lie) { d.known = 2; lvl.def.col = d.k; G.hud(); } } await wait(.8); return true;
  }
  const cap = t => t[0].toUpperCase() + t.slice(1);

  // ---------- spoločné háčiky ----------
  function pop(m) {
    const j = job(), d = D(); if (!j || !d) return; const { r, c } = m; if (j === 'seek') { if (d.out || d.fly || lvl.done()) return; if (r === d.r && c === d.c) return found(); if (!d.h[r][c]) spot(r, c); return; }
    if (j === 'lamps') { if (d.on[r][c] || lvl.done()) return; d.on[r][c] = 1; G.gain(); const x = cx(c), y = cy(r); P('glow', x, y, 0, 0, .5, 150, [1.6, 1.0, .35], { grow: .4 }); for (let i = 0; i < 4; i++) P('dot', x + rnd(-30, 30), y + rnd(-20, 30), rnd(-20, 20), rnd(-150, -50), rnd(.5, 1), rnd(4, 9), [2.4, 1.5, .5], { tw: 1 }); S.bell(3 + (lvl.have / lvl.need * 9 | 0), rnd(.05), .035); return; }
    if (j === 'smash') { if (!lvl.done()) G.gain(); if (Math.random() < .3) P('shard', m.px, m.py, rnd(-420, 420), rnd(-560, -60), rnd(.5, .9), rnd(16, 32), hot(COL[m.k] || COL[0], 1, .2), { g: 1300, vr: rnd(-9, 9) }); return; }
    if (j === 'secret' && m.k < 5) { if (m.k !== d.k) { d.tried[m.k] = 1; d.pop[m.k] = 1; return; } if (d.got >= PART || lvl.done()) return; d.got++; G.gain(); if (!d.known) { d.known = 1; lvl.def.col = d.k; G.hud(); } const q = G.L.hud, s = q.w / 1560; G.orbs.push({ x: m.px, y: m.py, x0: m.px, y0: m.py, x1: q.x - q.w / 2 + 204 * s, y1: q.y + 178 * s, cxp: m.px + rnd(-200, 200), cyp: m.py - rnd(60, 260), t: -rnd(.12), d: rnd(.5, .7), col: hot(COL[m.k], 1, .15), kind: 'job', k: m.k, n: 1 }); if (d.got >= PART && lvl.have < lvl.need) d.swap = 1; }
  }
  function value(m) { const j = job(), d = D(); if (!d) return 0; if (j === 'seek') { const s = cand(); return !d.fly && s.has(m.r * N + m.c) ? clamp(9 / s.size, .3, 3) : 0; } if (j === 'lamps') return d.on[m.r][m.c] ? 0 : 1.6; if (j === 'smash') return .5; if (j === 'secret') return m.k > 4 ? 0 : d.known ? m.k === d.k ? 1.7 : 0 : d.tried[m.k] ? 0 : 1; return 0; }
  async function turn() { // po ťahu; true = Fibs už hovorila, trik nech počká
    const j = job(); if (!j || !D()) return; if (j === 'seek') return seekTurn(); if (j === 'lamps') return lampTurn(); if (j === 'secret') return secretTurn();
    if (j === 'smash') { const d = D(), n = Math.floor(lvl.have / Math.ceil(lvl.need / 4)); if (n > d.sorry && !lvl.done()) { d.sorry = n; G.shake(16); S.boom(.35); bubble(14, ['', 'Sorry!', 'SORRY! That one was mine.', 'I am so sorry! ...Can we do it again?'][n] || 'Sorry!'); } }
  }
  async function flip() { // po každom ťahu padá všetko opačným smerom a schránka preskočí na druhý koniec
    if (!lvl.def?.flip || st.tut) return; S.whoosh?.(); S.lift(); await tween(.16, t => { lvl.flipK = 1 - t; }, E.in); G.GV = -G.GV; G.shake(5); G.marbles.forEach(m => { m.ovy += G.GV * 260; m.tvy += G.GV * 5; }); S.land(1, 0); await tween(.3, t => { lvl.flipK = t; }, E.back); lvl.flipK = 1; if (!told('flip')) { G.pose('wow', 2.4); G.say(G.GV < 0 ? 'Now everything falls UP. The other one of him is pleased.' : 'And down again.', 4.4); }
  }
  function hello() { const j = job(); if (lvl.def?.flip && !told('f0')) { G.say('Watch the letterbox. It will not stay there.', 4.6); G.pose('advise', 3); return true; } if (!j) return; const t = { seek: 'Under the marbles, he is. Pop one. Red means close.', lamps: 'Light every square. The wind takes one back each time.', smash: 'The ball is full already. Just roll it. Go ON.', secret: 'He will not tell you the colour. Pop one and see.' }[j]; if (!told('h' + j)) { G.say(t, 5.4); G.pose('advise', 3); return true; } }
  const keep = () => ({ gv: G.GV, d: D() && { ...D(), h: D().h?.map(r => r.slice()), on: D().on?.map(r => r.slice()), tried: D().tried?.slice(), fly: null, out: null, cand: null, a: null } }), back = q => { if (!q) return; if (lvl.def?.flip) G.GV = q.gv; if (q.d && D()) { const a = D().a; Object.assign(D(), q.d, { a, h: q.d.h?.map(r => r.slice()), on: q.d.on?.map(r => r.slice()), tried: q.d.tried?.slice() }); if (lvl.def.job === 'secret') { D().known = Math.min(2, D().known * 2); lvl.def.col = D().k; } G.hud(); } };
  async function rest() { const d = D(); if (d?.fly) { await d.fly; d.fly = null; } }
  async function reveal() { const d = D(); if (job() !== 'seek' || !d) return; d.ear = 1; d.lost = 1; giggle(2); await wait(1.3); }

  // ---------- obraz ----------
  function tick(dt) {
    const d = D(), j = job(); if (!d || !j) return; if ((j === 'lamps' || j === 'smash') && lvl.shown < lvl.have) { lvl.shown = Math.min(lvl.have, lvl.shown + Math.max(1, Math.ceil((lvl.have - lvl.shown) * dt * 9))); G.hud(); }
    const v = j === 'seek' ? (r, c) => d.h[r][c] ? 1 : 0 : j === 'lamps' ? (r, c) => d.on[r][c] : null; if (v) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = v(r, c); d.a[r][c] = Math.abs(d.a[r][c] - t) < .004 ? t : lerp(d.a[r][c], t, 1 - Math.exp(-dt * 9)); }
    if (j === 'seek') for (const m of G.marbles) m.sm = lerp(m.sm ?? 1, m.lift > .3 || m.dead || !d.h[m.r]?.[m.c] ? 1 : .75, 1 - Math.exp(-dt * 9)); if (j === 'lamps') d.k = lerp(d.k, st.over ? 0 : sc.board > .95 ? 1 : 0, 1 - Math.exp(-dt * 3)); if (j === 'secret') for (let i = 0; i < 5; i++) d.pop[i] *= Math.exp(-dt * 5);
    if (j === 'seek' && !st.busy && !st.over && sc.board > .95 && (d.gig -= dt) < 0) { d.gig = rnd(6, 10); giggle(0, (d.c - 3) / 3.2); } // chichotanie ide z tej strany, kde naozaj je
  }
  function mkTile() { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; const q = g.createRadialGradient(64, 64, 20, 64, 64, 84); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.75, 'rgba(255,255,255,.95)'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.beginPath(); g.roundRect(5, 5, 118, 118, 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 5; g.beginPath(); g.roundRect(8, 8, 112, 112, 28); g.stroke(); return tile = G.R.texture(c, { mip: true }); }
  function draw() { // pod guľkami
    const d = D(), j = job(), R = G.R; if (!d || !j) return;
    if (j === 'seek') { R.mode('sprite', tile || mkTile()); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = d.h[r][c], a = d.a[r][c]; if (!k || a < .01) continue; const q = TEMP[k], p = k > 2 ? .82 + .18 * Math.sin(G.time * 5 + r + c) : 1, s = C * .485 * (.6 + .4 * a); spr([0, 0, 1, 1], cx(c), cy(r), s, s, 0, q.map(v => v * p), a * (k < 2 ? .62 : .85)); } R.mode('sprite', G.T.fx); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.h[r][c] > 2) { const p = .5 + .5 * Math.sin(G.time * 5 + r + c); spr(A.glow, cx(c), cy(r), C * .8, C * .8, 0, [.55 + .3 * p, .10, .03], d.a[r][c], 0, 0, 1); } }
    if (j === 'lamps') { R.mode('sprite', G.T.fx); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const a = d.a[r][c]; if (a > .01) { const f = .9 + .1 * Math.sin(G.time * 7 + r * 2.3 + c * 1.7); spr(A.glow, cx(c), cy(r), C * .78, C * .78, 0, [1.0 * a * f, .60 * a * f, .17 * a * f], 1, 0, 0, 1); } } }
  }
  function drawTop(setM) { // nad guľkami
    const d = D(), j = job(), R = G.R, T = G.T; if (!d || !j) return;
    if (j === 'lamps' && d.k > .01) { // tma leží na políčkach, kde ešte nesvieti
      if (!dcv) { dcv = document.createElement('canvas'); dcv.width = dcv.height = 9; dcx = dcv.getContext('2d'); } const q = dcx.createImageData(9, 9); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const a = d.a[r - 1]?.[c - 1] ?? 1, i = (r * 9 + c) * 4; q.data[i] = 10; q.data[i + 1] = 6; q.data[i + 2] = 34; q.data[i + 3] = r % 8 && c % 8 && free(r - 1, c - 1) ? 255 * (1 - a) * .78 * d.k : 0; } dcx.putImageData(q, 0, 0); darkT = R.texture(dcv, { into: darkT || undefined }); R.mode('sprite', darkT); const F = 3.5 * C; R.quad(0, G.L.by, F, F, 0, 1 / 9, 1 / 9, 8 / 9, 8 / 9, 1, 1, 1, 1); R.mode('sprite', T.fx);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.a[r][c] > .3) { const x = cx(c) + C * .33, y = cy(r) + C * .33, a = d.a[r][c], f = 1 + .14 * Math.sin(G.time * 9 + r * 3 + c * 5); spr(A.glow, x, y, 32 * f, 32 * f, 0, [1.3 * a, .7 * a, .2 * a], 1, 0, 0, 1); spr(A.dot, x, y, 7, 9 * f, 0, [2.6, 1.9, .9], a, 0, 0, 1); }
    }
    if (j === 'secret') { // rad piatich guľôčok: čo to nie je, a čo áno
      const y0 = G.shelfY(), n = 5, at = i => G.WIDE ? [G.sideX(), G.L.by - 390 + i * 104] : [(i - 2) * 116, y0]; for (let i = 0; i < n; i++) { const [x, y] = at(i), no = d.tried[i], yes = d.known && d.k === i, z = (yes ? 48 : 40) * (1 + d.pop[i] * .25), q = COL[i]; R.mode('sprite', T.fx); spr(A.dot, x, y, z * 1.42, z * 1.42, 0, yes ? [1.3, .85, .25] : [.10, .06, .32], 1); spr(A.dot, x, y, z * 1.26, z * 1.26, 0, [.16, .10, .44], 1); if (yes) spr(A.glow, x, y, z * 2.4, z * 2.4, 0, hot(q, .6), 1, 0, 0, 1); R.mode('marble', T.marb, setM); const k = no && !yes ? .35 : 1; R.quad(x, y + (yes ? Math.sin(G.time * 4) * 4 : 0), z, z, 0, 3, 3, i, 0, q[0] * k, q[1] * k, q[2] * k, no && !yes ? .55 : 1, 0, .3, 1, 0); if (no && !yes) { R.mode('sprite', T.fx); for (const s of [-1, 1]) spr(A.streak, x, y, z * 1.05, 9, s * Math.PI / 4, [2.0, .35, .35], .95); } } R.mode('sprite', T.fx);
    }
    if (j === 'seek' && T.bear) { const B = (x, y, z, a, al = 1, v1 = 1) => { R.mode('sprite', T.bear); const w = 150 * z, hh = 162 * z; const c = Math.cos(a), s = Math.sin(a); R.quad(x, y, w, hh * v1, a, 0, 0, 1, v1, 1.12, 1.08, 1.06, al, 0, .5, 0, 0); };
      if (d.ear > .01 && !d.out) { const x = cx(d.c), y = cy(d.r), e = d.lost ? 1 : Math.sin(clamp(d.ear) * Math.PI) ** .6; R.mode('sprite', T.fx); spr(A.glow, x, y, 120, 120, 0, [.9 * e, .5 * e, .15 * e], 1, 0, 0, 1); if (d.lost) B(x, y - 10, .62, Math.sin(G.time * 5) * .1); else B(x, y - 18 - 34 * e, .44, Math.sin(G.time * 9) * .06, e, .34); }
      const o = d.out; if (o) { R.mode('sprite', T.fx); if (o.g > .02) { spr(A.glow, o.x, o.y, 380 * o.z, 380 * o.z, 0, [1.1 * o.g, .7 * o.g, .3 * o.g], 1, 0, 0, 1); for (let i = 0; i < 8; i++) spr(A.streak, o.x, o.y, 300 * o.g, 32, i / 8 * Math.PI + G.time * .7, [.7 * o.g, .5 * o.g, .22 * o.g], 1, 0, 0, 1); spr(A.shadow, o.x + 10, o.y + 40 * o.z, 170 * o.z, 170 * o.z, 0, [1, 1, 1], .5); } B(o.x, o.y, o.z, o.a); } R.mode('sprite', T.fx); }
  }
  function icon(g, k) { // obrázok úlohy v hornom paneli; true = nakreslené
    if (k === 'seek') { if (bear.width) g.drawImage(bear, -78, -84, 156, 169); return true; }
    if (k === 'secret') { if (D()?.known) return false; g.fillStyle = '#fff3d6'; g.strokeStyle = '#4a2a86'; g.lineWidth = 16; g.lineJoin = 'round'; g.font = '800 150px "Baloo 2","Nunito",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('?', 0, 8); g.fillText('?', 0, 8); return true; }
    if (k === 'lamps') { g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#4a2a86'; const b = new Path2D('M-34 -30 L34 -30 L44 52 L-44 52 Z'), t = new Path2D('M-48 -30 L0 -66 L48 -30 Z'), f = new Path2D('M-50 50 h100 v18 h-100 Z'); g.stroke(b); const q = g.createRadialGradient(0, 18, 4, 0, 14, 62); q.addColorStop(0, '#fffbe0'); q.addColorStop(.5, '#ffd35a'); q.addColorStop(1, '#f08a1e'); g.fillStyle = q; g.fill(b); g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(26, 14, 14, 40, 0, 40); g.bezierCurveTo(-14, 40, -26, 14, 0, -14); g.fill(); for (const p of [t, f]) { g.stroke(p); g.fillStyle = '#7a4ae0'; g.fill(p); } return true; }
    if (k === 'smash') { const q = g.createRadialGradient(-20, -26, 6, 0, 0, 74); q.addColorStop(0, '#ffc2cc'); q.addColorStop(.5, '#ff3f63'); q.addColorStop(1, '#8a0a34'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 66, 0, TAU); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-14, -66); g.lineTo(8, -30); g.lineTo(-16, -6); g.lineTo(16, 20); g.lineTo(-4, 64); g.moveTo(8, -30); g.lineTo(44, -40); g.moveTo(-16, -6); g.lineTo(-58, 12); g.moveTo(16, 20); g.lineTo(52, 32); g.stroke(); return true; }
    return false;
  }
  const key = () => job() === 'secret' ? 'c' + (D()?.known ? D().k : '?') : job() === 'seek' && bear.width ? 'b' : '';
  return { start, pop, value, turn, flip, hello, keep, back, rest, reveal, tick, draw, drawTop, icon, key, cand, get d() { return D(); } };
};
