'use strict';
// Prázdna stolička: jeden večer po trinástej výhre Fibs nie je na svojom mieste. Na lavici je len jej poskladaný šál s okuliarmi navrchu.
// Nikto to nevysvetľuje. Spod šálu vykĺzne lístok, zo šálu vypadnú guľôčky, ktoré si požičala z rohov rámu, a ulicou prejde niečí lampášik.
// Vráti sa, keď ostávajú tri ťahy (alebo pri výhre). Nemení ťahy, úlohu ani dosku. Uložené v S.told.chair = 1, keď sa vrátila.
window.makeChair = G => {
  const { A, P, E, L, C, TAU, rnd, clamp, lerp, st, sc, lvl, spr, wait, tween, pose, fox } = G, R = G.R, W = [1, 1, 1], S = () => G.world?.S, pan = x => clamp(x / 540, -1, 1);
  const NOTE = ['BAK BEFOR THE END.', 'DO NOT LOOK IN', 'THE SCARF.'];
  let on = 0, t = 0, al = 0, dx = 0, half = 0, slip = null, lamp = null, sq = 0, lift = 0, out = null, shook = 0, busy = 0, ended = 0, def0 = null, humT = 0, take = 0;
  let HW = 142, HH = 123; const base = () => L.B - 116 + L.bench, at = () => { HW = 142 * Math.max(1, L.fs); HH = HW * 492 / 566; return [L.fx + 4, base() - .366 * HH]; };

  // kedy: raz, prvý obyčajný level po trinástej výhre, nikdy hneď po prehre a nikdy tam, kde má Fibs v úlohe vlastnú rolu
  const fit = (d, o) => { const s = S(); return !!s && !st.tut && !G.fresh && (s.n || 0) >= 13 && !!s.name && !s.told?.chair && !s.fail && !o.retry && !o.from && (d.lane || d.id === 'night') && !d.rush && !d.calm && !d.fib && !d.dark && !d.slide && d.odd === undefined && d.mg === undefined && d.moves >= 8 && !['theory', 'seek', 'dig', 'table', 'ship'].includes(d.job) && !G.world_?.far?.cast && !G.world_?.table?.seat; };
  function off() { if (!on && !busy && !out) return; on = busy = 0; dx = al = 0; slip = lamp = out = null; Sound.quiet(1, .8); }
  function reset(d, o = {}) { off(); ended = 0; if (!S() || !fit(d, o)) return; on = 1; def0 = d; t = 0; al = 0; dx = 0; sq = lift = take = shook = half = 0; slip = { k: 0, open: 0, big: 0, seen: 0 }; humT = 5; G.$('say').classList.remove('on'); G.frame.want = G.frame.fix = G.pal.want = 0; G.loadT('seatscarf', 'seatscarf.webp').then(() => { if (on) recolor(); }); note(); Sound.quiet(.34, 2.4); }

  // šál má takú farbu, akú mu hráč vybral v skrini
  function recolor() {
    const k = G.world_.look?.scarf || 0; if (!k || G.T.seatscarf.k === k) return; const im = new Image(); im.src = 'assets/seatscarf.webp'; im.decode().then(() => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, mix = (p, q, f) => p.map((v, i) => lerp(v, q[i], clamp(f))), ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, fr = v => v - Math.floor(v), lin = v => (v / 255) ** 2.2;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (!a[i + 3]) continue; const r = lin(a[i]), gg = lin(a[i + 1]), b = lin(a[i + 2]), m = clamp((Math.min(gg, b) - r * 1.55 - .004) * 14) * (Math.hypot(x - 155, y - 71) < 67 || Math.hypot(x - 288, y - 74) < 67 ? 0 : 1); /* sklíčka okuliarov ostanú modré */ if (m <= 0) continue; const l = (r * .15 + gg * .5 + b * .35) / .27, u = x / c.width * 1.15 + y / c.height * .1; let q;
        if (k < 2) q = mix([.72, .03, .06], [.95, .8, .62], ss(.62, .70, Math.abs(fr(u * 9) * 2 - 1))); else if (k < 3) q = mix([.86, .8, .68], fr(u * 4.5) > .5 ? [.05, .12, .55] : [.8, .06, .08], 1 - ss(-.02, .02, Math.abs(fr(u * 9) - .5) - .24)); else if (k < 4) q = mix([.02, .045, .30], [.9, .88, .84], 1 - ss(.24, .30, Math.abs(fr(u * 11) - .5))); else if (k < 5) q = [1.05, .56, .06]; else { const z = k < 6 ? 46 : 34, gy = y / z, iy = Math.floor(gy), gx = x / z + (iy & 1) * .5, ix = Math.floor(gx), e = Math.hypot(gx - ix - .5, gy - iy - .5), n = fr(Math.sin(ix * 12.99 + iy * 78.23) * 437.5); q = k < 6 ? mix([.92, .86, .80], n < .33 ? [1, .25, .35] : n < .66 ? [1, .72, .10] : [.15, .75, .95], 1 - ss(.26, .33, e)) : mix([.075, .045, .26], [1.6, 1.4, 1], n > .62 ? 1 - ss(.07, .17, e) : 0); }
        [r, gg, b].forEach((v, j) => { a[i + j] = 255 * Math.pow(clamp(lerp(v, q[j] * l, m)), 1 / 2.2); }); }
      g.putImageData(d, 0, 0); const n = R.texture(c, { mip: true }); n.k = k; const old = G.T.seatscarf; G.T.seatscarf = n; if (old) R.gl.deleteTexture(old);
    }).catch(e => console.error(e));
  }
  // lístok: kúsok kartónu z jej visačiek, písaný jej voskovkou
  let paper = null; function note() {
    if (paper) return; const w = 560, h = 330, c = document.createElement('canvas'), g = c.getContext('2d'), r = G.lcg(7); c.width = w; c.height = h; g.beginPath(); const edge = []; for (let i = 0; i <= 28; i++) edge.push([20 + i / 28 * 520, 18 + r() * 5]); for (let i = 0; i <= 16; i++) edge.push([538 + r() * 5, 20 + i / 16 * 286]); for (let i = 0; i <= 40; i++) edge.push([540 - i / 40 * 520, 302 + r() * 13]); for (let i = 0; i <= 16; i++) edge.push([18 + r() * 5, 306 - i / 16 * 286]); edge.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#fff6df'); q.addColorStop(.55, '#f8e6c2'); q.addColorStop(1, '#ecd2a4'); g.fillStyle = q; g.fill(); g.save(); g.clip(); for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(150,105,50,.07)' : 'rgba(255,255,255,.16)'; g.fillRect(r() * w, r() * h, 2 + r() * 9, 1.4); } const f = g.createLinearGradient(0, 150, 0, 178); f.addColorStop(0, 'rgba(120,80,30,0)'); f.addColorStop(.46, 'rgba(120,80,30,.20)'); f.addColorStop(.54, 'rgba(255,255,255,.55)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 150, w, 28); g.restore();
    const B = G.world_.badge, col = '#7a2fa0'; NOTE.forEach((s, i) => B.ink(g, B.mid(s, 46, 50 + i * 66, 46, col, 8, { left: 1, max: 470 }))); B.ink(g, B.mid('F.', 500, 236, 54, '#c81f38', 9.5)); paper = R.texture(c, { mip: true });
  }

  // ---------- šál ----------
  function shake() { // zo šálu vypadne, čo si z rohov rámu požičala; po jednej
    sq = 1; Feel.buzz(9); const [x, y] = at(), p = pan(x); Sound.noise(0, .16, .15, 1500, 600, { pan: p }); if (out || G.frame.roll) return; const d = S().fc, l = d ? [0, 1, 2, 3].filter(i => d.c[i] > 0 && d.c[i] < 9) : [];
    if (l.length) { shook = 1; drop(l[0]); } else if (!shook) { shook = 1; drop(-1); } else Sound.tone(300, 0, .10, .13, { to: 210, type: 'triangle', pan: p });
  }
  function drop(i) { // i = roh, kam guľôčka patrí; −1 = oranžový gombík, ktorý na lavici ostane
    const [x, y] = at(), y1 = i < 0 ? y - 86 : base() - 44, o = out = { i, x: x + 60, y: y1 - 70, s: 18, a: 0, x0: x + (i < 0 ? 20 : 60), y1, k: i < 0 ? 1 : 5 + i, t: 0, n: 0, al: 1 }, x1 = x + (i < 0 ? 96 : G.WIDE ? 200 : 166); lift = 1; /* gombík ostane ležať na šále, guľôčka sa skotúľa na lavicu */
    tween(.62, u => { o.x = lerp(o.x0, x1, u); o.a = u * 7; o.s = lerp(16, i < 0 ? 24 : 29, clamp(u * 3)); const h = u < .34 ? 1 - (u / .34) ** 2 : u < .66 ? Math.sin((u - .34) / .32 * Math.PI) * .30 : Math.sin((u - .66) / .34 * Math.PI) * .10; o.y = o.y1 - h * 70; const n = u < .34 ? 0 : u < .66 ? 1 : 2; if (n > o.n) { o.n = n; Sound.clink(.6 / n, pan(o.x)); } }).then(async () => {
      if (out !== o) return; if (i < 0) { o.rest = 1; Sound.tock(); return; } await wait(.28); if (out !== o) return; const [tx, ty] = G.frame.spot(i), ax = o.x, ay = o.y; Sound.bell(4 + take++ * 2, 0, .10, pan(ax));
      await tween(.66, u => { o.x = lerp(ax, tx, u); o.y = lerp(ay, ty, u) - Math.sin(u * Math.PI) * 170; o.s = lerp(29, 21, u); o.a += .2; if (Math.random() < .4) P('dot', o.x, o.y, rnd(-30, 30), rnd(-20, 50), .5, rnd(3, 6), [2.2, 1.7, .8], { tw: 1 }); }, E.io); if (out !== o) return; out = null; G.frame.home(i);
    });
  }
  // ---------- lístok ----------
  function read(v) { if (!slip || slip.want === v) return; slip.want = v; if (v) { slip.seen = 1; Sound.noise(0, .12, .10, 2600, 4800); } else Sound.noise(0, .10, .07, 4200, 2400); tween(.34, u => { if (slip) slip.big = v ? u : 1 - u; }, v ? E.back : E.io); if (v) { const n = slip.no = (slip.no || 0) + 1; wait(5.5).then(() => { if (slip?.want && slip.no === n) read(0); }); } }

  // ---------- vráti sa ----------
  async function back(won) {
    if (!on || busy) return; busy = 1; const d = def0; S().told ||= {}; S().told.chair = 1; G.world_.keepSave(); if (slip?.want) read(0); if (lamp) lamp.quick = 1; Sound.quiet(1, 1.2); Sound.noise(0, .30, .16, 500, 1900, { pan: -.7 }); dx = -520 * L.fs; al = 1; on = 2; pose('wow', 3.4); fox.sv += 5; if (out?.rest) out = null;
    await tween(.46, u => { dx = lerp(-520 * L.fs, 0, u); al = 1 - clamp((u - .35) / .4); }, E.back); if (def0 !== d || !busy) return; on = 0; al = 0; Sound.land(.6, -.5); fox.hv = -240; for (let i = 0; i < 8; i++) P('dot', L.fx + rnd(-90, 90), base() - 20, rnd(-160, 160), rnd(-120, -10), rnd(.3, .6), rnd(4, 9), [.5, .4, .7], { g: 300 }); busy = 0; ended = 1;
    await wait(won ? .1 : .5); if (st.over && !won) return; G.say('I was here the whole time. Ask the chair.', 4); if (won) { wait(7.5).then(() => { if (lvl.def === d || st.over) G.soon('Do not tell me how it went. I know. I was here.', 4.4); }); return; } if (shook) wait(5.2).then(() => { if (lvl.def === d && !st.over) { pose('scarf', 2.4); G.soon('My scarf is lighter. Unrelated.', 3.4); } });
  }
  const turn = () => { if (on === 1 && st.moves <= 3) back(0); }; // po každom ťahu, aj po hode guľou
  // na začiatku úlohy ju namiesto Fibs povie niekto z mesta
  function tip(s) { if (s !== lvl.def.tip) return; const F = G.world_.F, id = ['mabel', 'barn', 'moss', 'wren'].find(q => F.met(q) && !s.includes({ mabel: 'Mabel', barn: 'Barnaby', moss: 'Moss', wren: 'Wren' }[q])); if (id) wait(.7).then(() => { if (on === 1) F.bubble(id, s, 0, L.by - 3.5 * C - 40); }); }

  // ---------- dotyk a čas ----------
  function tap(p) {
    if (slip?.want) { read(0); return true; } if (on !== 1) return false; const [x, y] = at();
    if (slip.k > .9) { const [a, b] = small(); if (Math.abs(p.x - a) < 74 && Math.abs(p.y - b) < 48) { read(1); return true; } }
    if (Math.abs(p.x - x) < HW + 14 && p.y > y - HH - 24 && p.y < y + HH) { shake(); return true; }
    return Math.abs(p.x - L.fx) < 190 * L.fs && p.y > L.fy - 200 * L.fs; // prázdne miesto nič nerobí
  }
  function tick(dt) {
    if (!on) return; if (sc.map > .5 || lvl.def !== def0) return off(); sq = Math.max(0, sq - dt * 2.8); lift = Math.max(0, lift - dt * 1.8); if (on === 1) al = Math.min(1, al + dt * 2.6); if (sc.board < .95) return; t += dt;
    if (slip && !slip.k0 && st.played >= 2 && !st.busy) { slip.k0 = 1; Sound.noise(0, .22, .09, 2200, 4200, { pan: -.5 }); tween(.7, u => { if (slip) slip.k = u; }, E.out); }
    if (!half && st.played >= 3 && !st.busy) { half = 1; lamp = { t: 0, a: 0, x: G.WIDE ? G.W / 2 - 40 : 500, step: 0 }; }
    if (lamp) walk(dt); if (on === 1 && (humT -= dt) < 0) { humT = rnd(15, 21); [[523, 0], [587, .55], [698, 1.1], [659, 1.9], [523, 2.6]].forEach(([f, q]) => Sound.tone(f, q, .62, .022, { type: 'sine', att: .16, wet: .8 })); } /* tichučké pohmkávanie: nevedno čie */
  }
  // niekto ide poza dosku s lampášom sprava doľava, zastane pri dverách, dvere sa otvoria a zavrú
  const DOOR = () => G.WIDE ? 640 : -250;
  function walk(dt) {
    const o = lamp; o.t += dt; const x1 = DOOR(), V = G.WIDE ? 58 : 128, go = o.x > x1; if (go) { o.a = Math.min(1, o.a + dt * 1.4); o.x = Math.max(x1, o.x - V * dt * (o.quick ? 2.4 : 1)); o.w = (o.w || 0) + dt * 6.2; if (o.x <= x1) o.s = o.t; return; }
    const u = o.t - o.s; if (u > .5 && o.step < 1) { o.step = 1; Sound.tone(420, 0, .05, .05, { to: 300, type: 'triangle', pan: pan(x1), wet: .4 }); Sound.tone(420, .20, .05, .05, { to: 300, type: 'triangle', pan: pan(x1), wet: .4 }); } o.d = u < 1.4 ? 0 : clamp((u - 1.4) / .5) * clamp((4.0 - u) / .6); if (u > 2.6) o.a = Math.max(0, o.a - dt * 1.6); if (u > 4.8) lamp = null;
  }

  // ---------- kreslenie ----------
  function far() { // pred doskou: svetielko za jej horným okrajom
    const o = lamp; if (!o) return; const y = (G.WIDE ? L.wy - 40 : L.by - (lvl.def.job === 'song' ? 690 : 566)) + Math.sin((o.w || 0) * 2) * 3, x = o.x + Math.sin(o.w || 0) * 5, f = .92 + .08 * Math.sin(G.time * 13); R.mode('sprite', G.T.fx); if (o.d > 0) spr(A.glow, x - 34, y - 8, 150, 190, 0, [1.3 * o.d, .74 * o.d, .28 * o.d], 1, 0, 0, 1); spr(A.glow, x, y, 118 * f, 118 * f, 0, [.85 * o.a, .48 * o.a, .17 * o.a], 1, 0, 0, 1); spr(A.glow, x, y, 40, 40, 0, [1.7 * o.a, 1.1 * o.a, .45 * o.a], 1, 0, 0, 1); spr(A.dot, x, y, 11, 15, 0, [2.6, 1.9, .9], o.a);
  }
  const small = () => { const [x] = at(), k = slip?.k || 0; return [x + 62 + 110 * k, base() - 92 + 26 * k]; };
  function draw() { // na stole: lístok, šál s okuliarmi, čo z neho vypadlo
    if ((on || out?.rest) && al > .01 && G.T.seatscarf) {
      const [x, y] = at(), z = 1 + .035 * Math.sin(sq * 17) * sq, w = HW * (2 - z), h = HH * z; R.mode('sprite', G.T.fx); spr(A.shadow, x, base() + 8, HW * 1.12, 24, 0, W, .75 * al); if (slip && paper && slip.k > .01 && !slip.big) paperAt(...small(), 68, .04 + .12 * slip.k, al * clamp(slip.k * 3)); R.mode('sprite', G.T.seatscarf); spr(G.U1, x, y + (HH - h) * .4 - 6 * lift, w, h, Math.sin(sq * 21) * sq * .02, [G.FG?.[0] ?? 1, G.FG?.[1] ?? 1, G.FG?.[2] ?? 1], al, 0, 0, 0);
    }
    const o = out; if (o && G.T.corner) { if (o.i >= 0 && o.y > base() - 130) { R.mode('sprite', G.T.fx); spr(A.shadow, o.x + 3, o.y1 + o.s * .8, o.s * 1.05, 8, 0, W, .6); } R.mode('sprite', G.T.corner); const k = o.k; spr([k / 9 + .002, .01, (k + 1) / 9 - .002, .99], o.x, o.y, o.s, o.s, o.a, W, 1, 0, 0, 0); }
    if (slip?.big > 0 && paper) { const [a, b] = small(), u = slip.big, wide = G.WIDE; paperAt(lerp(a, wide ? L.fx : -216, u), lerp(b, L.fy - (wide ? 250 : 176), u), lerp(68, 262, u), lerp(.16, -.035, u), 1); }
  }
  function paperAt(x, y, w, rot, a) { const h = w * 330 / 560; R.mode('sprite', G.T.fx); spr(A.shadow, x + 5, y + h * .22, w * 1.12, h * 1.18, rot, W, .5 * a); R.mode('sprite', paper); spr(G.U1, x, y, w, h, rot, [1, 1, 1], a, 0, 0, 0); }
  return { reset, turn, tip, tap, tick, far, draw, back, shake, read, off, fit, get on() { return on; }, get fade() { return al; }, get away() { return on === 1; }, get dx() { return dx; }, get slip() { return slip; }, get lamp() { return lamp; }, get out() { return out; }, get ended() { return ended; }, small, at };
};
