'use strict';
// Obloha nad mestom: hviezdy zhasli s porušenými sľubmi. Za svetlo sa dajú vrátiť, ťahom z jednej na druhú vznikne vlastné súhvezdie.
// Každý v ňom vidí niečo iné, meno mu dá hráč. Výška hviezdy je tón, takže každé súhvezdie má svoju melódiu. Raz za noc sa z neho jedna hviezda uvoľní a padne na ďalšiu dosku.
window.makeSky = (G, H) => {
  const { $, sc, spr, A, P, hot, clamp, lerp, E, rnd, any, wait, tween, say, pose, st } = G, { B, F, m } = H, { h, btn, img, panel } = B.ui, COST = 8, MIN = 3, MAX = 12, NS = 30;
  const S = () => H.S, k = () => S().sky ||= { c: [], w: [] }, day = () => H.dare.day(), open_ = () => !!(S().ch || B.stage('observatory') > 0);
  let view = 0, slide = 0, drag = null, hold = 0, el = null, busy = 0, flash = [], glow = null, near = -1, told = 0, poor = 0, names = [];

  // ---------- miesta po hviezdach: rovnaké pre všetkých, aby sa dalo porovnávať ----------
  const F_ = {}, field = s => F_[s] ||= (() => { const r = G.lcg(9001 + s * 577), l = []; for (let i = 0; i < 6; i++) r(); while (l.length < NS) { let b = null, bd = -1; for (let j = 0; j < 14; j++) { const q = [r(), r()], d = l.length ? Math.min(...l.map(o => Math.hypot(o[0] - q[0], (o[1] - q[1]) * .95))) : 1; if (d > bd) { bd = d; b = q; } } l.push(b); } return l; })();
  const FOXY = field(0).map((q, i) => [Math.hypot(q[0] - .84, q[1] - .2), i]).sort((a, b) => a[0] - b[0])[0][1]; // túto tam dal niekto pred tebou
  const box = () => { const w = Math.min(G.W - 150, 1080), y0 = (G.L.st + (G.WIDE ? 66 : 112)) / G.S + 24, y1 = G.L.skyB; return [-w / 2, y0, w, y1 - y0]; };
  const at = (s, i) => { const [x, y, w, hh] = box(), q = field(s)[i]; return [x + q[0] * w + (s - view + slide) * G.W, y + q[1] * hh - (1 - sc.sky) * G.L.sky]; };
  const own = (s, i) => k().c.find(c => c.s === s && c.p.includes(i)), left = s => NS - k().c.filter(c => c.s === s).reduce((n, c) => n + c.p.length, 0), pages = () => { let n = 0; while (left(n) < 9 && n < 40) n++; return n + 1; };
  const kind = n => n > 8 ? 2 : n > 5 ? 1 : 0, GIFT = ['A comet', 'A sun', 'Half a ball'], tone = i => Math.round((1 - field(view)[i][1]) * 13) - 1;

  // ---------- čo to je? každý vidí niečo iné ----------
  const WHO = ['mabel', 'wren', 'barn', 'moss', 'otto', 'juno', 'fibs'], SEE = {
    few: ['A crumb', 'A bug', 'A key', 'A hook', 'One note', 'A full stop', 'A tiny lie'],
    ring: ['A bun', 'A cookie', 'A clock, no hands', 'A porthole', 'A drum', 'A stamp', 'My good side'],
    shape: ['An oven mitt', 'A kite', 'A broken window', 'A sail', 'A triangle', 'An envelope', 'A trap'],
    tall: ['A tall cake', 'A giraffe', 'Half past ten', 'A mast', 'A flute', 'Too many stairs', 'A ladder'],
    zig: ['A crust', 'A dragon', 'A bad year', 'Big waves', 'A melody', 'My route', 'An excuse'],
    wide: ['A rolling pin', 'A snake', 'A long minute', 'A fish', 'A violin bow', 'A road', 'My tail'],
    many: ['Sunday breakfast', 'A castle', 'Clockwork', 'A whale', 'An orchestra', 'A map', 'The truth, sort of']
  };
  function look(p, z) {
    const l = p.map(i => field(view)[i]), xs = l.map(q => q[0]), ys = l.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys); if (p.length > 8) return 'many'; if (z) { let a = 0, per = 0; l.forEach((q, i) => { const n = l[(i + 1) % l.length]; a += q[0] * n[1] - n[0] * q[1]; per += Math.hypot(n[0] - q[0], n[1] - q[1]); }); return p.length > 4 && Math.abs(a) / 2 / per ** 2 > .045 ? 'ring' : 'shape'; } if (p.length < 4) return 'few';
    let t = 0, was = 0; for (let i = 2; i < l.length; i++) { const c = Math.sign((l[i - 1][0] - l[i - 2][0]) * (l[i][1] - l[i - 1][1]) - (l[i - 1][1] - l[i - 2][1]) * (l[i][0] - l[i - 1][0])); if (was && c !== was) t++; was = c; } return t > 1 ? 'zig' : hh > w * 1.25 ? 'tall' : 'wide';
  }
  const sees = (id, c) => SEE[c][WHO.indexOf(id)], low = t => /^(My|One|Half|Too|Sunday|Clock|Big)/.test(t) ? t : t[0].toLowerCase() + t.slice(1);

  // ---------- pohľad hore a späť ----------
  function ui() {
    if (el) return; el = h('div', ''); el.id = 'skyui'; const b = btn('sback', () => leave(), ''); b.setAttribute('aria-label', 'Back to town'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5.500 9.500 12 16l6.500-6.500"/></svg>'; const n = h('div', 'nx'), t = h('div', 'nm_'); n.id = 'skn'; t.id = 'skl'; el.append(b, t, n); $('map').append(el);
  }
  async function open(s) {
    if (!m.on || m.sheet || busy || !open_()) return; busy = 1; ui(); G.L.sky || G.layout(); document.querySelectorAll('.mini').forEach(e => e.remove()); view = s ?? (k().w.length ? k().v || 0 : pages() - 1); slide = 0; m.sheet = 3; m.v = 0; drag = null; $('map').classList.add('high'); $('say').classList.remove('on'); fox(); card(); Sound.rise(); pose('l_r', 1.4); H.to('sky', 1, 1.25, E.io); await wait(1.0); busy = 0; if (!open.on()) return; const o = S(); if (!o.told?.sky) { (o.told ||= {}).sky = 1; H.save(); pose('sad', 5); say('Every broken promise, one goes out. Barnaby counts them.', 4.2); await wait(4.4); if (open.on() && !k().w.length) { pose('advise', 4); say('Put some back. Draw from one to the next.', 5); } }
  }
  open.on = () => m.sheet === 3 && $('map').classList.contains('high');
  async function leave() { if (busy) return; busy = 1; drag = null; Sound.clink(.6); $('say').classList.remove('on'); $('map').classList.remove('high'); m.sheet = 0; H.to('sky', 0, .95, E.io); await wait(.75); busy = 0; if (m.on) H.nx.pins(); }
  const fox = () => { G.fox.until = 0; };
  function card() {
    const w = k().w, n = w.length, z = k().z, e = $('skn'), g = n >= MIN ? GIFT[kind(n)] : null, p = h('div', 'np', h('b', 'sn', n ? String(n) : '★')), pg = pages(), t = n ? z ? 'It is closed. Is that it?' : n < MIN ? 'Keep going' : 'Is that it?' : 'Put the stars back', d = n ? n < MIN ? `At least ${MIN} stars. Touch the last one to take it back.` : n >= MAX ? 'Big enough. Leave some for other nights.' : 'Go on, or call it done. Touch the last star to take it back.' : `Draw from star to star. Each one takes ${COST} light.`;
    const go = btn('cta', () => n ? finish() : leave(), n ? 'That is it' : 'Back to town'); go.id = 'skg'; if (n && n < MIN) go.disabled = true; const l = h('div', 'ng', h('small', '', n ? 'It will drop' : 'Once a night it drops'), h('i', '', g ? `${g}, once a night` : n ? `${MIN - n} more and you will see` : 'Something for your board')); if (!n && pg > 1) { const b = d => btn('pg', () => turn(d), d < 0 ? '‹' : '›'); l.replaceChildren(h('div', 'pgs', b(-1), h('span', '', `Sky ${view + 1} of ${pg}`), b(1))); }
    e.replaceChildren(p, h('div', 'nt', h('b', '', t), h('span', '', d)), h('div', 'nb', l, go)); $('pill').innerHTML = `<b>The sky</b>${B.pillHtml()}`; label();
  }
  async function turn(d) { const v = clamp(view + d, 0, pages() - 1); if (busy || v === view) return Sound.no(); busy = 1; Sound.swap(); await tween(.5, t => { slide = -d * t; }, E.io); view = v; slide = 0; busy = 0; card(); }
  function label() { const t = $('skl'); names = k().c.filter(c => c.s === view).map(c => { const e = h('span', '', c.n); e.c = c; return e; }); t.replaceChildren(...names); }

  // ---------- kreslenie ----------
  const pay = n => { S().light -= n; $('pill').innerHTML = `<b>The sky</b>${B.pillHtml()}`; };
  function spark(i, big) { const [x, y] = at(view, i); flash.push({ i, s: view, t: G.time }); P('glow', x, y, 0, 0, .5, big ? 170 : 110, [2.2, 1.7, .9]); P('ring', x, y, 0, 0, .55, 30, [1.8, 1.5, .9], { grow: 2.4 }); for (let j = 0; j < (big ? 12 : 7); j++) { const a = rnd(G.TAU), v = rnd(60, big ? 300 : 190); P(j % 2 ? 'flare' : 'dot', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, .9), j % 2 ? rnd(12, 22) : rnd(4, 8), [2.2, 1.8, 1], { tw: 1, drag: 2 }); } }
  const ring = (i, t = 0, v = .17) => Sound.bell(tone(i), t, v, clamp((field(view)[i][0] - .5) * 1.6, -.8, .8));
  function light(i) {
    const o = k(), free = view === 0 && i === FOXY && !o.fx; if (!o.w.length) { o.v = view; o.z = 0; } if (o.w.length >= MAX) { if (!told) { told = 1; Sound.no(); say('That is a lot of stars. Even for you.', 3); } return 0; }
    if (!free && S().light < COST) { if (poor < G.time - 3) { poor = G.time; Sound.no(); pose('tense', 2); say(`One star takes ${COST} light. You have ${Math.floor(S().light)}.`, 3.4); } drag = null; return 0; }
    if (!free) pay(COST); o.w.push(i); H.save(); if (!free) { const [x, y] = at(view, i); G.fly({ x0: 70, y0: (G.L.st + 32) / G.S, x1: x, y1: y, t: 0, d: .32, col: [2.2, 1.6, .7] }); } ring(i); Sound.lift(); spark(i); card(); const n = o.w.length; if (free) { o.fx = 1; pose('l_r', 4); say('That one was up already. No idea who did it. Bit crooked.', 4.6); (S().echo ||= []).push(['barn', 'Ninety-one stars missing. No. Ninety. Somebody has a ladder.']); H.save(); } else if (n === 3 || n === 5) { pose(any(['kind', 'happy', 'advise']), 2.4); const t = low(sees('fibs', look(o.w, 0))), o2 = low(sees('wren', look(o.w, 0))); say(n === 3 ? `Is it ${t}? It is ${t}.` : `No. Wait. ${o2[0].toUpperCase() + o2.slice(1)}.`, 3); } else if (n === 9) { pose('wow', 2); say('Now you are showing off.', 2.6); } return 1;
  }
  function back() { const o = k(), i = o.w.pop(); if (o.z) { o.z = 0; o.w.push(i); Sound.swap(); return card(); } if (view === 0 && i === FOXY) o.fx = 0; else pay(-COST); H.save(); Sound.clink(.7); card(); }
  function shut() { const o = k(); if (o.z || o.w.length < MIN) return; o.z = 1; H.save(); drag = null; o.w.forEach((i, j) => ring(i, j * .05, .09)); spark(o.w[0], 1); card(); }
  const find = (p, r) => { let b = -1, d = r; field(view).forEach((q, i) => { const [x, y] = at(view, i), e = Math.hypot(x - p.x, y - p.y); if (e < d) { d = e; b = i; } }); return b; };
  function down(p) {
    if (busy || !open.on()) return; const i = find(p, 84), o = k(); if (i < 0) return; if (o.w.length && o.v !== view) return; const c = own(view, i); if (c) return o.w.length ? Sound.no() : touch(c, i); if (o.z) return i === o.w[0] || i === o.w[o.w.length - 1] ? back() : Sound.no();
    if (i === o.w[o.w.length - 1]) { drag = { x: p.x, y: p.y, i, far: 0 }; return; } if (i === o.w[0] && o.w.length >= MIN) return shut(); if (o.w.includes(i)) return Sound.no(); if (light(i)) drag = { x: p.x, y: p.y, i, far: 1 };
  }
  function move(p) {
    if (!open.on()) return; near = find(p, 90); const d = drag, o = k(); if (!d) return; const [x0, y0] = [d.x, d.y], len = Math.hypot(p.x - x0, p.y - y0), n = Math.max(1, Math.ceil(len / 26)); const [ax, ay] = at(view, d.i); if (Math.hypot(p.x - ax, p.y - ay) > 60) d.far = 1;
    for (let j = 1; j <= n && drag; j++) { const q = { x: lerp(x0, p.x, j / n), y: lerp(y0, p.y, j / n) }, i = find(q, 56); if (i < 0 || i === d.i || own(view, i)) continue; if (i === o.w[0] && o.w.length >= MIN) return shut(); if (o.w.includes(i)) continue; if (light(i)) d.i = i; } d.x = p.x; d.y = p.y;
  }
  function up() { const d = drag; drag = null; near = -1; if (d && !d.far && open.on()) back(); }
  async function play(c, v = .16) { // súhvezdie zahrá svoju melódiu: ďaleké hviezdy znejú dlhšie
    const p = c.z ? [...c.p, c.p[0]] : c.p; glow = { c, t: 0, n: p.length }; for (let j = 0; j < p.length; j++) { if (c.s === view) { ring(p[j], 0, v); if (sc.sky > .5) spark(p[j], j === p.length - 1); } glow.t = j + 1; if (j < p.length - 1) { const a = field(c.s)[p[j]], b = field(c.s)[p[j + 1]]; await wait(clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) * .95, .16, .5)); } } await wait(.5); glow = null;
  }
  async function touch(c, i) { // hotové súhvezdie zahrá; zhasnutú hviezdu možno vrátiť
    if (c.o?.includes(i)) { if (S().light < COST) { Sound.no(); return say(`Putting it back takes ${COST} light.`, 3); } pay(COST); c.o = c.o.filter(x => x !== i); H.save(); ring(i); spark(i, 1); pose('kind', 3); say('Back where it was. Almost straight.', 3); return card(); } if (glow) return; const [x, y] = mid(c); F.bubble(c.by, c.by === 'fibs' ? `${c.n}. I called it.` : c.me ? `${c.n}? I still say ${low(sees(c.by, c.k))}.` : `${c.n}. I saw it first.`, x, y - 40); await play(c);
  }
  const mid = c => { const l = c.p.map(i => at(c.s, i)), xs = l.map(q => q[0]), ys = l.map(q => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys), Math.max(...ys)]; };
  async function finish() {
    const o = k(); if (busy || o.w.length < MIN) return; busy = 1; drag = null; $('say').classList.remove('on'); const c = { s: view, p: o.w.slice(), z: o.z || 0, k: look(o.w, o.z) }; $('skn').classList.add('off'); pose('wow', 3); await play(c, .2); const met = WHO.slice(0, 6).filter(id => F.met(id)).sort(() => Math.random() - .5).slice(0, 2), l = [...met, 'fibs'];
    const inp = document.createElement('input'); inp.className = 'nm'; inp.maxLength = 18; inp.placeholder = 'or your own name for it'; inp.autocomplete = 'off'; inp.enterKeyHint = 'done'; inp.setAttribute('aria-label', 'Your name for it'); let by = null; const row = l.map(id => { const b = btn('gs', () => { by = id; for (const q of row) q.classList.toggle('on', q === b); inp.value = sees(id, c.k); Sound.swap(); }, ''); b.append(img('face_' + id), h('q', '', `${sees(id, c.k)}.`)); return b; });
    inp.addEventListener('input', () => { by = null; for (const q of row) q.classList.remove('on'); }); const ok = () => { const n = inp.value.replace(/[^\p{L}\p{N} '.,!?-]/gu, '').trim().slice(0, 18); if (!n) { inp.classList.remove('no'); void inp.offsetWidth; inp.classList.add('no'); return Sound.no(); } inp.blur(); done(c, n, by, l); }; inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    panel('What is it?', 'Everybody sees something else.', h('div', 'gss', ...row), inp, btn('cta', ok, 'That is what it is')); $('sheet').querySelector('.shx')?.remove(); m.sheet = 2;
  }
  async function done(c, n, by, l) {
    const o = k(), first = !o.c.length; B.ui.close(); m.sheet = 3; c.n = n; c.by = by || any(l); if (!by) c.me = 1; c.d = day(); o.c.push(c); o.w = []; o.z = 0; if (o.d !== day()) { o.d = day(); o.g = kind(c.p.length) + 1; } H.save(); card(); $('map').classList.add('high'); Sound.star(1); const [x, y0, y1] = mid(c); G.shock(x, (y0 + y1) / 2, 16, 760); c.p.forEach((i, j) => wait(j * .04).then(() => spark(i, 1))); const U = n.toUpperCase(); if (/^[A-Z '.!?,-]+$/.test(U)) G.word_(U.replace(/[.,]/g, '') + (/[!?]$/.test(U) ? '' : '!'), clamp((y0 + y1) / 2, G.H * .2, G.H * .5), 1.5, 6, { free: 1, max: G.WIDE ? 1700 : 1020 }); label(); pose('happy', 3);
    if (by) F.trust(by, 1); if (by && by !== 'fibs') (S().echo ||= []).push([by, any([`I showed everybody. "${n}." They all see it now.`, `Did you look up? That one is mine. "${n}."`])]); else if (!by && c.by !== 'fibs') (S().echo ||= []).push([c.by, `"${n}"? I still say ${low(sees(c.by, c.k))}.`]); await wait(1.9); $('skn').classList.remove('off'); busy = 0; card(); if (!open.on()) return; const g = o.g ? ['comet', 'sun', 'half a ball'][o.g - 1] : null; pose('kind', 4); say(g ? `And one came loose already. ${g === 'half a ball' ? 'Half a ball' : `A ${g}`}, for your next board.` : any(['It was always there. You only joined it up.', 'Now somebody has to look up.', 'I would steal that one. If I had a ladder.']), 5); if (first) { await wait(5.2); if (open.on() && !k().w.length) say('Once a night, one of them drops something. Watch the sky.', 4.4); }
  }

  // ---------- v meste: posledné súhvezdia malé nad strechami a raz za noc padajúca hviezda ----------
  const SLOT = [[.462, .10], [.642, .085], [.235, .10], [.80, .12], [.10, .12], [.92, .14]], mini = c => { const l = k().c.slice(-SLOT.length), j = l.indexOf(c); return j < 0 ? null : SLOT[(k().c.indexOf(c)) % SLOT.length]; };
  function place(c) { const q = mini(c); if (!q) return null; const x = G.spotX({ u: q[0] }), y = G.WIDE ? Math.max(110, G.spotY({ v: q[1] - .12 })) : (G.L.st + 78) / G.S + 60 + q[1] * 900 + (sc.sky || 0) * G.L.sky, l = c.p.map(i => field(c.s)[i]), xs = l.map(q => q[0]), ys = l.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, hh = Math.max(...ys) - y0, z = Math.min(230 / Math.max(w, .01), 130 / Math.max(hh, .01), 520); return { x, y, z, l: l.map(q => [x + (q[0] - x0 - w / 2) * z, y + (q[1] - y0 - hh / 2) * z]), b: y + hh * z / 2, t: y - hh * z / 2 }; }
  const loose = () => { const o = S().sky; return o?.c.length && o.d !== day() && !o.g ? o.c[Math.max(0, o.c.length - SLOT.length) + day() % Math.min(SLOT.length, o.c.length)] : null; };
  const spot = () => { const c = loose(), p = c && place(c); return p ? [p.l[0][0], p.l[0][1] + 6] : [0, 300]; };
  async function grab() { const c = loose(); if (!c) return; const o = k(), [x, y] = spot(), g = kind(c.p.length); o.d = day(); o.g = g + 1; H.save(); Sound.comet(); pose('wow', 2); G.fly({ x0: x, y0: y, x1: 0, y1: G.H * .52, t: 0, d: .8, col: [2.2, 1.7, .8] }); await wait(.8); for (let i = 0; i < 18; i++) { const a = rnd(G.TAU), v = rnd(100, 420); P(i % 2 ? 'flare' : 'dot', 0, G.H * .52, Math.cos(a) * v, Math.sin(a) * v, rnd(.5, 1), i % 2 ? 22 : 7, [2.2, 1.7, .8], { tw: 1, drag: 2 }); } Sound.star(0); G.word_(['COMET!', 'SUN!', 'HALF A BALL!'][g], G.H * .40, 1.1, 5, { free: 1, max: 1000 }); await wait(.5); say(`It fell out of "${c.n}". It goes on your next board.`, 4); if (m.on) H.nx.pins(); }
  function tap(x, y) { const o = S().sky; if (!o?.c.length) return false; for (const c of o.c.slice(-SLOT.length)) { const p = place(c); if (p && Math.abs(p.x - x) < 150 && y > p.t - 50 && y < p.b + 60) { if (c === loose()) grab(); else open(c.s); return true; } } return false; }
  // porušený sľub: jedna z tvojich hviezd zhasne; dá sa vrátiť
  function fall() { const o = S().sky; if (!o?.c.length) return; const c = o.c[o.c.length - 1], l = c.p.filter(i => !c.o?.includes(i)); if (l.length < 2) return; (c.o ||= []).push(any(l)); (S().echo ||= []).push(['barn', `One star fewer in "${c.n}". I am only counting.`]); }
  function gift(perks) { const o = S().sky; if (!o?.g) return 0; const g = o.g; o.g = 0; if (g === 3) return .5; const d = perks.drop || 0; perks.drop = g === 1 ? d === 2 ? 3 : Math.max(1, d) : d === 1 ? 3 : Math.max(2, d); return 0; }

  // ---------- kresba ----------
  function line(a, b, w, col, al) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) return; spr(A.streak, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l / 2 + w * 1.4, w, Math.atan2(b[1] - a[1], b[0] - a[0]), col, al, 0, 0, 1); }
  function star(x, y, z, a, ph, col = [1.9, 1.7, 1.25], hit = 0) { const t = .82 + .18 * Math.sin(G.time * (1.6 + ph % 1.3) + ph * 7); spr(A.glow, x, y, 74 * z * (1 + hit), 74 * z * (1 + hit), 0, col.map(c => c * .42 * t * (1 + hit)), a, 0, 0, 1); spr(A.flare, x, y, 40 * z * (1 + hit * .8), 40 * z * (1 + hit * .8), Math.sin(G.time * .3 + ph) * .3, col.map(c => c * t), a, 0, 0, 1); spr(A.dot, x, y, 10 * z, 10 * z, 0, [2.6, 2.5, 2.3], a, 0, 0, 1); }
  function draw() {
    const o = S().sky, q = sc.sky || 0; if (sc.map < .3 || sc.lane > .5) return; const R = G.R, am = clamp(sc.map * 2 - 1); R.mode('sprite', G.T.fx);
    if (o?.c.length && q < .7) { const a = am * clamp(1 - q * 1.6), ls = loose(); for (const c of o.c.slice(-SLOT.length)) { const p = place(c); if (!p || Math.abs(p.x) > G.W / 2 + 160) continue; const l = p.l; for (let i = 0; i < l.length - (c.z ? 0 : 1); i++) line(l[i], l[(i + 1) % l.length], 5, [.55, .62, 1.05], .75 * a); l.forEach((s, i) => { if (c.o?.includes(c.p[i])) return; const f = c === ls && !i ? .7 + .5 * Math.sin(G.time * 5) : 0; star(s[0], s[1] + (f ? 6 * Math.sin(G.time * 2) : 0), .52 + f * .2, a, c.p[i] * 1.7, undefined, f); }); } }
    if (q < .03) return; const a = am * clamp(q * 1.5 - .3), w = k().w, on = k().v === view; flash = flash.filter(f => G.time - f.t < .6);
    for (let s = 0; s < 2; s++) { const pg = s ? view - Math.sign(slide || 0) : view; if (s && !slide) break; if (pg < 0) continue;
      for (const c of k().c) if (c.s === pg) { const n = c.p.length, g = glow?.c === c ? glow.t : 0; for (let i = 0; i < n - (c.z ? 0 : 1); i++) { const z = g > i + 1; line(at(pg, c.p[i]), at(pg, c.p[(i + 1) % n]), z ? 15 : 9, z ? [1.6, 1.3, .7] : [.62, .70, 1.2], .9 * a); } }
      if (glow && !k().c.includes(glow.c) || (on && w.length)) { const p = w; for (let i = 0; i < p.length - (k().z ? 0 : 1); i++) { const z = glow && glow.t > i + 1; line(at(pg, p[i]), at(pg, p[(i + 1) % p.length]), z ? 17 : 12, z ? [2, 1.6, .8] : [1.35, 1.0, .5], .95 * a); } if (drag && p.length) line(at(pg, p[p.length - 1]), [drag.x, drag.y], 8, [1.0, .8, .45], .7 * a); }
      field(pg).forEach((f, i) => { const [x, y] = at(pg, i), c = own(pg, i), lit = on && w.includes(i), out = c?.o?.includes(i), hit = flash.reduce((n, f) => f.i === i && f.s === pg ? Math.max(n, 1 - (G.time - f.t) / .6) : n, 0); if (Math.abs(x) > G.W / 2 + 80) return; if (out) { spr(A.glow, x, y, 40, 40, 0, [.9, .2, .25], a * (.6 + .3 * Math.sin(G.time * 2 + i)), 0, 0, 1); spr(A.dot, x, y, 9, 9, 0, [1.1, .4, .4], a, 0, 0, 1); return; } if (c || lit) return star(x, y, lit ? 1.15 : .95, a, i * 1.7, lit ? [2.3, 1.75, .95] : undefined, hit); if (pg === 0 && i === FOXY && !k().fx) return star(x, y, .72, a, i, [.55, 1.75, 1.7]);
        const e = near === i || drag ? 1 : 0, b = .5 + .5 * Math.sin(G.time * 1.4 + i * 2.1); spr(A.ring, x, y, 21 + 3 * b, 21 + 3 * b, 0, [.62, .68, 1.25], a * (.42 + .16 * b + .22 * e), 0, 0, 1); spr(A.dot, x, y, 7, 7, 0, [.95, 1, 1.7], a * .95, 0, 0, 1); });
      if (on && w.length && !k().z && !busy && !drag) { const [x, y] = at(pg, w[w.length - 1]), b = 1 + .1 * Math.sin(G.time * 4); spr(A.ring, x, y, 52 * b, 52 * b, 0, [1.9, 1.45, .7], .75 * a, 0, 0, 1); if (w.length >= MIN) { const [x1, y1] = at(pg, w[0]); spr(A.ring, x1, y1, 44 * b, 44 * b, 0, [.9, 1.3, 1.9], .5 * a, 0, 0, 1); } }
    }
  }
  function tick() { if (!names.length || (sc.sky || 0) < .02) return; const a = clamp(sc.sky * 3 - 2), put = []; for (const e of names) { let [x, , y] = mid(e.c); const w = (e.w ||= e.offsetWidth) / G.S; x = clamp(x, -G.W / 2 + w / 2 + 20, G.W / 2 - w / 2 - 20); for (let i = 0; i < 5; i++) { const o = put.find(o => Math.abs(o.x - x) < (o.w + w) / 2 + 12 && Math.abs(o.y - y) < 30 / G.S); if (!o) break; y = o.y + 31 / G.S; } put.push({ x, y, w }); e.style.opacity = a; e.style.transform = `translate(${(G.W / 2 + x) * G.S}px,${(y + 34) * G.S}px) translate(-50%,0)`; } }
  return { tap, open, leave, down, move, up, draw, tick, gift, fall, grab, spot, loose, place, field, at, get on() { return open.on(); }, get ok() { return open_(); }, get view() { return view; }, get cost() { return COST; }, FOXY, look, get list() { return S().sky?.c || []; }, light, finish, shut, minis: () => (S().sky?.c || []).slice(-SLOT.length) };
};
