'use strict';
// Čo teraz: mesto ukáže vždy len jeden ďalší krok (kto niečo potrebuje, prečo a čo z toho budeš mať) a vedľa neho najviac jednu drobnosť.
// Každý druh drobnosti sa prvý raz predstaví jednou vetou. Všetko ostatné je ticho a ozve sa, až keď hráč mestom pohne alebo naň ťukne.
window.makeNext = (G, H) => {
  const { $, any, clamp, wait, sc, say, pose, spotX, spotY } = G, { h, img } = H.B.ui, { F, B, lane, book, m } = H, S = () => H.S, WHO = ['mabel', 'barn', 'moss'], MORE = ['wren', 'otto', 'juno'], short = id => lane.who(id).name.replace('Captain ', ''), SEAT = { square: 'The town square is empty', hill: 'The hill is empty', harbour: 'The harbour is empty' };
  const HAMMER = '<svg viewBox="0 0 24 24"><path d="M11 4l9 9-3 3-9-9zM12 12l-8.200 8.200"/></svg>', DROP = '<svg viewBox="0 0 24 24"><path d="M12 3v3M10 6h4v4l2.500 3v8h-9v-8L10 10z"/></svg>', STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.500l2.500 5.600 6 .7-4.500 4.100 1.200 6-5.200-3-5.200 3 1.200-6L3.500 9.800l6-.7z"/></svg>', BOX = '<svg viewBox="0 0 24 24"><path d="M4 9.500h16V20H4zM4 9.500 6.500 5h11L20 9.500M12 5v4.500M9.500 13.500h5"/></svg>', BOOK = '<svg viewBox="0 0 24 24"><path d="M12 6.500C10 5 7 4.500 3.500 5v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/></svg>', UP = '<svg viewBox="0 0 24 24"><path d="M12 20V5M5.500 11 12 4.500l6.500 6.500"/></svg>';
  const WANT = {
    mabel: { title: 'Mabel has no bread tonight', why: 'Her oven went cold when the lights went out.', get: ['Warm bread in town', 'Her help on the board'] },
    barn: { title: 'Barnaby stopped the clock', why: 'The whole town is stuck at ten to two.', get: ['The clock runs again', 'Undo one bad move'] },
    moss: { title: 'The boats are lost in fog', why: 'Captain Moss cannot see his own harbour.', get: ['The boats come home', 'Swap any two marbles'] },
    fibs: { title: 'Fibs has a dare for you', why: 'Eight cabins are stuck up on the big wheel.', get: ['The big wheel turns', 'One true answer'] }
  };

  // ---------- hlavný krok: vždy práve jeden ----------
  const spot = q => () => [spotX(q), spotY(q) - 14];
  function main() {
    const s = S(), n = H.person(), k = H.street(); if (n && n.who < 3) { const id = H.PEOPLE[n.who].id, q = H.place(n.who); return { kind: 'person', id, face: id, u: q.u, at: spot(q), cta: `Visit ${short(id)}`, ...WANT[id] }; }
    const b = H.homes.due(); if (b) return H.homes.step(b);
    // stavba na námestí hneď na začiatku, ďalšia vždy po dokončenej uličke; kto ju odloží, toho už karta nenaháňa
    const nb = Math.min(3, 1 + ['bak', 'clk', 'sea'].filter(q => lane.count(q) > 5).length), p = s.lv && (s.nb || 0) < nb && B.spots().filter(o => o.a).length < nb ? B.firstPlot() : null; if (p) return { kind: 'build', nb, id: p.id, p, face: 'fibs', u: p.u, ic: HAMMER, at: spot(p), title: SEAT[p.id], why: `Three neighbours have an idea. You have ${Math.round(s.light)} light.`, get: ['Something new in town', 'It helps you play'], cta: 'Build there' };
    // prvý človek, ktorý sa vrátil domov, je na chvíľu hlavný krok, aby bolo jasné, čo sa deje a prečo; ďalší už čakajú len ako drobnosť
    if (H.kin.waiting() !== undefined && !H.kin.list.length && !s.kin.sk) { const w = H.kin.waiting(); return { kind: 'kin', id: 'kin', kin: 1, face: 'k' + w, u: H.kin.WU, at: () => H.kin.spot(), title: 'Somebody with a suitcase', why: 'She saw your lights from the other side of the hills.', get: ['A neighbour comes home', 'Her window pays light'], cta: 'Say hello' }; }
    if (k) return street(k);
    if (n) { const q = H.place(3); return { kind: 'fibs', id: 'fibs', face: 'fibs', u: q.u, at: spot(q), cta: 'Hear the dare', ...WANT.fibs }; }
    if (s.ch && !s.told?.sky && s.light >= 5 * H.sky.cost) return { kind: 'sky', id: 'sky', sky: 1, face: 'barn', u: .5, at: null, title: 'The sky is empty', why: 'Every broken promise, a star goes out. Barnaby counted ninety-one.', get: ['Stars you draw yourself', 'A gift from them each night'], cta: 'Look up' };
    const o = H.night(), odd = o.odd !== undefined, a = odd ? o.why : F.shift(o.job, s.night), by = a.say[0], q = F.met(by) && by !== 'fibs' ? F.at(by) : null; return { kind: 'night', id: s.night, face: by, u: q ? q[2] : .5, at: q ? () => { const [x, y] = F.at(by); return [x, y + 82 / G.S]; } : null, title: odd ? o.name : `Night shift ${s.night + 1}`, why: a.why, head: odd ? `Only on ${H.week.day}s` : undefined, get: [...(odd ? ['Extra light', `Stamp ${Math.min(7, H.week.count() + 1)} of 7`] : ['Light to build with', ...(s.wk?.d && !H.pier.waiting() ? [H.week.next()] : [])]), ...(H.pier.waiting() ? ['A white boat, maybe'] : []), ...[H.kin.soon()].filter(Boolean)].slice(-3), cta: 'Help out' };
  }
  const street = k => { const s = lane.STREET[k], g = s.goal, c = lane.count(k), d = lane.def(s.levels[c].id); return { kind: 'street', id: k, k, face: d.by, item: `it_${k}${c + 1}`, u: s.pin.u, at: spot(s.pin), title: c && g.mid || g.want, why: c && g.more ? g.more(c) : c ? `${c} of 6 things found. The next one waits ${c > 4 ? 'at the last door' : 'behind the next door'}.` : g.why, get: [cap(g.items[c]), 'Light to build with', ...[H.kin.soon()].filter(Boolean)], cta: !c && g.cta || s.name, ...(k === 'pier' ? H.pier.step(c) : k === 'far' ? H.far.step(c) : {}) }; }, cap = t => t[0].toUpperCase() + t.slice(1);
  // karta: tvár alebo vec, čo sa deje, prečo, čo dostaneš, a jediné tlačidlo
  function card(e, d, b) { b.textContent = d.cta; const p = h('div', 'np' + (d.item ? ' it' : ''), img(d.item || 'face_' + d.face)); if (d.item) p.append(img('face_' + d.face)); e.replaceChildren(p, h('div', 'nt', h('b', '', d.title), h('span', '', d.why)), h('div', 'nb', h('div', 'ng', h('small', '', d.head || 'You get'), ...d.get.map(t => h('i', '', t))), b)); }

  // ---------- drobnosti: vedľa hlavného kroku najviac jedna, za návštevu najviac dve, z toho najviac jedna nová ----------
  const HELLO = { kin: 'Another suitcase. We are running out of blankets.', bed: 'That bed was a mistake. It happens. Mostly to other people.', lost: 'Wet things. They all belong to somebody. Some of them even admit it.', sky: 'Look up. Go on. Notice anything? Exactly. Nothing.', fall: 'One of yours is coming down. Catch it before the water does.', card: 'Your town looks good from outside. Show somebody. Tell them two true things. And one of mine.', crate: 'A boat. At this hour. Three crates. And somebody let me write the tags.', dare: 'One board a night. I play it first. Then I tell you my number. You decide.', site: 'That wall is still up. I only leaned on it once.', wish: 'A wish came true. Go and see the face.', talk: 'Somebody wants to sit with you. No bread, no clocks. Just talk.', mend: 'That one is dark because of you. You can still mend it.', plot: 'There is room for something new. And you have the light.', up: 'Light makes things grow. Even that.', ripe: 'Somebody kept a small promise there. It left you light. Tap it.', bottle: "Something is floating in the water. It isn't mine. Probably.", book: 'You have a book now. It remembers every promise. I would rather it did not.' };
  let v = {}, now = null, side = null, look = 0, acc = 0;
  function all() {
    const s = S(), l = [], add = (k, id, o) => l.push({ k, id, key: k + ':' + id, ...o }), who = id => H.PEOPLE.findIndex(p => p.id === id), head = id => () => { const [x, y] = F.at(id); return [x, y + 82 / G.S]; };
    if (H.sky.loose()) add('fall', H.dare.day(), { ic: STAR, t: 'A star came loose', at: () => { const [x, y] = H.sky.spot(); return [x, y - 20]; }, f: () => H.sky.grab() });
    { const w = H.kin.waiting(), b = H.kin.upset(); if (b) add('bed', b.i + '.' + b.t.length, { face: 'k' + b.i, t: `${H.kin.short(b.i)} needs another bed`, u: H.kin.at(b)[2], at: () => H.kin.at(b), f: () => H.kin.open(b) }); else if (w !== undefined && now?.kind !== 'build' && now?.kind !== 'kin') add('kin', w, { face: 'k' + w, t: 'Somebody with a suitcase', u: H.kin.WU, at: () => H.kin.spot(), f: () => H.kin.open() }); }
    if (H.dare.ready() && !H.dare.played() && now?.kind !== 'build') add('dare', H.dare.day(), { face: 'fibs', t: "Tonight's Fib", u: .545, at: () => { const [x, y] = H.dare.spot(); return [x, y - 36]; }, f: () => H.dare.open() });
    if (H.crate.due() && now?.kind !== 'build') add('crate', H.dare.day(), { ic: BOX, t: 'The night boat is in', u: .432, at: () => { const [x, y] = H.crate.at(); return [x + 60, y - 118]; }, f: () => H.crate.open() });
    if (H.post.due()) add('card', s.pc?.n || 0, { face: 'fibs', t: 'A card for a friend', at: () => [0, (G.L.st + 78) / G.S + 62], f: () => H.post.compose() });
    if (H.sky.ok && s.light >= 5 * H.sky.cost) add('sky', H.sky.list.length, { ic: STAR, t: H.sky.list.length ? 'Room in the sky' : 'Some stars are missing', at: () => [G.WIDE ? 300 : 0, (G.L.st + 78) / G.S + 210], f: () => H.sky.open() });
    for (const k of H.homes.KS) if (!H.homes.of(k) && H.homes.wins() >= SITES[k].from && now?.site !== k) { const d = H.homes.step(k), p = s.part?.[k]; add('site', k, { face: d.face, t: p ? 'Keep building' : d.title, u: d.u, at: d.at, f: () => H.build(k) }); } // odložená stavba počká ako drobnosť vedľa hlavného kroku
    for (const id of WHO) if (B.wish(id)?.done) add('wish', id, { face: id, t: `${short(id)}'s wish came true`, u: F.at(id)[2], at: head(id), f: () => B.person(who(id)) });
    for (const id of [...WHO, ...MORE]) if (F.wants(id)) add('talk', id, { face: id, t: `${short(id)} wants to talk`, u: F.at(id)[2], at: head(id), f: () => B.tell(lane.who(id)) });
    for (const id of WHO) if (s.word[id] === -1) add('mend', id, { face: id, t: `Make it right with ${short(id)}`, u: F.at(id)[2], at: head(id), f: () => B.person(who(id)) });
    for (const o of B.spots()) { const n = o.a ? B.COST[o.a.s] : B.COST[0]; if (s.lv < o.p.at || o.a?.s > 2 || s.light < n) continue; add(o.a ? 'up' : 'plot', o.p.id, { ic: o.a ? UP : HAMMER, t: o.a ? `${B.KIND[o.a.k].name} can grow` : { square: 'Room on the square', hill: 'Room on the hill', harbour: 'Room in the harbour' }[o.p.id], u: o.p.u, at: () => { const g = B.geo(o.p); return [g.x, g.y - (o.a ? B.KIND[o.a.k].h[o.a.s - 1] * g.hu / o.p.up + 14 : 40)]; }, f: () => B.plot(o.p) }); }
    { const o = B.spots().filter(o => o.ripe).sort((a, b) => b.ripe - a.ripe)[0]; if (o) add('ripe', '', { gem: 1, t: 'Light to collect', u: o.p.u, at: () => { const g = B.geo(o.p); return [g.x, g.y - B.KIND[o.a.k].h[o.a.s - 1] * g.hu / o.p.up - 112]; }, f: () => { B.harvest(o.p); } }); }
    { const n = H.lf.due().length; if (n) add('lost', H.lf.found().length, { ic: BOX, t: n > 1 ? `${n} things to give back` : 'Something to give back', u: .40, at: () => { const g = B.bottle(); return [spotX({ u: .40 }), g.y - 30]; }, f: () => H.lf.open() }); }
    if (s.lv > 1 && B.bottleIn()) add('bottle', '', { ic: DROP, t: 'Something in the water', u: .605, at: () => { const g = B.bottle(); return [g.x, g.y - 40]; }, f: () => B.readBottle() });
    if (s.lv && H.PEOPLE.filter((p, i) => i < s.lv && s.word[p.id] !== -1).length > (s.bookN || 0)) add('book', '', { ic: BOOK, t: s.met?.book ? 'A new page in your book' : 'Your book of promises', at: null, f: () => { book.open(s.met?.book ? 2 : 0); s.bookN = Math.max(s.bookN || 0, H.PEOPLE.filter((p, i) => i < s.lv && s.word[p.id] !== -1).length); H.save(); } });
    return l;
  }
  function pick() {
    const s = S(), l = all(); if (side) { const o = l.find(o => o.key === side.key); if (o) return o; done(side); } if (!v.ready || H.puss?.fresh || v.n > 1 || now?.kind === 'build' || now?.kind === 'kin' || !s.lv) return null; const ign = s.ign || {}, met = s.met ||= {};
    const o = l.filter(o => (met[o.k] || !v.intro) && !v.seen[o.key]).map((o, i) => [o, i + 3 * Math.min(4, ign[o.key] || 0)]).sort((a, b) => a[1] - b[1])[0]?.[0]; if (!o) return null; v.n++; v.seen[o.key] = 1; (s.ign ||= {})[o.key] = (ign[o.key] || 0) + 1; if (!met[o.k]) { v.intro = 1; o.fresh = 1; met[o.k] = 1; } H.save(); return o;
  }
  const done = o => { const s = S(); if (s.ign) delete s.ign[o.key]; v.ready = 0; wait(2.6).then(() => { v.ready = 1; if (m.on && !m.sheet) pins(); }); }; // po vybavení chvíľa ticha, až potom ďalšia
  const talk = () => document.querySelector('.mini.f'), hello = async o => { await wait(.5); while (talk()) await wait(.3); if (!m.on || m.sheet) return; pose('advise', 3); say(HELLO[o.k], 4.6); };

  // ---------- značky: jedna veľká, jedna s textom a tiché menovky, ktoré vidno len pri obzeraní ----------
  const el = (cls, label, html, f, at) => { const b = document.createElement('button'); b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; b.onclick = () => { Sound.start(); if (m.on) f(); }; b.at = at; return b; };
  function tags() {
    const s = S(), l = []; H.PEOPLE.forEach((p, i) => { if (i < s.lv && p.id !== now.id && side?.id !== p.id) l.push(el('tag', p.name, short(p.id), () => B.person(i), spot(H.place(i)))); });
    for (const o of B.spots()) if (s.lv >= o.p.at && side?.id !== o.p.id && now.id !== o.p.id) l.push(el('tag', o.p.name, o.a ? B.KIND[o.a.k].name : 'Empty for now', () => B.plot(o.p), () => { const g = B.geo(o.p); return [g.x, g.y - (o.a ? B.KIND[o.a.k].h[o.a.s - 1] * g.hu / o.p.up : 30)]; }));
    if (H.dare.ready() && side?.k !== 'dare') l.push(el('tag', "Tonight's Fib", H.dare.played() ? `Tonight: ${H.dare.played().s}` : "Tonight's Fib", () => H.dare.open(), () => { const [x, y] = H.dare.spot(); return [x, y - 34]; }));
    if (H.sky.ok) { l.push(el('tag', 'The sky', 'The sky', () => H.sky.open(), () => [0, (G.L.st + 78) / G.S + 62])); for (const c of H.sky.minis()) l.push(el('tag', c.n, '', () => H.sky.open(c.s), () => { const p = H.sky.place(c); return p ? [p.x, p.b + 66] : [9e3, 0]; })), l[l.length - 1].textContent = c.n; }
    for (const o of H.homes.tags()) l.push(el('tag', o.name, o.name, () => H.visit(o.k), o.at));
    ['bak', 'clk', 'sea', 'pier', 'far'].forEach(k => { if (!lane.openTo(k) || now.k === k) return; const c = lane.count(k); l.push(el('tag', lane.STREET[k].name, lane.STREET[k].name + (c < 6 ? ` ${c}/6` : ''), () => H.leaveTo(k), () => [spotX(lane.STREET[k].pin), spotY(lane.STREET[k].pin) + 26])); }); return l;
  }
  function pins() {
    now = main(); const was = side; side = pick(); const l = []; if (now.at) l.push(el('pin now' + (now.ic ? ' plot' : ''), now.title, now.ic ? `<u>${now.ic}</u>` : `<img src="assets/face_${now.face}.webp" alt=""><u>!</u>`, () => H.go(), now.at));
    if (side && side.at) { const o = side, b = el('sd' + (o.key === was?.key ? '' : ' in'), o.t, `${o.face ? `<img src="assets/face_${o.face}.webp" alt="">` : `<i class="${o.gem ? 'gm' : ''}">${o.ic || ''}</i>`}<span></span>`, () => open(o), o.at); b.lastChild.textContent = o.t; l.push(b); }
    l.push(...tags()); $('pins').replaceChildren(...l); card($('next'), now, $('go')); $('pill').innerHTML = `<b>${S().done ? book.title().name : 'Truehaven'}</b>${B.pillHtml()}${H.wick.pill()}`; const s = S(); $('book').hidden = !s.met?.book; $('book').classList.toggle('new', side?.k === 'book'); $('bookt').textContent = side?.k === 'book' ? side.t : '';
    if (side?.fresh) { side.fresh = 0; hello(side); } tick(0);
  }
  const open = async o => { if (o.u !== undefined) { const b = G.L.b.m; H.to('cu', clamp(o.u, .5 - b, .5 + b), .5); } o.f(); };
  function tick(dt) {
    if (!m.on) return; $('pins').classList.toggle('hush', !!talk()); acc += dt; if (look > 0) { look -= dt; if (look <= 0) $('map').classList.remove('look'); } if (acc > .6) { acc = 0; if (!m.sheet && side && !all().some(o => o.key === side.key)) return pins(); }
    const W = G.W * G.S, top = G.L.st * G.S + 66, used = []; for (const b of $('pins').children) { if (!b.at) continue; const [X, Y] = b.at(), big = b.classList.contains('pin'), sd = b.classList.contains('sd'), x0 = (G.W / 2 + X) * G.S, w = big ? 34 : (b.w ||= b.offsetWidth) / 2 + 9; let x = clamp(x0, w, W - w), y = Math.max(top + (big ? 78 : 40), Y * G.S); if (!big && !sd && Math.abs(x0 - x) > w) { b.style.visibility = 'hidden'; continue; } b.style.visibility = '';
      const hh = big ? 84 : 34; for (let i = 0; i < 4; i++) { const o = used.find(o => Math.abs(o.x - x) < o.w + w - 4 && y > o.y - o.h - 4 && y - hh < o.y + 4); if (!o) break; y = o.big && Y * G.S > o.y - o.h / 2 ? o.y + hh + 12 : o.y - o.h - 8; } used.push({ x, y, w, h: hh, big }); b.style.transform = `translate(${x}px,${y}px)` + (big ? '' : ' translate(-50%,-100%)'); if (sd) b.style.setProperty('--tip', clamp(x0 - x, 26 - w, w - 26) + 'px'); }
  }
  // poobzerať sa: potiahnutie alebo ťuknutie na chvíľu ukáže menovky
  const around = () => { look = 3.8; $('map').classList.add('look'); };
  const start = () => { v = { n: 0, intro: 0, seen: {}, ready: 0 }; side = null; look = 0; acc = 0; $('map').classList.remove('look'); };
  const ready = () => { v.ready = 1; if (m.on && !m.sheet) pins(); };
  const shows = (k, id) => side?.k === k && (id === undefined || side.id === id) || k === 'plot' && now?.kind === 'build' && now.id === id || look > 0 && !!S().met?.[k];
  return { main, pins, tick, start, sync: () => { now = main(); }, ready, around, shows, card, WANT, openSide: () => side && open(side), get now() { return now; }, get side() { return side; }, get fresh() { return !v.intro && all().some(o => !S().met?.[o.k]); } };
};
