'use strict';
// Odliv: pod guľkami je piesok a v ňom veci, ktoré ľudia stratili v tú noc. Prasknutá guľka odkryje svoje políčko.
// Vec je nájdená, keď je odkrytá celá. Tvary vidno na poličke nad doskou, takže z kúska rúčky sa dá uhádnuť, kde je zvyšok.
// Fibs občas povie, na ktorej strane niečo leží. Dá sa jej veriť alebo nie; keď ju prekukneš, kopneš na správne miesto.
window.makeDig = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, cx, cy, P, A, hot, wait, tween, spr } = G, S = Sound;
  const IT = { // [x, y, šírka, výška] v atlase po políčkach; čie to je; ako sa to volá; čo povie, keď sa mu to vráti
    boot: { a: [0, 0, 2, 2], by: 'moss', n: 'boot', t: "Moss's other boot", say: 'My left one. The right one has been lonely.', again: 'Lost it again. Do not tell the crew.' },
    teapot: { a: [2, 0, 2, 2], by: 'mabel', n: 'teapot', t: 'The good teapot', say: "Nana's teapot! Not one chip. Sit. Everybody sit. Tea.", again: 'It keeps walking off. Like Wren.' },
    suitcase: { a: [4, 0, 2, 2], by: 'fibs', n: 'suitcase', t: 'A suitcase', say: 'The tag says V. Nothing else. Leave it shut. That was not my joke voice.', again: 'It was in the box. Then it was in the sand again. I do not like it.', no: 1 },
    umbrella: { a: [6, 0, 1, 3], by: 'moss', n: 'umbrella', t: 'A red umbrella', say: "That's my girl's. I'll keep it by the door. In case it rains over here.", again: 'Wind took it. Keeps coming back, though.' },
    spoon: { a: [7, 0, 1, 2], by: 'mabel', n: 'spoon', t: 'The porridge spoon', say: 'Wren told me the sea ate it. I did not believe her. Oh dear.', again: 'Wren! ...She says it was digging for treasure.' },
    key: { a: [0, 2, 2, 1], by: 'fibs', n: 'key', t: 'A heart-shaped key', say: 'Never seen it. Put it back exactly where I hid it.', again: 'I hid it better this time. Clearly not.' },
    glasses: { a: [2, 2, 2, 1], by: 'barn', n: 'spectacles', t: "Barnaby's spectacles", say: 'So that is what the numbers look like. I have been guessing for four years.', again: 'I was wearing them. Then I was not.' },
    harmonica: { a: [4, 2, 2, 1], by: 'otto', n: 'harmonica', t: "Otto's harmonica", say: 'Mine. Still. In tune. ...Nearly.', again: 'It went. For a swim.' },
    ring: { a: [7, 2, 1, 1], by: 'barn', n: 'ring', t: 'A small ring', say: 'It is hers. Then it was never lost. Only late.', again: 'I took it out to look at it. Twice.' },
    duck: { a: [8, 0, 1, 1], by: 'wren', n: 'duck', t: 'Admiral Duck', say: 'ADMIRAL! You were gone for AGES! Report!', again: 'He goes on missions. It is his job.' },
    bell: { a: [8, 1, 1, 1], by: 'juno', n: 'bicycle bell', t: "Juno's bell", say: 'DING! Do you know I have been SHOUTING ding for FOUR YEARS?', again: 'I hit a bump! DING! Thank you!' },
    locket: { a: [8, 2, 1, 1], by: 'fibs', n: 'locket', t: 'Half a heart', say: 'Half a heart. Do not look at my scarf. There is nothing under my scarf.', again: 'I dropped it on purpose. I missed it by accident.' }    , logbook: { a: [9, 0, 2, 2], n: 'log', log: 1 }, seamap: { a: [9, 2, 2, 1], n: 'map', log: 1 }, longpage: { a: [11, 0, 1, 2], n: 'long page', log: 1 }, lastpage: { a: [11, 2, 1, 1], n: 'last page', log: 1 } // denník strážcu z bieleho móla; do krabice stratených vecí nepatrí
  }, KS = Object.keys(IT).filter(k => !IT[k].log), big = k => IT[k].a[2] * IT[k].a[3];
  const has = () => lvl.def?.job === 'dig' && !st.tut, data = () => (G.world_.S.df ||= {}), told = k => G.world_.told('dg' + k), D = () => lvl.dig;
  let known = 0 /* opakovanie po prehre: hráč už videl, kde čo leží */, cv, ctx, glint = 2, dry = 0, said = 0, mine = 0;

  // ---------- zakopanie ----------
  const cells = o => { const l = []; for (let r = 0; r < o.h; r++) for (let c = 0; c < o.w; c++) l.push([o.r + r, o.c + c]); return l; }, open = (r, c) => D().s[r]?.[c] === 0, part = o => cells(o).filter(([r, c]) => open(r, c)).length, inIt = (o, r, c) => r >= o.r && r < o.r + o.h && c >= o.c && c < o.c + o.w, under = (r, c) => D().l.find(o => inIt(o, r, c));
  function choose(n) { // najprv to, čo sa ešte nenašlo; spolu 8 až 11 políčok, aby bola každá noc rovnako dlhá
    const f = data(), v = k => (f[k] ? 1 : 0) + Math.random() * .9; for (let i = 0; i < 80; i++) { const l = KS.slice().sort((a, b) => v(a) - v(b) + (i > 40 ? rnd(-1, 1) : 0)).slice(0, n), s = l.reduce((a, k) => a + big(k), 0); if (s > 2 * n && s < 2 * n + 4) return l; } return ['teapot', 'key', 'spoon', 'duck'].slice(0, n);
  }
  function bury(def) {
    const ks = def.find || choose(def.need); let l = []; for (let g = 0; g < 400 && l.length < ks.length; g++) { l = []; for (const k of ks.slice().sort((a, b) => big(b) - big(a))) { const [, , w0, h0] = IT[k].a; for (let i = 0; i < 40; i++) { const v = w0 !== h0 && Math.random() < .5, w = v ? h0 : w0, h = v ? w0 : h0, o = { k, v, w, h, r: Math.random() * (N - h + 1) | 0, c: Math.random() * (N - w + 1) | 0, got: 0, n: 0 }; if (!(def.sand && cells(o).some(([r, c]) => def.sand[r][c] === '0')) && !l.some(q => o.r < q.r + q.h + 0 && q.r < o.r + o.h && o.c < q.c + q.w && q.c < o.c + o.w)) { l.push(o); break; } } } }
    const map = def.sand, s = [...Array(N)].map((_, r) => [...Array(N)].map((_, c) => map ? +map[r][c] : 1)); return { s, a: s.map(r => r.map(v => v)), l, tray: ks.map(k => l.find(o => o.k === k)) };
  }
  let mem = null; /* po prehre ostane všetko tam, kde to bolo: „Now you know where it was“ musí byť pravda */
  function start(def) {
    lvl.dig = null; dry = said = mine = known = 0; glint = 3; const was = mem; mem = null; if (def.job !== 'dig') return; G.loadT('finds', 'finds.webp'); lvl.dig = bury(def);
    if (was?.id === def.id && was.l.length === lvl.dig.l.length) { const d = lvl.dig; known = 1; d.l = was.l.map(o => ({ ...o, got: 0, n: 0 })); d.tray = was.tray.map(k => d.l.find(o => o.k === k)); }
    if (def.id === 'p5') { const o = lvl.dig.l.find(q => q.k === 'logbook') || lvl.dig.l[0], [r, c] = cells(o)[0]; lvl.dig.s[r][c] = lvl.dig.a[r][c] = 0; o.n = 1; } /* prvý roh denníka trčí z piesku už na začiatku */
    lvl.need = lvl.dig.l.length; }

  // ---------- kopanie ----------
  function grains(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(60, 330); P('dot', x + rnd(-44, 44), y + rnd(-44, 44), Math.cos(a) * v, Math.sin(a) * v - 150, rnd(.4, .85), rnd(3, 8), any([[1.05, .74, .44], [.86, .58, .34], [1.2, .92, .6]]), { g: 1100, drag: 1, add: .15 }); } }
  function pop(r, c, x, y) {
    const d = D(); if (!d || !d.s[r]?.[c]) return; d.s[r][c]--; dry = -1; st.hit = Math.max(st.hit || 0, .5); S.noise(rnd(.03), .13, .16, 2600, 700, { wet: .15 }); grains(x, y, 9); if (d.s[r][c]) return;
    const o = under(r, c); if (!o || o.got) return; const n = part(o), all = o.w * o.h; o.n = 1; if (n < all) { S.clink(.7, x / 520); P('flare', x, y, 0, 0, .5, 70, [2.2, 1.7, .8], { grow: .5 }); return; }
    o.got = 1; lvl.have = Math.min(lvl.need, lvl.have + 1); lift(o);
  }
  // nájdená vec sa zdvihne nad dosku, ukáže sa a odletí na svoje miesto na poličke
  const seat = o => [cx(o.c) + (o.w - 1) * C / 2, cy(o.r) + (o.h - 1) * C / 2, o.v ? Math.PI / 2 : 0], Z = 58, wide = o => { const [, , w, h] = IT[o.k].a; return h > w ? [h, w, Math.PI / 2] : [w, h, 0]; };
  function slot(o) { const l = D().tray; if (G.WIDE) return [SX(), G.L.by - 3.5 * C + 66 + l.indexOf(o) * 104, wide(o)[2]]; const sum = l.reduce((a, q) => a + wide(q)[0] * Z + 40, -40); let x = -sum / 2; for (const q of l) { const w = wide(q)[0] * Z; if (q === o) return [x + w / 2, Y(), wide(q)[2]]; x += w + 40; } }
  const Y = G.shelfY, SX = G.sideX;
  async function lift(o) {
    const d = D(), it = IT[o.k], [x0, y0, a0] = seat(o), wait0 = d.l.filter(q => q.fly && q.fly.t < .5).length * .45, f = o.fly = { x: x0, y: y0, a: a0, z: 1, t: 0, g: 0 }; await wait(.12 + wait0); if (D() !== d || o.fly !== f) return; if (!it.log) { data()[o.k] = (data()[o.k] || 0) + 1; G.world_.keepSave?.(); } G.count('find');
    S.inhale(.25); S.special(); G.shake(4); grains(x0, y0, 22); G.shock(x0, y0, 15); P('ring', x0, y0, 0, 0, .6, 70, [2.2, 1.6, .7], { grow: 2.4 }); if (!lvl.done()) G.word_(it.n.toUpperCase() + '!', G.L.by - 60, 1.15, 4); const x1 = lerp(x0, 0, .35), y1 = lerp(y0, G.L.by - 40, .35) - 60;
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P(i % 2 ? 'flare' : 'dot', x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60, Math.cos(a) * 340, Math.sin(a) * 340, rnd(.5, .9), i % 2 ? 26 : 9, [2.5, 1.8, .7], { drag: 2, tw: 1 }); }
    await tween(.42, t => { f.x = lerp(x0, x1, t); f.y = lerp(y0, y1, t); f.a = lerp(a0, 0, t); f.z = lerp(1, 1.34, t); f.g = t; }, E.back); f.t = .5; await wait(.34); if (D() !== d || o.fly !== f) return; const s = slot(o), [w] = IT[o.k].a.slice(2), z1 = Z / C; S.whoosh?.();
    await tween(.46, t => { f.x = lerp(x1, s[0], t); f.y = lerp(y1, s[1], t) - Math.sin(t * Math.PI) * 90; f.a = lerp(0, s[2], t); f.z = lerp(1.34, z1, t); f.g = 1 - t; if (Math.random() < .6) P('flare', f.x + rnd(-30, 30), f.y + rnd(-30, 30), 0, 30, .5, rnd(14, 26), [2.2, 1.6, .7], { tw: 1 }); }, E.io); if (D() !== d || o.fly !== f) return;
    o.fly = null; o.home = 1; o.pop = 1; tween(.5, t => { o.pop = 1 - t; }); S.star(Math.min(2, d.l.filter(q => q.home).length - 1)); S.collect(.8); P('flare', s[0], s[1], 0, 0, .55, 150, [2.6, 1.9, .8], { grow: .5 }); P('ring', s[0], s[1], 0, 0, .5, 46, [2.2, 1.5, .6], { grow: 2 }); lvl.shown = Math.min(lvl.have, lvl.shown + 1); st.hit = 1; w;
  }
  const rest = async () => { for (let i = 0; i < 40 && D()?.l.some(o => o.fly); i++) await wait(.1); };
  async function reveal() { // po prehre piesok ustúpi: takto blízko to bolo
    const d = D(), l = d?.l.filter(o => !o.got) || []; if (!l.length) return; mem = { id: lvl.def.id, l: d.l.map(({ k, v, w, h, r, c }) => ({ k, v, w, h, r, c })), tray: d.tray.map(o => o.k) }; d.s0 = d.s.map(r => r.slice()); S.wave(); for (const o of l) for (const [r, c] of cells(o)) if (d.s[r][c]) { d.s[r][c] = 0; grains(cx(c), cy(r), 5); } d.lost = 1; await wait(2.2);
  }

  function resume() { const d = D(); if (!d?.s0) return; d.s = d.s0; d.s0 = null; d.lost = 0; mem = null; } // hrá sa ďalej (porušený sľub, ťahy navyše): more piesok vráti, inak by sa odkryté veci už nedali vykopať

  // ---------- rady: koľko má guľka cenu, čo sa ukáže, čo povie Fibs ----------
  const near = (r, c) => D().l.some(o => !o.got && o.n && !open(r, c) && cells(o).some(([a, b]) => open(a, b) && Math.abs(a - r) + Math.abs(b - c) === 1)), value = m => { const d = D(); return !d || !d.s[m.r]?.[m.c] ? 0 : near(m.r, m.c) ? 3 : .8; };
  function hello() {
    if (!has()) return; if (!D().l.some(o => o.got || part(o)) && !told('1')) { G.say('The shelf up there shows what to look for.', 5); G.pose('advise', 3); return true; }
    if (D().l.some(o => !o.got && part(o)) && !told('2')) { G.say('Something sticks out! Now dig around it.', 5); G.pose('wow', 2.4); S.clink(1); return true; }
  }
  const LINE = { plain: ['The $? On the @. I saw it go down.', 'Dig on the @. That is where the $ is.', 'I know burying. The $: @.'], sweet: ['For you, darling, the truth. The $ is on the @.', 'Would I send you digging for nothing? The $. On the @.', 'Cross my heart, sweetheart. The $ is on the @.'] };
  const SIDE = { l: 'left side', r: 'right side', t: 'top half', b: 'bottom half' };
  async function turn() { // po vlastnom ťahu: raz za level tvrdí, kde niečo leží
    const d = D(); if (!d || lvl.done()) return; dry++; mine++; if (known === 1 && mine > 1) { known = 2; said = 99; if (!lvl.def.calm) { G.pose('l_r', 3); G.soon('You know where it is. I will not insult you.', 4); } } if (known) return; if (said >= (lvl.def.claims ?? 1) || mine < 3 || st.moves < 2 || G.fibs.ask || lvl.def.calm) return; const l = d.l.filter(o => !o.got && !part(o)); if (!l.length) return; const w = [];
    for (const o of l) { const x = o.c + (o.w - 1) / 2 - 3, y = o.r + (o.h - 1) / 2 - 3; if (Math.abs(x) >= 1) w.push([o, x < 0 ? 'l' : 'r', x < 0 ? 'r' : 'l']); if (Math.abs(y) >= 1) w.push([o, y < 0 ? 't' : 'b', y < 0 ? 'b' : 't']); } if (!w.length) return; said++;
    const [o, yes, no] = any(w), lie = Math.random() < .5, it = IT[o.k], auto = G.tricks.auto; document.querySelectorAll('.mini').forEach(e => e.remove()); G.clearHint(); const v = auto !== undefined ? { right: Math.random() < auto, note: '' } : await G.tells.claim(0, lie, { t: 'dig', free: 1, text: Object.fromEntries(Object.entries(LINE).map(([k, q]) => [k, q.map(s => { const z = s.replace('$', it.n).replace('@', SIDE[lie ? no : yes]); return z[0].toUpperCase() + z.slice(1); })])), no: 'A fib!' }); if (!v) return true; G.fibs.cool = Math.max(G.fibs.cool, 3);
    if (v.right) { // prekukol si ju: odkryje sa kúsok tej veci
      const [r, c] = any(cells(o)), x0 = G.L.fx + 90, y0 = G.L.fy - 60, x1 = cx(c), y1 = cy(r); G.word_(lie ? 'CAUGHT!' : 'TRUE!', G.L.by - 60, 1.25, 4); S.star(lie ? 2 : 1); G.pose(lie ? 'tense' : 'wow', 2.4); G.say(lie ? any([`Fine! It is on the ${SIDE[yes]}. Happy?`, `All right, all right. ${SIDE[yes][0].toUpperCase() + SIDE[yes].slice(1)}.`]) : any(['Told you. Here, I will even start.', 'You believed me! Look, I will help.']), 4.6, v.note);
      await tween(.5, t => { const x = lerp(x0, x1, t), y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 170; P('glow', x, y, 0, 0, .3, 56, [1.5, 1.0, .4]); P('flare', x + rnd(-18, 18), y + rnd(-18, 18), 0, 40, .5, 24, [2.4, 1.8, .8], { tw: 1 }); }, E.io); while (d.s[r][c] > 0) pop(r, c, x1, y1); G.shock(x1, y1, 12); await wait(.5); if (lvl.have === lvl.need) await rest();
    } else { // naletel si: zasype kúsok, ktorý si už mal, ale nikdy nie celú vec
      G.pose('happy', 2.6); G.fox.hv = -420; S.no(); G.say(lie ? any(['Nope! Other side. Dig, dig, dig.', 'You went with it! It is not there at all.']) : any(['It WAS there. I said so. Out loud.', 'The truth! For once! And nobody listens.']), 4.6, v.note); const e = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.s[r][c] === 0 && !under(r, c)?.got) e.push([r, c]);
      for (let i = 0; i < 3 && e.length; i++) { const [r, c] = e.splice(Math.random() * e.length | 0, 1)[0], x1 = cx(c), y1 = cy(r); wait(i * .1).then(() => tween(.4, t => { P('dot', lerp(G.L.fx + 60, x1, t) + rnd(-16, 16), lerp(G.L.fy - 40, y1, t) - Math.sin(t * Math.PI) * 150, 0, 0, .3, rnd(5, 10), [1.0, .7, .42]); }, E.io)).then(() => { if (D() === d) { d.s[r][c] = 1; S.noise(0, .1, .12, 1800, 500, { wet: .1 }); grains(x1, y1, 6); } }); } await wait(.9);
    } return true;
  }

  // ---------- obraz ----------
  function tick(dt) {
    const d = D(); if (!has() || !d) return; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = d.s[r][c]; d.a[r][c] = Math.abs(d.a[r][c] - t) < .004 ? t : lerp(d.a[r][c], t, 1 - Math.exp(-dt * 11)); }
    for (const m of G.marbles) { const o = !m.dead && open(m.r, m.c) && under(m.r, m.c), t = o && !o.got ? .56 : .93; m.sm = lerp(m.sm ?? 1, m.lift > .3 ? 1 : t, 1 - Math.exp(-dt * 9)); }
    if (!st.over && !st.busy && sc.board > .95 && !lvl.done()) for (const m of G.marbles) if (m.k > 9 && !m.dead && !m.fall) pop(m.r, m.c, cx(m.c), cy(m.r)); // mačka si pod sebou hrabe a sľub sa v piesku nedusí: na nich sa hľadanie nikdy nezasekne
    if (st.over || st.busy || sc.board < .95) return; if ((glint -= dt) > 0) return; glint = dry > 1 ? rnd(1.3, 2) : rnd(2.4, 3.6); const l = d.l.filter(o => !o.got).flatMap(o => cells(o)).filter(([r, c]) => d.s[r][c]); if (!l.length) return; const [r, c] = any(l), x = cx(c) + any([-1, 1]) * C * .43, y = cy(r) + any([-1, 1]) * C * .43; P('flare', x, y, 0, 0, .75, 62, [3.0, 2.5, 1.5], { grow: .3 }); P('dot', x, y, 0, 0, .55, 8, [3, 2.6, 1.8]); S.clink(.16, x / 520);
  }
  const uv = k => { const [x, y, w, h] = IT[k].a; return [x / 12, y / 3, (x + w) / 12, (y + h) / 3]; };
  function thing(k, x, y, z, a, col = [1.06, 1.04, 1.04], al = 1, fl = 0, li = .4) { const [, , w, h] = IT[k].a; G.R.quad(x, y, w * C / 2 * z, h * C / 2 * z, a, ...uv(k), ...col, al, fl, li); }
  function draw() { // pod guľkami: mokré dno, veci, piesok
    const d = D(); if (!has() || !d) return; const R = G.R; if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 9; ctx = cv.getContext('2d'); } const q = ctx.createImageData(9, 9), k = i => clamp(i - 1, 0, N - 1); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const i = (r * 9 + c) * 4, a = d.a[k(r)][k(c)]; q.data[i] = Math.min(1, a) * 255; q.data[i + 1] = clamp(a - 1) * 255; q.data[i + 3] = 255; } ctx.putImageData(q, 0, 0); G.T.sand = R.texture(cv, { into: G.T.sand, raw: true }); const H = 3.5 * C, U = [1 / 9, 1 / 9, 8 / 9, 8 / 9], set = f => (gl, u) => { gl.uniform1f(u.time, G.time); gl.uniform1f(u.wet, f); };
    R.mode('sand', G.T.sand, set(1)); R.quad(0, G.L.by, H, H, 0, ...U, 1, 1, 1, 1); if (G.T.finds) { R.mode('sprite', G.T.finds); for (const o of d.l) if (!o.got && (part(o) || cells(o).some(([r, c]) => d.a[r][c] < .99))) { const [x, y, a] = seat(o); thing(o.k, x + 5, y + 8, 1.0, a, [.04, .03, .07], .5); thing(o.k, x, y, .97, a, [1.3, 1.26, 1.24], 1, .03); } }
    R.mode('sand', G.T.sand, set(0)); R.quad(0, G.L.by, H, H, 0, ...U, 1, 1, 1, 1); R.mode('sprite', G.T.fx); for (const o of d.l) if (!o.got && o.n && !st.over) { const p = .5 + .5 * Math.sin(G.time * 3.2); for (const [r, c] of cells(o)) if (d.s[r][c] === 0) spr(A.glow, cx(c), cy(r), C * .62, C * .62, 0, [.42 * p + .1, .30 * p + .07, .10 * p], 1, 0, 0, 1); }
  }
  let shelf = null; function plank() { // polička: tmavé tvary toho, čo ešte chýba
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1040; c.height = 160; const q = g.createLinearGradient(0, 0, 0, 160); q.addColorStop(0, '#3a2a86'); q.addColorStop(1, '#1d1350'); for (const [i, f] of [[4, '#f0b850'], [10, '#7a4a14'], [14, q]]) { g.fillStyle = f; g.beginPath(); g.roundRect(i, i, 1040 - 2 * i, 160 - 2 * i, 40 - i); g.fill(); } g.fillStyle = 'rgba(255,226,160,.10)'; g.beginPath(); g.roundRect(24, 20, 992, 40, 20); g.fill(); return shelf = G.R.texture(c, { mip: true });
  }
  function drawTop() { // nad guľkami: polička a vec, ktorá práve letí
    const d = D(); if (!has() || !d || !G.T.finds) return; const R = G.R, l = d.tray, sum = l.reduce((a, q) => a + wide(q)[0] * Z + 40, -40); R.mode('sprite', shelf || plank()); G.WIDE ? R.quad(SX(), G.L.by - 3.5 * C + 14 + l.length * 52, l.length * 52 + 26, 120, Math.PI / 2, 0, 0, 1, 1, 1, 1, 1, 1) : R.quad(0, Y(), Math.max(300, sum / 2 + 52), 70, 0, 0, 0, 1, 1, 1, 1, 1, 1);
    for (const o of l) { const [x, y, a] = slot(o), p = o.pop || 0, z = Z / C * (1 + .35 * p), on = o.home || G.st.win; if (o.home) { R.mode('sprite', G.T.fx); const [w] = wide(o); spr(A.glow, x, y, w * Z * .9 + 30, 84, 0, [.75 + p, .5 + p * .7, .16 + p * .3], 1, 0, 0, 1); } R.mode('sprite', G.T.finds); if (o.home) thing(o.k, x, y, z, a, [1.1, 1.08, 1.08], 1, p * .6); else { const e = o.n ? .5 + .5 * Math.sin(G.time * 4) : 0; for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) thing(o.k, x + i, y + j, z, a, [0, 0, 0], 1, .34 + .5 * e, 0); thing(o.k, x, y, z, a, [.05, .03, .16], 1, 0, 0); } on; }
    for (const o of d.l) if (o.fly) { const f = o.fly; R.mode('sprite', G.T.fx); if (f.g > .02) { spr(A.glow, f.x, f.y, 330 * f.z, 330 * f.z, 0, [1.1 * f.g, .75 * f.g, .28 * f.g], 1, 0, 0, 1); for (let i = 0; i < 8; i++) spr(A.streak, f.x, f.y, 250 * f.g, 30, i / 8 * Math.PI + G.time * .7, [.7 * f.g, .5 * f.g, .2 * f.g], 1, 0, 0, 1); spr(A.shadow, f.x + 10, f.y + 26, 130 * f.z, 110 * f.z, 0, [1, 1, 1], .5); } R.mode('sprite', G.T.finds); thing(o.k, f.x, f.y, f.z, f.a, [1.1, 1.08, 1.08], 1, .12 * f.g); }
    R.mode('sprite', G.T.fx);
  }
  const keep = () => D() && { s: D().s.map(r => r.slice()), g: D().l.map(o => [o.got, o.home, o.n]) }, back = q => { if (!q || !D()) return; q.s.forEach((r, i) => r.forEach((v, j) => { D().s[i][j] = v; })); D().l.forEach((o, i) => { [o.got, o.home, o.n] = q.g[i]; o.fly = null; }); lvl.shown = lvl.have; };
  // ---------- krabica Lost and found: čo sa našlo, komu to vrátiš a čo na to povie ----------
  function home(H) {
    const { h, btn, img } = H.B.ui, f = data, s = () => H.S, back_ = () => (s().rt ||= {}), found = () => KS.filter(k => f()[k]), due = () => found().filter(k => !back_()[k]), short = id => H.lane.who(id).name.replace('Captain ', '');
    const pic = (k, cls) => { const [x, y, w, d] = IT[k].a, m = Math.max(w, d), e = h('i', 'fd ' + (cls || '')); e.style.cssText = `width:${w / m * 100}%;aspect-ratio:${w}/${d};background-size:${1200 / w}% ${300 / d}%;background-position:${x / (12 - w) * 100}% ${y / (3 - d || 1) * 100}%${m < 2 ? ';scale:.72' : ''}`; return e; };
    function open(last) {
      const n = found().length, top = h('div', 'lfsay'), say_ = (id, t) => { top.replaceChildren(img('face_' + id, short(id)), h('q', '', t)); top.className = 'lfsay on'; }; if (last) say_(...last); else top.append(h('span', '', n > 11 ? 'Everything is home again.' : 'More of it is still out there, under the sand.'));
      H.B.ui.panel('Lost and found', `${n} of ${KS.length} found and given back.`, top, h('ul', 'lf', ...KS.map(k => { const y = f()[k], b = btn(y ? 'y' : '', () => tell(k), h('span', '', pic(k)), h('small', '', y ? IT[k].t : '?')); b.setAttribute('aria-label', y ? IT[k].t : 'Not found yet'); return h('li', '', b); })), btn('cta', () => H.B.close(), 'Close the box'));
    }
    function tell(k) { if (!f()[k]) { S.no(); return; } S.tick(1); open([IT[k].by, f()[k] > 1 ? IT[k].again : IT[k].say]); document.getElementById('sheet').querySelectorAll('.lf button')[KS.indexOf(k)].classList.add('pop'); }
    // čo sa vykopalo, vráti sa samo: každý to dostane späť, dvaja sa ozvú v meste
    function back() { const l = due(); for (const k of l) { back_()[k] = 1; H.F.trust(IT[k].by, .3); } if (!l.length) return 0; for (const k of l.slice(-2)) H.F.echo(IT[k].by, IT[k].say, 1); s().due = (s().due || 0) + 4 * l.length; if (KS.every(q => back_()[q]) && !s().rtA) { s().rtA = 1; s().due += 60; H.F.echo('fibs', 'Everything went home. Except one suitcase. It can wait.'); } H.save(); return l.length; }
    const row = () => { const l = lvl.dig?.l.filter(o => o.got) || []; return l.length ? h('div', 'lfrow', ...l.map(o => h('span', f()[o.k] < 2 || IT[o.k].log ? 'new' : '', pic(o.k)))) : null; };
    return { open: () => open(), back, due, found, row, pic, strip: () => found().length ? btn('lfb', () => open(), h('span', '', pic(found().at(-1))), h('b', '', 'Lost and found'), h('small', '', found().length < KS.length ? `${found().length} given back` : 'All given back')) : null };
  }
  return { IT, KS, home, start, pop, turn, hello, value, tick, draw, drawTop, keep, back, rest, resume, reveal, has, near };
};
