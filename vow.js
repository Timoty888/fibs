'use strict';
// Sľub priamo na doske: vec, na ktorú si sľúbil nesiahnuť. Zaberá políčko, nikdy sa nespáruje a výbuch ju nerozbije.
// Rozbiť ju môže len hráč: podrží na nej prst. Dostane obrovský výbuch a päť ťahov, ale slovo je preč.
window.makeVow = (G, H) => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, P, st, sc, lvl, fox, grid, at, cx, cy, wait, tween, boom, shock, shake, burst, word, pose, say, spr, A } = G, K = 10, HOLD = 1.25;
  const THING = {
    bun: { i: 6, who: 'mabel', col: [1.9, 1.1, .4], ask: ["Wren's bun. The last one. Don't touch it?", 'This one is spoken for. Please.'], home: ['Not even a crumb missing!', 'You saw it. You left it. Good.'], gone: 'Oh. It was the last one.', tempt: 'Nobody would miss one bun. Hold it. Boom. Five moves.' },
    watch: { i: 7, who: 'barn', col: [2.0, 1.3, .4], ask: ['Her watch. Ten to two. Leave it, please.', 'It is not broken. It is waiting.'], home: ['Untouched. I checked. Twice.', 'Still ten to two. Thank you.'], gone: '...It is ticking. It was not supposed to tick.', tempt: "It's only a watch. Hold it. Boom. Five moves." },
    letter: { i: 5, who: 'moss', col: [1.6, .9, .9], ask: ["Sealed. Don't open it. Don't ask.", 'Not mine to read. Not yours.'], home: ['Seal is whole. Hm. Good.', "Didn't ask. I noticed."], gone: 'So now you know. So does the wind.', tempt: "Aren't you curious? Hold it. Boom. Five moves." },
  }, OF = { mabel: 'bun', wren: 'bun', barn: 'watch', otto: 'watch', moss: 'letter', juno: 'letter', fibs: 'letter' };
  let kind = 'bun', who = 'mabel', on = null, tempted = 0, shown = 0;
  const piece = () => G.marbles.find(m => m.k === K && !m.dead), S = () => H.S;
  // komu si to sľúbil, podľa toho je na doske jeho vec
  function owner() { const c = H.cur; if (!c) return null; if (c.who !== undefined) return c.who < 3 ? H.PEOPLE[c.who].id : null; return c.why?.say?.[0] || 'mabel'; }
  function spot() { // políčko, kde neprekáža úlohe a nezoberie posledný ťah
    const inner = m => Math.abs(m.r - 3) < 2 && Math.abs(m.c - 3) < 2, box = lvl.def.box || [], ok = G.marbles.filter(m => m.k < 5 && !m.ice && !m.dead && m.r > 0 && m.r < N - 1 && m.c > 0 && m.c < N - 1 && !(lvl.def.job === 'hour' && inner(m)) && !box.includes(m.c));
    for (const m of ok.sort(() => Math.random() - .5)) { const k = m.k; m.k = K; if (G.moves().filter(q => !q.carry).length > 3) { m.k = k; return m; } m.k = k; } return null;
  }
  // najprv cieľ levelu, vec príde až keď sa nápis rozplynie; úplne prvý raz až po druhom ťahu, aby naraz nehovorili traja
  let due = null; const later = () => { on = null; tempted = 0; due = { t: 0, d: lvl.def }; };
  function when(dt) { if (due.d !== lvl.def || st.over) { due = null; return; } due.t += dt; if (st.busy || G.dragging() || lvl.done() || (S().tips?.vow ? due.t < 2.2 : st.played < 2)) return; due = null; place(); }
  async function place() { // človek položí vec na dosku
    on = null; tempted = 0; const id = owner(); if (st.promise !== 1 || !id || st.over) return; const m = spot(); if (!m) return; who = id; kind = OF[id] || 'bun'; const t = THING[kind], x0 = G.L.hud.x, y0 = G.L.hud.y + 60; st.busy = true; Sound.lift(); const X = cx(m.c), Y = cy(m.r); shown = 0; const o = fly = { x: x0, y: y0, s: .5 }; await tween(.62, t => { o.x = lerp(x0, X, t) + Math.sin(t * Math.PI) * (X > 0 ? 170 : -170); o.y = lerp(y0, Y, t); o.s = lerp(.5, 1.25, t); if (Math.random() < .7) P('dot', o.x + rnd(-24, 24), o.y + rnd(-24, 24), rnd(-30, 30), rnd(-20, 60), rnd(.4, .9), rnd(4, 9), THING[kind].col, { tw: 1 }); }, E.io); fly = null;
    if (m.dead || st.over) { st.busy = false; return; } burst(m.px, m.py, G.COL[m.k], .4); m.k = K; m.hp = 0; m.cold = m.coldTo = 0; m.sv += 9; Sound.land(1, X / 520); shake(4); P('ring', X, Y, 0, 0, .5, 60, t.col, { grow: 1.6 }); tween(.35, t => { m.flash = 1 - t; }); st.busy = false; G.kit();
    H.F.bubble(who, any(t.ask), X, Y - 70); if (!(S().tips ||= {}).vow) wait(3.4).then(() => { if (!st.over && piece() && !st.busy) { S().tips.vow = 1; H.save(); pose('l_r', 3.4); say('You swore not to touch that. It sits there. Watching.', 4.6); } });
  }
  let fly = null;
  // ---------- podržanie ----------
  function down(m) { on = { m, t: 0, s: 0 }; m.liftTo = 1; m.sv += 6; Sound.lift(); G.clearHint(); }
  function up() { const o = on; if (!o) return; on = null; if (!o.m.dead) { o.m.liftTo = 0; o.m.tvx = 0; } if (o.t < .22) { o.m.ovx += rnd(-1, 1) * 200; H.F.bubble(who, any(['Careful with that.', 'You promised.', 'Not that one.']), cx(o.m.c), cy(o.m.r) - 70); } else { pose('kind', 2); say(any(['Close. I felt that.', 'Changed your mind? Boring. Good, but boring.', "Hands off, then. I didn't see anything."]), 2.8); } }
  function tick(dt) {
    if (due) when(dt); const o = on; if (!o) return; const m = o.m; if (m.dead || st.over || st.busy) { m.liftTo = 0; on = null; return; } o.t += dt; const q = clamp(o.t / HOLD); m.ovx += rnd(-1, 1) * 900 * q * dt * 6; m.ovy = (m.ovy || 0) + rnd(-1, 1) * 900 * q * dt * 6; m.glowTo = q * .6; if ((o.s -= dt) < 0) { o.s = lerp(.30, .10, q); Sound.heart(.3 + .7 * q); Sound.clink(.4 + q, m.x / 520); if (navigator.vibrate) try { navigator.vibrate(6 + 18 * q | 0); } catch (e) {} }
    if (Math.random() < dt * 60 * q) { const a = rnd(TAU); P('streak', m.px + Math.cos(a) * 150, m.py + Math.sin(a) * 150, -Math.cos(a) * 520, -Math.sin(a) * 520, .26, 22, THING[kind].col, { st: 1 }); } if (o.t >= HOLD) { on = null; smash(); }
  }
  async function smash() { // slovo je preč: veľký výbuch, päť ťahov, a v meste niečo zhasne
    if (st.promise !== 1) return; const m = piece(); st.promise = -1; st.over = false; st.busy = true; G.clearHint(); H.broke(); if (navigator.vibrate) try { navigator.vibrate([30, 40, 90]); } catch (e) {}
    if (m) { m.liftTo = 0; const x = m.px, y = m.py, r0 = m.r, c0 = m.c; Sound.inhale?.(.2); await tween(.2, t => { m.s = 1 + .35 * t; m.flash = t; }, E.in); G.grid[m.r][m.c] = null; m.dead = true; G.marbles.splice(G.marbles.indexOf(m), 1); boom(x, y, 1.35, [G.COL[1], G.COL[0], G.COL[6]]); shock(x, y, 26, 1000); Sound.boom(1); for (let i = 0; i < 30; i++) { const a = rnd(TAU), v = rnd(180, 900); P(i % 2 ? 'shard' : 'shard2', x, y, Math.cos(a) * v, Math.sin(a) * v - 160, rnd(.6, 1.4), rnd(12, 30), THING[kind].col, { g: 900, rot: rnd(TAU), vr: rnd(-10, 10), drag: 1 }); }
      word('BROKEN!', G.L.by - 60, 1.5, 1, { col: [.45, .5, .75] }); shake(18); const l = G.marbles.filter(q => Math.hypot(q.r - r0, q.c - c0) < 2.6).map(q => ({ m: q, d: .03 + Math.hypot(q.r - r0, q.c - c0) * .06, pw: 1, ball: true })); await G.blast(l, 3); }
    else word('BROKEN!', G.L.by - 60, 1.4, 1, { col: [.45, .5, .75] });
    for (let i = 0; i < 5; i++) { st.moves++; Sound.collect(.3 + i * .15); await wait(.07); } Sound.quiet(1, 1); H.F.bubble(who, THING[kind].gone, 0, G.L.by + 3.2 * C); await G.settle(); await G.cascade(); const r = await G.afterMove(true); if (!st.over) { pose('tense', 3); say('Five more. Now you know how I feel.', 3.6); } return r;
  }
  function turn() { // líška pokúša, keď je zle. O cene neklame.
    const m = piece(); if (!m || tempted || st.promise !== 1 || st.moves > 4 || st.moves < 1 || lvl.done()) return false; tempted = 1; pose('l_r', 3.6); say(THING[kind].tempt, 5); m.sv += 9; m.glowTo = .8; wait(1.6).then(() => { m.glowTo = 0; }); return true;
  }
  async function home() { // dodržané: vec odletí domov celá
    const m = piece(); if (!m || st.promise !== 1) return; const t = THING[kind], x0 = m.px, y0 = m.py; G.grid[m.r][m.c] = null; m.dead = true; G.marbles.splice(G.marbles.indexOf(m), 1); const o = fly = { x: x0, y: y0, s: 1 }; Sound.lift(); H.F.bubble(who, any(t.home), 0, G.L.by - 3.1 * C);
    await tween(1.15, k => { o.x = lerp(x0, 0, k) + Math.sin(k * TAU) * 130; o.y = lerp(y0, -140, k * k); o.s = 1 + .5 * Math.sin(k * Math.PI); for (let i = 0; i < 2; i++) P(i ? 'flare' : 'dot', o.x + rnd(-34, 34), o.y + rnd(-10, 50), rnd(-40, 40), rnd(20, 160), rnd(.5, 1.2), i ? rnd(14, 30) : rnd(5, 11), t.col, { tw: 1 }); }, E.io); fly = null; Sound.star(2); burst(0, 40, G.COL[1], 1.1);
  }
  const T = () => G.T.props;
  function draw() {
    const m = piece(); if (m && sc.board > .9) { G.R.mode('sprite', G.T.fx); const k = .5 + .5 * Math.sin(G.gt * 2.2); spr(A.glow, m.px + m.ox, m.py + m.oy, 104 + 8 * k, 104 + 8 * k, 0, THING[kind].col.map(v => v * .20), 1, 0, 0, 1); if (on) { const q = clamp(on.t / HOLD), n = 28; for (let i = 0; i < n; i++) { const a = i / n * TAU - TAU / 4, f = i / n < q ? 1 : .14; spr(A.dot, m.px + Math.cos(a) * 84, m.py + Math.sin(a) * 84, 9, 9, 0, [2.6 * f, .7 * f, .6 * f], 1, 0, 0, 1); } } }
    if (fly) { const s = 80 * fly.s, i = THING[kind].i; G.R.mode('sprite', G.T.fx); spr(A.glow, fly.x, fly.y, s * 2.2, s * 2.2, 0, THING[kind].col.map(v => v * .6), 1, 0, 0, 1); G.R.mode('sprite', T()); G.R.quad(fly.x, fly.y, s, s, Math.sin(G.gt * 5) * .12, i / 8, 0, (i + 1) / 8, 1, 1.12, 1.1, 1.08, 1, .1, .6); }
  }
  return { K, place, later, down, up, tick, draw, turn, home, smash, piece, get kind() { return kind; }, frame: () => THING[kind].i, get on() { return on; } };
};
