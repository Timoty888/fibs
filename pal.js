'use strict';
// Guľka s tvárou: Fibs raz za pár levelov nakreslí voskovkou tvár na jednu obyčajnú guľku a poprosí hráča, aby ju nepukol. Nie je to pravidlo ani úloha: rozhodne sa on.
// Kto vydrží do konca levelu, presťahuje sa na stôl medzi Fibs a guľu, odkiaľ potom pozerá na dosku. Kto praskne, stane sa svetlom.
// Uložené v S.ge = { n: koľko tvárí už nakreslila, w: výhry pri poslednej, t: [[kto, farba]] kto býva na stole, x: [koľkokrát kto praskol], s: koľkí to prežili }
window.makePal = G => {
  const { A, P, E, COL, L, C, TAU, rnd, any, clamp, lerp, hot, st, sc, lvl, spr, wait, tween, pose, fox, at, cx, cy } = G, R = G.R, S = () => G.world?.S, D = () => S().ge ||= { n: 0, w: 0, t: [], x: [0, 0, 0], s: 0 };
  const NAME = ['Gerald', 'Nib', 'The Colonel', 'Gerald'], ORD = ['Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Umpteenth'], INK = '#2b1140';
  let p = null /* tvár na doske: { m, id, t, nm } */, off = null /* tvár, ktorá práve odlieta */, fly = null, want = 0, tex = null, tapT = -9, table = [], look = null, hop = [0, 0, 0], sq = [0, 0, 0], said = 0;

  // ---------- tvár nakreslená voskovkou: oči nad symbolom, ústa pod ním, symbol je nos ----------
  const cell = i => [(i % 4) / 4 + .004, (i >> 2) / 4 + .004, (i % 4 + 1) / 4 - .004, ((i >> 2) + 1) / 4 - .004], EYE = 0, HAPPY = 1, WIDE = 2, SHUT = 3, SMILE = 4, OH = 5, WAVE = 6, TASH = 7, PUP = 8, MONO = 9, BLUSH = 10, WAX = 11;
  function paint() {
    const c = document.createElement('canvas'), Z = 128; c.width = Z * 4; c.height = Z * 4; const g = c.getContext('2d'), r = G.lcg(7); g.lineCap = g.lineJoin = 'round';
    const at_ = i => g.setTransform(1, 0, 0, 1, (i % 4) * Z + Z / 2, (i >> 2) * Z + Z / 2), wax = (f, w, col = INK) => { g.strokeStyle = col; for (let k = 0; k < 3; k++) { g.save(); g.translate((r() - .5) * 3.4, (r() - .5) * 3.4); g.lineWidth = w * (.72 + r() * .4); g.globalAlpha = k ? .62 : 1; g.beginPath(); f(); g.stroke(); g.restore(); } }, blob = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k <= 20; k++) { const q = k / 20 * TAU, z = 1 + (k % 20 ? (r() - .5) * .07 : 0); g.lineTo(x + Math.cos(q) * a * z, y + Math.sin(q) * b * z); } g.fill(); };
    at_(EYE); blob(0, 0, 44, 47, '#fffaf0'); wax(() => g.ellipse(0, 0, 44, 47, .1, 0, TAU), 8);
    at_(HAPPY); wax(() => { g.moveTo(-36, 16); g.quadraticCurveTo(0, -44, 36, 16); }, 14, '#fff6e2'); wax(() => { g.moveTo(-36, 18); g.quadraticCurveTo(0, -42, 36, 18); }, 9);
    at_(WIDE); blob(0, 0, 53, 56, '#fffaf0'); wax(() => g.ellipse(0, 0, 53, 56, 0, 0, TAU), 8);
    at_(SHUT); wax(() => { g.moveTo(-36, -2); g.quadraticCurveTo(0, 24, 36, -2); }, 14, '#fff6e2'); wax(() => { g.moveTo(-36, -2); g.quadraticCurveTo(0, 24, 36, -2); }, 9);
    at_(SMILE); wax(() => { g.moveTo(-46, -12); g.quadraticCurveTo(-6, 34, 46, -18); }, 17, '#fff6e2'); wax(() => { g.moveTo(-46, -12); g.quadraticCurveTo(-6, 34, 46, -18); }, 10);
    at_(OH); blob(0, 0, 20, 25, '#6b1238'); wax(() => g.ellipse(0, 0, 20, 25, 0, 0, TAU), 8);
    at_(WAVE); wax(() => { g.moveTo(-40, 4); g.quadraticCurveTo(-26, -16, -12, 2); g.quadraticCurveTo(2, 20, 14, 2); g.quadraticCurveTo(26, -14, 40, 4); }, 16, '#fff6e2'); wax(() => { g.moveTo(-40, 4); g.quadraticCurveTo(-26, -16, -12, 2); g.quadraticCurveTo(2, 20, 14, 2); g.quadraticCurveTo(26, -14, 40, 4); }, 9);
    at_(TASH); g.fillStyle = '#fff6e2'; const m = k => { g.beginPath(); g.moveTo(0, -12 * k); g.bezierCurveTo(16, -30 * k, 40, -14, 58, -24 * k); g.bezierCurveTo(52, 14 * k, 18, 22 * k, 0, 4); g.bezierCurveTo(-18, 22 * k, -52, 14 * k, -58, -24 * k); g.bezierCurveTo(-40, -14, -16, -30 * k, 0, -12 * k); g.fill(); }; g.lineWidth = 9; m(1.25); g.fillStyle = INK; m(1);
    at_(PUP); blob(0, 0, 50, 54, '#1c0a2e'); blob(-15, -19, 15, 15, '#fffaf0'); blob(15, 20, 8, 8, 'rgba(255,250,240,.75)');
    at_(MONO); g.strokeStyle = '#8a5210'; g.lineWidth = 15; g.beginPath(); g.arc(0, -4, 50, 0, TAU); g.stroke(); g.strokeStyle = '#ffd36a'; g.lineWidth = 9; g.beginPath(); g.arc(0, -4, 50, 0, TAU); g.stroke();
    at_(BLUSH); g.lineCap = 'round'; for (let k = -1; k < 2; k++) { g.strokeStyle = 'rgba(255,92,120,.92)'; g.lineWidth = 12; g.beginPath(); g.moveTo(k * 26 + 8, -20); g.lineTo(k * 26 - 8, 20); g.stroke(); }
    at_(WAX); g.lineCap = 'butt'; const bar = (x0, x1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.stroke(); }; bar(-34, 60, 30, INK); bar(-31, 57, 24, '#c23a78'); bar(-22, 44, 24, '#f7d9a0'); bar(-14, -8, 24, '#7a2a86'); bar(30, 36, 24, '#7a2a86'); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-31, -12, 88, 7); g.fillStyle = INK; g.beginPath(); g.moveTo(-33, -15); g.lineTo(-61, -4); g.lineTo(-61, 4); g.lineTo(-33, 15); g.fill(); g.fillStyle = '#e0609a'; g.beginPath(); g.moveTo(-32, -11); g.lineTo(-57, -2); g.lineTo(-57, 2); g.lineTo(-32, 11); g.fill();
    g.setTransform(1, 0, 0, 1, 0, 0); return R.texture(c, { mip: true });
  }
  // o = { x, y, s veľkosť guľky (74.5 = guľka na doske), id, mood, lx, ly kam pozerá, k koľko je už nakreslené 0..1, al }
  function face(o) {
    const z = o.s / 74.5, k = o.k ?? 1, al = o.al ?? 1, b = o.mood === 'wow' ? WIDE : o.mood === 'joy' ? HAPPY : o.mood === 'shut' || (G.time * .31 + o.id * .37) % 1 < .035 && o.mood !== 'joy' ? SHUT : EYE, put = (i, x, y, hw, hh, rot = 0, a = 1, fl = 1) => { const c = cell(i); spr(fl > 0 ? c : [c[2], c[1], c[0], c[3]], o.x + x * z, o.y + y * z, hw * z, hh * z, rot, [1, 1, 1], al * a, 0, 0, 0); };
    tex ||= paint(); R.mode('sprite', tex); const small = o.id === 1 ? .82 : 1, ex = 23, ey = -30;
    for (const sd of [-1, 1]) { const q = clamp(k * 3 - (sd < 0 ? 0 : 1)); if (q <= 0) continue; put(b, sd * ex, ey, 27 * small * (.5 + .5 * q), 27 * small * (.5 + .5 * q), sd * .06, q, sd); }
    const mq = clamp(k * 3 - 2); if (mq > 0) { if (o.id === 2) put(TASH, 0, 32, 38 * mq, 34, .03 * Math.sin(G.time * 2.2), mq); else put(o.mood === 'wow' ? OH : o.mood === 'shut' || o.id === 1 && o.mood !== 'joy' ? WAVE : SMILE, 0, 38, (o.id === 1 ? 19 : 28) * mq, o.id === 1 ? 20 : 27, 0, mq); }
    if (b === EYE || b === WIDE) { const l = Math.hypot(o.lx || 0, o.ly || 0) || 1, d = Math.min(1, l / 60), px = (o.lx || 0) / l * d * 7, py = (o.ly || 0) / l * d * 7, r = (b === WIDE ? 9.5 : 11.5) * small; for (const sd of [-1, 1]) if (k * 3 - (sd < 0 ? 0 : 1) > .6) put(PUP, sd * ex + px, ey + py, r, r); }
    if (o.id === 2 && k > .6) put(MONO, ex, ey, 29, 29, 0, clamp(k * 3 - 1.8)); if (o.id === 1 && k > .9) for (const sd of [-1, 1]) put(BLUSH, sd * 43, 4, 15, 15, 0, .9);
  }

  // ---------- kedy príde ----------
  const pan = x => clamp(x / 540, -1, 1), squeak = (id, x, up = 1) => { const f = [760, 1080, 520, 700][id]; Sound.tone(f, 0, .07, .07, { to: f * (up ? 1.5 : .7), type: 'triangle', pan: pan(x) }); Sound.tone(f * 1.3, .07, .06, .04, { to: f * (up ? 1.9 : .8), type: 'triangle', pan: pan(x) }); };
  function reset(def) {
    p = off = fly = null; table = []; hop = [0, 0, 0]; sq = [0, 0, 0]; look = null; want = 0; said = 0; if (!S() || st.tut) return; const d = S().ge, n = S().n || 0; table = (d?.t || []).slice(0, 3);
    if (n < 6 || def.fog || def.dark || def.slide || def.calm || def.fib || !(def.lane || def.id === 'night') || G.world_?.far?.cast || ['tide', 'dig', 'theory', 'ship'].includes(def.job)) return; if (!d || n - d.w >= 7 || n - d.w >= 5 && Math.random() < .4) want = 1;
  }
  const alive = () => p && !p.m.dead && G.marbles.includes(p.m), nm = o => o.id === 3 ? 'Gerald' : NAME[o.id], next = d => { const l = [0, 1, 2].filter(i => !d.t.some(q => q[0] === i)); return l.length ? l[d.n % l.length] : 3; };
  function turn() { // po ťahu, keď Fibs práve nič iné neskúša; hráč zatiaľ môže hrať ďalej
    if (!want || p || lvl.done() || st.moves < 6 || st.played < 2 || lvl.fog || G.tricks.active) return; const mv = new Set(G.moves().slice(0, 2).flatMap(m => [...(m.g?.set || [])])), l = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice && !m.gh && !m.wrap && m.gk === undefined && m.r > 0 && m.r < 6 && m.c > 0 && m.c < 6 && !mv.has(m)); if (!l.length) return;
    const d = D(), id = next(d), again = d.x[id] > 0, t = id === 3 ? `Gerald the ${ORD[Math.min(ORD.length - 1, d.s - 3)]}. It runs in the family.` : again ? ["Gerald's brother. Also Gerald.", 'Nib again. Older. Still shy.', 'A new Colonel. Same moustache.'][id] : ['This one is Gerald. Do not pop Gerald.', 'Meet Nib. Nib is shy.', 'That is the Colonel. Salute. Carefully.'][id];
    if (!G.chat(t, 4)) return; want = 0; const m = any(l); p = { m, id, t: 0, mood: '', mt: 0 }; d.n++; d.w = S().n || 0; pose('l_ul', 2.4); fox.sv += 3; [.05, .16, .5, .62, .98, 1.10, 1.22].forEach((q, i) => Sound.noise(q, .09, .07, 1500 + (i % 3) * 350, 2900, { q: 1.4, pan: pan(m.px) })); wait(1.5).then(() => { if (alive() && p.m === m) { squeak(id, m.px); m.sv += 6; mood('joy', 1.1); } });
  }
  const mood = (k, s) => { if (p) { p.mood = k; p.mt = s; } };

  // ---------- čo sa mu môže stať ----------
  const TAP = [['Gently. He bruises.', 'He said hello. You missed it.', 'He likes you. He likes everybody.', 'That was his nose.'], ['You made Nib blush.', 'Nib is not here. Look away.', 'He is thinking. Do not rush him.'], ['He says: as you were.', 'The Colonel does not giggle. That was wind.', 'He salutes. He has no hands. Imagine it.'], ['Same laugh as his uncle.', 'He bruises. They all do.']];
  function touch(m) { if (!alive() || p.m !== m) return 0; squeak(p.id, m.px); mood('joy', .9); m.sv += 7; m.tvx += rnd(-5, 5); if (G.time - tapT > 4 && G.chat(any(TAP[p.id].filter(t => t !== said)), 2.8)) { tapT = G.time; said = document.getElementById('sayt').textContent; } return 0; } // guľka sa dá ďalej vybrať aj ťahať ako každá iná
  function gone(m) { // praskla: tvár ešte chvíľu ostane vo vzduchu a potom z nej je svetlo
    if (!p || p.m !== m) return; const q = p, d = D(), chain = G.chain > 1 && !G.roll, x = m.px + m.ox, y = m.py + m.oy; p = null; off = { id: q.id, x, y, t: 0 }; if (q.id < 3) d.x[q.id]++; squeak(q.id, x, 0); pose('tense', 2.4);
    const l = G.roll ? ['It was the big one. He never saw it coming.', `${nm(q)}! He was in the way. Bravely.`] : chain ? ['The board did it. I saw.', `That was not you. That was the board. Poor ${q.id === 2 ? 'Colonel' : nm(q)}.`] : [['GERALD. ...Well. He is light now.', 'Gerald! He owed me a button.'], ['Nib! ...He is light now. He likes that better.', 'Nib went quietly. He did everything quietly.'], ['The Colonel is light now. He would call it a promotion.', 'At ease, Colonel.'], ['And another one. Big family. Lots of light.', 'He is light now. Like his uncles.']][q.id]; const t = any(l); wait(.55).then(() => { if (!st.over) G.soon(t, 3.4); }); 
  }
  function saved(won) { // koniec levelu a tvár je stále na doske: presťahuje sa na stôl
    if (!alive() || st.tut) { p = null; return; } const { m, id } = p, d = D(), slot = id < 3 ? table.length : -1, x0 = m.px + m.ox, y0 = m.py + m.oy; p = null; d.s++; if (id < 3) d.t.push([id, m.k]); squeak(id, x0); Sound.lift(); const [x1, y1] = slot >= 0 && slots()[slot] || [L.fx + 40, L.fy + 40]; fly = { id, k: m.k, x: x0, y: y0, s: 74.5 }; P('ring', x0, y0, 0, 0, .5, 70, hot(COL[m.k], 1.6, .4), { grow: 1.4 });
    const say_ = won ? ['Gerald made it. He is coming home.', 'Nib saw everything. Nib will not talk.', 'The Colonel thanks you. Stiffly.', 'He is off to find the others.'][id] : [`We lost. ${id === 2 ? 'The Colonel' : nm({ id })} did not. That is something.`]; const s = slots.r; void tween(1.15, t => { if (!fly) return; const q = E.io(t); fly.x = lerp(x0, x1, q) + Math.sin(t * Math.PI) * 60; fly.y = lerp(y0, y1, q) - Math.sin(t * Math.PI) * 190; fly.s = lerp(74.5, s, q); if (Math.random() < .5) P('dot', fly.x, fly.y, rnd(-30, 30), rnd(-30, 30), .5, 6, hot(COL[fly.k], 1.6, .4), { tw: 1 }); }).then(() => { if (slot >= 0) { table = d.t.slice(0, 3); hop[slot] = 1; Sound.clink(.6, pan(x1)); Sound.land(.4, pan(x1)); } else P('flare', x1, y1, 0, 0, .4, 40, [2, 1.6, .8]); fly = null; }); wait(.5).then(() => G.say(say_ + '', 4));
  }
  const mark = () => p && alive() ? { q: p, r: p.m.r, c: p.m.c, id: p.id } : null; // stav pred ťahom, keby Barnaby vrátil čas
  function undone(b) { if (!b) return; const m = at(b.r, b.c); if (!m || m.k > 4) return; const lost = !alive(); p = { ...b.q, m, t: 9, mood: 'wow', mt: 1.6 }; off = null; if (lost) { D().x[b.id] = Math.max(0, (D().x[b.id] || 0) - 1); squeak(b.id, m.px); wait(.5).then(() => { if (alive()) G.soon('He is back. He saw things.', 3); }); } }

  // ---------- stôl ----------
  function slots() { const o = []; if (!G.WIDE) { slots.r = 40; for (let x = -112; x < 130; x += 92) o.push([x, L.fy - 58 - clamp((2140 - G.H) / 180) * 33]); /* na nízkom displeji ich inak zakryjú susedia pod stolom, sedia im teda na hlavách */ } else { slots.r = 40; const y = L.B - 95 + L.bench * .25 - 40, a = L.ox - L.or * 1.0 - 44, b = L.ox + L.or * 1.25 + 40; for (let x = 578; x < a && o.length < 2; x += 88) o.push([x, y]); for (let x = b; x < G.W / 2 - 46 && o.length < 3; x += 88) o.push([x, y]); } const t = sc.twin; return t && t.a !== 0 && t.x !== undefined ? o.map(q => Math.abs(q[0] - t.x) < 80 ? [q[0] + 1e5, q[1]] : q) : o; }
  const home = () => sc.map < .02 && sc.lane < .02 && sc.board > .3 && sc.bak < .02 && !st.tut;
  function tap(q) { if (!table.length || !home() || !G.world_) return 0; const l = slots(), i = l.findIndex(([x, y], i) => i < table.length && Math.hypot(q.x - x, q.y - y) < 54); if (i < 0) return 0; const id = table[i][0]; hop[i] = 1; sq[i] = 1; squeak(id, l[i][0]); Feel.buzz(6); if (G.time - tapT > 3.4 && !G.fibs.ask && !G.world_.far?.cast) { const t = any([['Gerald wants the window seat.', 'He asked if you are winning. I said nearly.', 'Gerald thinks you should move that one. He always does.'], ['Nib is counting your moves. Silently.', 'He looked at you! ...He stopped.', 'Shh. Nib is being brave.'], ['The Colonel approves. I think. It is the moustache.', 'He has seen worse boards. He says.', 'Sir.']][id]); if (G.chat(t, 3)) tapT = G.time; } return 1; }
  function cheer(i = 1) { table.forEach((_, j) => wait(j * .09 + rnd(.05)).then(() => { hop[j] = i; })); } // poskočia pri veľkej veci na doske

  function tick(dt) {
    if (p) { p.t += dt; if (p.mt > 0 && (p.mt -= dt) <= 0) p.mood = ''; if (p.m.k > 4 && !p.up) { p.up = 1; mood('wow', 2.2); wait(.6).then(() => { if (p) G.soon(`${p.id === 2 ? 'The Colonel' : nm(p)} got promoted! Look at him.`, 3); }); } if (!alive()) p = null; } if (off && (off.t += dt) > 1.5) off = null; for (let i = 0; i < 3; i++) { hop[i] = Math.max(0, hop[i] - dt * 1.9); sq[i] = Math.max(0, sq[i] - dt * 1.4); }
    if (table.length && home()) { if (G.ptr.on) look = { x: G.ptr.x, y: G.ptr.y, t: 1.2 }; else if (look && (look.t -= dt) < 0) look = null; const r = !!G.roll, w = st.win > .3; if (r !== tick.r || w !== tick.w) { if (r || w) cheer(r ? .7 : 1); tick.r = r; tick.w = w; } if (w && Math.random() < dt * .9) hop[Math.random() * table.length | 0] = 1; }
  }

  // ---------- kreslenie ----------
  function draw() { // na doske, hneď nad guľkami
    if (p && alive()) { const m = p.m, s = 74.5 * m.s * (m.sm ?? 1) * (1 + m.lift * .13), x = m.px + m.ox, y = m.py + m.oy - m.lift * 9, lx = G.ptr.on ? G.ptr.x - x : 40 * Math.sin(G.time * .7 + 1), ly = G.ptr.on ? G.ptr.y - y : 22 * Math.cos(G.time * .53), k = clamp((p.t - .1) / 1.25), md = p.mood || (m.lift > .3 || st.moves <= 2 && !st.over ? 'wow' : ''); if (Math.abs(y - L.by) < C * 3.5 + 20) face({ x, y, s: s * (1 - m.sq * .3), id: p.id, k, lx, ly, mood: md, al: m.a }); if (p.t < 1.45) crayon(x, y, p.t); }
    if (off) { const t = off.t, q = clamp(t / 1.5); face({ x: off.x + Math.sin(t * 5) * 9, y: off.y - 30 * t - 46 * t * t, s: 74.5 * (1.1 + .1 * q), id: off.id, mood: t < .5 ? 'wow' : 'joy', al: 1 - E.io(clamp((t - .85) / .6)), ly: -30 }); if (t > .6 && Math.random() < .5) P('dot', off.x + rnd(-30, 30), off.y - 30 * t - 46 * t * t + rnd(-30, 30), rnd(-20, 20), rnd(-90, -30), rnd(.4, .9), rnd(4, 8), [2.2, 1.7, .8], { tw: 1 }); }
  }
  function crayon(x, y, t) { // voskovka, ktorá tvár kreslí
    const k = clamp((t - .1) / 1.25) * 3, i = Math.min(2, k | 0), f = k - i, a = f * TAU, q = i < 2 ? [(i ? 21 : -21) + Math.cos(a) * 15, -31 + Math.sin(a) * 15] : [-18 + f * 36, 37 + Math.sin(f * Math.PI) * 9], al = clamp(t * 9) * clamp((1.45 - t) * 9), X = x + q[0] + 40, Y = y + q[1] - 46; R.mode('sprite', tex); spr(cell(WAX), X, Y, 66, 66, -.86, [1, 1, 1], al, 0, 0, 0); if (Math.random() < .3) P('dot', x + q[0], y + q[1], rnd(-30, 30), rnd(-10, 40), .4, 3, [.4, .1, .3], { g: 200, add: .2 });
  }
  const setT = (gl, u) => { gl.uniform2f(u.G, 16, G.T.mrows); gl.uniform4f(u.CL, -9e3, -9e3, 9e3, 9e3); gl.uniform1f(u.time, G.time); gl.uniform1f(u.aim, 0); gl.uniform3f(u.AP, 0, 0, 1); };
  function marb(x, y, s, k, rx, al = 1) { const c = COL[k]; R.mode('marble', G.T.marb, setT); R.quad(x, y, s, s, 0, 3 + rx, 3, k, 0, c[0], c[1], c[2], al, 0, .1, 1, 0); }
  function sit() { // tí, čo to prežili: sedia na stole, pozerajú za prstom a pri troch posledných ťahoch sa neodvážia
    if (!table.length || !home()) return; const l = slots(), s = slots.r * 1.2, al = clamp((sc.board - .3) * 1.6); table.forEach(([id, k], i) => { if (!l[i] || l[i][0] > 5e4) return; const h = hop[i], y = l[i][1] - Math.abs(Math.sin(h * Math.PI * 2)) * 46 * h, x = l[i][0] + Math.sin(G.time * .9 + i * 2) * 2, scared = st.moves <= 3 && !st.over && !lvl.done(), lk = look ? [look.x - x, look.y - y] : [Math.sin(G.time * .5 + i * 2.4) * 60, -50 + 30 * Math.cos(G.time * .37 + i)]; R.mode('sprite', G.T.fx); spr(A.shadow, x + 3, l[i][1] + s * .74, s * .95 * (1 - .3 * h), 13, 0, [1, 1, 1], .7 * al, 0, 0, 0); marb(x, y, s, k, Math.sin(G.time * .9 + i * 2) * .06, al); face({ x, y, s, id, lx: lk[0], ly: lk[1], mood: sq[i] > 0 || st.win > .3 ? 'joy' : G.roll ? 'wow' : scared ? 'shut' : '', al }); });
  }
  const top = () => { if (fly) { marb(fly.x, fly.y, fly.s, fly.k, 0); face({ x: fly.x, y: fly.y, s: fly.s, id: fly.id, mood: 'joy' }); } };
  return { reset, turn, touch, gone, saved, mark, undone, tap, cheer, tick, draw, sit, top, slots, get p() { return p; }, get table() { return table; }, set want(v) { want = v; }, get want() { return want; }, face };
};
