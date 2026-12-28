'use strict';
// Rám dosky: dve malé náhody, ktoré nič nestoja a nič neuľahčujú.
// 1. Guľôčka v rohu: tretie ťuknutie ju vytlačí z jamky, skočí na stôl a kotúľa sa k Fibs. Hráč ju stihne chytiť, alebo si ju ona nechá a v ďalšom leveli ten roh drží gombík, korok, papierová hviezda alebo žuvačka. Keď sú cudzie všetky štyri, Barnaby dá nové.
// 2. Mabelina buchta: Mabel ju nechá chladnúť na ráme a Fibsina labka sa po ráme vydá na cestu. Ťuknúť na labku, vziať buchtu, alebo sa len pozerať.
// Uložené v S.fc = { c: [štyri rohy: 0 pôvodná, −1 pôvodná nakrivo, 1 gombík, 2 korok, 3 hviezda, 4 žuvačka, 9 prázdna], n: koľko si ich Fibs nechala, b: výhry pri poslednej buchte, bn: koľko buchiet, r: koľkokrát rohy opravil Barnaby }
window.makeFrame = G => {
  const { A, P, E, L, C, TAU, rnd, any, clamp, lerp, st, sc, lvl, spr, wait, tween, pose, fox } = G, R = G.R, W = [1, 1, 1], S = () => G.world?.S, D = () => { const d = S().fc ||= { c: [0, 0, 0, 0], n: 0, b: 0, bn: 0 }; return d; };
  const Q = 481.8 /* vzdialenosť stredu jamky od stredu dosky */, ORD = [1, 2, 3, 4], pan = x => clamp(x / 540, -1, 1), tile = k => [k / 9 + .002, .01, (k + 1) / 9 - .002, .99], put = (k, x, y, s, rot = 0, al = 1) => { R.mode('sprite', G.T.corner); spr(tile(k), x, y, s, s, rot, W, al, 0, 0, 0); };
  let n4 = 0, hits = [0, 0, 0, 0], wob = [0, 0, 0, 0], rot = [0, 0, 0, 0], done = 0, roll = null, bun = null, want = 0, fix = 0, idx = { c: 0, g: 0, t: 0 }, sayT = -9;
  const base = i => { const a = lvl.ang || 0, k = clamp((a / (TAU / 4) - .55) / .45), p = b => { const x = (i & 1 ? 1 : -1) * Q, y = (i & 2 ? 1 : -1) * Q, c = Math.cos(b), s = Math.sin(b); return [x * c - y * s, L.by + x * s + y * c, b]; }; return k > 0 ? [[...p(a), 1 - k], [...p(a - TAU / 4), k]] : [[...p(a), 1]]; };
  const spot = i => base(i)[0], free = () => !G.tricks.active && !G.fibs.ask && !G.pal?.p && !st.tut && !st.over && !lvl.done(), line = (l, k, d = 2.8) => { G.say(l[idx[k]++ % l.length], d); };

  // ---------- nový level ----------
  function reset(def) {
    hits = [0, 0, 0, 0]; wob = [0, 0, 0, 0]; done = 0; roll = bun = null; want = fix = 0; if (!S() || st.tut) return; const d = S().fc, n = S().n || 0; G.loadT('corner', 'corner.webp'); n4 = n > 3 && n < 12 && !G.world_.S.told?.rim && !d?.n ? 1 : 0;
    if (d) { d.c.forEach((k, i) => { if (k === 9) d.c[i] = ORD.find(q => !d.c.includes(q)) || 1; }); if (d.c.every(k => k > 0) && S().lv > 1) fix = 1; }
    if (n < 6 || G.WIDE || top() < 560 /* na nízkom displeji niet nad rámom miesta */ || !(def.lane || def.id === 'night') || def.fog || def.dark || def.calm || def.fib || def.move?.wheel || G.world_?.far?.cast || G.perk?.sight || ['tide', 'dig', 'theory', 'ship', 'song'].includes(def.job) || def.bird || def.song || def.job === 'letter' && def.move?.heat /* na hornej hrane už niečo je */) return;
    const o = d?.b || 0; if (!G.fresh && (!o || n - o >= 10 || n - o >= 6 && Math.random() < .4)) { want = 1; for (const [k, f] of [['bunp', 'ds_bun.webp'], ['bunc', 'ds_crumbs.webp'], ['bun', 'st_bun.webp'], ['rimpaw', 'rimpaw.webp']]) G.loadT(k, f); }
  }
  function turn() { // po ťahu, keď sa nič iné nedeje
    if (bun?.cr && !bun.fell) bun.fell = .001; if (roll || !free()) return;
    if (fix === 1 && st.played > 0) { fix = 2; wait(.7).then(mend); return; }
    if (n4 && st.played > 1) nudge(); if (want && !bun && st.played > 0) { if (st.moves < 5 || G.pal?.want || G.bird.has() || G.marbles.some(m => m.k === 11 && !m.dead)) want = 0; else if (G.T.bunp && G.T.rimpaw && G.T.bunc) serve(); }
  }
  // raz, okolo štvrtej výhry, sa jedna guľôčka v rohu sama zakolíše a Fibs na ňu mrkne; bez slova, aby si ju zvedavý prst našiel sám
  function nudge() { n4 = 0; if (G.world_.told('rim')) return; const i = 1, go = j => { if (roll || bun || !free()) return; wob[i] = 1; const [x] = spot(i); Sound.clink(.35, pan(x)); Sound.tone(1900, .02, .04, .05, { to: 1500, pan: pan(x) }); if (j) pose('l_ur', 1.5); }; wait(1.4).then(() => go(1)); wait(2.5).then(() => go(0)); }
  // Barnaby: všetky štyri rohy sú cudzie, tak prinesie nové guľôčky
  async function mend() {
    const d = D(); G.world_.F.bubble('barn', d.r ? 'Four again. I carry spares now.' : 'Who does this? Do not answer.', 0, L.by - 590); d.r = (d.r || 0) + 1; await wait(.8);
    for (const i of [0, 1, 3, 2]) { const [x, y] = spot(i); d.c[i] = 0; wob[i] = 1; Sound.clink(.5, pan(x)); Sound.tock(); P('ring', x, y, 0, 0, .4, 26, [1.8, 1.3, .6], { grow: 1.6 }); await wait(.24); } fix = 0; wait(1).then(() => G.soon('Four new ones. How generous. How shiny.', 3)); G.world_.keepSave();
  }

  // ---------- guľôčka v rohu ----------
  const ODD = { 1: ['Sewed that on myself. In the dark.', 'A button. From a very tall coat.'], 2: ['Do not. It is holding the sea back.', 'That is a cork. The table is full of table.'], 3: ['Wren folded it. Wren counts them.', 'A star. For structural reasons.'], 4: ['Still warm. Do not think about it.', 'It was mint. Yesterday.'] };
  function corner(i) {
    const d = D(), k = d.c[i], [x, y] = spot(i), p = pan(x); wob[i] = 1; Feel.buzz(8);
    if (k === 9) { Sound.tone(240, 0, .12, .10, { to: 170, pan: p }); return; }
    if (k > 0) { if (k === 1) Sound.clink(.4, p); else if (k === 2) { Sound.tone(420, 0, .07, .12, { to: 760, pan: p }); } else if (k === 3) { Sound.noise(0, .12, .09, 3200, 5200, { pan: p }); } else { Sound.tone(520, 0, .16, .08, { to: 330, type: 'triangle', pan: p }); } if (G.gt - sayT > 5 && G.chat(any(ODD[k]), 2.8)) sayT = G.gt; return; }
    const h = ++hits[i]; if (h === 1) { Sound.tock(); Sound.tone(1900, 0, .04, .07, { to: 1500, pan: p }); return; }
    const no = done || roll || bun && !bun.end || !free() || st.moves <= 3 || !G.T.corner; if (h > 2 && no) { hits[i] = 2; Sound.tone(980, 0, .10, .07, { to: 1240, type: 'triangle', pan: p }); if (done && !roll && G.gt - sayT > 5) { sayT = G.gt; G.say('One a night. I have standards.', 2.8); } return; }
    if (h === 2) { rot[i] = 1; Sound.tone(820, 0, .20, .10, { to: 1480, type: 'triangle', att: .03, pan: p }); Sound.tone(840, .16, .16, .06, { to: 1220, type: 'triangle', pan: p }); if (G.chat('Do not. That one is load-bearing.', 2.6)) sayT = G.gt; return; }
    // tretie ťuknutie: von z jamky
    done = 1; hits[i] = 0; rot[i] = 0; d.c[i] = 9; const wide = G.WIDE, fx = L.fx + 116 * L.fs, x1 = wide ? Math.max(fx + 260, -330) : 118, y1 = floor(); roll = { i, x, y, x0: x, y0: y, x1, fx, y1, t: 0, s: 19, a: 0, st: 'air', r: 33 }; Sound.clink(.9, p); Sound.tone(620, 0, .12, .16, { to: 1500, pan: p }); G.shock(x, y, 7); for (let j = 0; j < 10; j++) P('dot', x, y, rnd(-220, 220), rnd(-320, -20), rnd(.3, .7), rnd(4, 8), [2.2, 1.6, .7], { g: 700 }); G.say(any(['That was holding the sky up.', 'Four marbles. You had four.']), 2.2); pose('wow', 1.2);
  }
  const floor = () => { const s = G.pal?.slots?.(); return (s?.[0]?.[1] !== undefined && s[0][1] < 5e4 ? s[0][1] + 34 : L.B - 158 + L.bench - 6); };
  const AIR = .62, ROLL = 2.5;
  function step(dt) {
    const o = roll; o.t += dt;
    if (o.st === 'air') { const u = clamp(o.t / AIR), v = -430, g = 2 * (o.y1 - o.y0 - v * AIR) / (AIR * AIR); o.x = lerp(o.x0, o.x1, u); o.y = o.y0 + v * o.t + .5 * g * o.t * o.t; o.s = lerp(19, o.r, clamp(u * 2.4)); o.a += dt * 9; if (u >= 1) { o.st = 'roll'; o.t = 0; o.n = 0; Sound.clink(.8, pan(o.x)); Sound.land(.5, pan(o.x)); } }
    else if (o.st === 'roll') { const u = clamp(o.t / ROLL), x = lerp(o.x1, o.fx, u * (1.35 - .35 * u)), hop = [[0, .34, 74], [.34, .56, 30], [.56, .68, 10]], h = hop.find(q => o.t >= q[0] && o.t < q[1]), n = hop.filter(q => o.t >= q[1]).length; if (n > o.n) { o.n = n; Sound.clink(.55 / n, pan(o.x)); } o.a -= (o.x - x) / o.r; o.x = x; o.y = o.y1 - (h ? Math.sin((o.t - h[0]) / (h[1] - h[0]) * Math.PI) * h[2] : 0); if ((o.k = (o.k || 0) - dt) < 0 && o.t > .7) { o.k = .11; Sound.tone(300 + 90 * Math.random(), 0, .05, .05, { to: 260, pan: pan(x), type: 'triangle' }); } if (o.t > .5 && !o.eye) { o.eye = 1; pose('l_r', 1.6); } if (o.t > ROLL - .35 && !o.paw) { o.paw = 1; pose('paw', .9); } if (u >= 1) keep(); }
  }
  function keep() { // nikto ju nechytil: labka dole a do šálu
    const o = roll, d = D(); o.st = 'in'; d.n++; Sound.tock(); Sound.noise(.02, .10, .12, 700, 1600); fox.sv += 5; const x0 = o.x, y0 = o.y, x1 = L.fx + 26 * L.fs, y1 = L.fy - 34 * L.fs; wait(.35).then(() => tween(.38, t => { o.x = lerp(x0, x1, t); o.y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 60; o.s = lerp(o.r, 8, t); o.a -= .2; }, E.io)).then(() => { if (roll !== o) return; roll = null; pose('scarf', 2.2); Sound.noise(0, .16, .08, 1800, 900); const t = ['Mine. For my clock. I have no clock.', 'I am only minding it.', 'Third one this week. Not counting.', 'My scarf is getting heavy. Unrelated.']; G.say(d.n < 5 ? t[d.n - 1] : any(t), 3); G.world_.keepSave(); });
  }
  function grab() { // hráč ju stihol
    const o = roll, d = D(), [x1, y1] = spot(o.i), x0 = o.x, y0 = o.y; o.st = 'back'; Sound.clink(.7, pan(x0)); Sound.bell(5, 0, .12, pan(x0)); Feel.buzz(14); P('ring', x0, y0, 0, 0, .4, 40, [2, 1.6, .8], { grow: 2 }); pose('wow', 1.2);
    tween(.42, t => { o.x = lerp(x0, x1, t); o.y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 130; o.s = lerp(o.r, 19, t); o.a += .16; }, E.io).then(() => { if (roll !== o) return; roll = null; d.c[o.i] = -1; wob[o.i] = 1; Sound.clink(.8, pan(x1)); Sound.tock(); G.shock(x1, y1, 5); line(['Put it back. Crooked is fine.', 'Fast. I was only looking. With my paw.', 'Fine. Back it goes. The frame was sulking.'], 'c'); G.world_.keepSave(); });
  }

  function home(i) { const d = D(), [x, y] = spot(i); d.c[i] = 0; wob[i] = 1; hits[i] = 0; Sound.clink(.8, pan(x)); Sound.tock(); G.shock(x, y, 5); P('ring', x, y, 0, 0, .4, 26, [1.8, 1.3, .6], { grow: 1.6 }); G.world_.keepSave(); } // guľôčka sa vrátila sama (chair.js)

  // ---------- Mabelina buchta ----------
  const X0 = 96, top = () => L.by - 541, WALK = 3.9;
  function serve() { const d = D(); want = 0; d.b = S().n || 1; d.bn++; const x = X0, wide = G.WIDE; bun = { t: 0, x, y: top() - 120, ph: 'fall', steam: 0, hand: { x: -(wide ? 526 : G.W / 2) - 60, on: 0, back: 0, f: 0, n: 0, h: 0, sq: 0 }, from: -(wide ? 526 : G.W / 2) - 60, cr: null, sh: 0 }; }
  const reach = () => bun.x - 92;
  function cook(dt) {
    const b = bun, h = b.hand; b.t += dt; b.sh = Math.max(0, b.sh - dt * 3); h.sq = Math.max(0, h.sq - dt * 4);
    if (b.ph === 'fall') { const u = clamp(b.t / .24); b.y = top() - 120 * (1 - u * u); if (u >= 1) { b.ph = 'cool'; b.t = 0; b.sh = 1; Sound.clink(.6, pan(b.x)); Sound.land(.35, pan(b.x)); G.world_.F.bubble('mabel', D().bn > 1 ? any(['Cooling. Hands off, fox.', 'Not a word, fox. It is cooling.', 'Cooling. Not for the fox.']) : 'Cooling. Not for the fox.', b.x, top() - 84); } }
    else if (b.ph === 'cool') { if (b.t > .8 && !b.eye) { b.eye = 1; pose('l_ur', 1.6); } if (b.t > 2.3 && !b.gone && !G.tricks.active && !st.over) { b.ph = 'walk'; b.t = 0; h.on = 1; pose('l_ul', .9); wait(.9).then(() => { if (bun === b && b.ph === 'walk') pose('l_r', WALK - 1); }); } }
    else if (b.ph === 'walk') { const n = Math.floor(b.t / .24), e = (b.t / .24) % 1; if (n !== h.n) { h.n = n; h.f = n & 1; Sound.tone(n & 1 ? 700 : 560, 0, .04, .07, { to: 420, type: 'triangle', pan: pan(h.x) }); } const v = (reach() - b.from) / WALK, stop = b.t > WALK * .55 && b.t < WALK * .55 + .5; if (!stop) h.x += v * dt * (WALK / (WALK - .5)); else if (!b.hush) { b.hush = 1; h.f = 2; } h.h = stop ? 0 : Math.abs(Math.sin(e * Math.PI)) * 9; if (h.x >= reach()) { h.x = reach(); b.ph = 'take'; b.t = 0; h.f = 2; h.h = 0; Sound.tock(); } if (st.over || G.tricks.active) { b.ph = 'cool'; b.t = -9e3; h.back = 1; } }
    else if (b.ph === 'take' && b.t > .42) { b.ph = 'end'; b.end = 1; b.gone = b.eat = 1; h.back = 1; h.bun = 1; b.sh = 1; Sound.noise(0, .14, .14, 500, 2400, { pan: pan(b.x) }); wait(.75).then(() => { if (bun !== b) return; pose('bliss', 1.6); fox.sv += 6; [0, .13, .27].forEach(q => Sound.noise(q, .05, .10, 2400, 800)); Sound.tone(260, .5, .16, .14, { to: 150 }); crumbs(); line(['It fell. Into me.', 'What bun? Describe the bun.', 'A gull took it. Big. Orange.'], 'g', 3); G.world_.F.echo('mabel', 'Crumbs. On a fox. I ask nothing.', 1); }); }
    if (h.back && h.on) { h.x -= dt * (G.WIDE ? 1500 : 1300); h.h = 4; if (h.x < b.from - 40) { h.on = 0; h.back = 0; } }
    if (!b.gone && b.ph !== 'fall' && (b.steam -= dt) < 0) { b.steam = .20; P('glow', b.x - 8 + rnd(-16, 16), b.y - 26, rnd(-8, 8), rnd(-62, -40), 1.3, rnd(13, 19), [.16, .15, .17], { grow: 1.4 }); }
    if (b.fell) { b.fell += dt; if (b.fell > 1.2) { b.cr = null; b.fell = 0; } }
  }
  function crumbs() { const l = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice && m.r < 2 && Math.abs(m.px - 40) < 300).sort(() => Math.random() - .5).slice(0, 3); bun.cr = l.flatMap(m => Array.from({ length: 5 }, () => ({ m, x: rnd(-34, 34), y: rnd(-40, 8), s: rnd(3.5, 7), v: rnd(.7, 1.3) }))); }
  function slap() { const b = bun, h = b.hand; b.ph = 'cool'; b.t = -9e3; b.safe = 1; b.end = 1; h.back = 1; h.f = 2; h.sq = 1; h.bun = 0; Sound.noise(0, .07, .30, 1500, 500, { pan: pan(h.x) }); Sound.tone(480, .03, .14, .14, { to: 900, type: 'triangle', pan: pan(h.x) }); Feel.buzz(18); G.shock(h.x + 40, top(), 8); for (let i = 0; i < 9; i++) P('dot', h.x + 40, top(), rnd(-260, 260), rnd(-260, 40), rnd(.3, .6), rnd(4, 8), [2, 1.5, .8], { g: 600 }); pose('pout', 2.4); fox.sv += 6; line(['Ow. I was guarding it.', 'I was checking it for holes. Buns get holes.', 'My paw did that. Not me.'], 't', 3); }
  function mine() { // hráč si ju vzal sám
    const b = bun; b.gone = b.mine = 1; b.end = 1; b.fly = { x: b.x, y: b.y - 8, s: 92, a: 1 }; if (b.hand.on) b.hand.back = 1; b.ph = 'end'; const o = b.fly, y0 = o.y; Sound.collect(.6); Sound.bell(4, .05, .10); Sound.bell(7, .18, .10); Feel.buzz(14); S().due = (S().due || 0) + 5; pose('wow', 1.4);
    tween(.7, t => { o.y = y0 - 120 * E.out(t); o.s = 92 + 70 * E.out(t); o.a = 1 - clamp((t - .72) / .28); if (Math.random() < .5) P('dot', o.x + rnd(-50, 50), o.y + rnd(-40, 40), rnd(-40, 40), rnd(-80, 10), .6, rnd(4, 8), [2.4, 1.7, .6], { tw: 1 }); }).then(() => { b.fly = null; }); G.word('+5 LIGHT', y0 - 20, .6, 1); const t = ['YOU? I am telling Mabel. No.', 'Thief! ...Halves?', 'I taught you that. Proud.']; G.say(t[Math.min(2, (D().me = (D().me || 0) + 1) - 1)], 3); G.world_.F.echo('mabel', 'You took it? Good. It was yours.', 1);
  }
  // Mabel na konci levelu: buchta zostala, kde bola
  function over() { if (bun && bun.safe && !bun.gone && !bun.told) { bun.told = 1; G.world_.F.echo('mabel', 'Bun still here. Mark the day.', 1); } }

  // ---------- dotyk a čas ----------
  function tap(p) {
    if (st.tut || !S() || sc.map > .02 || sc.lane > .02 || sc.board < 1 || G.yard?.on) return false;
    if (roll && (roll.st === 'air' && roll.t > .12 || roll.st === 'roll') && Math.hypot(p.x - roll.x, p.y - roll.y) < 96) { grab(); return true; }
    if (bun && bun.ph !== 'fall') { const h = bun.hand; if (h.on && !h.back && p.x < h.x + 104 && p.x > h.x - 260 && Math.abs(p.y - top()) < 78) { slap(); return true; } if (!bun.gone && Math.abs(p.x - bun.x) < 92 && p.y > top() - 80 && p.y < top() + 52) { mine(); return true; } }
    for (let i = 0; i < 4; i++) { const [x, y] = spot(i), ox = Math.sign(x); if (Math.hypot(p.x - x - ox * 8, p.y - y - Math.sign(y - L.by) * 8) < 50) { corner(i); return true; } } return false;
  }
  function tick(dt) { for (let i = 0; i < 4; i++) wob[i] = Math.max(0, wob[i] - dt * 2.6); if (roll && roll.st !== 'in' && roll.st !== 'back') step(dt); if (bun) { cook(dt); if (st.over) over(); } }

  // ---------- kreslenie ----------
  function under() { // rohy, hneď nad rámom a pod guľkami
    const d = S()?.fc; if (!G.T.corner || !d && !hits.some(Boolean) && !wob.some(Boolean)) return; const c = d?.c || [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) { const k = c[i], w = wob[i], j = Math.sin(w * 22) * w; if (!k && !hits[i] && w <= 0) continue; for (const [x, y, a, al] of base(i)) { if (k === 9) { put(0, x, y, 27, a, al); continue; } if (k > 0) { put(k, x + j * 2, y - 1, [0, 28, 27, 31, 29][k] * (1 + .10 * w), a + j * .3 + [0, .2, -.1, .1, 0][k], al); continue; } const out = k < 0 ? 3.4 : hits[i] > 1 ? 1.6 : 0; if (k < 0 || hits[i]) put(0, x, y, 24, a, al); put(5 + i, x + out + j * 2.4, y - out * 1.2, 21.5 + .8 * hits[i], a + rot[i] * .8 + j * .3 + (k < 0 ? .7 : 0), al); } }
  }
  function draw() { // buchta, labka a omrvinky nad doskou
    const b = bun; if (!b) return; const T = G.T, h = b.hand, y = top();
    if (b.ph !== 'fall' || b.t > 0) { const q = 1 - .10 * b.sh * Math.abs(Math.sin(b.sh * 9)), al = b.ph === 'fall' ? clamp(b.t * 8) : b.mine ? 0 : 1; R.mode('sprite', T.fx); spr(A.shadow, b.x, y + 25, 96, 14, 0, W, .55 * al); R.mode('sprite', b.eat ? T.bunc : T.bunp); spr(G.U1, b.x, b.y - 8, 92, 63 * q, 0, W, al, 0, 0, 0); }
    if (h.on) { const hx = h.x, hy = y - 13 - h.h, sw = 172, sh = 69, v0 = h.f / 3 + .003, v1 = (h.f + 1) / 3 - .003, X = hx - sw * .62; R.mode('sprite', T.fx); spr(A.shadow, hx + 30, y + 26, 70, 10, 0, W, .5); if (h.bun && T.bun) { R.mode('sprite', T.bun); spr(G.U1, hx + 92, hy + 6, 48, 48, .2, W, 1, 0, 0, 0); } R.mode('sprite', T.rimpaw); spr([.004, v0, .996, v1], X, hy + h.sq * 9, sw, sh * (1 - .22 * h.sq), 0, W, 1, 0, 0, 0); /* zvyšok ruky: ten istý kus kožucha, striedavo zrkadlený, aby nebolo vidno spoj */ for (let k = 0, x = X - sw; k < 9 && x > -G.W / 2 - 200; k++) { const w = sw * .5, u = [.004, v0, .504, v1]; spr(k % 2 ? u : [u[2], u[1], u[0], u[3]], x - w, hy + h.sq * 9, w, sh * (1 - .22 * h.sq), 0, W, 1, 0, 0, 0); x -= 2 * w; } }
    if (b.fly) { R.mode('sprite', T.bunp); spr(G.U1, b.fly.x, b.fly.y, b.fly.s, b.fly.s * .685, 0, W, b.fly.a, 0, 0, 0); }
    if (b.cr) { R.mode('sprite', T.fx); const f = b.fell || 0; for (const c of b.cr) { if (c.m.dead && !f) continue; const x = c.m.px + c.x, yy = c.m.py + c.y + 900 * f * f * c.v; spr(A.dot, x + 1, yy + 2, c.s * 1.2, c.s, 0, [.16, .06, .03], .8 * (1 - clamp(f - .3))); spr(A.dot, x, yy, c.s, c.s * .8, 0, [1.05, .52, .16], 1 - clamp(f - .3)); } }
  }
  function top_() { const o = roll; if (!o || !G.T.corner) return; if (o.st === 'roll' || o.st === 'in') { R.mode('sprite', G.T.fx); const h = clamp((o.y1 - o.y) / 90); spr(A.shadow, o.x + 3, o.y1 + o.s * .8, o.s * (1.05 - .3 * h), 8, 0, W, .7 * (1 - .6 * h)); } put(5 + o.i, o.x, o.y, o.s, o.a); }
  return { reset, turn, tap, tick, under, draw, top: top_, corner, serve, grab, slap, mine, mend, home, spot, get busy() { return !!roll || !!bun && !bun.end; }, get roll() { return roll; }, get bun() { return bun; }, get want() { return want; }, set want(v) { want = v; }, get fix() { return fix; }, set fix(v) { fix = v; } };
};
