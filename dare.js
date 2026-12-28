'use strict';
// Tonight's Fib: každú noc jedna doska, pre všetkých rovnaká (aj guľky, ktoré dopadnú). Hrá sa na počet svetiel, nedá sa prehrať a sviečku nestojí.
// Fibs ju odohrala tiež (jej výsledok je naozajstná hra skúšobného hráča, tabuľka SC) a povie číslo, ktorému sa dá, ale nemusí veriť.
// Potom je rad na hráčovi: kamarátovi pošle odkaz s pravdou alebo s klamstvom. Kamarát hrá tú istú dosku, háda a pošle odpoveď späť. Bez servera, všetko je v odkaze.
window.makeDare = (G, H) => {
  const { $, N, any, clamp, lerp, wait, sc, st, lvl, A, say, pose, word, spotX, spotY, town, SPOTS, spr } = G, { h, btn, img, panel, close } = H.B.ui, S = () => H.S;
  const NAME = ['hearts', 'stars', 'clovers', 'drops', 'moons'], MOVE = ['calm', 'clock', 'tide', 'heat', 'wheel'], TWIST = ['lucky', 'suns', 'long', 'echo', 'comets', 'ball'], T0 = 20812, SITE = 'https://timoty888.github.io/fibs/';
  const SC = 'j89bfac6ilcc9m87f7g8cw6oa77sbdd5dg8r8ad4da6aa2bdav9c7a9k8gfcid8v8k8yjtbe96dd99eeeh8hb077i3cn7y7sdmmh8sbaan7vfd6thw8t8pc3gp8r8jccmy9yb3h395eofff79z76ko'; // skóre skúšobného hráča: dve číslice v sústave 36 na jednu noc, od noci T0 (testy/noci.js)
  const day = () => { const d = new Date(Date.now() - 4 * 36e5); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }; // noc sa končí o štvrtej ráno

  // ---------- doska jednej noci ----------
  function make(d) {
    const r = G.lcg(d * 2654435 + 91), mv = MOVE[d % 5], tw = TWIST[(d + Math.floor(d / 5) * (d < 20815 ? 1 : 2)) % 6] /* 30 rôznych nocí; do 27. 12. 2026 sa dokola striedalo len päť */, c = r() * 5 | 0, cells = []; while (cells.length < 4) { const q = [2 + (r() * 3 | 0), 1 + (r() * 5 | 0)]; if (!cells.some(z => Math.abs(z[0] - q[0]) + Math.abs(z[1] - q[1]) < 2)) cells.push(q); }
    const TIP = { lucky: `Tonight ${NAME[c]} shine three times.`, suns: 'Two suns on the board. I did not put them there.', long: 'Sixteen moves tonight. The moon is late.', echo: 'Chains shine double tonight.', comets: 'Three comets. Count them. I did.', ball: 'The big ball is full. Somebody fed it.' }[tw];
    const NOTE = { lucky: `${NAME[c][0].toUpperCase() + NAME[c].slice(1)} shine three times`, suns: 'Two suns to start with', long: 'Four extra moves', echo: 'Chains shine double', comets: 'Three comets to start with', ball: 'The big ball starts full' }[tw], HOW = { calm: 'The board stands still', clock: 'The middle turns', tide: 'The low rows drift', heat: 'Marbles rise', wheel: 'The board turns' }[mv];
    return { id: 'dare', job: 'glow', day: d, seed: d * 7 + 3, calm: 1, tw, how: HOW, note: NOTE, lucky: tw === 'lucky' ? c : -1, echo: tw === 'echo', pre: tw === 'suns' ? cells.slice(0, 2).map(q => [...q, 6]) : tw === 'comets' ? cells.slice(0, 3).map(q => [...q, 5]) : null, charge: tw === 'ball' ? 1 : .25, moves: tw === 'long' ? 16 : 12, need: 200, move: mv === 'calm' ? {} : { [mv]: mv === 'wheel' ? 3 : 1 }, kind: mv === 'calm' || mv === 'heat' ? undefined : mv, goal: 'Light all you can', goalLong: 'Light all you can', word: 'LIGHT IT UP!', win: 'WHAT A NIGHT!', tip: 'Every pop is a light. ' + TIP, mid: {}, cl: .5 };
  }
  // čo Fibs na tejto doske naozaj spravila (t) a čo o tom tvrdí (c)
  function fibs(d) {
    const r = G.lcg(d * 40503 + 17), i = (d - T0) * 2, a = r(), t = i >= 0 && i + 1 < SC.length ? parseInt(SC.slice(i, i + 2), 36) : Math.round(397 * (.6 + a * .8)), lie = r() < .55, up = r() < .75, c = Math.round(t * (up ? 1.14 + r() * .5 : .62 + r() * .24));
    return { t, lie, c: lie ? c : t };
  }
  const played = () => { const q = S().dare; return q?.d === day() ? q : null; }, clean = s => String(s || '').replace(/[<>{}&"|]/g, '').trim().slice(0, 12), GN = 'fp_me', me = () => { let g = ''; try { g = localStorage.getItem(GN); } catch (e) {} return clean(S().name || g); };

  // ---------- triky na cestu: s číslom sa dá poslať aj Fibs, každú noc ponúka iné tri ----------
  const PR = [['steal', 'The thief', 'I fish one marble out. Quietly.'], ['fog', 'The fog', 'I breathe on the glass. Slowly.'], ['photo', 'The photo', 'I change one marble. Smile!'], ['shell', 'Three cups', 'I hide a comet. I shuffle fast.'], ['sing', 'The song', 'I sing. They sing it back. Or not.'], ['hide', 'Hide and seek', 'I hide. They look. They always look twice.'], ['mouse', 'The mouse', 'I wind him up. He runs off with a comet.'], ['stare', 'The stare', 'I look. They look. I never blink. Almost.'], ['sign', 'The sign', 'I write a sign. The spelling is very good.']];
  const WON = [n => `${n} caught your thief.`, n => `${n} wiped your fog away.`, n => `${n} found what you changed in the photo.`, n => `${n} found the right cup.`, n => `${n} sang your song back.`, n => `${n} found Fibs. Every time.`, n => `${n} caught your mouse.`, n => `${n} stared Fibs down.`, n => `${n} saw right through your sign.`], LOST = ['Your thief got away with a marble.', 'Your fog worked. A bit too well.', 'Nobody noticed your photo trick.', 'Your three cups worked. Wrong cup!', 'Your song won. Fibs will not stop humming it.', 'Fibs is still hiding. Tell her it is over.', 'Your mouse got home. With the comet.', 'Your stare won. Nobody can look at Fibs for long.', 'Your sign worked. Spelling and all.'];
  const crew = d => { const r = G.lcg(d * 911 + 5), l = PR.map((_, i) => i); while (l.length > 3) l.splice(r() * l.length | 0, 1); return l; };

  // ---------- odkaz: všetko, čo druhý telefón potrebuje; pravda je v ňom zamiešaná, aby sa nedala prečítať očami ----------
  const KEY = 'fibsandpromises', mix = i => KEY.charCodeAt(i % 15) + i * 7 & 255;
  const enc = a => { const b = new TextEncoder().encode(a.join('|')); let c = 7, s = ''; b.forEach((v, i) => { c = c * 31 + v & 255; s += String.fromCharCode(v ^ mix(i)); }); return btoa(s + String.fromCharCode(c)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function open_(hash, k) { // rozbalí odkaz na políčka; poškodený alebo upravený odkaz vráti null
    const m = /^#(\w)\.([\w-]{8,1200})$/.exec(hash || ''); if (m?.[1] !== k) return null;
    try {
      const s = atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), n = s.length - 1, b = new Uint8Array(n); let c = 7; for (let i = 0; i < n; i++) { b[i] = s.charCodeAt(i) ^ mix(i); c = c * 31 + b[i] & 255; } if (c !== s.charCodeAt(n)) return null;
      return new TextDecoder().decode(b).split('|');
    } catch (e) { return null; }
  }
  function read(hash) {
    try {
      const a = open_(hash, 'f'); if (!a) return null; const [v, d, name, t, cl, to, tt, tc, tb, tr, tw, id] = a, num = x => clamp(Math.round(+x) || 0, 0, 9999), pr = /^[0-8]$/.test(tr || '') ? +tr : undefined; if (v !== '1' || !(+d > T0 - 5 && +d < T0 + 9000)) return null;
      return { d: +d, name: clean(name) || 'Somebody', t: num(t), c: num(cl), id: /^[0-9a-z]{4}$/.test(id || '') ? id : '', pr: to ? undefined : pr, re: !to ? null : { name: clean(to) || 'You', t: num(tt), c: num(tc), b: +tb, pr, pw: +tw || 0 } };
    } catch (e) { return null; }
  }
  const link = (a, k = 'f') => (/github\.io$|^localhost$|^127\./.test(location.hostname) ? location.origin + location.pathname : SITE) + `#${k}.` + enc(a);
  async function post(t) { try { if (navigator.share) { await navigator.share({ text: t }); return 1; } } catch (e) { if (e.name === 'AbortError') return 0; } try { await navigator.clipboard.writeText(t); return 2; } catch (e) { return 3; } }

  // ---------- hra ----------
  let riv = null, aim = null, over = 0, half = 0, going = 0, guest = 0;
  const rival = d => { const f = fibs(d); return { d, name: 'Fibs', fox: 1, t: f.t, c: f.c }; };
  async function play(q) {
    if (going) return; going = 1; riv = q; over = half = 0; const d = make(q.d); d.need = Math.max(20, q.c); H.B.onClose = null; for (const w of G.words) w.hold = false; await H.leave(); H.cur = d; G.tricks.hire(q.pr === undefined ? null : { k: PR[q.pr][0], who: q.name }); pose('advise', 4);
    if (!q.fox) { say(H.pals.hint(q) ? `${q.name} says ${q.c}. ${H.pals.hint(q)}` : `${q.name} says ${q.c}. Same board. Same marbles.`, 4.4); await wait(2.2); } /* Fibsine číslo bolo práve v okne, druhý raz ho netreba */ await H.play({}); going = 0;
  }
  function turn() { // medzi ťahmi: komu sa darí
    if (H.cur?.id !== 'dare' || st.over || !riv) return 0; const n = lvl.have;
    if (!over && n >= riv.c) { over = 1; word('IN THE LEAD!', G.L.by - 60, 1.2, 4); Sound.star(1); pose('tense', 2.4); say(riv.fox ? any(['That is MY number. Put it back.', 'Fine. I was tired when I played it.', 'You passed me. I was not looking.', 'Careful. It is windy up there.', 'That is allowed. I checked. Sadly.', 'Oh. You are good. Who told you to be good?']) : `You passed ${riv.name}. If that number was real.`, 3.6); return 1; }
    if (!half && st.moves <= 5) { half = 1; pose(over ? 'tense' : 'l_r', 2.4); say(over ? any(['You can stop now. No? No.', 'Show off.', 'Leave some for tomorrow.', 'Now you are just being rude.', 'I am clapping. Very quietly.']) : riv.c - n > riv.c * .5 ? any(['Slow start. Or a very clever one.', 'Chains, dear. Chains.', 'It looks bad. I have seen worse. I have DONE worse.', 'Take your time. My number is not going anywhere.']) : any([`${riv.c - n} to go. I am not nervous.`, 'You are close. I hate close.', `Only ${riv.c - n}. I stopped counting. I did not.`, 'Do not look at my number. Look at the marbles.']), 3.4); return 1; }
    return 0;
  }
  const pay = (s, n) => { s.due = (s.due || 0) + n; }, keep = (s, d) => { const l = s.dn ||= []; if (!l.includes(d)) l.push(d); if (l.length > 60) l.shift(); };
  function store(f) { // hosť z odkazu má na obrazovke cudzie rozsvietené mesto: do svojho sa mu zapíše len to, čo naozaj získal
    if (!guest) { f(S()); return H.save(); } try { const s = JSON.parse(localStorage.getItem(H.KEY) || 'null'); if (!s?.seen) return; f(s); localStorage.setItem(H.KEY, JSON.stringify(s)); } catch (e) {} }
  async function won() {
    const you = lvl.have, q = riv; st.over = true; await wait(.2); if (!q.fox) return judge(q, you);
    pose('advise', 3); say(`${you} lights. Hm.`, 2.2); await wait(2.1); const f = fibs(q.d), a = await G.tells.claim(f.c, f.lie); if (!a) return; /* hráč medzitým odišiel do mesta */
    word(f.lie ? a.right ? 'CAUGHT!' : 'FOOLED!' : a.right ? 'TRUE!' : 'IT WAS TRUE!', G.L.by - 60, 1.3, 5); if (a.right) Sound.star(2); else Sound.no(); pose(a.right ? f.lie ? 'wow' : 'happy' : f.lie ? 'happy' : 'tense', 4);
    say(f.lie ? a.right ? f.c > f.t ? `Fine. ${f.t}. The moon was in my eyes.` : `${f.t}, actually. I wanted you to feel safe.` : `It was ${f.t}. You should see your face.` : a.right ? any([`${f.t}. You believed me. Odd feeling.`, `${f.t}. Honest fox. Mostly.`]) : `It WAS ${f.t}. The one time I tell the truth.`, 6, a.note); await wait(3.6);
    const n = 15 + (you > f.t ? 5 : 0) + (a.right ? 10 : 0); store(s => { s.dare = { d: q.d, s: you, c: f.c, t: f.t, r: +a.right }; keep(s, q.d); pay(s, n); }); Sound.win(); result(S().dare, n);
  }

  // ---------- karty ----------
  const ball = n => h('i', 'ini', (n || '?')[0].toUpperCase()), face = q => { const p = H.pals.find(q); return p ? H.pals.ball(p) : ball(q.name); }, side = (pic, name, n, win, said) => h('div', 'dc' + (win ? ' y' : ''), pic, h('b', '', String(n)), h('small', '', name), said !== undefined && said !== n ? h('s', '', `said ${said}`) : null);
  const duel = (you, q, p) => { const a = side(ball(me() || 'You'), 'You', you, you >= q.t), b = side(q.fox ? img('face_fibs') : p ? H.pals.ball(p) : ball(q.name), q.name, q.t, q.t >= you, q.c), n = p && H.pals.score(p); if (p) { a.append(H.pals.ours(p)); b.append(H.pals.theirs(p)); } return h('div', 'duel', a, n ? h('em', 'scr', n) : null, b); };
  const FIB = (v, t) => { const k = v / Math.max(1, t); return v === t ? ['the truth', 'The truth. Bold. Nobody ever believes the truth.'] : k > 1.7 ? ['a huge fib', 'Nobody will swallow that. I love it.'] : k > 1.35 ? ['a big fib', 'Greedy. Keep a straight face when you send it.'] : k > 1.1 ? ['a fib', 'Mm. Believable. I am almost proud of you.'] : k > 1 ? ['a tiny fib', 'A tiny one. Tiny ones are the best ones.'] : k > .8 ? ['a sly fib', 'Less than you did? Oh, that is sneaky.'] : ['a modest fib', 'Too modest. Modest people are hiding something.']; };
  function along(d, c) { // tri triky na cestu; ďalšie ťuknutie výber zruší
    let k; const l = crew(d).map(i => { const b = btn('', () => { k = k === i ? undefined : i; for (const x of l) x.setAttribute('aria-pressed', x === b && k !== undefined); c.textContent = k === undefined ? 'Fine. I will stay in.' : PR[i][2]; Sound[k === undefined ? 'tick' : 'special'](); G.pose(k === undefined ? 'kind' : 'l_r', 1.6); }, h('i', '', ''), PR[i][1]); b.firstChild.style.backgroundPosition = `${i * 12.5}% 0`; b.setAttribute('aria-pressed', false); return b; });
    return { el: h('div', 'prk', h('b', '', 'Send Fibs along with a trick?'), h('div', '', ...l)), get k() { return k; } };
  }
  function tell(you, q) { // posúvač: povieš pravdu, alebo si trochu prihreješ polievočku?
    const to = q && !q.fox ? q.name : '', lo = Math.round(you * .4), hi = Math.max(you + 30, Math.round(you * 2.1)), n = h('b', '', String(you)), t = h('small', '', 'the truth'), pl = to ? H.pals.find(q) : aim, ps = pl && H.pals.sum(pl), c = h('q', '', ps?.caught > 1 ? `${pl.n} saw through ${ps.caught} of your fibs. Think.` : ps?.got > 1 ? `${pl.n} believed ${ps.got} of your fibs. So far.` : 'The truth? Or something nicer?'), r = h('input'), nm = me() ? null : h('input', 'nm'); let v = you, was = 'the truth'; const fox = to ? null : along(q?.d ?? S().dare.d, c), sn = G.tricks.sent;
    Object.assign(r, { type: 'range', min: lo, max: hi, step: 1, value: you }); r.setAttribute('aria-label', 'The number you tell'); const paint = () => r.style.setProperty('--p', (r.value - lo) / (hi - lo) * 100 + '%'); paint();
    r.oninput = () => { v = +r.value; if (Math.abs(v - you) <= (hi - lo) * .014) v = you; const [a, b] = FIB(v, you); n.textContent = v; paint(); if (a !== was) { was = a; t.textContent = a; c.textContent = b; t.className = v === you ? '' : 'f'; Sound.tick(v === you ? 0 : .3); } };
    if (nm) { nm.maxLength = 12; nm.placeholder = 'your name'; nm.autocomplete = 'off'; nm.spellcheck = false; nm.setAttribute('aria-label', 'Your name'); }
    const go = btn('cta', async () => {
      if (nm) { const x = clean(nm.value); if (!x) { nm.classList.remove('no'); void nm.offsetWidth; nm.classList.add('no'); Sound.no(); return nm.focus(); } if (guest) try { localStorage.setItem(GN, x); } catch (e) {} store(s => { s.name ||= x; }); nm.blur(); }
      const d = q?.d ?? S().dare.d, u = link(['1', d, me() || 'Somebody', you, v, ...(to ? [to, q.t, q.c, +!!q.b, ...(q.pr !== undefined && sn?.done ? [q.pr, sn.ok] : ['', ''])] : ['', '', '', '', fox.k ?? '', '']), H.pals.mine()]), text = to ? `I played your board, ${to}. I lit ${v}. Do you believe me?` : `${aim ? aim.n + ', ' : ''}I lit ${v} lights in Truehaven tonight. Do you believe me? Same board for you${fox.k !== undefined ? ', and I sent you a fox' : ''}:`, k = await post(`${text}\n${u}`);
      if (!k) return; if (to) H.pals.told(q, 'a' + d, v !== you); if (k === 3) { const x = h('input', 'nm'); x.value = u; x.readOnly = true; go.after(x); x.select(); c.textContent = 'Copy this and send it to somebody who trusts you.'; return; } c.textContent = k === 2 ? 'Copied. Paste it to somebody who trusts you.' : 'Sent. Now look innocent.'; go.textContent = 'Send it again'; Sound.star(1); G.pose('happy', 2);
    }, to || aim ? `Send it to ${to || aim.n}` : 'Send it to a friend');
    return h('div', 'tell', h('h4', '', to || aim ? `What do you tell ${to || aim.n}?` : 'What do you tell a friend?'), h('div', 'dv', n, t), r, h('div', 'who', img('face_fibs'), h('span', 'vow', c)), fox?.el, nm, go);
  }
  const out = t => btn('txt', () => close(), t), home = () => { history.replaceState(null, '', location.pathname + location.search); location.reload(); };
  const after = () => { H.B.onClose = () => guest ? home() : H.m.on ? 0 : H.enter(); };
  function result(q, n) { // výsledok noci, dá sa otvoriť aj neskôr v ten istý deň
    const k = (S().dn || []).length; panel(q.s > q.t ? 'You outshone her' : q.s === q.t ? 'A tie. She hates ties.' : 'She outshone you', n ? `${n} light for the town and a lantern on the water.` : `${k} ${k === 1 ? 'lantern' : 'lanterns'} on the water. A new board comes tomorrow.`, duel(q.s, { fox: 1, name: 'Fibs', t: q.t, c: q.c }), ...(aim ? [tell(q.s, null), out('Back to town')] : [btn('cta', () => close(), 'Back to town'), btn('cta alt', () => brag(q), 'Dare a friend')])); after();
  }
  function brag(q) { panel('Dare a friend', 'They get the same board. Then they guess if your number is true.', tell(q.s, null), out('Back to town')); after(); Sound.tick(1); } // číslo a trik pre kamaráta až vtedy, keď oň hráč stojí: pod výsledkom to bolo priveľa naraz
  function judge(q, you) { // kamarátovo číslo: najprv úsudok, potom pravda
    pose('advise', 9); panel(`${q.name} says ${q.c}`, `You lit ${you}. ${H.pals.hint(q) || 'Same board, same marbles.'} So?`, h('div', 'duel', side(ball(me() || 'You'), 'You', you, 0), side(face(q), q.name, '?', 0)), h('div', 'two', btn('g', () => told(1), h('b', '', 'I believe it')), btn('q', () => told(0), h('b', '', "That's a fib")))); $('sheet').querySelector('.shx').remove();
    const told = b => {
      q.b = b; const lie = q.c !== q.t, ok = !!b !== lie; Sound[ok ? 'win' : 'no'](); G.words = []; H.to('hud', 0, .4); word(lie ? ok ? 'CAUGHT!' : 'FOOLED!' : ok ? 'TRUE!' : 'IT WAS TRUE!', G.WIDE ? 200 : G.H * .095, 1.15, 6, { free: 1, hold: 1, max: 1040 }); store(s => { if (q.d === day() && s.dare?.d !== q.d) { const f = fibs(q.d); s.dare = { d: q.d, s: you, c: f.c, t: f.t, r: 0 }; } keep(s, q.d); if (ok) pay(s, 10); }); const p = H.pals.add(q, { k: 'a' + q.d, d: q.d, f: +lie, r: +ok, w: Math.sign(you - q.t) });
      panel(lie ? ok ? `Caught! It was ${q.t}.` : `It was only ${q.t}.` : ok ? `${q.t}. It was true.` : `It really was ${q.t}.`, lie ? ok ? `${q.name} rounded ${q.c > q.t ? 'up' : 'down'}. You noticed.` : `${q.name} got you. Your turn now.` : ok ? 'Some friends are like that. Keep this one.' : `${q.name} told the truth. That will sting a little.`, duel(you, q, p), tell(you, q), out(S().seen ? 'Back to my town' : 'See the whole game')); $('sheet').querySelector('.shx').remove(); after();
    };
  }
  function open(to) { // v meste: pozvanie, alebo výsledok, ak už dnes hral; z knihy sa dá otvoriť pre jedného kamaráta
    aim = to?.n ? to : aim; const p = played(); if (p) return result(p); const d = day(), def = make(d), f = rival(d), k = (S().dn || []).length;
    panel("Tonight's Fib", 'One board a night. The same one for everybody.', h('div', 'who', img('face_fibs'), h('span', 'vow', h('q', '', `I got ${f.c} lights. Or did I?`))), h('ul', 'facts tn', h('li', 'y', h('b', '', 'Tonight'), def.note), h('li', 'y', h('b', '', 'Careful'), def.how)), h('p', 'fx', `Every marble you pop is a light. ${def.moves} moves, nothing to lose.${k ? ` Lanterns on the water: ${k}.` : ''}`), btn('cta', () => play(f), 'Play tonight’s board'), H.post.paste());
  }

  // ---------- príchod cez odkaz ----------
  function scene() { // mesto v plnom svetle ako pozadie; do uloženej hry sa odtiaľto nezapisuje
    guest = 1; document.getElementById('ui').classList.add('gst'); H.home(); for (const o of [...SPOTS, ...town.lamps]) { o.on = o.res = 1; o.t = 2; } Object.assign(town, { full: 1, wheelTo: 1, clockTo: 1, dirty: 1, step: 6 }); st.tut = null; Object.assign(sc, { dim: 1, al: null, desk: 1, fox: 1, eyes: 0, eo: 1, near: 0, ball: 1, boat: 0, bak: 0, orb: null, pz: 1, px: 0, py: 0, map: 1, board: 0, hud: 0, open: 0, cu: .5 }); $('ui').classList.add('town', 'film', 'dared'); (async () => { while (sc.map > .9 && guest) { G.firework(); await wait(1.2 + Math.random() * 1.6); } })();
  }
  function arrive(q) {
    scene(); const go = () => { $('ui').classList.remove('film', 'dared'); play(q); }, title = t => { word(t, G.H * .15, 1.3, 6, { free: 1, hold: 1, max: G.WIDE ? 1700 : 1080 }); };
    const shut = () => $('sheet').querySelector('.shx').remove();
    if (!q.re) { title('A DARE!'); panel(`${q.name} lit ${q.c} lights`, `${make(q.d).moves > 12 ? 'Sixteen' : 'Twelve'} moves in a town called Truehaven. You get the very same board.`, h('div', 'who', face(q), h('span', 'vow', h('q', '', `Beat ${q.c}. If you believe it.`))), h('p', 'fx', H.pals.hint(q) ? `${H.pals.hint(q)} And this one?` : 'Swap two neighbours, line up three. At the end you say if that number was a fib.'), q.pr !== undefined ? h('p', 'fx', h('b', '', 'Careful. The envelope has a tail.')) : null, btn('cta', go, 'Play the same board'), H.post.icon()); return shut(); }
    const r = q.re, lie = r.c !== r.t; title(lie ? r.b ? 'GOT AWAY!' : 'BUSTED!' : r.b ? 'TRUSTED!' : 'DOUBTED!');
    panel(r.b ? `${q.name} believed your ${r.c}` : `${q.name} did not buy your ${r.c}`, lie ? r.b ? `It was ${r.t}. You got away with it. This time.` : `It was ${r.t}, and now they know.` : r.b ? 'And it was true. Those are the good ones.' : 'And it was the truth. That one stings.', h('div', 'who', face(q), h('span', 'vow', h('q', '', `I lit ${q.c} on your board.`))), r.pr !== undefined ? h('p', 'fx', h('b', '', r.pw ? WON[r.pr](q.name) : LOST[r.pr])) : null, h('p', 'fx', `${H.pals.hint(q)} Do you believe the ${q.c}?`.trim()), h('div', 'two', btn('g', () => told(1), h('b', '', 'I believe it')), btn('q', () => told(0), h('b', '', "That's a fib"))), H.post.icon()); shut();
    const told = b => { const fib = q.c !== q.t, ok = !!b !== fib; Sound[ok ? 'win' : 'no'](); G.words = []; const p = H.pals.add(q, { k: 'b' + q.d, d: q.d, f: +fib, r: +ok, w: Math.sign(r.t - q.t), mf: +lie, mb: r.b ? 1 : 0 }); title(fib ? ok ? 'CAUGHT!' : 'FOOLED!' : 'TRUE!'); panel(fib ? ok ? `Caught! It was ${q.t}.` : `It was only ${q.t}.` : `${q.t}. It was true.`, r.t > q.t ? 'You lit more.' : r.t === q.t ? 'The same number. Suspicious.' : `${q.name} lit more.`, duel(r.t, q, p), h('p', 'fx', p ? H.pals.word(p) : 'A new board comes every night.'), btn('cta', home, S().seen ? 'Back to my town' : 'See the whole game')); shut(); };
  }

  // ---------- lampáše na vode: jeden za každú odohranú noc, dnešný čaká zhasnutý ----------
  const spot = () => [spotX({ u: .545 }) + Math.sin(G.time * .37 + 2) * 12, spotY({ v: .972 }) + Math.sin(G.time * 1.2) * 5], ready = () => H.pace.ok('dare'), fr = x => x - Math.floor(x);
  function lamp(x, y, s, on, ph) {
    const { R, T, time } = G, fl = on * (.92 + .08 * Math.sin(time * 9 + ph * 3)); R.mode('sprite', T.fx); if (on > .1) { spr(A.glow, x, y, s * 3, s * 3, 0, [.62 * fl, .30 * fl, .08], 1, 0, 0, 1); spr(A.glow, x, y + s * 1.9, s * 1.4, s * 2.3, 0, [.40 * fl, .18 * fl, .05], 1, 0, 0, 1); for (let i = 0; i < 3; i++) spr(A.streak, x + Math.sin(time * 1.7 + i * 2 + ph) * s * .16, y + s * (1.25 + i * .5), s * (.8 - i * .14), s * .12, 0, [1.2 * fl, .58 * fl, .2], .5 - i * .11, 0, 0, 1); }
    const t = .34 + .74 * on; R.mode('sprite', T.lantern); spr(G.U1, x, y, s, s, Math.sin(time * 1.1 + ph) * .05, [t, t * .96, t * .94 + (1 - on) * .16], 1);
  }
  function draw() {
    if (sc.map < .3 || !G.T.lantern) return; const l = S().dn || [], d = day(), today = l.includes(d); for (let i = 0; i < l.length; i++) { if (l[i] === d) continue; const j = i + 1, v = .958 + fr(j * .37) * .03, x = spotX({ u: .04 + fr(j * .618 + .2) * .92 }) + Math.sin(G.time * .3 + j) * 10, y = spotY({ v }) + Math.sin(G.time * 1.1 + j * 2) * 4; if (Math.abs(x) < G.W / 2 + 60) lamp(x, y, 15 + (v - .958) * 260, 1, j); }
    if (ready() && (today || H.nx.shows('dare'))) { const [x, y] = spot(); if (!today) { const k = .5 + .5 * Math.sin(G.time * 2.4); G.R.mode('sprite', G.T.fx); spr(A.glow, x, y, 120, 80, 0, [.5 + .3 * k, .3 + .16 * k, .9], .8, 0, 0, 1); } lamp(x, y, 32, today ? 1 : .12 + .10 * Math.sin(G.time * 2.4), 1); }
  }
  const name = x => { if (guest) try { localStorage.setItem(GN, x); } catch (e) {} store(s => { s.name ||= x; }); };
  return { make, fibs, rival, read, link, open_, post, scene, me, clean, store, name, open, play, won, turn, arrive, played, ready, day, spot, draw, home, get guest() { return guest; }, get riv() { return riv; } };
};
