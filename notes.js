'use strict';
// Stratený zápisník Barnabyho ženy: leží v plechovej škatuli za uvoľneným kameňom na nábreží (secret.js). Písala ho v rokoch pred tou nocou a nikoho v ňom neobviňuje.
// Hádanka má pri sebe kresbu miesta; keď ho hráč nájde, kresba sa doplní a pod ňou sa dopíše druhá veta. Žiadne počítadlo, žiadny zoznam odmien, nie je to strana v Knihe.
// Po siedmich hráč zápisník dá Barnabymu, alebo ho vráti do múra; tam oň o dvanásť výhier neskôr zakopne Barnaby sám.
window.makeNotes = (G, H) => {
  const { $, clamp, wait, spotX, spotY } = G, S = () => H.S, D = () => S().sec, { h, btn } = H.B.ui, has = id => H.sec.has(id), MAX = 60;
  const TEXT = {
    moon: ['She is pretending not to look at you.', 'It winked. I told B. He said the moon has no eyes. Neither had he, until I kept at it.'],
    smoke: ['The bakery chimney knows one letter of everybody. Ask for yours.', 'It wrote my letter in the sky. Mabel saw, and looked away so it could be mine. B. was winding.'],
    boat: ["Knock on Moss's boat. Somebody under the seat keeps house.", 'Ducks. Moss has put in a blanket. He says it is for his knees. His knees are fine.'],
    tree: ['The tree by the big clock is not asleep. Only one of its eyes is.', 'It has watched everybody come home late. Otto is always last, humming my song. Better than I do.'],
    water: ['The harbour looks back, if you bother it. It is very polite about it.', 'My tin eye. I sank it so something here would look back. B. thinks it is a buoy.'],
    hill: ['Shout at the hill. It repeats you twice. Then it has an opinion.', 'It said: you first. Juno heard, and ran up with a letter for it. Nobody was in.'],
    tower: ['Do not ask the tower the time. Ask it what it keeps upstairs.', 'B. cut that door himself, for the swallows, before he owned a watch. I married the man with the saw.']
  }, IDS = Object.keys(TEXT);
  let el = null, wrap = null, now = 0, busy = 0, next_ = 0, kit = null, after = null;
  const load = () => kit ||= Promise.all([...['nb_page', 'nb_sk', 'nb_tea', 'nb_wall'].map(n => { const i = new Image(); i.src = `assets/${n}.webp`; return i.decode(); }), ...[['Fp Hand', 'caveat', 'U+0000-00FF, U+2010-2027'], ['Fp Hand', 'caveat_x', 'U+0100-02BA']].map(([n, f, r]) => { const q = new FontFace(n, `url(assets/${f}.woff2)`, { unicodeRange: r }); document.fonts.add(q); return q.load(); })]).catch(e => { console.error(e); kit = null; });
  const seen = id => (D().r || []).includes(id), see = id => { if (!seen(id)) { (D().r ||= []).push(id); H.save(); } }, all = () => IDS.every(has);
  const pages = () => ['first', ...IDS, ...(all() ? ['last', ...(D().e === 'b' && !D().ln ? [] : ['own'])] : [])];

  // ---------- písmo: slová pribúdajú jedno po druhom, akoby ich niekto práve písal ----------
  function hand(cls, t, live, t0 = 0) { const p = h('p', 'nk' + cls); t.split(' ').forEach((w, i) => { const s = h('span', '', w); if (live) { s.style.animationDelay = t0 + i * .11 + 's'; if (i < 26) Sound.noise(t0 + i * .11, .05, .025, 3400, 2300, { q: 1.6, pan: .1 }); } p.append(s, ' '); }); if (live) p.classList.add('nkw_'); return p; } // každé slovo je zvlášť, lebo jej písmo sa nakláňa doľava a riadok pritom musí ostať rovný
  const sketch = (id, full) => { const k = IDS.indexOf(id) + (full ? 8 : 0), e = h('i', 'nks'); e.style.backgroundPosition = `${(k % 4) * 100 / 3}% ${(k >> 2) * 100 / 3}%`; return e; };
  function page(id) {
    const e = h('div', 'nkp nk_' + id), d = D();
    if (id === 'first') e.append(hand('t', 'You cannot draw a town until you have really looked at it. Some things only answer the third time.'), hand('n', 'Never two on the same evening. I tried.'));
    else if (TEXT[id]) {
      const found = has(id), fresh = found && !seen(id), shut = id === 'tower' && !found && H.sec.n() < 6, [a, b] = TEXT[id], base = sketch(id, found && !fresh); e.append(base, hand('t', a)); if (found) { if (fresh) { const s = sketch(id, 1); s.classList.add('new'); base.classList.add('old'); e.append(s); see(id); } e.append(hand('a', b, fresh, .9)); }
      if (id === 'tower' && !found) { const f = h('div', 'nkf', h('p', 'nkt', 'This one last.')); if (shut) e.append(f); else if (!seen('fold')) { f.classList.add('off'); e.append(f); see('fold'); Sound.noise(.3, .5, .06, 1800, 900, { q: 1 }); } }
    } else if (id === 'last') e.append(hand('t', 'That is seven. There were more; I stopped counting, which B. will not believe. None needed a clock. Only somebody who stood still and asked again.', !seen('last')), hand('a', 'P.S. B., the stone has been loose since the day we moved in. I wanted you to find this yourself. If somebody hands it to you, that will do. Say thank you.', !seen('last'), 3.2)), see('last');
    else own(e, d);
    return e;
  }
  const crayon = () => H.badge.CRAY[S().kt?.c || 0] || '#2353b4', clean = t => t.replace(/[^\p{L}\p{N} '.,!?&:;()-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX);
  function own(e, d) { // posledná strana: hráčov riadok a rozhodnutie, čo so zápisníkom
    e.style.setProperty('--ink', crayon()); const third = H.sec.third(), done = d.e === 'b' || third;
    if (done) { if (d.ln) e.append(hand('o', d.ln)); if (third) { const f = !seen('b'); e.append(hand('b', 'Found. Ten to two. I looked down first. Then up. B.', f, .7)); see('b'); } return; }
    const i = document.createElement('input'); i.className = 'nki'; i.maxLength = MAX; i.value = d.ln || ''; i.placeholder = 'Room for one line of yours'; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'A line of your own'); i.addEventListener('input', () => { d.ln = clean(i.value); H.save(); Sound.noise(0, .04, .03, 3400, 2300, { q: 1.6 }); }); i.addEventListener('keydown', q => { if (q.key === 'Enter') i.blur(); }); e.append(i);
    if (d.e === 'w') return e.append(btn('nkl', () => give(), h('b', '', 'Give it to Barnaby after all'))), 0;
    e.append(h('div', 'nkc', btn('nkl', () => give(), h('b', '', 'Give it to Barnaby'), h('small', '', 'He reads her words tonight.')), btn('nkl', () => put(), h('b', '', 'Put it back'), h('small', '', 'He may find it himself. One day.'))));
  }

  // ---------- okno ----------
  const size = () => { const W = G.W * G.S, HH = G.H * G.S, p = Math.min(W - 28, (HH - (G.WIDE ? 28 : 150)) / 1.3256, 440); el?.style.setProperty('--p', p + 'px'); };
  function shell() { el?.remove(); el = h('div'); el.id = 'nbk'; const x = btn('nkx', close, '×'); x.setAttribute('aria-label', 'Close'); el.append(x); $('ui').append(el); H.m.sheet = 2; $('map').classList.add('sheeted'); $('say').classList.remove('on'); document.querySelectorAll('.mini').forEach(q => q.remove()); size(); requestAnimationFrame(() => el?.classList.add('on')); return el; }
  async function open(first, own_) { // own_ = leží otvorený na Barnabyho pulte
    if (el || !H.m.on && !own_) return; const d = D(), e = shell(); await load(); if (el !== e) return; Sound.lift();
    if (first || d.e === 'b' && !own_) { // diera v múre; prvý raz so zápisníkom, neskôr s lístkom od Barnabyho
      const gone = d.e === 'b', i = new Image(); i.src = `assets/${gone ? 'nb_wall0' : 'nb_wall'}.webp`; i.alt = gone ? 'An empty tin box behind the stone' : 'A tin box behind the stone, with a notebook in it'; const go = () => { q.remove(); book(); }, q = h('div', 'nkh', h('div', '', i, gone ? h('p', 'nkz', 'On my counter. Come in and read. Mind the bookmark. B.') : null), btn('cta', go, gone ? 'Read it' : 'Take it out')); i.addEventListener('click', go); e.append(q); return;
    } book();
  }
  function book() { const d = D(), l = pages(), f = d.f.find(id => !seen(id) && l.includes(id)), at = d.p === undefined ? 'first' : H.sec.third() && !seen('b') ? 'own' : f || (all() && !seen('last') ? 'last' : d.p); now = Math.max(0, l.indexOf(at)); wrap = h('div', 'nkw'); const L = btn('nkv l', () => turn(-1), '‹'), R = btn('nkv r', () => turn(1), '›'); L.setAttribute('aria-label', 'Previous page'); R.setAttribute('aria-label', 'Next page'); el.append(wrap, L, R); wrap.append(page(l[now])); if (d.p === undefined) R.classList.add('hey'); d.p = l[now]; H.save(); arrows(); swipe(); Sound.noise(0, .3, .08, 900, 2400, { q: .8 }); }
  const arrows = () => { const l = pages(); el.querySelector('.nkv.l').classList.toggle('no', now < 1); el.querySelector('.nkv.r').classList.toggle('no', now >= l.length - 1); };
  function turn(k) {
    const l = pages(), n = now + k; if (busy) { next_ = k; return; } if (!wrap || n < 0 || n >= l.length) return; busy = 1; next_ = 0; el.querySelector('.hey')?.classList.remove('hey'); const old = wrap.lastElementChild, p = page(l[n]); now = n; D().p = l[n]; H.save(); arrows(); Sound.noise(0, .32, .09, 1000, 2600, { q: .8, pan: k * -.3 }); Sound.noise(.26, .06, .06, 700, 300);
    const fr = [{ transform: 'rotateY(0deg)', filter: 'brightness(1)' }, { transform: 'rotateY(-60deg)', filter: 'brightness(.72)', offset: .6 }, { transform: 'rotateY(-92deg)', filter: 'brightness(.5)' }], done = q => { if (!q.isConnected) return; q.remove(); busy = 0; if (next_) turn(next_); }; /* kto listuje rýchlo, tomu sa druhé ťuknutie nestratí */ if (k > 0) { wrap.prepend(p); const a = old.animate(fr, { duration: 420, easing: 'cubic-bezier(.45,.05,.6,1)' }); a.onfinish = () => done(old); } else { wrap.append(p); const a = p.animate([...fr].reverse().map(({ offset, ...q }, i) => i === 1 ? { ...q, offset: .4 } : q), { duration: 420, easing: 'cubic-bezier(.3,.6,.4,1)' }); a.onfinish = () => done(old); }
    setTimeout(() => done(old), 900);
  }
  function swipe() { let x0 = null; wrap.addEventListener('pointerdown', e => { x0 = e.target.closest('button,input') ? null : e.clientX; }); wrap.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0, r = wrap.getBoundingClientRect(); x0 = null; if (Math.abs(d) > 36) turn(d < 0 ? 1 : -1); else if (Math.abs(d) < 10) turn(e.clientX > r.left + r.width * .35 ? 1 : -1); }); }
  function close() { if (!el) return; const e = el, f = after; el = wrap = after = null; busy = next_ = 0; document.activeElement?.blur?.(); e.classList.remove('on'); setTimeout(() => e.remove(), 300); H.m.sheet = 0; $('map').classList.remove('sheeted'); Sound.clink(.5); if (H.m.on) H.nx.pins(); f?.(); }

  // ---------- čo s ním ----------
  const quiet = () => H.sec.quiet();
  async function give() {
    const d = D(); if (d.e === 'b') return; d.e = 'b'; d.ew = H.kin.total(); H.save(); close(); $('map').classList.add('news'); quiet(); $('say').classList.remove('on');
    try { const m = G.L.b.m, own_ = H.homes.stg('clk') > 9, u = own_ ? .652 : H.place(1).u, at = () => H.stroll.at(); H.to('cu', clamp(u, .5 - m, .5 + m), 1); H.stroll.read(); await wait(1.2); Sound.tock(); Sound.tone(196, .05, .5, .10, { to: 262, wet: .5 }); await wait(.9); H.F.bubble('barn', 'It leans left. Her writing. I had it leaning right, all these years.', ...at(), null, 1); await wait(6.6); quiet(); H.F.bubble('barn', 'She says to thank you. Thank you.', ...at(), null, 1); H.sec.song(.09, 8); await wait(5); H.F.bubble('barn', '...The next one I find myself.', ...at(), null, .6); await wait(5.4); quiet(); if (H.m.on && !H.m.sheet) { G.pose('l_ur', 5); G.say('He said thank you. Out loud. Write that down.', 5); await wait(4.6); } } finally { $('map').classList.remove('news'); H.nx.pins(); }
  }
  function put() { const d = D(); d.e = 'w'; d.ew = H.kin.total(); H.save(); after = () => H.sec.shut(); close(); }
  const said = () => D().ln ? 'One line in another hand. Yours. I have read it four times. I shall not say which word I liked.' : 'It lies open on the counter. Every morning at another page. I do not turn them.';
  const counter = () => { D().h |= 16; H.save(); return H.F.bubble('barn', said(), ...H.stroll.at(), null, 1.4); };
  const fresh = () => { const d = D(); if (d?.e !== 'b' || d.h & 16) return ''; d.h |= 16; H.save(); return said(); }; // prvé, čo Barnaby povie, keď k nemu hráč potom príde, nech vojde ktorýmikoľvek dverami
  addEventListener('resize', () => el && size());
  return { open, close, turn, give, put, counter, fresh, load, pages, get on() { return !!el; }, get page() { return pages()[now]; } };
};
