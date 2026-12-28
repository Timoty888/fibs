'use strict';
// Stavby z kociek v meste: kedy na ktorú príde rad, ako sa na stavenisko odíde a vráti, a hotová stavba na mape presne taká, akú ju hráč postavil.
// Je to oddych medzi guličkovými levelmi: nedá sa prehrať, nič nestojí a dá sa odložiť. Pekáreň sa ponúkne po 5. výhre, hodinársky dom po 12., poštová loď až po Verinom príbehu na móle: uprostred Mossovej uličky by odtrhla hráča od listov.
window.makeHomes = (G, H) => {
  const { any, clamp, lerp, sc, st, wait, tween, spr, A, P, rnd, hot, TAU, say, pose, spotX, spotY, calm } = G, S = () => H.S, KS = ['bak', 'clk', 'sea'];
  // kde stavba v meste stojí: u, v = päta, w = šírka obrázka v podiele mesta, hu = koľko obrázka je nad pätou
  const AT = { bak: { u: .3535, v: .8515, w: .1385 }, clk: { u: .636, v: .8515, w: .1385 }, sea: { u: .752, v: 1.075, w: .150 } };
  const WANT = {
    bak: { title: 'Mabel needs walls', why: 'She sells buns from her kitchen window. Her real bakery fell down.', get: ['Her bakery stands in town', 'A rest: you cannot lose'], cta: 'Build it', line: 'No marbles today. Bricks. They hardly roll.' },
    clk: { title: 'Barnaby has a plan', why: 'He wants his workshop back. He drew it years ago.', get: ['The clock house in town', 'A rest: you cannot lose'], cta: 'Build it', line: 'He drew plans. I improved one drawing.' },
    sea: { title: 'Moss needs a ship', get why() { return H.B.stage('tallship') ? 'The tall one is for looking at. The mail wants a quick one.' : 'He has all the mail, and nothing to sail it in.'; }, get: ['His ship in the harbour', 'A rest: you cannot lose'], cta: 'Build her', line: 'A whole ship. Foxes float, by the way. Badly.' }
  };
  const wins = () => S().lv + KS.reduce((n, k) => n + H.lane.count(k), 0), pace = k => k === 'sea' ? H.kin.total() : wins(), of = k => S().site?.[k], ripe = k => k === 'sea' ? !!S().part?.sea || H.lane.full('pier') : wins() >= SITES[k].from;
  const due = any_ => KS.find(k => !of(k) && ripe(k) && (any_ || S().skip?.[k] === undefined || pace(k) - S().skip[k] > 2));
  const step = k => { const d = SITES[k], p = S().part?.[k], q = AT[k]; return { kind: 'site', id: k, site: k, face: d.who, u: q.u, at: () => [spotX(q), spotY({ u: q.u, v: Math.min(q.v, .985) }) - 14], ...WANT[k], ...(p?.p ? { why: `${Math.max(1, (d.rows || 26) - p.b)} rows to go. The wall is where you left it.`, cta: 'Keep building' } : {}) }; };
  // ---------- odchod na stavenisko a návrat ----------
  const black = (v, d) => { const a = sc.black || 0; return tween(d, t => { sc.black = lerp(a, v, t); }); };
  const SEEN = { // kto si novú stavbu všimne a čo si o nej myslí
    bak: r => [['mabel', r.bent ? 'The chimney leans. The bread does not mind.' : 'I opened the door just to hear it open.'], r.pick === 1 ? ['barn', 'A red roof. As before. I checked an old photograph.'] : ['moss', r.pick === 2 ? 'Teal roof. I steer by it now.' : 'Plum roof. Can’t miss it. Good.']],
    clk: r => [['barn', r.bent ? 'The sign is crooked. Nine people looked up today.' : 'I locked up at six. Then I unlocked it, just to lock it again.'], r.pick === 1 ? ['mabel', 'A fox on Barnaby’s roof! Whose idea was that?'] : ['moss', r.pick === 2 ? 'That rooster is right about the wind. I asked it twice.' : 'New star over the roofs. Low one.']],
    sea: r => [['moss', r.pick === 1 ? 'Two seats aft. One I keep dry.' : r.pick === 2 ? 'The crew wants buns now. Because of the name.' : 'Folk ask who she is named after. I point at you.'], r.pick === 1 ? ['fibs', 'I have not looked at the ship. It has a lovely name. I heard.'] : ['mabel', 'The mail came! All of it! Moss was whistling!']]
  };
  async function go(k, view) {
    const s = S(); await H.leave(); Sound.quiet(.4, .6); await black(1, .45); const q = await G.yard.open(k, { part: view ? null : s.part?.[k], view, S: of(k) }, {
      keep: p => { (s.part ||= {})[k] = p; H.save(); },
      won: r => { const old = of(k), best = old?.best || 0, light = old ? 5 + r.stars * 3 : 30 + r.stars * 5; (s.site ||= {})[k] = { ...r, stars: Math.max(r.stars, old?.stars || 0), best: best ? Math.min(best, r.put) : r.put, n: (old?.n || 0) + 1 }; if (s.part) delete s.part[k]; s.due = (s.due || 0) + light; if (!old) { H.F.trust(SITES[k].who, 1); for (const [id, t] of SEEN[k](r)) H.F.echo(id, t); } H.save(); load(k, 1); return { light, best, to: H.B.aim()?.t }; }
    });
    if (q === 'fail') say('The road to the yard is foggy. Try again in a moment.', 3.4); if (q === 'redo') { if (s.part) delete s.part[k]; return go(k); } if (q === 'left' && !of(k)) { (s.skip ||= {})[k] = pace(k); H.save(); }
    Sound.quiet(1, .6); sc.map = 1; sc.board = 0; sc.black = 1; const e = H.enter(2); black(0, .6); if (q === 'done' && !view) { (H.S.tall ||= { l: [] }).w = H.kin.total(); /* dve stavby hneď po sebe by boli veľa */ const b = G.L.b.m, u = sc.cu; sc.cu = clamp(AT[k].u, .5 - b, .5 + b); wait(.45).then(() => pop(k)); wait(2.8).then(() => { if (H.m.on && !H.m.sheet && !H.m.drag && Math.abs(sc.cu - clamp(AT[k].u, .5 - b, .5 + b)) < .01) H.to('cu', u, 1.1); }); } if (q === 'left' && !view && !of(k)) wait(1).then(() => { pose('kind', 2); say('The wall will wait. Walls are good at that.', 3.2); }); return e;
  }
  // ---------- hotová stavba ako jeden obrázok: poskladá sa raz z dielov, potom už nezaberá pamäť ----------
  const M = {}, an = {}, img = async f => { const i = new Image(); i.src = `assets/${f}.webp`; await i.decode(); return i; };
  async function load(k, again) {
    const s = of(k), d = SITES[k]; if (!s || M[k] && !again || load[k]) return; load[k] = 1; try {
      const p = d.pre + '_', m = YARD_META[d.pre], [x0, y0, x1, y1] = m.crop, z = 460 / (x1 - x0), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 460; c.height = Math.round((y1 - y0) * z); const box = (q, i, key) => { const b = m.parts[key]; q.drawImage(i, (b[0] - x0) * z, (b[1] - y0) * z, (b[2] - b[0]) * z, (b[3] - b[1]) * z); }, full = (q, i) => q.drawImage(i, 0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
      full(g, await img(p + 's14')); const ov = d.over.tex(s.pick), key = d.over.box(s.pick); if (ov !== 'p' + d.over.step) box(g, await img(p + ov), key); const ch = s.bent ? 'kb' : 'ka'; box(g, await img(p + ch), ch);
      if (d.board && s.label) { const [bx, by, bw, bh] = d.board; let f = 26; do { g.font = `800 ${f}px "Baloo 2","Trebuchet MS",sans-serif`; } while (g.measureText(s.label).width > bw * 2 * z * .92 && --f > 8); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#33307c'; g.fillText(s.label, (bx - x0) * z, (by - y0) * z + 1); }
      const o = document.createElement('canvas'), q = o.getContext('2d'); o.width = c.width; o.height = c.height; q.globalCompositeOperation = 'lighter'; for (const l of ['l_a', 'l_b', 'l_o', 'l_p']) full(q, await img(p + l)); q.globalCompositeOperation = 'destination-in'; full(q, c); g.globalCompositeOperation = 'lighter'; g.drawImage(o, 0, 0); if (M[k]) G.R.gl.deleteTexture(M[k].t); M[k] = { ...(d.face ? { c, f: d.face.map((v, i) => (i > 1 ? v : v - (i ? y0 : x0)) * z) } : { t: G.R.texture(c, { mip: true }) }), up: -y0 / (y1 - y0), k: (y1 - y0) / (x1 - x0) }; if (d.face) hands(M[k]);
    } catch (e) { console.error(e); } load[k] = 0;
  }
  function hands(m) { // hodiny na dielni idú naozaj: ručičky podľa skutočného času, prekreslia sa raz za minútu
    const U = G.town, t = U.hold ? new Date(2020, 0, 1, 11, 59 + (U.hold >= 720)) : new Date(), c = document.createElement('canvas'), g = c.getContext('2d'), [x, y, r] = m.f; m.hd = U.hold | 0; c.width = m.c.width; c.height = m.c.height; g.drawImage(m.c, 0, 0); g.strokeStyle = g.fillStyle = '#2a1f45'; g.lineCap = 'round'; m.min = t.getMinutes();
    for (const [a, l, w] of [[(t.getHours() % 12 + m.min / 60) / 12, .5, 7], [m.min / 60, .76, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a * TAU) * r * l, y - Math.cos(a * TAU) * r * l); g.stroke(); } g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
    if (m.t) G.R.gl.deleteTexture(m.t); m.t = G.R.texture(c, { mip: true }); m.chk = 0;
  }
  const warm = () => KS.forEach(k => load(k)), pop = k => { an[k] = { t: 0 }; Sound.thud?.(4); };
  const geo = k => { const q = AT[k], R = G.L.R, w = q.w * R[2] / 2, m = M[k]; return { x: spotX(q), y: spotY(q), w, h: w * 2 * (m?.k || 1.27), up: m?.up || .93, k: R[2] / 3400 }; };
  // ---------- vežové hodiny: stoja na desať minút pred druhou, kým ich Barnaby nerozbehne; potom ukazujú skutočný čas ----------
  const TEN = 110, tw = { m: TEN, run: 0, spin: null, tex: null, told: 0 }, now = () => { const t = new Date(); return t.getHours() % 12 * 60 + t.getMinutes() + t.getSeconds() / 60; };
  function tower() {
    const dt = clamp(G.time - (tw.t || 0), 0, .1), s = S(), { R } = G, U = G.town, L = G.L, go = s.lv > 1 && s.word.barn !== -1 && !U.stop, job = G.lvl?.def?.id === 'clock' && sc.board > .5;
    if (job) { tw.run = 0; tw.m = lerp(tw.m, TEN + 60 * Math.min(G.lvl.have, G.lvl.need), 1 - Math.exp(-dt * 5)); } // každá hodina natočená na doske sa pohne aj na veži
    else if (!go) { tw.run = 0; tw.m = TEN; tw.spin = null; }
    else if (!tw.run) { if (!tw.init) tw.run = 1; else if (tw.spin === null && sc.map > .8 && sc.bak < .1) tw.spin = 0; if (tw.spin !== null) { const a = tw.spin; tw.spin = Math.min(1, a + dt / 3.4); const e = tw.spin * tw.spin * (3 - 2 * tw.spin), to = now() + 1440; tw.m = lerp(TEN, to, e); if ((tw.tk = (tw.tk || 0) + dt) > .09) { tw.tk = 0; Sound.tock?.(); } if (tw.spin >= 1) { tw.run = 1; tw.spin = null; Sound.bell(0, 0, .16); Sound.bell(-5, .5, .12); } } }
    if (tw.run) tw.m = U.hold ?? now(); tw.init = 1; tw.t = G.time; if (tw.run && sc.map > .9 && !tw.told && Math.floor(tw.m) === TEN) { tw.told = 1; const c = s.dil?.clk?.c; if (c === 0) { [0, 4, 7, 4, 9, 7].forEach((n, i) => Sound.bell(n - 5, i * .42, .10)); say('Ten to two. Listen. That is her song.', 4.5); } else if (c === 1) { Sound.quiet(.1, 1); say('Ten to two. Shh.', 3); wait(9).then(() => Sound.quiet(1, 1.5)); } }
    if (!tw.tex) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 32; c.height = 128; q.fillStyle = '#fff'; q.beginPath(); q.moveTo(9, 122); q.lineTo(12, 8); q.quadraticCurveTo(16, 2, 20, 8); q.lineTo(23, 122); q.quadraticCurveTo(16, 128, 9, 122); q.fill(); tw.tex = R.texture(c, { mip: true }); }
    const x = spotX({ u: .5464 }), y = spotY({ v: .3926 }), k = L.R[2] / 2880, on = U.stop ? 0 : Math.max(U.clock, U.fu || 0), d = sc.dim * .7 + .3, c = [lerp(.44, .05, on) * d, lerp(.36, 0, on) * d, lerp(.62, .02, on) * d]; if (Math.abs(x) > G.W / 2 + 80) return; R.mode('sprite', tw.tex);
    for (const [a, len, w] of [[tw.m / 720 * TAU, 25, 4.2 + on * 3], [tw.m / 60 * TAU, 38, 3.2 + on * 2.2]]) R.quad(x + Math.sin(a) * len * .42 * k, y - Math.cos(a) * len * .42 * k, w * k, len * .58 * k, a, 0, 0, 1, 1, ...c, 1, 0, 0, 0, 0); R.mode('sprite', G.T.fx); spr(A.dot, x, y, 5 * k, 5 * k, 0, c, 1);
  }
  function draw() {
    tower();
    const { R, T } = G, t = G.time, al = G.town.al, d = sc.dim, tint = [lerp(.92, 1.12, al) * lerp(.3, 1, d), lerp(.88, 1.02, al) * lerp(.34, 1, d), lerp(1.12, 1.06, al) * lerp(.58, 1, d)];
    for (const k of KS) { const m = M[k]; if (!m) continue; if (m.f && (++m.chk > 120 || m.hd !== (G.town.hold | 0))) { m.chk = 0; if (m.hd !== (G.town.hold | 0) || !m.hd && new Date().getMinutes() !== m.min) hands(m); } const g = geo(k), n = an[k]; if (Math.abs(g.x) > G.W / 2 + g.w) continue; let sy = 1, sx = 1, bob = 0, rot = 0, fl = 0; if (n) { n.t += Math.min(.05, t - (n.l ?? t)); n.l = t; const e = n.t; if (!n.hit && e > .05) { n.hit = 1; Sound.boom(.5); for (let i = 0; i < 26; i++) P(i % 3 ? 'dot' : 'flare', g.x + rnd(-g.w, g.w), g.y - rnd(0, g.h * .8), rnd(-60, 60), rnd(-160, -20), rnd(.7, 1.6), i % 3 ? rnd(4, 9) : rnd(18, 40), [2.2, 1.5, .6], { tw: 1 }); } sy = 1 - .10 * Math.exp(-e * 4) * Math.cos(e * 16); sx = 2 - sy; fl = Math.max(0, .6 - e) * 1.8; if (e > 3) delete an[k]; }
      if (k === 'sea') { bob = Math.sin(t * 1.15) * 5 * g.k; rot = Math.sin(t * .8) * .010; R.mode('sprite', m.t); R.quad(g.x + Math.sin(t * 1.3) * 3, g.y + g.h * m.up * .26 + bob, g.w * sx, g.h * .27, -rot, 0, 1, 1, 0, tint[0] * .5, tint[1] * .55, tint[2] * .95, .36, 0, 0, 0, 0); R.mode('sprite', T.fx); spr(A.glow, g.x, g.y + 6, g.w * .9, 34 * g.k, 0, [.36, .25, .16], 1, 0, 0, 1); }
      else { R.mode('sprite', T.fx); spr(A.shadow, g.x, g.y - 4, g.w * 1.05, 40 * g.k, 0, [1, 1, 1], .55); }
      const h = g.h * sy; R.mode('sprite', m.t); R.quad(g.x, g.y + g.h * (1 - m.up) - h / 2 + bob, g.w * sx, h / 2, rot, 0, 0, 1, 1, ...tint.map(c => c * (1 + fl)), 1, 0, .35, 0, 0); /* rozsvietenie násobí farbu: pripočítaná biela by ukázala okraj obrázka */ { const q = H.year?.cap('h' + k + (of(k)?.pick || 0) + (of(k)?.bent ? 'b' : ''), m.c), z = q && H.year.amt(); if (q && z > .01) { R.mode('sprite', q); R.quad(g.x, g.y + g.h * (1 - m.up) - h / 2 + bob, g.w * sx, h / 2, rot, 0, 0, 1, 1, .82, .86, 1.05, z, 0, 0, 0, 0); } } if (sc.map > .4 && !calm && Math.random() < .10 && k !== 'clk') { const top = SITES[k].top(of(k)?.bent), z = g.w * 2 / 700; P('dot', g.x + top[0] * z, g.y + top[1] * z + bob, rnd(-6, 14), rnd(-46, -28), rnd(1.4, 2.4), rnd(7, 12) * g.k, [.46, .40, .58], { grow: 1.8, a: .28, add: .5 }); }
    }
  }
  const tap = (x, y) => { const k = KS.find(k => { if (!M[k]) return; const g = geo(k); return Math.abs(x - g.x) < g.w * .8 && y < g.y + 10 && y > g.y - g.h * g.up * .92; }); if (!k) return false; H.visit(k); return true; };
  const tags = () => KS.filter(k => of(k)).map(k => ({ k, name: k === 'sea' ? of(k).label || 'The mail ship' : k === 'bak' ? 'Mabel’s bakery' : 'The clock house', at: () => { const g = geo(k); return [g.x, g.y - g.h * g.up * .98]; } }));
  return { ripe, KS, geo, due, step, go, pop, draw, tap, tags, warm, wins, of, WANT, AT };
};
