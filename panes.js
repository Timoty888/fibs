'use strict';
// Lampáš strážcu: po výhrach niekto nechá pri dverách farebné sklíčka a hráč si jedno vyberie. Každé niečo pridá a niečo zoberie.
// V lampáši svietia najviac tri naraz, takže si každý poskladá vlastný spôsob hry. Hru neuľahčujú, menia ju.
// S.pn = { own: [ktoré má], on: [ktoré svietia], offer: [tri na výber], w: výhry pri poslednom, n: { sklíčko: spoločné výhry }, h: { sklíčko: koľkokrát sa už predstavilo } }
window.makePanes = (G, H) => {
  const { $, wait, any, say, pose, P, st, rnd } = G, { h, btn, img, panel } = H.B.ui, S = () => H.S;
  const AT = [39, 45, 51, 58, 65, 72, 80, 88, 96, 105, 114, 124], ROOM = [0, 3, 6]; // po koľkých výhrach príde ďalšie; koľko ich treba na druhé a tretie okienko
  const ALL = [
    { t: 'Long Tail', k: 'far', c: '#3aa6ee', w: ['Long', 'Comet'], up: 'Comets fly almost twice as far', dn: 'The ball fills slower', by: 'fibs', q: 'It was on a kite. The kite does not need it. Anymore.', f: { far: 8, fill: .7 } },
    { t: 'High Noon', k: 'sun', c: '#ffa02e', w: ['Bright', 'Noon'], up: 'Suns burst a whole circle wider', dn: 'Comets fly shorter', by: 'mabel', q: 'From the old oven door. It remembers being hot.', f: { sun: .95, far: -3 } },
    { t: 'Square Deal', k: 'four', c: '#9a62e6', w: ['Square', 'Corner'], up: 'Four in a square pop too, and leave a comet', dn: 'One move less', by: 'barn', q: 'Four corners. I measured them. Twice.', f: { four: 1, moves: -1 } },
    { t: 'Patience', k: 'any', c: '#4cc068', w: ['Patient', 'Snail'], up: 'Any two neighbours may swap, even when nothing pops', dn: 'A quiet swap still costs a move', by: 'barn', q: 'It was behind the slow clock. It was in no hurry.', f: { any: 1 } },
    { t: 'Heavy Ball', k: 'wide', c: '#6a70d8', w: ['Heavy', 'Thunder'], up: 'The ball bursts much wider', dn: 'It starts empty', by: 'barn', q: 'Out of the bell tower. The bell was loud. So is this.', f: { wide: .8, start: 0 } },
    { t: 'Last Word', k: 'last', c: '#dc3f52', w: ['Last', 'Candle'], up: 'Out of moves? One more comet falls and all sparkly ones go off', dn: 'One move less', by: 'fibs', q: 'I always have one. Now you can too.', f: { last: 1, moves: -1 } },
    { t: 'Echo', k: 'echo', c: '#22b8b0', w: ['Echoing', 'Bell'], up: 'A chain of four leaves a comet behind', dn: 'Comets fly shorter', by: 'barn', q: 'I said hello into it in spring. It still answers.', f: { echo: 1, far: -3 } },
    { t: 'Loner', k: 'alone', c: '#5a62c0', w: ['Lonely', 'Moon'], up: 'Two more moves', dn: 'Nobody helps you on the board', by: 'moss', q: 'For the watch you stand alone. Quiet. Not sad.', f: { alone: 1, moves: 2 } },
    { t: 'Fox Magnet', k: 'fox', c: '#f07a2a', w: ['Foxy', 'Magnet'], up: 'Outfox Fibs and get two moves', dn: 'She tries twice as often', by: 'fibs', q: 'Do NOT take this one. I mean it. ...Take it.', f: { fox: 1 } },
    { t: 'Warm Hands', k: 'start', c: '#f0629a', w: ['Warm', 'Mitten'], up: 'The ball starts half full', dn: 'It bursts smaller', by: 'mabel', q: 'I kept it next to the dough. Feel.', f: { start: .5, wide: -.25 } },
    { t: 'Twins', k: 'meet', c: '#4a86ee', w: ['Twin', 'Stars'], up: 'Two sparkly ones merge even from two steps away', dn: 'The ball fills a little slower', by: 'mabel', q: 'They came as a pair. They hate being apart.', f: { meet: 1, fill: .85 } },
    { t: 'Rainmaker', k: 'rain', c: '#74a8c4', w: ['Rainy', 'Cloud'], up: 'Every fourth move a comet falls', dn: 'Two moves less', by: 'moss', q: 'Storm glass. It reads the rain. Sometimes it causes it.', f: { rain: 1, moves: -2 } }];
  const FIRST = [0, 1, 4, 9, 2], D = () => (S().pn ||= { own: [], on: [], w: -9, n: {}, h: {} }), has = () => !!S()?.pn?.own?.length, total = () => H.kin.total(), room = () => ROOM.filter(n => D().own.length >= n).length, left = () => D().own.length < AT.length ? Math.max(1, AT[D().own.length] - total(), rest() - (total() - D().w)) : 0;
  const rest = () => [2, 6, 12, 24][Math.min(3, S().pn?.no || 0)]; // odmietnuté sklíčko sa vracia čoraz neskôr
  const due = () => { const s = S(); if (!s?.lv || !H.pace.ok('panes')) return false; const n = s.pn?.own.length || 0, w = total(); return n < AT.length && w >= AT[n] && w - (s.pn?.w ?? -9) >= rest(); };
  const pic = (i, cls = '') => { const e = h('i', 'gk ' + cls); if (i >= 0) e.style.backgroundPosition = `${i % 4 * 100 / 3}% ${(i / 4 | 0) * 50}%`; e.style.setProperty('--c', ALL[i]?.c || '#8a7ad0'); return e; };
  const name = () => { const l = D().on.map(i => ALL[i].w); return !l.length ? 'No glass, no light' : l.length < 2 ? `The ${l[0][1]} lamp` : 'The ' + [...l.slice(0, -1).map(w => w[0]), l.at(-1)[1]].join(' '); };

  // ---------- v leveli: čo práve svieti a čo to robí ----------
  let live = [], test = null, last = {};
  function flags(def, o) {
    live = []; const s = S(), l = o.from ? o.from.pn || [] : test || s?.pn?.on || []; if (!l.length || def.seed || def.id === 'dare' || def.id === 'table' || o.keep || s?.lv < 2 && !test) return {};
    live = l.filter(i => ALL[i] && !(i === 5 && def.rush) && !(i === 3 && (def.slide || def.job === 'theory'))); const f = {};
    for (const i of live) for (const [k, v] of Object.entries(ALL[i].f)) f[k] = k === 'fill' ? (f.fill || 1) * v : k === 'start' ? (f.start === undefined ? v : (f.start + v) / 2) : (f[k] || 0) + v; return f;
  }
  const lamp = (l, cls, f) => { const e = h('div', 'gkl ' + cls, img('lamp_keep')); for (let i = 0; i < 3; i++) e.append(f(i, l[i])); e.style.setProperty('--c', ALL[l[0]]?.c || '#2a1e7a'); return e; };
  function show() { const e = $('plamp'); e.replaceChildren(); e.hidden = !live.length; last = {}; if (!live.length) return; e.append(lamp(live, 'sm', (i, v) => v === undefined ? h('b') : pic(v))); wait(.7).then(() => live.forEach((v, i) => wait(i * .28).then(() => { if (!e.hidden) ping(ALL[v].k, 1); }))); }
  function ping(k, quiet) { // sklíčko práve niečo urobilo: zasvieti, zacinká a prvých pár ráz povie, ako sa volá
    if (!quiet) api.spy?.(k);
    const j = live.findIndex(i => ALL[i].k === k); if (j < 0 || (last[k] || 0) > G.time) return; last[k] = G.time + .5; const e = $('plamp'), o = ALL[live[j]], g = e.querySelectorAll('.gkl > :not(img)')[j]; if (!g) return;
    g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit'); Sound.bell(9 + j * 2, -.1, .035); const s = D(), n = s.h[live[j]] || 0; if (n < 5 && !quiet) { s.h[live[j]] = n + 1; const t = h('q', '', o.t); t.style.setProperty('--c', o.c); e.append(t); setTimeout(() => t.remove(), 1500); }
  }
  function won() { const s = S().pn; if (s && typeof s.n !== 'object') s.n = {}; if (s) for (const i of live) s.n[i] = (s.n[i] || 0) + 1; }

  // ---------- výber: jedno z troch ----------
  function offer() { // prvé sklíčka sú z tých, ktoré sa dajú pochopiť na prvý pohľad; čo si nevzal, príde inokedy znova
    const s = D(), free = ALL.map((_, i) => i).filter(i => !s.own.includes(i)), ok = (s.offer || []).filter(i => free.includes(i)); if (ok.length && ok.length >= Math.min(3, free.length)) return s.offer = ok;
    const met = i => ALL[i].by !== 'moss' || S().lv > 2, pool = s.own.length ? free.filter(met) : FIRST.slice(), l = []; while (l.length < 3 && pool.length) l.push(pool.splice(Math.random() * pool.length | 0, 1)[0]); H.save(); return s.offer = l;
  }
  const lines = o => [h('em', 'gup', o.up), h('em', 'gdn', o.dn)], quote = (id, q) => h('div', 'lfsay on', img('face_' + id), h('q', '', q));
  const sheet = (r, ...a) => { panel(...a); $('sheet').classList.add('gks'); H.B.onClose = () => { $('sheet').classList.remove('gks'); r?.(); }; };
  const intro = () => new Promise(r => { // úplne prvýkrát: lampáš po poslednom strážcovi
    const e = lamp([], 'big dark', () => h('b')); sheet(r, 'The Keeper\u2019s lamp', 'It hung here before the lights went out.', e, quote('barn', 'It belongs to whoever keeps the promises. That is you now. I dusted it. Twice.'), btn('cta', () => H.B.close(), 'Take the lamp')); Sound.lift(); wait(.5).then(() => Sound.bell(2, 0, .08)); });
  const choose = () => new Promise(r => {
    const l = offer(), s = D(); let pick = -1, done = 0; const say_ = h('div', 'lfsay gkq', h('span', '', 'Each glass gives you something and takes something.')), go = btn('cta', () => { if (pick < 0) return Sound.tick(0); done = 1; H.B.close(); }, 'Pick one'), list = h('div', 'gkc', ...l.map(i => { const o = ALL[i], b = btn('', () => { pick = i; Sound.bell(4 + l.indexOf(i) * 2, 0, .06); for (const z of list.children) z.className = z === b ? 'y' : 'n'; const [f, q] = quote(o.by, o.q).children; say_.className = 'lfsay on gkq'; say_.replaceChildren(f, q); go.classList.remove('off'); go.textContent = `Take ${o.t}`; }, pic(i), h('b', '', o.t), ...lines(o)); return b; })); go.classList.add('off');
    sheet(() => { s.no = done ? 0 : (s.no || 0) + 1; if (done) { s.own.push(pick); s.offer = null; if (s.on.length < room()) s.on.push(pick); } s.w = total(); H.save(); r(done ? pick : -1); }, s.own.length ? 'Glass at your door' : 'It needs glass', s.own.length ? 'Somebody left it. Pick one.' : 'Three pieces were wrapped in the paper. Pick one.', list, say_, go);
  });
  async function reveal() { if (!due() || H.m.sheet) return false; if (!has()) { await intro(); await wait(.35); } const i = await choose(); if (i < 0) return true; await wait(.3); await open({ add: i }); for (const e of [$('next'), $('lnext')]) if (e?.children.length && e.dataset.lamp) { e.querySelector('.gkb')?.remove(); e.append(chip('tab')); } return true; }

  // ---------- lampáš zblízka: okienka hore, pod nimi všetko, čo máš ----------
  const open = (o = {}) => new Promise(r => {
    const s = D(); let sel = o.add ?? s.on[0] ?? s.own[0] ?? -1, fresh = o.add, was = 0; if (!s.own.length) return r();
    const draw = () => {
      const on = s.on.includes(sel), full = s.on.length >= room(), swap = sel >= 0 && !on && full, a = ALL[sel], next = left(), y = was ? $('sheet').scrollTop : 0; was = 1;
      const big = lamp(s.on, 'big' + (s.on.length ? '' : ' dark'), (i, v) => { const b = btn(i >= room() ? 'lock' : swap ? 'sw' : v === sel ? 'at' : '', () => { if (i >= room()) { Sound.tick(0); return tip(`This window opens with ${ROOM[i]} pieces of glass.`); } if (swap && v !== undefined) { s.on[i] = sel; put(); } else if (v !== undefined) { sel = v; Sound.tick(0); draw(); } }, v === undefined ? (i >= room() ? h('u', '', String(ROOM[i])) : null) : pic(v, v === fresh ? 'in' : '')); b.setAttribute('aria-label', v === undefined ? 'Empty window' : ALL[v].t); return b; });
      const act = on ? btn('txt', () => { s.on.splice(s.on.indexOf(sel), 1); fresh = -1; H.save(); Sound.tick(0); draw(); }, 'Take it out') : full ? h('p', 'gkh', 'Tap a window to swap it in.') : btn('cta sm', () => { s.on.push(sel); put(); }, 'Put it in');
      const n = s.n[sel] || 0, info = h('div', 'gki', h('b', '', a.t), ...lines(a), full && !on ? null : h('small', '', n ? `${n} ${n === 1 ? 'win' : 'wins'} together` : 'Not won with it yet'), act);
      const grid = h('div', 'gkg', ...ALL.map((q, i) => { const y = s.own.includes(i), b = btn((y ? 'y' : 'no') + (i === sel ? ' at' : '') + (s.on.includes(i) ? ' on' : ''), () => { if (!y) { Sound.tick(0); return tip(next ? `The next glass comes in ${next} ${next === 1 ? 'win' : 'wins'}.` : ''); } sel = i; fresh = -1; Sound.bell(5, 0, .04); draw(); }, pic(i)); b.setAttribute('aria-label', y ? q.t : 'Not yours yet'); return b; }));
      sheet(r, name(), next ? `${s.own.length} of ${ALL.length} pieces. The next one comes in ${next} ${next === 1 ? 'win' : 'wins'}.` : 'You have them all. Now it is about which three.', big, info, grid, btn('cta', () => H.B.close(), 'Done')); $('sheet').scrollTop = y;
    }, put = () => { fresh = sel; H.save(); Sound.special(); [5, 7, 9].forEach((b, i) => Sound.bell(b, i * .08 - .08, .06)); draw(); }, tip = t => { if (!t) return; const e = $('sheet').querySelector('.sub'); e.textContent = t; e.classList.remove('gkw'); void e.offsetWidth; e.classList.add('gkw'); };
    draw(); if (o.add !== undefined && s.on.includes(o.add)) { Sound.win(); const c = $('sheet').querySelector('.gkl.big'); wait(.45).then(() => { G.firework?.(); c?.classList.add('lit'); }); }
  });
  // malý lampáš na karte: čo práve svieti, ťuknutím sa dá zmeniť
  function chip(cls = '') { if (!has() || H.post?.guest) return null; const s = D(), b = btn('gkb ' + cls, async () => { if (H.m.sheet) return; await open(); if (b.isConnected) b.replaceWith(chip(cls)); }, img('lamp_keep'), ...[...Array(room())].map((_, i) => s.on[i] === undefined ? h('b') : pic(s.on[i]))); b.setAttribute('aria-label', `Your lamp: ${name()}`); return b; }
  const strip = () => has() ? btn('lfb gkf', () => open(), h('span', '', pic(D().on[0] ?? D().own[0])), h('b', '', 'The Keeper\u2019s lamp'), h('small', '', name())) : null;
  const api = { ALL, flags, show, ping, won, due, reveal, open, chip, strip, has, name, room, total, get live() { return live; }, set test(v) { test = v; }, offer, spy: null }; return api;
};
