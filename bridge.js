// Most z dosiek. Trajekt nejde a niekto stojí na zlej strane: kde praskne guľka, zostane doska. Keď dosky spoja jeho mólo s dverami,
// prejde po nich domov a doska za ním vždy padne do vody. Čo zostalo inde, čaká na ďalšieho. Príliv voľné dosky posúva, pribité nechá.
// def.trip = jeden človek a niekoľko úsekov vody za sebou (tretia kapitola): kde skončil, tam v ďalšom úseku začína.
// trip.eager = nečaká na brehu: po každom ťahu dôjde po doskách tak ďaleko, ako sa dá, a tam stojí.
window.makeBridge = G => {
  const { N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, at, cx, cy, P, A, wait, tween, spr } = G, S = Sound, TW = 1200, TH = 460, NB = [[0, 1], [-1, 0], [1, 0], [0, -1]];
  let X0 = -508, X1 = 508; // móla sú pri ráme, ale vždy celé na obrazovke
  const FIG = i => [i * 200 / TW, 0, (i + 1) * 200 / TW, 230 / TH], DOOR = i => [i * 160 / TW, 231 / TH, (i + 1) * 160 / TW, 1], TILE = i => [(482 + i * 160) / TW, 232 / TH, (638 + i * 160) / TW, 388 / TH];
  const WHO = [ // kto ide domov a prečo
    ['She forgot to say goodbye. She is going back to say it.', 'She ran the last bit. Nobody runs the last bit unless.'], ['He only went out for milk. In April.', 'He still has the milk. I have questions about the milk.'], ['That cake has crossed the water twice. Nobody drops it now.', 'The cake made it. She let somebody else cut it.'],
    ['Eleven years at sea. Afraid of bridges. Look at him go.', 'He kept his eyes shut the whole way. It counts.'], ['That is a dog. It knows the way better than we do.', 'It is wagging. The whole house is wagging.'], ['It is not a real ghost. I asked. It said boo, but kindly.', 'The ghost went in and asked for soup.']];
  let br = null, img = new Image(), cv = null, ord = [], see_ = null, tapT = 0;
  const trip = () => lvl.def.trip, whoN = () => trip() ? trip().who[Math.min(br.n, trip().who.length - 1)] : ord[br.n % 6], last = () => !trip() || br.n >= lvl.need - 1, line = k => { const t = trip(), l = t?.say?.[Math.min(br.n, t.say.length - 1)]; return t ? l?.[k] : WHO[whoN()][k]; }, from = () => br.s || [br.a, 0];
  const on = () => lvl.def?.job === 'bridge' && !st.tut, D = () => on() ? br : null, told = k => G.world_.told('brg' + k), wall = (r, c) => G.shape.wall(r, c), inn = (r, c) => r >= 0 && c >= 0 && r < N && c < N && !wall(r, c), grid7 = v => [...Array(N)].map(() => Array(N).fill(v));
  const load = () => { G.loadT('walk', 'walk.webp'); if (lvl.def?.trip) G.loadT('lant', 'it_pier1.webp'); if (!img.src) img.src = 'assets/walk.webp'; };

  // ---------- cesty ----------
  function reach(r0, c0, p) { // vzdialenosť po hotových doskách
    const d = grid7(-1); if (!p[r0][c0]) return d; d[r0][c0] = 0; const q = [[r0, c0]]; for (let i = 0; i < q.length; i++) { const [r, c] = q[i]; for (const [a, b] of NB) { const y = r + a, x = c + b; if (inn(y, x) && p[y][x] && d[y][x] < 0) { d[y][x] = d[r][c] + 1; q.push([y, x]); } } } return d;
  }
  function cost(r0, c0, p) { // koľko dosiek ešte chýba po každé políčko; pri rovnosti kratšia cesta
    const d = grid7(1e9), w = (r, c) => (p[r][c] ? 0 : 100) + 1, q = [[r0, c0]]; d[r0][c0] = w(r0, c0); while (q.length) { let k = 0; for (let i = 1; i < q.length; i++) if (d[q[i][0]][q[i][1]] < d[q[k][0]][q[k][1]]) k = i; const [r, c] = q.splice(k, 1)[0]; for (const [a, b] of NB) { const y = r + a, x = c + b; if (inn(y, x) && d[r][c] + w(y, x) < d[y][x]) { d[y][x] = d[r][c] + w(y, x); q.push([y, x]); } } } return d;
  }
  function trail(p, a = from()[0], b = br.b, a1 = from()[1], b1 = N - 1) { // najlacnejšia cesta od móla (alebo odtiaľ, kde kto stojí) k dverám
    const d = cost(a, a1, p), l = [[b, b1]]; let [r, c] = l[0]; if (d[r][c] > 1e8) return []; while (r !== a || c !== a1) { let m = null; for (const [y, x] of NB.map(([u, v]) => [r + u, c + v])) if (inn(y, x) && (!m || d[y][x] < d[m[0]][m[1]])) m = [y, x]; [r, c] = m; l.unshift(m); } return l;
  }
  const lacks = (p, l) => l.filter(([r, c]) => !p[r][c]);
  function link() { // po každej zmene dosiek: čo drží na brehu, čo chýba
    const d = br, [r0, c0] = from(); d.d = reach(r0, c0, d.p); d.e = reach(d.b, N - 1, d.p); d.path = trail(d.p); d.miss = lacks(d.p, d.path); d.f = cost(r0, c0, d.p); d.t = cost(d.b, N - 1, d.p); lvl.short = d.miss.length;
  }
  function rows() { // kde stojí ďalší a kde svieti: aby chýbali tri až päť dosiek
    const f = [...Array(N).keys()], L = f.filter(r => inn(r, 0) && r > 0 && r < N - 1 + 1), Q = f.filter(r => inn(r, N - 1) && r > 0), l = []; for (const a of L) for (const b of Q) { if (Math.abs(a - b) > 2 || a === br.a && b === br.b || trip() && br.n && a !== br.b) continue; const t = trail(br.p, a, b, 0); if (t.length) l.push([a, b, lacks(br.p, t).length]); } if (!l.length) return; const good = l.filter(q => q[2] > 2 && q[2] < 7), top = Math.max(...l.map(q => q[2])); [br.a, br.b] = any(good.length ? good : l.filter(q => q[2] === top));
  }
  const shore = () => { X0 = -Math.min(3.5 * C + 50, G.W / 2 - 42); X1 = Math.min(3.5 * C + 54, G.W / 2 - 45); };
  function start() {
    shore(); br = null; see_ = null; if (!on()) return; load(); ord = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5); if (!G.world_.S?.told?.brg1) ord = [0, ...ord.filter(i => i)]; br = { p: grid7(0), v: grid7(0).map(r => r.map(() => Math.random() * 3 | 0)), y: grid7(1), g: grid7(0), n: 0, a: -1, b: -1, s: null, in: 0, door: 0, w: null }; rows(); link();
  }

  // ---------- dosky ----------
  const tok = (v, pan, f = 1) => { S.tone(196 * f, 0, .09, .16 * v, { type: 'triangle', lp: 1500, pan, wet: .12 }); S.noise(0, .04, .10 * v, 2600, 900, { pan }); };
  const drops = (x, y, n, v = 1) => { for (let i = 0; i < n; i++) P('dot', x + rnd(-50, 50), y + rnd(-30, 46), rnd(-140, 140) * v, rnd(-300, -60) * v, rnd(.35, .8), rnd(5, 12), [.8, 1.35, 1.9], { g: 760, tw: 1, add: .8 }); };
  function pop(r, c, x, y) { const d = D(); if (!d || !inn(r, c) || d.p[r][c]) return; d.p[r][c] = 1; d.y[r][c] = 0; link(); tween(.34, t => { if (br === d) d.y[r][c] = t; }, E.out).then(() => { if (br === d) tok(.7, x / 520, 1 + r * .05); }); drops(x, y, 5); }
  async function cross() { // spojené: kto čakal, ide domov
    const d = D(); if (!d || d.w || lvl.done() || !d.path.length) return false; if (d.miss.length) return trip()?.eager ? stroll() : false; const l = d.path, who = whoN(), w = d.w = { i: who, x: d.s ? cx(d.s[1]) : X0, y: cy(d.s ? d.s[0] : d.a), h: 0, s: 1, sq: 0, on: 1 }, ms = l.map(([r, c]) => at(r, c)), first = !told('1'); G.idle = 0; see_ = null;
    for (let i = 0; i < 60 && l.some(([r, c]) => d.y[r][c] < 1); i++) await wait(.02); S.special(); G.pose('wow', 2); { const t = line(0); if (t) G.say(t, 3.6 + l.length * .1); } l.forEach(([r, c], i) => wait(i * .035).then(() => { if (br !== d) return; d.g[r][c] = 1; S.bell(i, 0, .07, cx(c) / 520); const m = ms[i]; tween(.22, t => { if (m && !m.dead) m.sm = lerp(1, .34, t); }, E.out); P('flare', cx(c), cy(r), 0, 0, .5, 70, [2.4, 1.7, .7], { grow: .4 }); })); await tween(.3, t => { w.h = Math.sin(t * Math.PI) * 60; w.sq = Math.sin(t * TAU) * .10; }); await wait(.10 + l.length * .025);
    const fell = fall_(d);
    for (let i = d.s ? 1 : 0; i <= l.length; i++) { const end = i === l.length, x0 = w.x, y0 = w.y, x1 = end ? X1 : cx(l[i][1]), y1 = cy(end ? d.b : l[i][0]); if (end) tween(.2, t => { d.door = t; }); await tween(d.n || l.length > 9 ? .12 : .15, t => { w.x = lerp(x0, x1, t); w.y = lerp(y0, y1, t); w.h = Math.sin(t * Math.PI) * 44; w.sq = t < .2 ? -.12 : t > .8 ? .16 * (t - .8) * 5 : .10; w.lean = (x1 - x0) / C * .10; if (end) w.s = 1 - .45 * t; }); if (br !== d) return true; if (!end) { S.bell(i + 2, 0, .15, x1 / 520); tok(.8, x1 / 520, 1.1 + i * .04); for (let k = 0; k < 3; k++) P('dot', x1 + rnd(-20, 20), y1 + 40, rnd(-60, 60), rnd(-90, -20), .4, 7, [1.6, 1.2, .8], { g: 400 }); } if (i > 0) fell(...l[i - 1], ms[i - 1]); }
    const fin = last(), note = line(1); w.on = 0; d.s = null; d.n++; G.count('home'); G.gain(); const y = cy(d.b); S.star(Math.min(2, d.n - 1)); G.word_(trip() ? (fin ? 'HOME!' : d.n > 1 ? 'ALMOST!' : 'ACROSS!') : lvl.done() ? 'ALL HOME!' : l.length > 10 ? 'THE LONG WAY!' : 'HOME!', clamp(y, G.L.by - 2.2 * C, G.L.by + 2.2 * C), 1.1, 4); G.shock(X1, y, 12); G.light?.(X1, y, 420, [1.3, .9, .4], .7); st.lit += 3; G.addLit(X1 - 30, y, 3, .1, 0); G.addLit(X1 - 30, y, 3, .2, 3); for (let k = 0; k < 18; k++) P(k % 3 ? 'dot' : 'flare', X1 - 20, y + rnd(-30, 40), rnd(-420, -40), rnd(-340, 60), rnd(.5, 1.1), rnd(7, 20), [2.4, 1.7, .7], { g: 500, tw: 1 });
    const h = G.L.hud, q = h.w / 1560; G.orbs.push({ x: X1, y, x0: X1, y0: y, x1: h.x - h.w / 2 + 204 * q, y1: h.y + 178 * q, cxp: rnd(100, 300), cyp: y - 260, t: 0, d: .6, col: [1.6, 1.1, .45], kind: 'job', k: 1, n: 1 }); await wait(.3); { const t = first && !trip() ? 'Home! Each plank holds once. The rest stays.' : note; if (t) G.say(t, 4); } await tween(.22, t => { d.door = 1 - t; }); if (br !== d) return true;
    if (lvl.done()) { d.a = d.b = -1; d.path = d.miss = []; d.w = null; return true; } rows(); link(); d.w = null; d.in = 0; return true;
  }
  const fall_ = d => (r, c, m) => { d.p[r][c] = 0; const o = { r, c, t: 0, a: rnd(-.5, .5), v: d.v[r][c] }; falls.push(o); drops(cx(c), cy(r), 9, 1.2); S.noise(0, .18, .10, 1500, 300, { pan: cx(c) / 520, wet: .2 }); if (m && !m.dead) { m.sv += 7; tween(.3, t => { m.sm = lerp(.34, 1, t); }, E.back); } };
  async function stroll() { // netrpezlivý: dôjde po spojených doskách čo najbližšie k druhému brehu
    const d = br; if (!d.s && !d.p[d.a][0]) return false; const [r0, c0] = from(); let z = null; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.d[r][c] >= 0 && (!z || d.t[r][c] < d.t[z[0]][z[1]])) z = [r, c]; if (!z || d.s && d.t[z[0]][z[1]] >= d.t[r0][c0]) return false;
    const l = trail(d.p, r0, z[0], c0, z[1]); if (!l.length || lacks(d.p, l).length) return false; const w = d.w = { i: whoN(), x: d.s ? cx(c0) : X0, y: cy(d.s ? r0 : d.a), h: 0, s: d.s ? .86 : .8, sq: 0, on: 1 }, fell = fall_(d); G.idle = 0; see_ = null; for (let i = 0; i < 40 && l.some(([r, c]) => d.y[r][c] < 1); i++) await wait(.02);
    for (let i = d.s ? 1 : 0; i < l.length; i++) { const x0 = w.x, y0 = w.y, [r, c] = l[i]; await tween(.16, t => { w.x = lerp(x0, cx(c), t); w.y = lerp(y0, cy(r), t); w.h = Math.sin(t * Math.PI) * 34; w.s = lerp(w.s, .86, t); w.sq = t < .2 ? -.10 : t > .8 ? .14 * (t - .8) * 5 : .08; w.lean = (cx(c) - x0) / C * .08; }); if (br !== d) return true; S.bell(i + 1, 0, .11, cx(c) / 520); tok(.7, cx(c) / 520, 1.05 + i * .04); if (i > 0) fell(...l[i - 1], at(...l[i - 1])); }
    d.s = l[l.length - 1].slice(); d.w = null; d.in = 1; link(); if (!told('4') && trip().out) G.say(trip().out, 4); return false;
  }
  let falls = [];
  function drift() { // príliv: voľné dosky vo vode plávajú doprava, posledné odplávajú preč
    const d = D(); if (!d) return; let n = 0; for (let r = 3; r < N; r++) { const row = Array(N).fill(0), v = d.v[r].slice(); for (let c = N - 1; c >= 0; c--) { if (!d.p[r][c]) continue; if (d.d[r][c] >= 0 || d.e[r][c] >= 0) { row[c] = 1; continue; } let x = c + 1; while (x < N && !inn(r, x)) x++; if (x >= N || row[x]) { if (x < N) { row[c] = 1; continue; } falls.push({ r, c, t: 0, a: .3, v: d.v[r][c], go: 1 }); n++; } else { row[x] = 1; v[x] = d.v[r][c]; slide.push({ r, c: x, f: x - c, t: 0 }); n++; } } d.p[r] = row; d.v[r] = v; } if (n) link();
  }
  let slide = [];
  const value = m => { const d = D(); if (!d || d.p[m.r]?.[m.c] !== 0 || d.a < 0) return 0; const over = Math.round((d.f[m.r][m.c] + d.t[m.r][m.c] - 101 - d.f[d.b][N - 1]) / 100); return over < 1 ? 2.3 : over < 2 ? .8 : .15; };
  function see(set) { // ťah pod prstom: kde pribudnú dosky a či to už stačí
    const d = D(); see_ = null; if (!d || !set || d.a < 0) return; const p = d.p.map(r => r.slice()), l = []; for (const m of set) if (inn(m.r, m.c) && !p[m.r][m.c]) { p[m.r][m.c] = 1; l.push([m.r, m.c]); } if (!l.length) return; const t = trail(p); see_ = { l, all: t.length && !lacks(p, t).length ? t : null };
  }
  const keep = () => D() ? { p: br.p.map(r => r.slice()), v: br.v.map(r => r.slice()), n: br.n, a: br.a, b: br.b, s: br.s?.slice() } : null, back = q => { const d = D(); if (!q || !d) return; Object.assign(d, { p: q.p.map(r => r.slice()), v: q.v.map(r => r.slice()), n: q.n, a: q.a, b: q.b, s: q.s ? q.s.slice() : null, w: null, door: 0, in: 0 }); d.y = grid7(1); falls = []; slide = []; link(); };

  // ---------- hráč ----------
  function hello() { const d = D(); if (!d) return; if (trip()) { if (!trip().hello || d.hi) return; d.hi = 1; G.say(trip().hello, 5.6); G.pose('advise', 3.4); return true; } if (told('2')) return; G.say('Every pop leaves a plank. Build a way to the open door.', 5.6); G.pose('advise', 3.4); return true; }
  const spot = () => br.s ? [cx(br.s[1]), cy(br.s[0])] : [X0, cy(br.a)];
  function tap(p) {
    const d = D(); if (!d || d.w || d.a < 0 || st.busy) return false; const [x, y] = spot(); if (!d.s && Math.abs(p.x - x) < 64 && Math.abs(p.y - y) < 72) { d.hop = 1; const i = whoN(), n = d.miss.length; S.bell(4 + i, 0, .16, x / 640); S.bell(6 + i, .09, .12, x / 640); G.say(trip() ? n === 1 ? 'One plank is missing. Exactly one.' : any([line(0), `${n} planks are missing. I counted.`].filter(Boolean)) : n === 1 ? 'One plank. ONE.' : any([WHO[i][0], `${n} planks to go. I counted. Truly.`]), 3.4); return true; }
    if (Math.abs(p.x - X1) < 60 && Math.abs(p.y - cy(d.b)) < 72) { S.clink(.8, .8); d.knock = 1; G.say(last() ? any(['Somebody left the light on. On purpose.', 'That is the door. It is not locked. It never was.']) : 'A lantern on a pole. Somebody lights it every night. It is me.', 3.4); return true; } return false;
  }
  const short = () => D()?.miss?.length || 0;

  // ---------- obraz ----------
  function tick(dt) {
    const d = D(); if (!d) return; d.in = Math.min(1, d.in + dt * 2.4); d.hop = Math.max(0, (d.hop || 0) - dt * 2.6); d.knock = Math.max(0, (d.knock || 0) - dt * 3); for (const l of [falls, slide]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt / .55) > 1) l.splice(i, 1);
    if (!d.w) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = d.d[r][c], up = k >= 0 && d.y[r][c] >= 1 && (k === 0 || NB.some(([a, b]) => d.d[r + a]?.[c + b] === k - 1 && d.g[r + a][c + b] > .5)), g = d.g[r][c]; d.g[r][c] = up ? Math.min(1, g + dt * 9) : Math.max(0, g - dt * 5); if (g <= .5 && d.g[r][c] > .5 && !st.over && sc.board > .9) S.bell(Math.min(k, 11), 0, .055, cx(c) / 520); }
    if (d.s) { const m = at(...d.s); for (const o of G.marbles) if (o.sm !== undefined && o !== m && !d.w && o.sm < 1) o.sm = Math.min(1, o.sm + dt * 5); if (m && !d.w) m.sm = lerp(m.sm ?? 1, .40, 1 - Math.exp(-dt * 12)); d.was = 1; } else if (d.was && !d.w) { let n = 0; for (const o of G.marbles) if (o.sm < 1) { o.sm = Math.min(1, o.sm + dt * 5); n++; } if (!n) d.was = 0; }
    if (sc.board > .95 && !st.busy && !st.over && !d.w && (tapT -= dt) < 0) { tapT = d.miss.length < 2 ? rnd(.7, 1) : rnd(2.4, 4); d.hop = d.miss.length < 3 ? 1 : .6; }
  }
  function frame() { cv = document.createElement('canvas'); cv.width = cv.height = 272; const g = cv.getContext('2d'); g.lineCap = 'round'; for (const [w, s, b] of [[26, 'rgba(24,8,70,.55)', 0], [13, '#ffdf8e', 14]]) { g.lineWidth = w; g.strokeStyle = s; g.shadowColor = '#ffae3c'; g.shadowBlur = b; g.setLineDash([34, 30.4]); g.beginPath(); g.roundRect(24, 24, 224, 224, 58); g.stroke(); } return G.R.texture(cv, { mip: true }); }
  function draw() { // pod guľkami: dosky, svetielka na spojených
    const d = D(); if (!d || !G.T.walk || sc.board < .001) return; shore(); const R = G.R, t = G.time, H = C / 2 - 1; R.mode('sprite', G.T.walk);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (!d.p[r][c]) continue; const y = d.y[r][c], g = d.g[r][c], z = lerp(1.55, 1, y), q = slide.find(o => o.r === r && o.c === c), x = cx(c) - (q ? q.f * C * (1 - E.io(q.t)) : 0), tied = g > .02 || d.e[r][c] >= 0, bob = tied ? 0 : Math.sin(t * 1.9 + r * 2 + c) * 2.4, a = tied ? 0 : Math.sin(t * 1.3 + c * 1.7 + r) * .035, h = H * (tied ? 1 : .93); R.quad(x + 4, cy(r) + bob + 9, h * z, h * z, a, ...TILE(d.v[r][c]), 0, 0, .04, .55 * y); R.quad(x, cy(r) + bob, h * z, h * z, a + (1 - y) * .5, ...TILE(d.v[r][c]), lerp(.50, 1.22, g), lerp(.46, 1.06, g), lerp(.66, .92, g), y, 0, .5); }
    for (const o of falls) { const z = 1 - .5 * o.t; R.quad(cx(o.c) + (o.go ? 90 * o.t : 0), cy(o.r) + 26 * o.t, H * z, H * z, o.a * o.t, ...TILE(o.v), .9 - .5 * o.t, .8 - .4 * o.t, .8, (1 - o.t) ** 1.4); }
    R.mode('sprite', G.T.fx); const B = new Map(), put = (y, x, g) => { const k = y * 8 + x; B.set(k, Math.max(B.get(k) || 0, g)); }; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (d.g[r][c] > .02) { const g = d.g[r][c]; spr(A.glow, cx(c), cy(r), C * .8, C * .8, 0, [.34 * g, .20 * g, .06 * g], 1, 0, 0, 1); put(r, c, g); put(r, c + 1, g); put(r + 1, c, g); put(r + 1, c + 1, g); }
    d.B = B;
  }
  function bulbs() { const d = br, t = G.time, H = 3.5 * C; for (const [k, g] of d.B || []) { const x = clamp((k % 8) * C - H, -H + 14, H - 14), y = G.L.by + clamp((k >> 3) * C - H, -H + 14, H - 14), f = g * (.8 + .2 * Math.sin(t * 4 + k * 1.9)); spr(A.glow, x, y, 40, 40, 0, [1.0 * f, .58 * f, .16 * f], 1, 0, 0, 1); spr(A.dot, x, y, 11 * g, 11 * g, 0, [2.6, 1.9, .95], 1, 0, 0, 1); } }
  function person(i, x, y, s, a = 1, sq = 0, lean = 0, fl = 0) { const q = G.R, y1 = y - 66 * s * (1 + sq) + 58 * s, w = 60 * s * (1 - sq * .7), h = 69 * s * (1 + sq), o = 3.4; q.mode('sprite', G.T.walk); for (let k = 0; k < 8; k++) q.quad(x + Math.cos(k * TAU / 8) * o, y1 + Math.sin(k * TAU / 8) * o, w, h, lean, ...FIG(i), .07, .02, .20, a * .8, 0, 0); q.quad(x, y1, w, h, lean, ...FIG(i), 1.12, 1.08, 1.08, a, fl, .5); }
  function drawTop() { // nad guľkami: kto čaká, dvere, čiarkované chýbajúce dosky
    const d = D(); if (!d || !G.T.walk || sc.board < .9 || d.a < 0 && !d.w) return; const R = G.R, t = G.time, p = .5 + .5 * Math.sin(t * 3.4), all = see_?.all; R.mode('sprite', G.T.fx); bulbs();
    G.T.brf ||= frame(); if (!d.w && !st.over) { const l = see_ ? see_.l : d.miss.length < 4 || d.n < 1 ? d.miss : []; R.mode('sprite', G.T.brf); for (const [r, c] of l) R.quad(cx(c), cy(r), C * .5 * (1 + .03 * p), C * .5 * (1 + .03 * p), 0, 0, 0, 1, 1, 1.1, 1.05, 1, see_ ? 1 : (st.busy ? .12 : .30 + .42 * p) * d.in); }
    if (all) { R.mode('sprite', G.T.fx); all.forEach(([r, c], i) => { const f = .55 + .45 * Math.sin(t * 10 - i * .9); spr(A.glow, cx(c), cy(r), C * .7, C * .7, 0, [.8 * f, .5 * f, .14 * f], 1, 0, 0, 1); }); }
    const k = E.out(d.in), y1 = cy(d.b), o = Math.max(d.door, all ? 1 : 0), kn = Math.sin(d.knock * 26) * d.knock * 4; R.mode('sprite', G.T.fx); spr(A.glow, X1 - 6, y1, 120 + 50 * o, 130 + 50 * o, 0, [(.95 + o) * k, (.56 + .1 * p + o * .6) * k, .18 * k], 1, 0, 0, 1); spr(A.shadow, X1, y1 + 58, 62, 16, 0, [1, 1, 1], .6 * k); if (last()) { R.mode('sprite', G.T.walk); R.quad(X1 + kn + 60 * (1 - k), y1 - 4, 46 * (1 + .08 * o), 66 * (1 + .08 * o), 0, ...DOOR(trip()?.door ?? d.n % 3), 1.1, 1.08, 1.08, k, .25 * o, .5); } else { if (G.T.lant) { R.mode('sprite', G.T.lant); R.quad(X1 + kn + 60 * (1 - k), y1 - 2, 62 * (1 + .08 * o), 62 * (1 + .08 * o), Math.sin(t * 1.7) * .05, 0, 0, 1, 1, 1.15, 1.1, 1.05, k, .25 * o, .5); } }
    const w = d.w; if (w) { if (!w.on) return; R.mode('sprite', G.T.fx); spr(A.shadow, w.x, w.y + 56, 54, 15, 0, [1, 1, 1], .7); spr(A.glow, w.x, w.y, 150, 150, 0, [.45, .28, .10], 1, 0, 0, 1); person(w.i, w.x, w.y - w.h, 1.16 * w.s, 1, w.sq, w.lean || 0); return; }
    const [x0, y0] = spot(), on = d.s, h = all ? Math.abs(Math.sin(t * 9)) * 26 : Math.sin(clamp(d.hop) * Math.PI) * 20, i = whoN(); R.mode('sprite', G.T.fx); spr(A.glow, x0 + (on ? 0 : 10), y0, 120, 120, 0, [.9 * k, (.5 + .15 * p) * k, .2 * k], on ? .6 : 1, 0, 0, 1); spr(A.shadow, x0, y0 + 56, 50, 14, 0, [1, 1, 1], .65 * k); person(i, x0 - (on ? 0 : 70 * (1 - k)), y0 - h - (on ? 8 : 0), on ? .92 : .80, k, Math.sin(t * 2.2) * .02 + (h > 2 ? .05 : 0), 0);
  }
  return { on, load, img, start, pop, cross, drift, value, see, clear: () => { see_ = null; }, hello, tap, keep, back, tick, draw, drawTop, short, person, get d() { return br; } };
};
