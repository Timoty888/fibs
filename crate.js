'use strict';
// Nočná loď: každý deň privezie tri bedne. Štítky na ne písala Fibs a presne toľko z nich klame, koľko je napísané hore. Hádanka má vždy práve jedno riešenie.
// V správnej bedni je hračka na parapet; ťuknutie na ňu niečo spraví s celým mestom. Pri každej je lístok od niekoho z druhej strany vody.
window.makeCrate = (G, H) => {
  const { wait, tween, clamp, lerp, E, any, say, pose, P, rnd, sc, spr, town, fox, spotX, spotY, hot } = G, { h, btn, img } = H.B.ui, A = G.A, S = () => H.S, c = () => S().cr ||= { n: 0, d: 0, got: [], ok: 0 };
  const TOYS = [
    { t: 'Snow globe', note: 'It never snows here. Does it snow where you are?', say: ['Cold. On my nose. Again!', 'I told it to snow. It listens to me.', 'It is not real snow. Do not tell the snow.'] },
    { t: 'Jar of fireflies', note: 'I caught these so I would not be the only light.', say: ['They always come back. Nobody taught them that.', 'One of them is called Steve.', 'Go on. Fly. Be home by morning.'] },
    { t: 'Wind-up crab', note: 'He walks sideways. He still gets there.', say: ['He is coming for me. Do something.', 'We have an understanding. He does not know that.', 'Sideways. I respect that.'] },
    { t: 'Music box', note: 'Do you know this song? I only know half of it.', say: ['Do not look at me. I am not crying. I have an eyelash.', 'I know the other half. I will not say from where.', 'Otto hums this. When he thinks nobody listens.'] },
    { t: 'Paper whale', note: 'She listens better than most people do.', say: ['That one is NOT made of paper.', 'I told her a secret. She went under with it.', 'Wave. It is polite. She is bigger than us.'] },
    { t: 'Box of rockets', note: 'For when you have something to celebrate. I never used mine.', say: ['What are we celebrating? Me? Good.', 'Barnaby counted them. He is still counting.', 'Again. AGAIN.'] },
    { t: 'Kaleidoscope', note: 'Same window, every night. This helps.', say: ['The whole town looks like the inside of my head.', 'Now it is Tuesday everywhere.', 'I like the purple ones. They lie the best.'] },
    { t: 'Bottled morning', note: 'I saved you a morning. I had one left.', say: ['...So that is what it looks like.', 'It is always night here. I forgot that it does not have to be.', 'Everybody looks smaller in the morning. And nicer.'] }];
  const COL = ['red', 'blue', 'yellow'], CAP = ['Red', 'Blue', 'Yellow'], day = () => H.dare.day(), ok = () => S().lv > 2 && H.lane.count('bak') > 3 && !H.post.guest, due = () => ok() && c().d !== day(), left = () => TOYS.map((_, i) => i).filter(i => !c().got.includes(i)), prize = () => left()[0] ?? (H.look.have(H.look.of('g7')) ? -2 : -1);

  // ---------- hádanka: náhodné štítky, z ktorých prejde len tá trojica, čo má jediné riešenie a aspoň jednu lákavú lož ----------
  const seeded = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function tag(kind, i, j, r) { // čo je na štítku i: text a kedy je pravda (l = kde to je, v = pravdivosť štítkov)
    const p = l => l[r() * l.length | 0];
    return kind === 'in' ? { kind, j, x: i === j ? p(['It is in here.', 'In here. Obviously.', 'Right here. Hello.']) : p([`It is in the ${COL[j]} one.`, `The ${COL[j]} one has it.`]), f: l => l === j } : kind === 'not' ? { kind, j, x: i === j ? p(['It is not in here.', 'Not in here. Sorry.']) : p([`It is not in the ${COL[j]} one.`, `Not the ${COL[j]} one.`]), f: l => l !== j } : kind === 'near' ? { kind, x: 'It is right next to me.', f: l => Math.abs(l - i) === 1 } : kind === 'fib' ? { kind, j, x: p([`The ${COL[j]} tag is a fib.`, `Do not believe the ${COL[j]} tag.`]), f: (l, v) => !v[j] } : { kind, j, x: `The ${COL[j]} tag is true.`, f: (l, v) => !!v[j] };
  }
  function solve(T, fibs) { const r = []; for (let l = 0; l < 3; l++) for (let b = 0; b < 8; b++) { const v = [b & 1, b >> 1 & 1, b >> 2 & 1]; if (3 - v[0] - v[1] - v[2] === fibs && T.every((t, i) => !!t.f(l, v) === !!v[i])) r.push({ l, v }); } return r; }
  function make(n, d) {
    const r = seeded(d * 7349 + n * 101 + 5), tier = n < 1 ? 0 : n < 3 ? 1 : n < 7 ? 2 : 3, want = r() * 3 | 0;
    for (let q = 0; q < 4000; q++) {
      const fibs = tier < 2 ? 1 : r() < .5 ? 1 : 2, KIND = [['in', 'not'], ['in', 'not', 'not'], ['in', 'not', 'fib', 'near'], ['in', 'not', 'fib', 'true', 'near', 'fib']][tier];
      const T = [0, 1, 2].map(i => { const k = KIND[r() * KIND.length | 0]; if (k === 'near') return i === 1 ? tag('not', 1, 1, r) : tag(k, i, 0, r); let j = r() * 3 | 0; if (tier < 1 && r() < .7) j = i; if (k === 'fib' || k === 'true') while (j === i) j = r() * 3 | 0; return tag(k, i, j, r); });
      if (new Set(T.map(t => t.x)).size < 3 || T.every(t => t.kind === 'not') && tier) continue; const m = T.filter(t => t.kind === 'fib' || t.kind === 'true').length; if (m > 1 || tier === 3 && !m) continue;
      const s = solve(T, fibs); if (s.length !== 1) continue; const { l, v } = s[0]; if (l !== want && q < 3000) continue; if (!T.some((t, i) => !v[i] && (t.kind === 'in' || t.kind === 'not' && t.j === l))) continue; return { T, fibs, l, v };
    }
    return { T: [tag('in', 0, 0, r), tag('not', 1, 1, r), tag('not', 2, 0, r)], fibs: 1, l: 2, v: [0, 1, 1] };
  }

  // ---------- okno s bedňami ----------
  const rule = f => f === 1 ? h('b', '', 'Exactly one tag is a fib.') : h('b', '', 'Exactly two tags are fibs.');
  function open() {
    if (!due()) return; const k = c(), z = make(k.n, day()), first = !k.n, mark = [0, 0, 0]; let pick = -1, out = -1, busy = 0; ship.in ||= 1; Sound.wave();
    const top = h('div', 'lfsay on', img('face_fibs', 'Fibs'), h('q', '', first ? 'I wrote the tags. One of them is a fib. Only one. I counted twice.' : any(['I wrote these with my good paw.', 'My best work. Read slowly.', 'Take your time. I did not.', 'I am very proud of one of these.', 'Go on. I will watch your face.'])));
    const go = btn('cta', () => pick >= 0 && !busy && unpack(), 'Pick a crate'), ru = h('p', 'crr', rule(z.fibs), h('small', '', 'One crate has a present. Two have straw.')), el = z.T.map((t, i) => { const tg = btn('crt', () => { if (busy) return; mark[i] = (mark[i] + 1) % 3; tg.dataset.m = mark[i]; Sound.tick(mark[i]); }, h('q', '', t.x), h('i')), im = img(`cr_${i}`, `${CAP[i]} crate`), b = btn('crb', () => choose(i), im, h('span', '', CAP[i])); return { tg, b, im, e: h('div', 'cr1', tg, b) }; });
    const hi = h('p', 'fx crh', 'Tap a tag to mark it true or fib.'), box = h('div', 'crs', ...el.map(o => o.e)); go.classList.add('wait'); H.B.ui.panel('The night boat', 'Three crates, once a day.', top, ru, box, hi, go); for (let i = 0; i < 3; i++) new Image().src = `assets/cr_${i}o.webp`; if (prize() >= 0) new Image().src = `assets/toy_${prize() + 1}.webp`;
    function choose(i) { if (busy || i === out) return; pick = i; el.forEach((o, j) => o.b.classList.toggle('on', j === i)); Sound.tick(1); go.classList.remove('wait'); go.textContent = `Open the ${COL[i]} one`; }
    async function unpack() {
      busy = 1; const i = pick, o = el[i], win = i === z.l; hi.style.visibility = 'hidden'; go.classList.add('off'); o.b.classList.add('shake'); for (let q = 0; q < 3; q++) wait(q * .22).then(() => Sound.clink(.4 + q * .15)); await wait(.75); o.b.classList.remove('shake'); o.im.src = `assets/cr_${i}o.webp`; o.b.classList.add('open'); Sound.land(1, 0); straw(o.b);
      if (!win && first && out < 0) { await wait(.5); out = i; pick = -1; busy = 0; o.e.classList.add('gone'); o.b.classList.remove('on'); hi.style.visibility = ''; top.lastChild.textContent = 'Straw. Everybody gets the first one wrong. Go on. Once more.'; go.classList.remove('off'); go.classList.add('wait'); go.textContent = 'Pick again'; return; }
      const pr = prize(); k.d = day(); k.n++; if (win) { k.ok++; if (pr >= 0) k.got.push(pr); if (pr === -1) H.look.k().got.push('g7'); } H.save(); await wait(.45); z.T.forEach((t, j) => wait(j * .2).then(() => { el[j].tg.classList.add(z.v[j] ? 'tr' : 'fb'); el[j].tg.lastChild.textContent = z.v[j] ? 'True' : 'Fib'; Sound.tick(z.v[j] ? 2 : 0); })); await wait(1.1);
      const fb = z.T.map((t, j) => z.v[j] ? '' : COL[j]).filter(Boolean).join(' and the '); if (win) prizeOut(o, pr, fb); else { const w = el[z.l]; w.im.src = `assets/cr_${z.l}o.webp`; w.b.classList.add('open'); top.lastChild.textContent = `Straw. Very good straw. It was in the ${COL[z.l]} one.`; ru.replaceChildren(h('b', '', `The ${fb} ${z.fibs > 1 ? 'tags were fibs' : 'tag was the fib'}.`), h('small', '', pr >= 0 ? 'It goes back on the boat. It will be here again tomorrow.' : 'The boat comes back tomorrow.')); Sound.no(); pose('kind', 2); go.classList.remove('off'); go.textContent = 'Keep the straw  +5'; go.onclick = () => { H.B.close(); H.B.gain(5, 0, G.H * .5); ship.away = 1; }; }
    }
    function prizeOut(o, pr, fb) {
      Sound.win(); pose('wow', 2); const t = TOYS[pr], n = c().got.length, big = h('div', 'lkn', pr >= 0 ? img(`toy_${pr + 1}`, t.t) : pr === -1 ? H.look.pic(H.look.of('g7'), 'big') : h('em', 'lt big', h('i'), '+30')); big.classList.add('toy');
      const kids = [big]; if (pr >= 0) kids.push(h('blockquote', 'sm', t.note), h('p', 'fx', `The ${fb} ${z.fibs > 1 ? 'tags were fibs' : 'tag was the fib'}. You read her well. ${n} of ${TOYS.length} found.`)); else kids.push(h('blockquote', 'sm', pr === -1 ? 'The last one. If you can see my window, wave.' : any(['Nothing today. Only light. We have enough.', 'Your town looks closer at night.', 'I told the crab about you.'])), h('p', 'fx', `The ${fb} ${z.fibs > 1 ? 'tags were fibs' : 'tag was the fib'}.`));
      const end = f => { H.B.onClose = null; H.B.close(); ship.away = 1; f?.(); }; H.B.ui.panel(pr >= 0 ? t.t : pr === -1 ? 'Pearl glass' : 'Light, neatly packed', pr >= 0 ? 'From the night boat' : pr === -1 ? 'New glass for your marbles' : 'From the night boat', ...kids, btn('cta', () => end(() => { if (pr >= 0) { put(pr); wait(.9).then(() => H.m.on && play()); } else if (pr === -1) { H.look.put(H.look.of('g7')); say('It looks like the moon broke. Nicely.', 3.4); } else H.B.gain(30, 0, G.H * .5); }), pr >= 0 ? 'Put it on the sill' : pr === -1 ? 'Play with it' : 'Take it')); H.B.onClose = () => { ship.away = 1; if (pr >= 0) put(pr); if (pr === -2) H.B.gain(30, 0, G.H * .5); };
      wait(.3).then(() => { for (let i = 0; i < 24; i++) P(i % 2 ? 'flare' : 'dot', rnd(-220, 220), G.H * .3 + rnd(-120, 120), rnd(-200, 200), rnd(-420, -80), rnd(.6, 1.4), rnd(8, 24), [2.4, 1.7, .7], { g: 600, tw: 1 }); });
    }
  }
  function straw(e) { for (let i = 0; i < 14; i++) { const s = h('i', 'stw'), a = rnd(-1, 1); s.style.cssText = `--x:${a * 70}px;--y:${-rnd(30, 90)}px;--r:${rnd(-300, 300)}deg;animation-delay:${i * .012}s`; e.append(s); wait(1.4).then(() => s.remove()); } }

  // ---------- loďka v meste: priplaví sa zľava s plťou na lane, po otvorení odpláva ----------
  const ship = { x: 0, in: 0, away: 0, v: 0, rh: 168 / 360 }, at = () => [spotX({ u: .432 }) + ship.x, spotY({ v: .978 }) + Math.sin(G.time * 1.1) * 4], load = (k, f) => G.loadT(k, f);
  function draw() {
    if (sc.map < .3) return; const T = G.T, R = G.R, al = clamp(sc.map * 2 - 1); if (whale.t > 0) drawWhale(al); if (!due() && !ship.away) return; if (!T.ships || !T.raft) { load('ships', 'ships.webp'); load('raft', 'raft.webp'); return; }
    if (!ship.in) { ship.in = 1; ship.x = -900; ship.v = 1; horn(); } const [x, y] = at(), s = 1, sx = x + 118, rx = x - 112, t = G.time, b = Math.sin(t * 1.3 + 1) * 3; if (Math.abs(x) > G.W / 2 + 500) return;
    R.mode('sprite', T.fx); spr(A.shadow, x, y + 34, 270, 32, 0, [1, 1, 1], .55 * al); spr(A.streak, x, y + 42, 260, 9, 0, [.4, .5, .9], .5 * al, 0, 0, 1); spr(A.glow, sx + 44, y - 50, 170, 130, 0, [.62 * al, .38 * al, .12 * al], 1, 0, 0, 1);
    R.mode('sprite', T.raft); R.quad(rx, y + b - 18, 112, 112 * ship.rh, Math.sin(t * 1.3) * .02, 0, 0, 1, 1, .98, .94, 1.04, al, 0, .3, 0, 0); R.mode('sprite', T.ships); R.quad(sx, y - 40, 104, 104 * 244 / 300, Math.sin(t * 1.1) * .035 - ship.v * .04, 600 / 960, 0, 900 / 960, 1, 1, .97, 1.04, al, 0, .35, 0, 0);
    for (const [ex, ey] of [[96, 115], [143, 116]]) R.quad(sx + (ex / 150 - 1) * 104 + Math.sin(t * .7) * 3, y - 40 + (ey / 122 - 1) * 84.6 + 2, 9.4, 9.4, 0, 902 / 960, 2 / 244, 958 / 960, 58 / 244, 1, 1, 1, al, 0, .2, 0, 0); R.mode('sprite', T.fx);
    for (let i = 0; i < 9; i++) { const q = i / 8, X = lerp(rx + 104, sx - 92, q), Y = y - 6 + Math.sin(q * Math.PI) * 9; spr(A.dot, X, Y, 4, 4, 0, [.9, .72, .5], .9 * al); }
  }
  const horn = () => { Sound.tone(196, 0, .16, .10, { type: 'sawtooth', att: .035, lp: 800, wet: .5 }); Sound.tone(261.6, .24, .4, .11, { type: 'sawtooth', att: .035, lp: 900, wet: .5 }); };
  const tap = (x, y) => { if (due() && ship.in) { const [X, Y] = at(); if (Math.abs(x - X) < 230 && Math.abs(y - Y + 30) < 90) { horn(); open(); return true; } } return whale.t > 0 && Math.hypot(x - whale.x, y - whale.y + 60) < 150 ? (say('She waved back. I saw it.', 2.6), true) : false; };

  // ---------- hračka na parapete ----------
  const put = i => { c().w = i + 1; G.T['toy_' + i] || load('toy_' + i, `toy_${i + 1}.webp`); toy.p = G.time; H.save(); Sound.clink(.7, .2); }, on = () => (S()?.cr?.w || 0) - 1, toy = { p: -9, x: 0, busy: 0, n: 0 }, spot = () => { const L = G.L; return [L.ox - (G.WIDE ? 214 : 226), L.B - 160 + L.bench + 44]; };
  function desk() {
    const i = on(), a = clamp(sc.map * 2 - 1) * (1 - clamp(sc.lane * 2)) * (i === 4 && whale.t > 0 ? 1 - clamp((9 - whale.t) * 4) + clamp(1 - whale.t * 2) : 1); if (i < 0 || a < .01 || H.post.guest) return; const t = G.T['toy_' + i]; if (!t) return void load('toy_' + i, `toy_${i + 1}.webp`); const [x, y] = spot(), e = G.time - toy.p, k = 88 * (G.WIDE ? .92 : 1), w = e < .8 ? 1 + .24 * Math.exp(-e * 6) * Math.cos(e * 24) : 1, X = x + toy.x, hop = toy.x || toy.walk ? Math.abs(Math.sin(G.time * 13)) * 9 : 0;
    G.R.mode('sprite', G.T.fx); spr(A.shadow, X, y - 2, k * .95, 20, 0, [1, 1, 1], .7 * a); if (toy.busy) spr(A.glow, X, y - k, 190, 190, 0, [.55 * a, .36 * a, .14 * a], .7 + .3 * Math.sin(G.time * 5), 0, 0, 1); G.R.mode('sprite', t); G.R.quad(X, y - k * w - hop, k / w, k * w, toy.walk ? Math.sin(G.time * 13) * .08 : 0, 0, 0, 1, 1, 1, 1, 1, a, 0, .4, 0, 0);
    if (flies.t > 0) for (const f of flies.l) { const t = G.time, q = clamp(flies.t / 3) * clamp((15 - flies.t) / 2.5), bx = Math.sin(t * f.a + f.p) * G.W * .42, by = G.L.R[1] + G.L.R[3] * (.42 + .34 * Math.sin(t * f.b + f.p * 2)), fx = lerp(X, bx, E.io(q)), fy = lerp(y - k, by, E.io(q)), g = .35 + .65 * Math.max(0, Math.sin(t * f.c + f.p * 5)); G.R.mode('sprite', G.T.fx); spr(A.glow, fx, fy, 46, 46, 0, [1.3 * g, .95 * g, .25 * g], a, 0, 0, 1); spr(A.dot, fx, fy, 8, 8, 0, [2.6 * g, 2.1 * g, .9 * g], a, 0, 0, 1); }
  }
  const hit = (x, y) => { if (on() < 0) return false; const [X, Y] = spot(); if (Math.hypot(x - X, y - Y + 84 + G.L.lift * sc.card) > 92) return false; play(); return true; };
  const flies = { t: 0, l: Array.from({ length: 26 }, (_, i) => ({ a: .23 + (i * .37 % .5), b: .31 + (i * .53 % .6), c: 1.4 + (i * .71 % 2), p: i * 2.4 })) }, whale = { t: 0, x: 0, y: 0 };
  const line = i => { const t = TOYS[i], n = toy.n++; return n < 3 ? t.say[n % 3] : any(t.say); };
  async function play() {
    const i = on(); toy.p = G.time; if (toy.busy) return Sound.tick(2); if (toy.was !== i) { toy.was = i; toy.n = 0; } toy.busy = 1; const talk = (t, p) => wait(t).then(() => { if (H.m.on && !H.m.sheet) { pose(p, 2.6); say(line(i), 3.6); } }), fade = async (k, v, d) => { const a = town[k] || 0; await tween(d, t => { town[k] = lerp(a, v, t); }, E.io); };
    if (i === 0) { for (let q = 0; q < 14; q++) Sound.bell(7 + (q * 5) % 8, q * .13, .045); talk(1.6, 'happy'); await fade('snow', 1, 2.6); await wait(14); await fade('snow', 0, 4); }
    else if (i === 1) { flies.t = 15; for (let q = 0; q < 9; q++) Sound.bell(5 + (q * 3) % 9, q * .2, .04); talk(2.2, 'l_ul'); await wait(15); }
    else if (i === 2) { toy.walk = 1; const go = G.L.fx + 170 * G.L.fs - spot()[0], tk = d => { for (let q = 0; q < d * 9; q++) Sound.tick(q % 2 ? 0 : 1); }; tk(.3); const st = setInterval(() => Sound.tick(0), 170); await tween(2.6, t => { toy.x = go * t; }, t => t); pose('tense', 1.8); fox.hv = -520; clearInterval(st); Sound.clink(.6, -.4); say(line(i), 3.4); await wait(.9); await tween(2.4, t => { toy.x = go * (1 - t); }, t => t); toy.x = 0; toy.walk = 0; }
    else if (i === 3) { Sound.quiet(.12, .8); const M = [4, 6, 7, 9, 7, 8, null, 4, 5, 6, 7, 9, 7, 6, null, 4, 6, 7, 8, 9]; M.forEach((n, q) => { if (n === null) return; Sound.bell(n + 3, .5 + q * .42, .10); wait(.5 + q * .42).then(() => { const [x, y] = spot(); town.spin = Math.max(town.spin || 0, .25); P('flare', x + rnd(-20, 20), y - 130, rnd(-70, 70), rnd(-240, -150), 2.2, rnd(18, 30), hot(any(G.COL.slice(0, 5)), 1.4, .3), { tw: 1, vr: 1 }); fox.sv += 1.6; }); }); talk(4.5, 'sad'); await wait(10); Sound.quiet(1, 2); }
    else if (i === 4) { whale.t = 9; whale.x = clamp(spotX({ u: .52 }), -G.W * .3, G.W * .3); whale.y = lerp(G.L.wy, G.L.B - 160 + G.L.bench, .5); Sound.wave(); Sound.tone(98, .5, 2.2, .16, { type: 'sine', att: .6, wet: .8 }); Sound.tone(131, 1.6, 2, .13, { type: 'sine', att: .6, wet: .8 }); for (let q = 0; q < 26; q++) P('dot', whale.x + rnd(-130, 130), whale.y, rnd(-90, 90), rnd(-460, -120), rnd(.6, 1.2), rnd(8, 18), [.9, 1.3, 2], { g: 900, tw: 1 }); talk(2, 'wow'); await wait(9.2); }
    else if (i === 5) { for (let q = 0; q < 9; q++) wait(q * .55 + .2).then(() => { const [x, y] = spot(); for (let w = 0; w < 6; w++) P('dot', x + rnd(-14, 14), y - 150, rnd(-30, 30), rnd(-900, -500), rnd(.3, .6), rnd(6, 14), [2.4, 1.6, .6], { tw: 1 }); G.firework(); }); talk(1.8, 'happy'); await wait(6.4); }
    else if (i === 6) { for (let q = 0; q < 8; q++) Sound.bell(2 + q, q * .09, .06); talk(2, 'l_ul'); town.spin = 1; await fade('kal', 1, 1.4); await wait(13); await fade('kal', 0, 2.4); }
    else { Sound.quiet(.25, 2); [0, 2, 4, 7, 9, 11].forEach((n, q) => Sound.bell(n, .6 + q * .55, .07)); talk(4.2, 'kind'); await fade('dawn', 1, 5); await wait(9); Sound.quiet(1, 3); await fade('dawn', 0, 5); }
    toy.busy = 0;
  }
  function drawWhale(al) { // z hračky vidno len toľko, koľko je nad hladinou
    const t = G.T.toy_4; if (!t) return; const e = 9 - whale.t, up = clamp(e / 1.4) * clamp(whale.t / 1.2), cut = .80, vis = E.out(up), w = 170, hh = w * cut * vis, R = G.R, y = whale.y + Math.sin(G.time * 1.2) * 5, v1 = cut * vis; if (hh < 2) return; R.mode('sprite', G.T.fx); spr(A.glow, whale.x, y - 40, 300, 170, 0, [.10 * al, .18 * al, .42 * al], 1, 0, 0, 1); R.mode('sprite', t); R.quad(whale.x, y - hh, w, hh, Math.sin(G.time * .8) * .03, 0, .02, 1, v1 || .01, .86, .9, 1.12, al, 0, .3, 0, 0); R.mode('sprite', G.T.fx); spr(A.streak, whale.x, y + 2, 210, 16, 0, [.7, .9, 1.5], .8 * al, 0, 0, 1); spr(A.streak, whale.x, y + 12, 270, 10, 0, [.4, .55, 1.1], .6 * al, 0, 0, 1);
    if (up > .9 && Math.random() < .5) P('dot', whale.x - 26, y - hh * 1.8, rnd(-120, 90), rnd(-420, -260), rnd(.6, 1), rnd(6, 13), [.9, 1.3, 2], { g: 760, tw: 1 });
  }
  function tick(dt) { if (flies.t > 0) flies.t -= dt; if (whale.t > 0) whale.t -= dt; if (ship.away) { ship.v = lerp(ship.v, 1, dt); if (!H.m.sheet) ship.x += dt * (60 + ship.x * .9 + 40); if (ship.x > 2200) { ship.away = ship.in = 0; ship.x = 0; } } else if (ship.x < 0) { ship.x = Math.min(0, ship.x + dt * Math.min(330, 30 - ship.x * 1.3)); ship.v = clamp(-ship.x / 200); } }
  return { TOYS, open, due, ok, draw, desk, hit, tap, tick, play, put, make, solve, at, on, left, ship, c };
};
