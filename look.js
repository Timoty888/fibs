'use strict';
// Skriňa: sklo pre guľky a šály pre Fibs. Nič z toho hru neuľahčí, je to vidieť. Každý kus je za niečo iné,
// takže skriňa zároveň hovorí, čo všetko sa v meste dá robiť. Sklo aj vzory šálov kreslí render.js (skin, SC).
window.makeLook = (G, H) => {
  const { wait, any, say, pose, P, rnd, fox } = G, { h, btn, img } = H.B.ui, S = () => H.S, k = () => S().lk ||= { g: 0, s: 0, got: [] }, $ = id => document.getElementById(id);
  const three = q => { const l = H.lane.STREET[q].levels; return [l.reduce((n, d) => n + (((S().done || {})[d.id] || 0) > 2 ? 1 : 0), 0), l.length]; }, num = (n, of) => [Math.min(n, of), of];
  const GLASS = [
    { id: 'g0', t: 'Plain glass', say: 'Back to normal. Whatever that is.' },
    { id: 'g1', t: 'Candy glass', how: "Finish every door in Baker's Row", did: "For every door in Baker's Row.", n: () => num(H.lane.count('bak'), H.lane.STREET.bak.levels.length), from: 'Mabel dipped them. Do not lick the board.', say: 'I licked one. Worth it.' },
    { id: 'g2', t: 'Frost glass', how: "Win all three stars behind every door in Clockmakers' Steps", did: 'For three stars behind every clock door.', n: () => three('clk'), from: 'Barnaby left the window open. For exactly one hour.', say: 'My paw stuck to one. Do not ask.' },
    { id: 'g3', t: 'Soap bubble', how: 'Win all three stars behind every door on Saltwater Steps', did: 'For three stars on all of Saltwater Steps.', n: () => three('sea'), from: 'Juno washed them. All of them. With great joy.', say: "They don't pop. I mean, they do. You know what I mean." },
    { id: 'g4', t: 'Midnight glass', how: 'Work all seven odd nights, one for each day', did: 'For all seven stamps, one for each odd night.', n: () => num(H.week.count(), 7), from: 'Seven nights, melted into glass.', say: 'Now you can see what I see at night. Everything.' },
    { id: 'g5', t: 'Gold leaf', how: 'Win all three stars everywhere on the white pier', did: 'For three stars everywhere on the white pier.', n: () => three('pier'), from: 'Real gold. I bit it.', say: 'Fancy. Suspiciously fancy.' },
    { id: 'g6', t: 'Storm glass', how: 'Work 25 night shifts', did: 'For 25 night shifts.', n: () => num(S().night || 0, 25), from: 'Moss caught a storm. He keeps the rest in a jar.', say: 'It tickles. In a loud way.' },
    { id: 'g7', t: 'Pearl glass', how: 'The last crate from the night boat', did: 'For opening every crate from the night boat.', n: () => [H.crate.c().got.length, 9], say: 'It looks like the moon broke. Nicely.' }];
  const SCARF = [
    { id: 's0', t: 'Her own', say: 'Ah. That one. You would not understand.' },
    { id: 's1', t: "Mabel's knitting", how: 'Finish chapter one', did: 'For chapter one. All of it.', n: () => num(S().ch ? 1 : 0, 1), from: 'Mabel knitted it for Fibs. It took her four years.', say: 'It itches. I am never taking it off.' },
    { id: 's2', t: 'Post stripes', how: 'Give back all twelve lost things', did: 'For twelve lost things, all given back.', n: () => num(Object.keys(S().rt || {}).length, 12), from: 'Juno says you are in the club now. There is a club.', say: 'Do I have to run now? I will not run.' },
    { id: 's3', t: 'Sailor stripes', how: 'Light the lighthouse', did: 'For lighting the lighthouse.', n: () => num(H.lane.count('pier'), 6), from: 'Moss wore it at sea. He says it never got wet. Fib.', say: 'Aye aye. I outrank Moss now.' },
    { id: 's4', t: 'Gold thread', how: 'Read Fibs right 15 times', did: 'For reading Fibs right 15 times.', n: () => num(S().fib?.ok || 0, 15), from: 'You catch her often. She respects that. A little.', say: 'You only got this because I let you. Obviously.' },
    { id: 's5', t: 'Confetti', how: 'A friend answers your card', did: 'For a friend who answered your card.', n: () => num(Object.keys(S().pc?.kn || {}).length, 1), from: 'Somebody out there looked at your town. And at you.', say: 'You have a FRIEND? Since when?' },
    { id: 's6', t: 'Night sky', how: 'Draw three constellations', did: 'For three constellations of your own.', n: () => num((S().sky?.c || []).length, 3), from: 'Barnaby counted the stars on it. Forty one.', say: 'I am dressed as Tuesday.' }];
  const TOY = H.crate.TOYS.map((t, i) => ({ id: 't' + i, t: t.t, toy: 1, how: 'It comes in a crate on the night boat', n: () => [0, 1], say: t.say[0] }));
  const ALL = [...GLASS, ...SCARF, ...TOY], of = id => ALL.find(o => o.id === id), have = o => o.toy ? H.crate.c().got.includes(+o.id[1]) : !o.how || k().got.includes(o.id), ready = o => { if (!o.how) return true; const [a, b] = o.n(); return a >= b; };
  const due = () => ALL.filter(o => o.how && !have(o) && ready(o) && !(H.lane?.ln.on && (o.id === 's1' || H.lane.ln.k === 'far'))) /* na druhom brehu je príbeh dvoch líšok, okno s darčekom počká domov; */ /* šál za kapitolu príde doma v meste, nie uprostred Verinho príbehu */, mine = () => ALL.filter(have).length;
  const pic = (o, cls = '') => { if (o.toy) return img(`toy_${+o.id[1] + 1}`, ''); const i = o.id[0] === 'g' ? +o.id[1] : 8 + +o.id[1], e = h('i', 'lk ' + cls); e.style.backgroundPosition = `${i % 5 * 25}% ${(i / 5 | 0) * 50}%`; return e; };
  const wears = o => o.toy ? H.crate.on() === +o.id[1] : o.id[0] === 'g' ? k().g === +o.id[1] : k().s === +o.id[1];
  function put(o) { if (o.toy) return H.crate.put(+o.id[1]); const q = k(); if (o.id[0] === 'g') { q.g = +o.id[1]; if (q.g) S().hadg = 1; } else { q.s = +o.id[1]; fox.sv += 6; } H.save(); Sound.special(); }
  // ---------- skriňa ----------
  function open(last) {
    const top = h('div', 'lfsay'); if (last?.q) { top.className = 'lfsay on'; top.append(img('face_fibs', 'Fibs'), h('q', '', last.q)); const m = last.toy !== undefined && H.crate.mine(last.toy); if (m) { top.className = 'lfsay on let'; top.replaceChildren(h('span', '', h('i', '', H.crate.TOYS[last.toy].note), h('b', '', `You wrote: “${m}”`))); } } else if (last?.how) { const [a, b] = last.n(); top.append(h('span', '', h('b', '', last.how), b > 1 ? h('small', '', `${a} of ${b}`) : '')); } else top.append(h('span', '', mine() < 3 ? 'Everything here has a story. Tap one to see how to get it.' : 'Tap one to wear it.'));
    const row = (t, l) => [h('h4', 'lkh', t), h('ul', 'lf lkl', ...l.map(o => { const y = have(o), nw = !y && ready(o), b = btn(y ? 'y' + (wears(o) ? ' w' : '') : nw ? 'y nw' : 'no' + (last === o ? ' on' : ''), () => { if (nw) { k().got.push(o.id); put(o); return open({ q: o.say }); } if (!y) { Sound.tick(0); return open(o); } if (!wears(o)) put(o); open({ q: o.say, toy: o.toy && +o.id[1] }); }, h('span', '', pic(o)), h('small', '', o.toy && !y ? 'In a crate' : o.t)); if (nw) b.append(h('em', '', 'New')); else if (!y) { const [a, c] = o.n(); if (a && c > 1) b.append(h('em', '', `${a}/${c}`)); } b.setAttribute('aria-label', y ? `${o.t}${wears(o) ? ', in use' : ''}` : nw ? `${o.t}, new` : `${o.t}, locked. ${o.how}`); return h('li', '', b); }))];
    const e = $('sheet'), y = H.m.sheet ? e.scrollTop : 0; H.B.ui.panel('The wardrobe', `${mine()} of ${ALL.length}. Nothing here makes the game easier. Only prettier.`, top, ...row('Glass for the marbles', GLASS), ...row('Scarves for Fibs', SCARF), ...row(`On the windowsill: ${TOY.filter(have).length} of ${TOY.length}`, TOY.filter(have).concat(TOY.find(o => !have(o)) || [])), btn('cta', () => H.B.close(), 'Done')); e.scrollTop = last?.how ? 0 : y;
  }
  // ---------- nový kus: ukáže sa sám, hneď ako si ho hráč zaslúži ----------
  async function reveal() { // naraz jeden, ďalšie počkajú na ďalší návrat: dve okná za sebou sú otrava
    const o = due()[0]; if (!o || H.m.sheet) return false; k().got.push(o.id); H.save(); await one(o); if (H.m.on && !H.m.sheet && worn === o) await wait(2.8); /* čo o šatke povie, nech dopovie: hneď po nej ju prekričala pozvánka na strechu */ return true;
  }
  let worn = null; const one = o => new Promise(r => { worn = null;
    const g = o.id[0] === 'g', big = pic(o, 'big'), end = f => { H.B.onClose = null; H.B.close(); r(); f?.(); }; Sound.win(); H.B.ui.panel(o.t, g ? 'New glass for your marbles' : 'A new scarf for Fibs', h('div', 'lkn', big), h('p', 'fx', o.from), h('p', 'fx lkw', o.did), btn('cta', () => end(() => { put(o); worn = o; pose('happy', 2.4); say(o.say, 3.6); }), g ? 'Play with it' : 'Put it on her'), btn('txt', () => end(), 'Keep it in the wardrobe')); $('sheet').classList.add('lkr'); H.B.onClose = () => { $('sheet').classList.remove('lkr'); r(); };
    wait(.35).then(() => { G.firework?.(); for (let i = 0; i < 26; i++) P(i % 2 ? 'flare' : 'dot', rnd(-200, 200), G.H * .3 + rnd(-120, 120), rnd(-200, 200), rnd(-420, -80), rnd(.6, 1.4), rnd(8, 24), [2.4, 1.7, .7], { g: 600, tw: 1 }); });
  });
  const strip = () => btn('lfb', () => open(), h('span', '', pic(k().g ? GLASS[k().g] : SCARF[k().s])), h('b', '', 'The wardrobe'), h('small', '', mine() < ALL.length ? `${mine()} pieces` : 'Every piece'));
  return { open, due, reveal, strip, of, ALL, GLASS, SCARF, pic, have, put, k, get glass() { return S()?.lk?.g || 0; }, get scarf() { return S()?.lk?.s || 0; } };
};
