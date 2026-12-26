'use strict';
// Kúzelník The Great Maybe: po každom ťahu prikryje pár guliek kartami. Guľka pod kartou platí ďalej, len ju nevidno, treba si ju pamätať.
// Karta sa otvorí, keď jej guľka praskne; kto ju spojí vlastným ťahom, čiže spamäti, tomu sa ráta dvakrát. Ťuknutie = nakuknúť (trikrát). Kto háda zle, tomu pridá ďalšiu kartu.
// def.cards = koľko prikryje na začiatku, def.deal = koľko po ťahu, def.trade = dve karty si po ťahu vymenia miesta, def.cap = najviac naraz.
window.makeGuest5 = (G, U) => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, cx, cy, P, A, hot, COL, wait, tween, spr } = G, S = Sound, { told, card, at: shelf, F, hudAt, claim } = U, ONE = ['heart', 'star', 'clover', 'drop', 'moon'], HW = 66, HH = 71;
  let frT = null; const frame = () => { if (frT) return frT; const c = document.createElement('canvas'); c.width = 240; c.height = 256; const g = c.getContext('2d'); g.shadowColor = '#ffb23a'; g.shadowBlur = 16; g.strokeStyle = '#ffe28a'; g.lineWidth = 9; for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect(24, 24, 192, 208, 26); g.stroke(); } return frT = G.R.texture(c, { mip: true }); };
  const cs = () => G.marbles.filter(m => m.card && !m.dead), hand = () => { const w = G.WIDE; return w ? [G.sideX() + 44, G.L.by - 20] : [3.5 * C - 96, G.shelfY() - 40]; };
  const talk = (t, id = 'maybe') => G.world_.F.bubble(id, t, G.WIDE ? 0 : 150, G.WIDE ? G.L.by - 3.1 * C : G.shelfY() - 70), act = (d, p, t = 1) => { d.pose = p; d.pt = t; d.hop = 1; };
  const count = dt => { if (lvl.shown < lvl.have) { lvl.shown = Math.min(lvl.have, lvl.shown + Math.max(1, Math.ceil((lvl.have - lvl.shown) * dt * 9))); G.hud(); } };
  const free = () => G.marbles.filter(m => m.k < 5 && !m.card && !m.dead && !m.ice), room = d => (lvl.def.cap || 11) - cs().length;
  function pick(n, ok) { // radšej ďalej od seba, nech sa karty nezlejú do jednej kopy
    const l = free().filter(ok || (() => 1)), out = []; while (out.length < n && l.length) { let b = null, w = -1; for (let i = 0; i < 6; i++) { const m = any(l), q = Math.min(3, ...[...cs(), ...out].map(z => Math.max(Math.abs(z.r - m.r), Math.abs(z.c - m.c)))) + Math.random() * .9; if (q > w) { w = q; b = m; } } l.splice(l.indexOf(b), 1); out.push(b); } return out;
  }
  // najprv sa guľka ukáže (a zaznie jej tón), až potom na ňu sadne karta
  async function lay(d, l, look) {
    if (!l.length) return; l.forEach((m, i) => { m.mem = 1; m.sv += 3; const x = cx(m.c), y = cy(m.r); S.bell([2, 4, 5, 7, 9][m.k], i * .09, .07); P('ring', x, y, 0, 0, .7, 74, hot(COL[m.k], 1.5, .3), { grow: 1.1 }); });
    await wait(look); act(d, 1, .5 + l.length * .1); const [hx, hy] = hand();
    await Promise.all(l.map(async (m, i) => { await wait(i * .085); if (m.dead) return; S.whoosh?.(); const o = { m, x: hx, y: hy, r: rnd(-7, 7), t: 0 }; d.fl.push(o); await tween(.36, t => { o.t = t; }, E.io); d.fl.splice(d.fl.indexOf(o), 1); m.mem = 0; if (m.dead) return; m.card = 1; m.cf = 1; m.pk = 0; m.sv -= 5; m.cd = d.mine; S.land?.(.35, m.px / 520); for (let k = 0; k < 5; k++) P('dot', m.px + rnd(-50, 50), m.py + 60, rnd(-90, 90), rnd(-60, -10), rnd(.3, .6), rnd(8, 15), [.9, .7, 1.5], { drag: 3, tw: 1 }); }));
  }
  function fx(d, m, k, t = 0) { // otvorená karta sa roztočí a odletí k úlohe
    const x = m.px, y = m.py; d.up.push({ x, y, t: -t, k, r: rnd(-.6, .6), s: rnd(-60, 60) }); P('ring', x, y, 0, 0, .45, 90, [1.8, 1.1, 2.6], { grow: 1.6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(.4); P(i % 3 ? 'dot' : 'flare', x, y, Math.cos(a) * rnd(140, 340), Math.sin(a) * rnd(140, 340), rnd(.4, .8), i % 3 ? rnd(7, 13) : 26, i % 2 ? [2.4, 1.7, .6] : [1.5, .8, 2.6], { drag: 2, tw: 1 }); } S.bell(4 + Math.min(6, d.got), 0, .09); S.tick?.(x / 520);
  }
  function open(d, m) { const two = m.kn; m.card = 0; m.cf = 0; m.pk = 0; m.kn = 0; if (lvl.done()) return; G.gain(two ? 2 : 1); d.got++; if (two) d.kn++; fx(d, m, m.k); if (two) { d.up.push({ x: m.px, y: m.py, t: -.16, k: m.k, r: rnd(-.6, .6), s: rnd(-90, 90) }); S.star?.(1); } }
  function cheer(d) { const n = d.got, k = d.kn; d.got = d.kn = 0; if (!n || lvl.done()) return 0; if (n > 1) act(d, 2, 1.2); G.word_(k > 1 ? 'MIND READER!' : k ? 'YOU KNEW!' : n > 2 ? 'LUCKY! LUCKY!' : 'LUCKY!', G.L.by - 2.3 * C, k ? 1.1 : .75, k ? 3 + k : 1); if (k && !told('mgk')) G.say('From memory! Those count twice. The lucky ones count once.', 4.8); return n; }
  async function trade(d) { // dve karty si vymenia miesta, všetko sa deje pred očami
    const l = cs(); let a, b; for (let i = 0; i < 14; i++) { a = any(l); b = any(l); if (!a || a === b || a.k === b.k || Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c)) < 2) { b = null; continue; } G.swapCells(a, b); if (!G.matches().length) break; G.swapCells(a, b); b = null; } if (!b) return;
    const p = [a.x, a.y, b.x, b.y], h = Math.abs(p[0] - p[2]) > Math.abs(p[1] - p[3]); a.top = b.top = 1; a.sv += 4; b.sv += 4; S.tone?.(300, 0, .5, .05, { type: 'sine', to: 520 }); S.whoosh?.(); act(d, 0, .4); d.beam = [a, b]; await wait(.22);
    await tween(.72, t => { const s = Math.sin(t * Math.PI) * 74; a.x = lerp(p[0], p[2], t) + (h ? 0 : s); a.y = lerp(p[1], p[3], t) - (h ? s : 0); b.x = lerp(p[2], p[0], t) - (h ? 0 : s); b.y = lerp(p[3], p[1], t) + (h ? s : 0); }, E.io); for (const m of [a, b]) { m.x = cx(m.c); m.y = cy(m.r); m.top = 0; m.sv -= 3; } d.beam = null; S.clink(.7, 0); if (!told('mgtr')) talk('Those two? They like to move. Keep looking.');
  }
  async function ask(d) { // Fibs tvrdí, čo je pod kartou. Kto si pamätá, vie.
    const l = cs().sort((a, b) => a.cd - b.cd).slice(0, 5), m = any(l); if (!m) return; d.said = 1; const lie = Math.random() < .5, k = lie ? any([0, 1, 2, 3, 4].filter(q => q !== m.k)) : m.k; await wait(.25); S.whisper?.(m.px / 520); d.mark = m; act(d, 2, 99);
    const v = await claim(ONE[k], lie, { plain: ['See that card? Under it is a $. I looked.', 'That one, there. A $. I have good eyes.'], sweet: ['Just for you, darling. Under that one is a $.', 'I would not lie about a card. It is a $.'] }); d.mark = null; d.pt = .3; if (!v || m.dead) return true;
    if (v.right) { G.word_(lie ? 'CAUGHT!' : 'TRUE!', G.L.by - 60, 1.25, 4); S.star(lie ? 2 : 1); G.pose(lie ? 'tense' : 'wow', 2.4); open(d, m); d.got = d.kn = 0; d.p = Math.min(5, d.p + 1); G.say(lie ? `Fine. A ${ONE[m.k]}. You remembered! Nobody remembers. Have a peek.` : `A ${ONE[m.k]}. As I said. Here, one more peek. From my own pocket.`, 4.8, v.note); }
    else { G.pose('happy', 2.6); G.fox.hv = -420; S.no(); m.pk = 2.2; G.say(lie ? `It is a ${ONE[m.k]}! I made the other one up. Look.` : `But it IS a ${ONE[m.k]}! Look! LOOK!`, 4.4, v.note); } await wait(1); return true;
  }
  const cards = {
    start(d) { G.loadT('maybe', 'maybe.webp'); G.loadT('mcard', 'mcard.webp'); Object.assign(d, { fl: [], up: [], p: 3, got: 0, kn: 0, pose: 0, pt: 0, hop: 0, mark: null, beam: null, n: 0 }); },
    async open(d) { // pred prvým ťahom: pozri sa a zapamätaj si
      const n = lvl.def.cards || 7; st.busy = true; await wait(.5); if (lvl.gs !== d) return; const l = pick(n, G.WIDE ? m => m.r > 0 && m.r < N - 1 : null); act(d, 3, 1.6); G.word_('REMEMBER!', G.WIDE ? G.L.by + 3 * C : G.shelfY() - 150, 1.25, 3, { free: 1 }); await lay(d, l, lvl.def.look || 1.9); if (lvl.gs !== d) return; st.busy = false; G.rest(); if (!told('mg0')) G.say('They are still there. Under the cards. Match them from memory and they count twice!', 5.4); d.ready = 1;
    },
    knew(d, gs) { for (const g of gs) for (const m of g.set) if (m.card) m.kn = 1; },
    tap(d, m) { if (!m.card || st.over) return false; if (m.pk > 0) return true; if (!d.p) { m.svx = 0; m.ovx += 260; S.no(); if (!d.no) { d.no = 1; talk('No more peeking. Maybe tomorrow.'); } return true; } d.p--; m.pk = 1.7; m.sv += 3; S.tone?.(420, 0, .16, .06, { type: 'triangle', to: 760 }); S.bell([2, 4, 5, 7, 9][m.k], .12, .08); if (!d.p) act(d, 2, 1); return true; },
    async miss(d, a, b) { // hádal a netrafil: jedna karta navyše
      if (!a.card && !b.card || st.over || !d.ready) return; act(d, 3, 1); if (!told('mgno')) talk('Not that one. So I take one more. Fair? Maybe.'); if (room(d) < 1) return; st.busy = true; await lay(d, pick(1), .32); if (lvl.gs === d && !st.over) st.busy = false; G.rest();
    },
    pop(d, m) { if (m.card) open(d, m); m.mem = 0; },
    async turn(d) {
      d.mine++; const n = cheer(d); if (lvl.done()) return; if (n) await wait(.25); const q = Math.min(room(d), lvl.def.deal ?? 2); if (q > 0) await lay(d, pick(q), .42); if (lvl.def.trade && cs().length > 3) await trade(d); if (lvl.done()) return;
      const p = lvl.have / lvl.need; if (!d.said && p > .3 && p < .85 && d.mine > 2 && st.moves > 1 && !(G.fibs.cool > 0)) return ask(d);
      if (d.mine === 1 && !told('mg1')) { G.say('Tap a card to peek. Three times. He counts. I counted him counting.', 5.4); return true; } if (d.mine > 2 && Math.random() < .22) talk(any(['Is that your card? Maybe.', 'I would never cheat. Probably.', 'Look at the left one. Or do not.', 'You are good at this. Or lucky. Hard to say.', 'Nothing up my sleeve. I think.']));
    },
    roll(d) { cheer(d); }, value: (d, m) => m.card ? 3 : 0, hid: (d, q) => !!(q.a?.card || q.b?.card || q.g && [...q.g.set].some(m => m.card)), see(d, l) { if (l && l.some(m => m.card)) for (const m of G.marbles) m.glowTo = 0; },
    keep: d => ({ l: cs().map(m => [m.r, m.c, m.cd]), mine: d.mine, p: d.p, said: d.said }), back(d, q) { Object.assign(d, { mine: q.mine, p: q.p, said: q.said, fl: [], up: [], got: 0, kn: 0, mark: null, beam: null, go: 1, ready: 1 }); for (const m of G.marbles) { m.card = 0; m.cf = 0; m.pk = 0; m.mem = 0; } for (const [r, c, t] of q.l) { const m = G.at(r, c); if (m) { m.card = 1; m.cf = 1; m.cd = t; } } },
    tick(d, dt) {
      count(dt); if (sc.board > .95 && !st.busy && !st.over && !d.go) { d.go = 1; this.open(d); } d.hop *= Math.exp(-dt * 5); if (d.pt > 0 && (d.pt -= dt) <= 0) d.pose = 0; const end = st.over && lvl.done(), q = 1 - Math.exp(-dt * 13);
      for (const m of G.marbles) { if (m.card && m.k > 4) { open(d, m); continue; } if (m.pk > 0) m.pk -= dt; if (m.card || m.cf > .01) m.cf = lerp(m.cf ?? 0, m.card && !(m.pk > 0) && !end ? 1 : 0, q); m.sm = lerp(m.sm ?? 1, m.card && !end ? m.pk > 0 ? .86 : .52 : m.mem ? 1.1 : 1, 1 - Math.exp(-dt * 12)); }
      for (let i = d.up.length - 1; i >= 0; i--) { const o = d.up[i]; if ((o.t += dt / .72) >= 1) { d.up.splice(i, 1); const [x, y] = hudAt(); st.hit = 1; P('ring', x, y, 0, 0, .4, 40, [1.8, 1.1, 2.6], { grow: 1.6 }); } }
    },
    drawTop(d) {
      const R = G.R, t = G.time, T = G.T.mcard, L = G.L; if (!T) return; const face = (x, y, w, h, r, a = 1, b = 1) => spr([0, 0, 1, 1], x, y, w, h, r, [b, b, b], a); R.mode('sprite', G.T.fx);
      for (const m of G.marbles) if (m.mem) { const k = .6 + .4 * Math.sin(t * 9 + m.c); spr(A.glow, m.px, m.py, 128, 128, 0, hot(COL[m.k], .7 * k, .1), 1, 0, 0, 1); R.mode('sprite', frame()); spr([0, 0, 1, 1], m.px, m.py, 86 + 5 * k, 92 + 5 * k, 0, [1.3, 1.2, 1.1], .55 + .45 * k); R.mode('sprite', G.T.fx); }
      const l = cs().filter(m => Math.abs(m.py - L.by) < 3.5 * C + 10).sort((a, b) => (a.top || 0) - (b.top || 0)); for (const m of l) { const z = 1 + .10 * (m.top || 0), y = m.py + m.oy - m.lift * 9 - m.lift * 4; R.mode('sprite', G.T.fx); spr(A.shadow, m.px + m.ox + 3, y + 12 + 12 * (m.top || 0), 80, 82, 0, [1, 1, 1], .75 * (m.cf ?? 1)); if (m === d.mark || d.beam?.includes(m)) spr(A.glow, m.px, m.py, 150, 150, 0, m === d.mark ? [1.6, .9 + .3 * Math.sin(t * 8), .2] : [.8, .4, 1.4], 1, 0, 0, 1); }
      R.mode('sprite', T); for (const m of l) { const o = 1 - (m.cf ?? 1), z = m.s * (1 + .10 * (m.top || 0)) * (m === d.mark ? 1.06 + .03 * Math.sin(t * 8) : 1), h = HH * z * (1 - .80 * o); face(m.px + m.ox, m.py + m.oy - m.lift * 13 - HH * z * .84 * o, HW * z * (1 + .05 * o), h, Math.sin(m.c * 5 + m.r * 3) * .035 + (m.ox || 0) * .002, m.a, 1 + .35 * m.lift + (m === d.mark ? .25 : 0)); }
      for (const o of d.fl) { const m = o.m, e = o.t, x = lerp(o.x, m.px, e), y = lerp(o.y, m.py, e) - Math.sin(e * Math.PI) * 150, z = lerp(.7, 1, e) * (1 + .35 * Math.sin(e * Math.PI)); face(x, y, HW * z, HH * z, o.r * (1 - e)); }
      const [hx, hy] = hudAt(); for (const o of d.up) if (o.t > 0) { const e = E.io(clamp(o.t)), sp = Math.cos(o.t * 13), x = lerp(o.x, hx, e) + Math.sin(e * Math.PI) * o.s, y = lerp(o.y, hy, e) - Math.sin(Math.min(1, o.t * 1.5) * Math.PI) * 90, z = lerp(1.12, .34, e); face(x, y, HW * z * Math.max(.10, Math.abs(sp)), HH * z, o.r * (1 - e), 1, sp > 0 ? 1.15 : 1.5); } R.mode('sprite', G.T.fx);
      const w = G.WIDE, [x, y, hw, hh] = card('mg' + d.p, (g, W, H, wide) => {
        const mini = (X, Y, s, on) => { g.save(); g.translate(X, Y); g.scale(s, s); g.fillStyle = on ? '#fff3d8' : 'rgba(10,4,40,.55)'; g.beginPath(); g.roundRect(-24, -30, 48, 60, 9); g.fill(); g.fillStyle = on ? '#6a34d8' : 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(-19, -25, 38, 50, 6); g.fill(); g.fillStyle = on ? '#ffd05a' : 'rgba(255,217,138,.22)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6.5 : 15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }, n = Math.max(3, d.p);
        g.textBaseline = 'middle'; g.fillStyle = d.p ? '#fff6e2' : 'rgba(255,246,226,.55)'; if (wide) { g.textAlign = 'center'; g.font = F(800, 40); g.fillText(d.p ? 'Tap a card' : 'No more', W / 2, 62); g.fillText(d.p ? 'to peek' : 'peeking', W / 2, 106); for (let i = 0; i < n; i++) mini(W / 2 + (i - (n - 1) / 2) * 62, 176, 1.1, i < d.p); } else { for (let i = 0; i < n; i++) mini(64 + i * 56, H / 2, 1.0, i < d.p); g.textAlign = 'left'; g.font = F(800, 38); g.fillText(d.p ? 'Tap a card to peek' : 'No more peeking', 64 + n * 56 - 8, H / 2 + 2); }
      });
      if (G.T.maybe) { const s = w ? 132 : 104, X = w ? x + 40 : x + hw - 66, Y = w ? y - hh + 10 : y + 44, i = d.pose, hop = Math.abs(Math.sin(t * 1.7)) * 4 + d.hop * 18; R.mode('sprite', G.T.fx); spr(A.shadow, X, Y + 2, s * .62, 15, 0, [1, 1, 1], .7); R.mode('sprite', G.T.maybe); R.quad(X, Y - s * .94 * (1 - .06 * d.hop) - hop, s * (1 + .05 * d.hop), s * (1 - .06 * d.hop), Math.sin(t * 1.3) * .02, (i + .004) / 4, .004, (i + .996) / 4, .996, 1.05, 1.02, 1.06, 1, 0, .3, 0, 0); R.mode('sprite', G.T.fx); }
    },
    over(d) { // karta, o ktorej je reč, svieti aj cez prítmie okolo líšky
      const m = d.mark, T = G.T.mcard; if (!m || !T) return; const R = G.R, t = G.time, k = G.tells.lean, y = m.py + m.oy - Math.abs(Math.sin(t * 3.4)) * 9 * k; R.mode('sprite', G.T.fx); spr(A.glow, m.px, m.py, 190, 190, 0, [1.5 * k, (.85 + .25 * Math.sin(t * 6.8)) * k, .22 * k], 1, 0, 0, 1); spr(A.shadow, m.px + 3, m.py + 16, 84, 80, 0, [1, 1, 1], .8 * k); R.mode('sprite', T); spr([0, 0, 1, 1], m.px, y, HW * (1 + .12 * k), HH * (1 + .12 * k), Math.sin(t * 3.4) * .04 * k, [1.15, 1.12, 1.1], clamp(k * 3)); R.mode('sprite', G.T.fx);
    },
    icon(g) { g.lineJoin = 'round'; g.save(); g.rotate(-.14); const p = new Path2D(); p.roundRect(-46, -60, 92, 120, 16); g.lineWidth = 12; g.strokeStyle = '#2f1a6e'; g.stroke(p); g.fillStyle = '#fff3d8'; g.fill(p); g.shadowBlur = 0; const v = new Path2D(); v.roundRect(-36, -50, 72, 100, 10); const q = g.createLinearGradient(0, -50, 0, 50); q.addColorStop(0, '#9a5cff'); q.addColorStop(1, '#5a24c8'); g.fillStyle = q; g.fill(v); g.fillStyle = '#ffd05a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); return true; },
    hello: 'Look at the board. Then remember it. He is about to cover some.'
  };
  return { cards };
};
