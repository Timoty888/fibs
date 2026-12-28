'use strict';
// Maják potme: veľká lampa sa stále točí a dosku vidno len tam, kade práve prešla. Lampáše susedov sú schované pod guľkami; keď svetlo prejde ponad schovaný, niečo sa zableskne.
// Čo praskne na schovanom lampáši alebo vedľa neho, nájde ho; čo potom praskne vedľa nájdeného, zapáli ho. Zapálený svieti na deväť políčok už natrvalo. Šiesty lampáš na doske nie je, má ho Fibs pod šálom.
// def.lan = kto prišiel; prvý stojí na očiach a ukazuje pravidlo. Fibs potme vidí: trikrát za level povie, kde niekto je, a raz z toho si to možno vymyslí.
window.makeGuest6 = (G, U) => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, cx, cy, P, A, hot, wait, tween, spr, fibs } = G, S = Sound, { told, map } = U, NB = [[0, 1], [0, -1], [1, 0], [-1, 0]], ID = ['mabel', 'barn', 'otto', 'juno', 'moss', 'fibs'], NAME = { mabel: 'Mabel', barn: 'Barnaby', otto: 'Otto', juno: 'Juno', moss: 'Moss' }, one_ = () => G.chain < 2 || !!G.roll || !!st.ballFly; // nájsť schovaný vie len to, čo hráč praskol sám, nie náhodná reťaz
  const NOTE = { mabel: 'I smell bread.', barn: 'Counting. I can hear it.', otto: 'Humming. Badly.', juno: 'Running. I can hear the boots.', moss: 'I smell salt.' }, NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five'];
  let mem = null, ball = null, heart = null; // po prehre ostanú lampáše, ktoré už hráč videl, naznačené tam, kde boli
  const lum = (r, c) => G.beam.lum(r, c), far = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c)), by = (d, id) => d.l.find(o => o.id === id), lit = d => d.l.filter(o => o.on).length, all = d => d.l.every(o => o.on);

  function start(d) {
    G.loadT('lnt', 'lnt.webp'); const def = lvl.def, w = mem?.id === def.id ? mem.l : null; mem = null;
    Object.assign(d, { l: w || hide(def), q: [], g: [], f: map(0), b: map(0), a: map(0), z: map(0), hum: 0, tips: 0, tt: -9, lie: any([0, 1, 1, 2, 9]), cl: {}, fal: null, five: 0, own: 0, show: 0, all: 0, pk: null, pt: 9, nap: 0, gl: [], y: 0, z_: 0, ft: 0, fw: 0 });
  }
  function hide(def) { // prvý stojí vedľa lampy, ostatní po jednom v každom rohu dosky, zakaždým inde
    const s = Math.random() < .5 ? 1 : 5, one = (id, r, c, wall) => ({ id, r, c, on: 0, wall, hop: 0 }), out = [one(def.lan[0], 3, s, 1)], quad = [[0, 0], [0, 4], [4, 0], [4, 4]].sort(() => Math.random() - .5);
    def.lan.slice(1).forEach((id, i) => { const [a, b] = quad[i], l = []; for (let r = a; r < a + 3; r++) for (let c = b; c < b + 3; c++) if ((Math.abs(r - 3) > 1 || Math.abs(c - 3) > 1) && far({ r, c }, out[0]) > 1) l.push([r, c]); out.push(one(id, ...any(l), 0)); }); return out;
  }
  const wall = (d, r, c) => d.l.some(o => o.wall && o.r === r && o.c === c);

  // ---------- svetlo ----------
  function extra(d, r, c) { return d.a[r][c]; } // čo svieti okrem lúča; lúč samotný ráta beam.js
  function tick(d, dt) {
    for (const o of d.l) o.hop *= Math.exp(-dt * 5); if (d.pk && (d.pk.t -= dt) < 0) d.pk = null; const live = sc.board > .95 && !st.busy && !st.over, slow = Math.exp(-dt * .85), quick = Math.exp(-dt * 6);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { // za svetlom ostáva doznievajúca stopa, ako na radare
      const ray = G.beam.ray(r, c), m = G.at(r, c); let v = Math.max(d.all ? clamp(d.all * 2.4 - Math.hypot(r - 7, c - 1) / 6) : 0, d.b[r][c] > 0 ? 1 : 0); if (m && (m.k === 5 || m.k === 6)) v = Math.max(v, .85); for (const o of d.l) if (o.on && far(o, { r, c }) < 2) v = 1; if (d.pk?.s.has(r * N + c)) v = Math.max(v, .95); if (d.f[r][c] > .01) { d.f[r][c] = Math.max(0, d.f[r][c] - dt * 1.4); v = Math.max(v, Math.min(1, d.f[r][c])); }
      if (ray > .8 && d.z[r][c] < .8 && live) glint(d, r, c); d.z[r][c] = ray; const t = Math.max(v, ray), a = d.a[r][c]; d.a[r][c] = t > a ? lerp(a, t, 1 - Math.exp(-dt * 14)) : v > .5 ? t : Math.max(t, a * (d.pk ? quick : slow));
    }
    for (const q of d.gl) q.t -= dt / 1.15; if (d.gl.length && d.gl[0].t <= 0) d.gl.shift(); if (d.five && !d.own && live) wake_(d, dt); G.beam.stir(); if (!live || G.dragging()) d.pt = Math.max(d.pt, 6); else if (lvl.have < 5 && (d.pt -= dt) < 0) { d.pt = 7; peek(d); }
  }
  function glint(d, r, c) { const o = d.l.find(o => !o.wall && o.r === r && o.c === c); if (!o) return; if (d.gl.some(q => q.o === o)) return; d.gl.push({ o, t: 1 }); S.bell(13, 0, .035, cx(c) / 520); S.bell(16, .09, .022, cx(c) / 520); } // guľka sa na celú sekundu rozsvieti zvnútra ako lampa za mliečnym sklom
  function wake_(d, dt) { // päť svieti: ticho, potom sa jej niečo rozsvieti pod šálom. Kto na ňu ťukne sám, na vtip prišiel sám
    const a = d.ft; d.ft += dt; const at_ = t => a < t && d.ft >= t; if (d.ft > 2.6) d.show = Math.min(1, d.show + dt * .9); if (at_(2.6)) { S.bell(4, 0, .10, G.L.fx / 520); G.pose('tense', 1.3); } if (at_(4)) G.pose('l_ur', 1.6); if (at_(5.7)) G.pose('l_r', 2.4); if (d.ft > 9 && !d.fw) { d.fw = 1; G.pose('l_ur', 3); G.say('Not a lantern. That is my warm personality.', 5); }
  }
  function peek(d) { // kto dlho rozmýšľa alebo sa pýta, tomu sa na chvíľu rozsvieti jedna trojica
    const l = G.moves().filter(m => m.g).slice(0, 4), m = any(l); if (!m) return false; d.pk = { t: 1.7, s: new Set([m.a, m.b, ...m.g.set].map(q => q.r * N + q.c)) }; S.bell(7, 0, .07); return true;
  }

  // ---------- hra ----------
  function pop(d, m) { // čo praskne, na okamih osvetlí svoje miesto; guľa svieti po celej ceste ešte jeden ťah
    d.f[m.r][m.c] = 1.3; if (G.roll || st.ballFly) d.b[m.r][m.c] = 2; const own = one_(); if (d.fal && !d.fal.w && own && !G.roll && far(d.fal, m) < 2) d.fal.w = 1; for (const [a, b] of [[0, 0], ...NB]) { const o = d.l.find(o => !o.on && !o.w && o.r === m.r + a && o.c === m.c + b); if (o && (o.wall || own)) { o.w = 1; d.q.push(o.id); } }
  }
  function toHud(x, y) { const L = G.L, q = L.hud.w / 1560; G.orbs.push({ x, y, x0: x, y0: y, x1: L.hud.x - L.hud.w / 2 + 204 * q, y1: L.hud.y + 178 * q, cxp: x + rnd(-160, 160), cyp: y - 260, t: -.12, d: .7, col: [2.2, 1.7, .8], kind: 'job', k: 1, n: 1 }); }
  async function kindle(d, o) { // lampáš sa zapáli a okolo neho sa rozvidnie
    const x = cx(o.c), y = cy(o.r), n = lit(d); o.w = 0; if (!o.wall) return found(d, o); o.on = 1; o.hop = 1.6; G.gain(); Feel.buzz(14); S.sizzle?.(); S.town(Math.min(5, n)); S.star(Math.min(2, n >> 1)); G.shock(x, y, 12, 620); G.shake(4);
    P('ring', x, y, 0, 0, .7, 80, [2.2, 1.5, .6], { grow: 3 }); P('glow', x, y, 0, 0, .7, 330, [1.5, .95, .35], { grow: .5 }); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P(i % 3 ? 'dot' : 'flare', x, y, Math.cos(a) * rnd(120, 420), Math.sin(a) * rnd(120, 420), rnd(.5, 1.1), i % 3 ? rnd(6, 12) : 26, [2.3, 1.6, .6], { drag: 2.2, tw: 1 }); }
    toHud(x, y - 40); d.g.push(o.id); await wait(.34);
  }
  async function found(d, o) { // spod guliek sa vynorí zhasnutý lampáš a odteraz ho vidno aj potme
    const x = cx(o.c), y = cy(o.r); stand(o); o.hop = 1.8; d.f[o.r][o.c] = 2.2; d.fd = (d.fd || 0) + 1; Feel.buzz(8); S.clink(1.1, x / 520); S.bell(8, .06, .10, x / 520); S.bell(11, .16, .08, x / 520); P('ring', x, y, 0, 0, .5, 60, [1.2, 1.3, 2.2], { grow: 2.2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P('dot', x, y, Math.cos(a) * rnd(90, 260), Math.sin(a) * rnd(90, 260), rnd(.4, .8), rnd(6, 11), [1.4, 1.5, 2.4], { drag: 2.4, tw: 1 }); }
    if (!d.said && d.cl[o.id] !== undefined) d.tell = o.id; await wait(.22);
  }
  function stand(o) { // schovaný lampáš si urobí miesto; iskrivá guľka z neho preskočí na susednú
    let m = G.at(o.r, o.c); if (m && (m.k === 5 || m.k === 6)) { const z = any(G.marbles.filter(q => q.k < 5 && !q.dead && far(q, o) < 2)); if (z) z.k = m.k; } if (!m) { m = G.marble(12, o.r, o.c); G.grid[o.r][o.c] = m; } const i = G.marbles.indexOf(m); if (i >= 0) G.marbles.splice(i, 1); m.k = 12; m.ice = m.cold = m.coldTo = 0; o.wall = 1;
  }
  async function work(d) { while (d.q.length) await kindle(d, by(d, d.q.shift())); }
  const good = id => G.world.S?.word?.[id] !== -1;
  const GIFT = { // každý k svetlu prihodí niečo svoje; kto má od hráča nesplnené slovo, povie to inak
    mabel: ['From my oven. Mind your fingers.', 'For the ships. Not for you.'], barn: ['Mind the wick. I trimmed it twice.', 'It is for the ships. I am still cross.'], juno: ['I ran all the way! Still lit!'], moss: ['Lamp off my bow. I know the way.', 'For the ships. Do not thank me.'], otto: ['No lamp. I brought. A song.']
  };
  async function gifts(d) {
    while (d.g.length && !lvl.done()) {
      const id = d.g.shift(), o = by(d, id), x = cx(o.c), y = cy(o.r), L = G.L, t = GIFT[id]; G.world_.F.bubble(id, t[1] && !good(id) ? t[1] : t[0], 0, L.by - 3.5 * C - 40); await wait(.5); const free = () => any(G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice && Math.hypot(m.r - o.r, m.c - o.c) < 2.3 && Math.hypot(m.r - o.r, m.c - o.c) > .5));
      if (id === 'mabel' || id === 'juno') { const m = free(); if (m) await G.flyComet(m, x, y, 5); } else if (id === 'barn') { st.moves++; G.hud(); G.word_('+1', L.by - 60, 1.2, 2); S.star(1); } else if (id === 'moss') { st.charge = Math.min(1, st.charge + .4); st.slosh = 1; st.numHit = G.time; S.collect(st.charge); for (let i = 0; i < 6; i++) G.fly({ x0: x, y0: y, x1: L.ox + rnd(-16, 16), y1: L.oy, t: -i * .05, d: .55, col: [2.2, 1.6, .7] }); } else if (id === 'otto') await song(d);
      await G.settle(); await G.cascade(); await wait(.25);
    }
    if (all(d) && !d.five && !lvl.done()) await five(d);
  }
  async function five(d) { // bodka: veľké svetlo prvý raz zastane, hudba stíchne a nikto iný teraz nehovorí
    d.five = 1; d.ft = 0; d.fal = d.tell = null; S.quiet?.(.4, 1.4); await wait(.45); G.pose('happy', 3); G.say('Five. That is everybody. Goodnight.', 4.6);
  }
  async function song(d) { // odteraz je každé srdce vidno aj potme
    [4, 6, 7, 9, 11].forEach((q, i) => S.bell(q, i * .13, .14)); await tween(.9, t => { d.hum = t; }); G.pose('wow', 2); G.soon('Hear that? Every heart is humming back.', 4.4);
  }
  async function turn(d) { // koniec ťahu
    await gifts(d); for (const r of d.b) for (let c = 0; c < N; c++) if (r[c] > 0) r[c]--; d.pt = 9; if (lvl.done()) return 1;
    const left = d.l.filter(o => !o.wall).length, wink = `${NUM[left] || 'Some'} more hide under the marbles. Watch the big light: something winks.`; if (d.five) { if (d.five++ > 1 || d.ft > 2.6) d.ft = Math.max(d.ft, 8.9); return 1; }
    if (d.tell && !d.said) { const id = d.tell, c = d.cl[id]; d.said = 1; if (d.fal) d.fal.w = 2; G.pose(c ? 'l_ur' : 'happy', 2.6); G.soon(c ? `Moved. ${NAME[id]} never stands still.` : 'Told you. I am basically a lighthouse.', 4); }
    else if (d.fd && !told('lnw')) { G.word_('FOUND ONE!', G.L.by - 2.3 * C, .85, 3); G.pose('wow', 2); G.say('Found. Now pop beside it again.', 5); }
    else if (d.fal?.w === 1) { d.fal.w = 2; if (!by(d, d.fal.id).wall) { G.pose('l_r', 3); G.soon(`${NAME[d.fal.id]} was there a minute ago. I think. It is dark.`, 4.4); } }
    else if (left && lit(d) && !told('lng')) { G.pose('l_u', 3); G.say(wink, 6); }
    else if (left && st.played > 0 && !d.tips && !told('lnf')) { G.pose('l_u', 3); G.soon('Foxes see in the dark. Tap me.', 5); } return 1;
  }
  async function roll(d) { await gifts(d); }
  async function spare(d) { if (st.moves > 0 || !all(d) || d.own || lvl.done()) return; if (!d.five) { await gifts(d); if (st.moves > 0 || lvl.done()) return; await wait(2.6); } await mine(d, 'Oh, all right. Mine too.'); } // pri piatich svetlách sa už neprehráva
  async function mine(d, t) { // šiesty lampáš vytiahne spod šálu
    const [px, py] = paws(); d.own = 1; st.busy = true; G.rest?.(); G.pose('kind', 9); G.say(t, 3); S.inhale?.(.3); d.y = d.z_ = 0; d.show = 1; await tween(.6, k => { d.y = k; }, E.back); await wait(.35); S.sizzle?.(); S.bell(4, 0, .16, px / 520); S.bell(7, .10, .12, px / 520); d.lit = 1; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; P(i % 3 ? 'dot' : 'flare', px, py, Math.cos(a) * rnd(80, 260), Math.sin(a) * rnd(80, 260), rnd(.5, 1.1), i % 3 ? 8 : 22, [2.4, 1.5, .5], { drag: 2, tw: 1 }); }
    await wait(1.1); await tween(.55, k => { d.z_ = k; }, E.io); S.clink(.7, .1); G.say('It is a night light. Tell nobody.', 3.4); await wait(2.7); G.pose('l_ur', 4); G.say('It was on. Every night. All four years.', 5); await wait(2.6);
    const [x, y] = seat(d); toHud(x, y); G.gain(); S.quiet?.(1, 1.6); [0, 4, 7, 11, 14].forEach((q, i) => S.bell(q, i * .2, .13)); P('glow', x, y, 0, 0, 1.1, 260, [1.6, 1, .4], { grow: 2.4 }); await tween(1.7, k => { d.all = k; }, E.io); G.pose('wow', 1); S.town(5); await wait(.7);
  }
  // ---------- Fibs potme vidí ----------
  function place(r, c) { const v = r < 2 ? 'top' : r > 4 ? 'bottom' : '', h = c < 2 ? 'left' : c > 4 ? 'right' : c === 3 ? 'in the middle' : c < 3 ? 'left of the middle' : 'right of the middle'; return !v ? `on the ${h === 'left' || h === 'right' ? h + ' side' : h}` : c < 2 || c > 4 ? `${v} ${h}` : v === 'top' ? `up top, ${h}` : `at the bottom, ${h}`; }
  function fox(d) { // ťuknutie na ňu v tomto leveli; true = vybavené tu
    if (d.own) return true; if (d.five) { void (async () => { const early = !d.fw; await mine(d, early ? 'How did you... Fine. Mine too.' : 'Fine. Mine too.'); G.finish(); })(); return true; }
    if (G.gt - d.tt < 3) { S.tick(-.6); return true; } /* prvá rada sa ešte len číta */ d.tt = G.gt; if (d.tips === 3) { d.tips = 4; G.pose('happy', 2.4); G.say('That is all. I had my eyes shut.', 3.6); return true; }
    const o = d.tips < 3 && any(d.l.filter(o => !o.wall && d.cl[o.id] === undefined)); if (!o) { if (peek(d)) { G.pose('advise', 2); G.say(any(['There. Quick.', 'Those. Before it goes dark.', 'Look now. Now. Gone.']), 2.6); } return true; }
    let { r, c } = o; const spot = []; for (const a of [0, 1, 5, 6]) for (let b = 0; b < N; b++) if (d.l.every(q => far(q, { r: a, c: b }) > 1)) spot.push([a, b]); const lie = d.tips === d.lie && spot.length ? 1 : 0; if (lie) { [r, c] = any(spot); d.fal = { r, c, id: o.id }; } d.cl[o.id] = lie; d.tips++; const sig = G.tells.signs(!!lie); fibs.mur = { sig, shown: G.gt - .6, ear: 0, end: G.gt + 9 }; G.pose('advise', 1.2); S.whisper?.(G.L.fx / 520);
    const w = place(r, c); G.say(sig.sweet ? any([`For you, darling. ${NAME[o.id]} is ${w}.`, `Would I lie in the dark? ${NAME[o.id]} is ${w}.`]) : `${NAME[o.id]} is ${w}. ${NOTE[o.id]}`, 8); return true;
  }
  function at(d, p) { // ťuknutie na lampáš
    const o = d.l.find(o => Math.abs(p.x - cx(o.c)) < C / 2 && Math.abs(p.y - cy(o.r)) < C / 2); if (!o?.wall) return false; o.hop = 1; S.clink(o.on ? 1.2 : .7, p.x / 520); if (o.on) for (let i = 0; i < 6; i++) P('dot', cx(o.c), cy(o.r) - 20, rnd(-120, 120), rnd(-220, -60), rnd(.4, .9), rnd(6, 11), [2.3, 1.6, .6], { tw: 1 }); else if (!st.busy) { G.pose('advise', 2.4); G.say(`${NAME[o.id]}'s. Pop something right beside it.`, 3.4); } return true;
  }
  const value = (d, m) => NB.some(([a, b]) => { const o = d.l.find(o => o.r === m.r + a && o.c === m.c + b); return o && !o.on && o.wall; }) ? 2.4 : 0;
  const reveal = d => { mem = { id: lvl.def.id, l: d.l.map((o, i) => ({ ...o, kn: o.wall || o.kn ? 1 : 0, wall: i ? 0 : 1, on: 0, w: 0, hop: 0 })) }; }; // čo už hráč našiel, sa nabudúce stále jemne blyští, ale nájsť to musí znova
  const keep = d => ({ l: d.l.map(o => ({ id: o.id, r: o.r, c: o.c, on: o.on, wall: o.wall, kn: o.kn || 0, hop: 0 })), hum: d.hum ? 1 : 0, tips: d.tips, lie: d.lie, cl: { ...d.cl }, five: d.five, show: d.show, said: d.said }), back = (d, q) => { for (const o of d.l) if (o.wall && !q.l.find(z => z.id === o.id)?.wall && G.at(o.r, o.c)?.k === 12) G.grid[o.r][o.c] = G.marble(0, o.r, o.c); /* vrátený ťah: z lampáša je zase guľka, farbu jej dá vrátenie */ Object.assign(d, q, { l: q.l.map(o => ({ ...o })), cl: { ...q.cl }, q: [], g: [], b: map(0), f: map(0), z: map(0), pk: null, own: 0, all: 0, pt: 9, gl: [], y: 0, z_: 0, ft: 0, fw: 0 }); if (!d.five) S.quiet?.(1, .4); if (!d.a?.length) d.a = map(0); };

  // ---------- obraz ----------
  function make() {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 160; const q = g.createRadialGradient(60, 50, 6, 80, 80, 72); q.addColorStop(0, '#332a70'); q.addColorStop(.55, '#1a1246'); q.addColorStop(1, '#0c0728'); g.fillStyle = q; g.beginPath(); g.arc(80, 80, 66, 0, TAU); g.fill(); g.lineWidth = 3; const e = g.createLinearGradient(30, 20, 130, 140); e.addColorStop(0, 'rgba(150,140,235,.55)'); e.addColorStop(.6, 'rgba(90,80,170,.18)'); e.addColorStop(1, 'rgba(120,110,210,.30)'); g.strokeStyle = e; g.beginPath(); g.arc(80, 80, 64.5, 0, TAU); g.stroke(); g.fillStyle = 'rgba(210,205,255,.16)'; g.beginPath(); g.ellipse(58, 46, 21, 10, -.55, 0, TAU); g.fill(); ball = G.R.texture(c, { mip: true });
    const h = document.createElement('canvas'), k = h.getContext('2d'); h.width = h.height = 160; k.translate(80, 84); k.lineWidth = 7; k.lineJoin = 'round'; k.strokeStyle = '#fff'; k.beginPath(); k.moveTo(0, 38); k.bezierCurveTo(-64, -6, -30, -48, 0, -20); k.bezierCurveTo(30, -48, 64, -6, 0, 38); k.closePath(); k.stroke(); heart = G.R.texture(h, { mip: true });
  }
  const tile = (i, on, x, y, s, rot, col, al) => spr([i / 6, on ? .5 : 0, (i + 1) / 6, on ? 1 : .5], x, y, s, s, rot, col, al);
  const paws = () => [G.L.fx + 20 * G.L.fs, G.L.fy - 58 * G.L.fs + G.fox.hop], seat = d => { const L = G.L, k = L.fs, z = d.z_ || 0, [px, py] = paws(); return [lerp(px, L.fx + 322 * k, z), lerp(py, L.fy - 104 * k, z) - 120 * z * (1 - z) * k]; }; // spod šálu do labiek a z nich na stôl vedľa nej
  function drawTop(d) { // nad tmou: hladké tmavé guľky, naznačené lampáše, svetlo lampášov
    const R = G.R, T = G.T, t = G.time, b = sc.board; if (b < .02) return; if (!ball) make(); const top = G.L.by - 3.5 * C; R.mode('sprite', ball); const one = (x, y, z) => { const al = clamp((.62 - G.beam.at(x, y)) / .30) * clamp((y - top) / 50) * b; if (al > .01) spr(G.U1, x, y, 73 * z, 73 * z, 0, [1, 1, 1], al * .96); };
    for (const m of G.marbles) if (m.k < 5 && !m.dead && !m.wrap) one(m.px + m.ox, m.py + m.oy, m.s * (m.sm ?? 1));
    if (d.hum > .01) { R.mode('sprite', heart); for (const m of G.marbles) if (m.k === 0 && !m.dead) { const al = clamp((.62 - G.beam.at(m.px, m.py)) / .30) * clamp((m.py - top) / 50) * d.hum; if (al > .01) spr(G.U1, m.px, m.py, 73 * m.s, 73 * m.s, 0, [1, .42, .55], al * .85); } }
    R.mode('sprite', T.fx); const wink = (o, e, z) => { const x = cx(o.c), y = cy(o.r), f = 1.1 + .9 * e; spr(A.glow, x, y, 150 * z, 150 * z, 0, [1.9 * e, 1.05 * e, .32 * e], 1, 0, 0, 1); spr(A.dot, x, y, 30 * z * e, 30 * z * e, 0, [2.6 * e, 1.9 * e, .9 * e], .85, 0, 0, 1); spr(A.flare, x, y, 118 * z * f, 118 * z * f, t * .5, [2.2 * e, 1.5 * e, .6 * e], 1, 0, 0, 1); }; for (const q of d.gl) if (!q.o.wall) wink(q.o, Math.sin(Math.PI * clamp(q.t)) ** .8, 1); for (const o of d.l) if (o.kn && !o.wall) wink(o, (.30 + .10 * Math.sin(t * 3 + o.c)) * b, .7);
    for (const o of d.l) if (o.on) { const x = cx(o.c), y = cy(o.r), f = 1 + .03 * Math.sin(t * 7 + o.r * 3) + .5 * o.hop; spr(A.glow, x, y - 6, 210 * f, 210 * f, 0, [.42 * f, .25 * f, .08 * f], 1, 0, 0, 1); }
    if (T.lnt) { R.mode('sprite', T.lnt); for (const o of d.l) if (o.wall) { const l = clamp((G.beam.at(cx(o.c), cy(o.r)) - .2) / .5), i = ID.indexOf(o.id), a = Math.sin(t * 15) * .16 * o.hop, s = 78 * (1 + .12 * o.hop); if (o.on) tile(i, 1, cx(o.c), cy(o.r) - 5, s, a, [1, 1, 1], b); else { const v = lerp(.34, 1, l); tile(i, 0, cx(o.c), cy(o.r) - 5, s, a, [v * lerp(.75, 1, l), v * lerp(.78, 1, l), v * lerp(1.25, 1, l)], b * lerp(.80, 1, l)); } } R.mode('sprite', T.fx); }
  }
  const lamp = (x, y, s, on, rot, al = 1) => { const R = G.R; R.mode('sprite', G.T.lnt); tile(5, on, x, y, s, rot, [1, 1, 1], al); R.mode('sprite', G.T.fx); }, halo = (x, y, z, v) => spr(A.glow, x, y, z, z, 0, [.95 * v, .50 * v, .14 * v], 1, 0, 0, 1);
  function over(d) { // za líškou: svetielko pod šálom, a keď ho položí, lampášik na stole
    if (d.show < .01 || !G.T.lnt) return; const t = G.time, [x, y] = seat(d), k = G.L.fs, f = 1 + .10 * Math.sin(t * 2.1); G.R.mode('sprite', G.T.fx); if (!d.y) halo(G.L.fx + 26 * k, G.L.fy - 150 * k, 210 * k * f, 1.35 * d.show * f); else if (d.z_ >= 1) { halo(x, y, 300 * k * f, f); lamp(x, y, 118 * k, 1, Math.sin(t * 2) * .03); }
  }
  function front(d) { // pred líškou: teplo na šále a lampášik v labkách
    if (d.show < .01 || !G.T.lnt || d.z_ >= 1) return; const t = G.time, [x, y] = seat(d), k = G.L.fs, f = 1 + .10 * Math.sin(t * 2.1); G.R.mode('sprite', G.T.fx); if (!d.y) return halo(G.L.fx + 26 * k, G.L.fy - 128 * k, 92 * k * f, 1.1 * d.show * f); if (d.lit) halo(x, y, 260 * k, f); lamp(x, y, lerp(84 * Math.max(0, d.y), 118, d.z_) * k, d.lit, Math.sin(t * 2) * .05);
  }
  // odkedy maják svieti, lampášik už neskrýva: stojí na stole v meste aj na druhom brehu
  const nt = { hop: 0, off: 0, n: 0 }, has = () => { const S = G.world_?.S; return S?.done?.p6 && !(G.lvl.gs?.own && G.lvl.gs.show > .01) && !(sc.near > .05) && !(sc.nook > .05) && !(sc.bak > .01) && !G.world_.table?.seat && !(sc.fox < .5); }, nal = () => has() ? clamp(Math.max(sc.map, sc.lane) * 2 - 1) * clamp(sc.fox * 2 - 1) : 0, nat = up => [G.WIDE ? G.W / 2 - 130 : 462, G.L.fy - 104 * G.L.fs - (up && Math.max(sc.map, sc.lane) > .5 ? G.L.lift * sc.card : 0)];
  function nite() { const al = nal(); if (al < .01) return; if (!G.T.lnt) return void G.loadT('lnt', 'lnt.webp'); const t = G.time, k = G.L.fs, [x, y] = nat(), f = 1 + .07 * Math.sin(t * 2.1), on = nt.off < G.gt; nt.hop *= .92; G.R.mode('sprite', G.T.fx); spr(A.shadow, x, y + 104 * k, 96 * k, 22 * k, 0, [1, 1, 1], .6 * al); if (on) halo(x, y, 270 * k * f, .8 * f * al); lamp(x, y, 112 * k, on ? 1 : 0, Math.sin(G.gt * 22) * .16 * nt.hop, al); }
  const NL = ['What light?', 'Hey. Some of us need that.', 'It is not for me. It is for the dark. The dark gets scared.', 'I take it out now. It likes the view.'], TL = ['That is her night light. You carried it over. She will pretend she did not notice.', 'I could see it from here. Very small. I thought it was a mistake in the telescope.', 'It leans left. Like everything of hers.'];
  function ntap(x, y) { if (nal() < .9) return false; const [a, b] = nat(1); if (Math.hypot(x - a, y - b) > 96 * G.L.fs) return false; const far = G.world_.far?.cast, l = far ? TL : NL, i = nt.n++ % l.length; nt.hop = 1; Feel.buzz(6); S.clink(.8, .1); if (!far && i === 1) { nt.off = G.gt + 1.6; S.tick(0); wait(1.6).then(() => { S.bell(7, 0, .12); }); } else S.bell(7 + i * 2, 0, .12, .1); G.pose(far ? 'kind' : ['l_ur', 'tense', 'kind', 'happy'][i], 3); far ? G.world_.far.speak(l[i], 4.4) : G.say(l[i], 3.8); return true; }
  let icn = null; const key = () => icn?.width ? 'i' : ''; function icon(g) { if (!icn) { icn = new Image(); icn.onload = () => G.hud(); icn.src = 'assets/lnt.webp'; } if (icn.width) g.drawImage(icn, 0, 256, 256, 256, -92, -96, 184, 184); return true; }
  return { night: { draw: nite, tap: ntap, TL }, lant: { start, pop, work, turn, roll, spare, fox, at, value, wall, keep, back, reveal, tick, drawTop, over, front, still: d => !!d.five && !d.own, icon, key, extra } };
};
