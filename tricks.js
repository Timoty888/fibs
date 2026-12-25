'use strict';
// Líškine triky počas levelu: krádež na udici, škrupinky, stávka, vlastný tip a občas ju prepadne svedomie.
// Pravidlá: najviac tri za level, medzi nimi aspoň päť ťahov, nikdy dva rovnaké po sebe a trik nikdy nezoberie vyhratý level.
window.makeTricks = G => {
  const { $, N, C, TAU, rnd, any, clamp, lerp, E, COL, A, P, hot, st, sc, lvl, fox, fibs, grid, at, cx, cy, wait, tween, boom, shock, shake, burst, word, pose, say, spr } = G;
  const SYM = ['heart', 'star', 'clover', 'drop', 'moon'], ALL = ['steal', 'shell', 'dare', 'tip', 'repay'];
  let cur = null, plan = { next: 4, n: 0, max: 0, last: '' }, stash = 0, dare = null, auto; // auto = skúšobný hráč (pravdepodobnosť, že trik prekukne)
  const paw = () => [L().fx + 118 * L().fs, L().fy - 66 * L().fs + fox.hop], L = () => G.L, seenT = k => G.world.S.tricks?.[k] || 0, learn = k => { const s = G.world.S; (s.tricks ||= {})[k] = seenT(k) + 1; }, pay = () => G.count('catch');
  function reset(def) { cur = dare = null; stash = 0; const first = def.id === 'oven'; plan = { next: first ? 6 : 3 + (Math.random() * 2 | 0), n: 0, max: first ? 1 : 3, last: '' }; }
  // po ťahu: je čas niečo skúsiť?
  async function turn(free, did) {
    if (dare) await judge(did); if (free || st.tut || lvl.done() || st.over || fibs.ask) return; if (--plan.next > 0 || plan.n >= plan.max || st.moves < 4) return;
    const can = { steal: 1, shell: !!shellRow(), dare: st.moves > 4 && !!puzzle(), tip: G.tells.ready() && seenT('steal') > 0, repay: stash > 0 }, order = plan.max === 1 ? ['steal'] : ALL.filter(k => can[k] && k !== plan.last); if (!order.length) { plan.next = 1; return; }
    const fresh = order.find(k => !seenT(k) && k !== 'repay'), k = fresh || any(order.flatMap(k => k === 'tip' ? [k] : k === 'repay' ? [k, k, k] : [k, k])); plan.n++; plan.last = k; plan.next = 5 + (Math.random() * 3 | 0); learn(k); clear(); await ({ steal, shell, repay })[k]?.(); return k === 'dare' ? offer : k === 'tip' ? tip : null;
  }
  const clear = () => G.clearHint();
  const tapWait = (d, ok) => new Promise(r => { const t0 = G.gt; cur.tap = p => { const v = ok(p); if (v !== undefined && G.gt - t0 > .12) { cur.tap = null; r(v); } }; wait(d).then(() => { if (cur?.tap) { cur.tap = null; r(null); } }); });

  // ---------- udica: chytí guľku a ťahá si ju; ťuknutím ju chytíš ty ----------
  async function steal() {
    const pool = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice && m.r > 0 && m.r < N - 1), fav = pool.filter(m => m.k === fibs.want), m = any(fav.length ? fav : pool); if (!m) return; const first = seenT('steal') < 2, k = m.k, X = cx(m.c), Y = cy(m.r); pose('l_u', 1.4); say(any([`Ooh. A ${SYM[k]}.`, 'Look over there!', 'La la la. Fishing.']), 1.6); Sound.lift(); await wait(.75);
    const o = cur = { type: 'steal', k, x: X, y: Y, t: 0, line: 0, on: 1 }; await tween(.26, t => { o.line = t; }, E.out); Sound.clink(1.1, X / 520); m.a = 0; m.keep = 1; burst(X, Y, COL[k], .2); if (first) say("Don't tap it. I mean it.", 4); else say(any(["Nothing's happening.", 'Shh. It likes me.', "Don't mind me."]), 3);
    const [px, py] = paw(), mid = [lerp(X, px, .45) + (X > 0 ? -1 : 1) * 260, lerp(Y, py, .3)]; let ended = 0; const run = tween(first ? 3.8 : 3.0, t => { if (ended) return; const q = t * 5, s = Math.floor(q), f = q - s, e = (s + E.io(clamp(f * 1.7))) / 5, a = 1 - e; if (s !== o.s) { o.s = s; Sound.tick(o.x / 520); fox.sv += 3; } o.x = a * a * X + 2 * a * e * mid[0] + e * e * px + Math.sin(G.time * 6) * 16 * a; o.y = a * a * Y + 2 * a * e * mid[1] + e * e * py + Math.cos(G.time * 5) * 10 * a; }).then(() => null);
    const got = auto !== undefined ? await run.then(() => Math.random() < auto || null) : await Promise.race([run, tapWait(9, p => Math.hypot(p.x - o.x, p.y - o.y) < 150 || undefined)]); ended = 1; o.tap = null;
    if (got) {
      o.cut = 1; pay(); Sound.lift(); shock(o.x, o.y, 14); burst(o.x, o.y, COL[k], .6); word('GOTCHA!', G.L.by - 60, 1.25, 4); pose('wow', 1.6); say(any(['Fishing is legal here!', 'It was stuck. I was helping.', 'Ow. My dignity.', 'I was going to give it back. Probably.']), 3); const x0 = o.x, y0 = o.y; await tween(.42, t => { o.x = lerp(x0, X, t); o.y = lerp(y0, Y, t) - Math.sin(t * Math.PI) * 120; }, E.io); m.a = 1; m.keep = 0; cur = null; Sound.special(); burst(X, Y, COL[5], 1.2); shock(X, Y, 13); m.k = 5; m.fired = false; tween(.45, t => { m.s = lerp(1.6, 1, t); m.flash = 1 - t; }, E.back); await wait(.4);
    } else { cur = null; stash++; G.setLoot({ m: { k }, x: o.x, y: o.y, k: .66, t: .44 }); pose('happy', 2); fox.hv = -420; Sound.no(); say(any(['Mine now.', `One little ${SYM[k]}. You have so many.`, 'Finders keepers. Keepers... hm.']), 2.8); grid[m.r][m.c] = null; m.dead = true; G.marbles.splice(G.marbles.indexOf(m), 1); fibs.want = (fibs.want + 1 + (Math.random() * 4 | 0)) % 5; await G.fall(); await G.cascade(); }
  }
  async function repay() { // svedomie: niekedy vráti viac, než zobrala
    stash = 0; pose('kind', 2.6); say(any(['I had a feeling. In my chest. Take this.', "I don't do sorry. I do comets.", 'You looked sad. Were you sad?']), 3.4); await wait(.7); const m = any(G.marbles.filter(q => q.k < 5 && !q.ice && q.r > 0 && q.r < N - 1)); if (m) await G.flyComet(m, L().fx + 90, L().fy - 40);
  }

  // ---------- škrupinky: kométa pod jednou z troch rovnakých guliek ----------
  function shellRow() { for (const r of [3, 2, 4]) for (const cs of [[1, 3, 5], [0, 3, 6], [0, 2, 4], [2, 4, 6]]) { const l = cs.map(c => at(r, c)); if (l.every(m => m && m.k < 5 && !m.dead && !m.ice)) return l; } return null; }
  async function shell() {
    const l = shellRow(); if (!l) return; const n = seenT('shell'), ks = l.map(m => m.k), want = fibs.want, o = cur = { type: 'shell', l }, rest = G.marbles.filter(m => !l.includes(m)); let win = Math.random() * 3 | 0; const cheat = n > 1 && auto === undefined && Math.random() < .38; pose('advise', 2.4); say('Watch the comet. Closely.', 2.6); for (const m of rest) m.coldTo = Math.max(m.coldTo, .62); await wait(.5);
    for (const m of l) { m.keep = 1; m.liftTo = 1; m.sv += 6; m.k = want; m.flash = .8; tween(.3, t => { m.flash = .8 * (1 - t); }); Sound.lift(); await wait(.09); } const w = l[win], [px, py] = paw(); await tween(.5, t => { const x = lerp(px, w.x, t), y = lerp(py, w.y, t) - Math.sin(t * Math.PI) * 190; P('glow', x, y, rnd(-20, 20), rnd(-20, 20), .3, 60, [.6, 1.3, 1.6]); P('flare', x + rnd(-24, 24), y + rnd(-24, 24), 0, 40, .5, 26, [1.6, 2.2, 2.4], { tw: 1 }); }, E.io);
    Sound.special(); w.k = 5; w.flash = 1; await tween(.75, t => { w.flash = clamp(1 - t * 2.4); }); w.flash = .7; w.k = want; tween(.25, t => { w.flash = .7 * (1 - t); }); await wait(.25); const slot = l.map(m => cx(m.c)), pos = [0, 1, 2], y = cy(l[0].r), turns = Math.min(8, 4 + (n >> 1)); let stolen = 0, last = '';
    for (let i = 0; i < turns; i++) { let a, b; do { a = Math.random() * 3 | 0; b = (a + 1 + (Math.random() * 2 | 0)) % 3; } while ([a, b].sort().join() === last); last = [a, b].sort().join(); const x0 = slot[pos[a]], x1 = slot[pos[b]], up = Math.random() < .5 ? 1 : -1; Sound.swap(); if (cheat && i === turns - 2) { stolen = 1; const q = l[win]; tween(.30, t => { P('dot', lerp(q.x, paw()[0], t), lerp(q.y, paw()[1], t) - Math.sin(t * Math.PI) * 90, 0, 0, .22, 9, [1.2, 2, 2.4]); }, E.io); fox.tw = 1; pose('l_r', .5); }
      await tween(Math.max(.21, .40 - n * .02 - i * .012), t => { const s = Math.sin(t * Math.PI) * 74 * up; l[a].x = lerp(x0, x1, t); l[a].y = y - s; l[b].x = lerp(x1, x0, t); l[b].y = y + s; }, E.io); [pos[a], pos[b]] = [pos[b], pos[a]]; }
    pose('kind', 9); say(any(['Well? Which one?', 'Pick one. Or accuse me. Up to you.']), 30); for (const m of l) m.glowTo = .7; const pick = auto !== undefined ? (Math.random() < auto ? win : (win + 1) % 3) : await tapWait(14, p => { if (Math.abs(p.x - L().fx + 10) < 180 * L().fs && p.y > L().fy - 170 * L().fs) return 'fox'; const i = l.findIndex(m => Math.hypot(p.x - m.x, p.y - m.y) < 76); return i < 0 ? undefined : i; });
    for (const m of l) m.glowTo = 0; let prize = 0, spot = null; const show = async m => { m.k = 5; m.flash = 1; Sound.special(); await tween(.5, t => { m.flash = 1 - t; }); };
    if (pick === 'fox' && stolen) { prize = 6; spot = 1; pay(); word('CAUGHT!', L().by - 60, 1.25, 4); pose('wow', 1.8); say(any(['Fine. It was in my paw.', 'How did it get in there?!']) + ' Take the better one.', 3.4); } else if (pick === 'fox') { await show(l[win]); pose('tense', 2.6); say("Rude! It was right there. I'm hurt.", 3); }
    else if (pick === null) { pose('tense', 2); say('Too slow. I got bored.', 2.4); } else if (pick === win && !stolen) { prize = 5; spot = pick; if (auto === undefined) pay(); await show(l[pick]); word('SHARP EYES!', L().by - 60, 1.25, 4); pose('happy', 1.8); say(any(['Lucky. Do it again. No, don\'t.', 'I let you. Obviously.']), 2.8); }
    else { const m = l[pick]; m.sv += 8; Sound.no(); await wait(.25); if (stolen) { pose('happy', 2.4); fox.hv = -420; say('Empty. They are all empty. Oops.', 3.2); } else { await show(l[win]); pose('happy', 2); say(any(['Nope! So close, though.', 'It was that one. It is always that one.']), 2.8); } }
    // guľky sa vrátia na svoje miesta aj farby; výhra ostane tam, kde si ju našiel
    const home = pos.map(p => l[p]); await tween(.2, t => { for (const m of l) m.flash = t * .8; }); l.forEach((m, i) => { m.x = m.px = cx(m.c); m.y = m.py = cy(m.r); m.k = ks[i]; m.keep = 0; m.liftTo = 0; }); if (prize) { const m = home[spot] || home[1]; m.k = prize; m.fired = false; burst(m.x, m.y, COL[prize], 1.1); shock(m.x, m.y, 12); } await tween(.25, t => { for (const m of l) m.flash = .8 * (1 - t); }); for (const m of rest) m.coldTo = m.ice ? 1 : 0; cur = null; await G.cascade();
  }

  // ---------- stávka: na doske naozaj niečo je, len to treba nájsť ----------
  function puzzle() { // počíta len s guľkami, ktoré vidno, takže úloha má vždy riešenie
    const mv = G.moves().filter(m => m.g), dead = [...Array(N)].map(() => Array(40).fill(9)); let four = 0, two = 0; for (const m of mv) { if (m.g.max > 3 || m.g.n > 1 && m.g.set.size > 4) four++; else if (G.peek(m, dead) > 1) two++; } if (two && two < 5 && Math.random() < .6) return { kind: 'chain' }; return four && four < 4 ? { kind: 'four' } : two && two < 7 ? { kind: 'chain' } : null;
  }
  async function offer() {
    const q = puzzle(); if (!q || auto !== undefined || st.over || st.busy) return; pose('advise', 6); const v = await G.askBox(q.kind === 'four' ? 'One swap here lines up four. Find it: +2 moves. Miss it: -1.' : 'One swap here starts a chain of 2. Find it: +2 moves. Miss it: -1.', 'Deal', 'Nope'); if (!v) { pose('kind', 1.6); return say(any(['Boring. Safe. Boring.', 'Smart. I hate smart.']), 2.2); } dare = q; Sound.special(); pose('happy', 1.4); say('One swap. Take your time.', 1e6);
  }
  async function judge(did) { const ok = dare.kind === 'four' ? did.made > 0 : did.chain > 1; dare = null; G.clearHint(); if (ok) { pay(); st.moves += 2; word('DARE WON!', L().by - 60, 1.25, 4); Sound.star(1); pose('wow', 1.8); say(any(['Two moves. Take them. Go.', 'You found it. I hid it so well.']), 2.8); } else { st.moves--; Sound.no(); pose('happy', 1.8); say(any(['Missed it! One move for me.', 'So close. Not really.']), 2.8); } await wait(.5); }
  async function tip() { if (st.busy || st.over || auto !== undefined) return; pose('l_u', 1.2); say(any(['Psst. I saw something.', 'Hey. Come here. Closer.']), 1.5); await wait(1.3); if (!st.busy && !st.over && !fibs.ask && !G.dragging()) G.askFibs(); }

  function draw(setM) { // vlasec a guľka na háčiku
    const o = cur; if (!o || o.type !== 'steal') return; const { R, T } = G, [px, py] = paw(), t = o.cut ? 0 : o.line; R.mode('sprite', T.fx); if (t > 0) { const n = 22, X = lerp(px, o.x, t), Y = lerp(py, o.y, t), sag = 60 * (1 - t) + 26 + 8 * Math.sin(G.time * 14); let bx = px, by = py; for (let i = 1; i <= n; i++) { const f = i / n, ax = lerp(px, X, f), ay = lerp(py, Y, f) + Math.sin(f * Math.PI) * sag, l = Math.hypot(ax - bx, ay - by); spr(A.streak, (ax + bx) / 2, (ay + by) / 2, l * .5 + 7, 5, Math.atan2(ay - by, ax - bx), [2.4, 1.9, 1.0], 1, 0, 0, 1); bx = ax; by = ay; } }
    if (t < 1 && !o.cut) return; const c = COL[o.k], pu = 1 + .06 * Math.sin(G.time * 9); spr(A.glow, o.x, o.y, 150 * pu, 150 * pu, 0, hot(c, .9, .1), 1, 0, 0, 1); spr(A.ring, o.x, o.y, 92 * pu, 92 * pu, 0, [1.5, 1.3, .8], .8, 0, 0, 1); R.mode('marble', T.marb, setM); R.quad(o.x, o.y, 74, 74, 0, 3 + Math.sin(G.time * 6) * 1.6, 3, o.k, 0, c[0], c[1], c[2], 1, 0, .35, 1, 0);
  }
  return { reset, turn, draw, get active() { return cur; }, get dare() { return dare; }, tap(p) { cur?.tap?.(p); }, get plan() { return plan; }, set plan(v) { plan = v; }, set auto(v) { auto = v; }, run: k => ({ steal, shell, repay })[k](), offer, tip };
};
