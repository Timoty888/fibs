'use strict';
// Skutoční kamaráti: kto ti poslal číslo, či hovoril pravdu a kto koho prekukol. Každé číslo je jedna guľka v rade, pravda svieti, klamstvo praskne.
// Každému patrí papierová lodička na vode pred mestom. Záznam je mimo uloženého mesta (kľúč fp_pals), lebo kamaráti ostávajú aj po novej hre.
// V odkaze cestuje len náhodný štvorznakový kód telefónu, aby sa dvaja kamaráti s rovnakým menom nepomiešali.
window.makePals = (G, H) => {
  const { any, clamp, lerp, sc, say, pose, spr, A, P, rnd } = G, { h, btn, img, panel } = H.B.ui, KEY = 'fp_pals', NEW = () => Array.from({ length: 4 }, () => (Math.random() * 36 | 0).toString(36)).join('');
  let d = null, busy = 0; const at = {}; // at = kde ktorá lodička práve pláva
  const data = () => { if (d) return d; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!Array.isArray(d?.l) || typeof d.i !== 'string') d = { i: NEW(), l: [] }; d.l = d.l.filter(p => p && p.n && Array.isArray(p.e)); return d; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data())); } catch (e) {} }, mine = () => { const x = data().i; save(); return x; };
  function find(q) { // podľa kódu telefónu; staršie odkazy kód nemajú, tie patria tomu, kto sa tak volá
    const l = data().l; if (q.id) return l.find(p => p.i === q.id) || l.find(p => !p.i && p.n === q.name); return l.find(p => p.n === q.name);
  }
  function add(q, e) { // to isté číslo sa zapíše iba raz, aj keď sa odkaz otvorí znova
    if (!q.name || q.name === 'Somebody' || q.id === data().i) return null; let p = find(q); if (!p) { const used = data().l.map(p => p.c), c = [3, 1, 2, 4, 0].find(c => !used.includes(c)) ?? data().l.length % 5; data().l.push(p = { i: q.id || '', n: q.name, c, e: [], nw: 1 }); }
    if (q.id) { p.i = q.id; p.n = q.name; } p.t = Date.now(); if (!p.e.some(x => x.k === e.k)) { p.e.push(e); if (p.e.length > 60) p.e.shift(); e.o = 1; for (const x of data().l) for (const y of x.e) if (y !== e) delete y.o; } if (data().l.length > 40) { data().l.sort((a, b) => b.t - a.t); data().l.length = 40; } save(); return p;
  }
  const told = (q, k, fib) => { const p = find(q), e = p?.e.find(e => e.k === k); if (e && e.mf === undefined) { e.mf = +fib; save(); } }; // čo som mu odpovedal ja; či uveril, ukáže až ďalší odkaz
  const sum = p => { const e = p?.e || [], a = e.filter(x => x.f !== undefined), m = e.filter(x => x.mf !== undefined), b = m.filter(x => x.mb !== undefined), c = e.filter(x => x.g !== undefined), z = e.filter(x => x.z !== undefined), n = (l, f) => l.filter(f).length; return { n: a.length, fib: n(a, x => x.f), hit: n(a, x => x.r), me: n(e, x => x.w > 0), they: n(e, x => x.w < 0), mn: m.length, mfib: n(m, x => x.mf), got: n(b, x => x.mf && x.mb), caught: n(b, x => x.mf && !x.mb), doubt: n(b, x => !x.mf && !x.mb), gn: c.length, g: n(c, x => x.g), zn: z.length, z: n(z, x => x.z) }; };

  // ---------- slovo človeka v jednej vete ----------
  function word(p) { const s = sum(p); if (!s.n) return s.gn ? 'Sends postcards. No numbers yet.' : 'No numbers yet.'; if (!s.fib) return s.n > 2 ? 'Has never fibbed to you. Never.' : 'Has not fibbed to you yet.'; if (s.fib === s.n) return s.n > 1 ? 'Fibs every single time.' : 'Fibbed the very first time.'; return s.fib / s.n > .5 ? 'Fibs more than the fox.' : 'Mostly true. Mostly.'; }
  function hint(q) { const p = find(q), s = p && sum(p); if (!s?.n) return ''; const t = s.fib ? `${s.fib} of ${p.n}'s last ${s.n} numbers ${s.fib > 1 ? 'were fibs' : 'was a fib'}.` : `${s.n > 1 ? `All ${s.n} numbers` : 'The last number'} from ${p.n} ${s.n > 1 ? 'were' : 'was'} true.`; return s.n === 1 && s.fib ? `${p.n}'s last number was a fib.` : t; }
  function opinion(p) { const s = sum(p), n = p.n; if (s.mn > 1 && s.mfib / s.mn > .6) return `Your marble has cracks on ${n}'s phone. People can count, too.`; if (s.they - s.me > 1) return `${n} keeps beating you. I could pay a visit. With a trick.`; if (s.n > 1 && s.fib === s.n) return `I like ${n}. We should have lunch.`; if (s.mn > 1 && !s.mfib) return `You only ever tell ${n} the truth. One day ${n} will need that.`; if (s.me - s.they > 1) return `You are ahead of ${n}. Do not mention it. Fine, mention it once.`; if (s.n > 2 && !s.fib) return `${n} never fibs? Never? I need to sit down.`; return any([`A friend is somebody whose fibs you know by heart.`, `I would trust ${n}. I also trust wet paint.`, `${n} looked at your town once. Twice. I counted.`]); }

  // ---------- guľky v rade: jedna za každé číslo ----------
  const beads = (l, k, m = 9) => h('div', 'bds', ...l.slice(-m).map(e => h('i', (e[k] ? 'f' : 'y') + (e.o ? ' nw' : ''))));
  const theirs = p => beads(p.e.filter(e => e.f !== undefined), 'f'), ours = p => beads(p.e.filter(e => e.mf !== undefined), 'mf'), score = p => { const s = sum(p); return s.me + s.they ? `${s.me}:${s.they}` : ''; };
  const ball = p => { const e = h('i', 'ini', p.n[0].toUpperCase()); e.style.setProperty('--b', ['#ff2f5a', '#f39a12', '#1fae55', '#2f86f5', '#8f4bf2'][p.c]); return e; };

  // ---------- kniha: zoznam a strana jedného kamaráta ----------
  function strip() {
    const l = data().l.slice().sort((a, b) => b.t - a.t); if (!l.length) return H.dare.ready() ? h('p', 'fx', "Friends who answer tonight's number get a page here, too.") : null;
    return h('div', '', h('h4', 'rf', 'Real friends'), h('ul', 'saw ppl', ...l.map(p => h('li', '', btn('', () => page(p), ball(p), h('div', '', h('b', '', p.n), h('small', '', word(p))), h('span', 'sco', score(p)))))));
  }
  function page(p, back = 1) {
    const s = sum(p), row = (t, b, x) => h('li', '', h('b', '', t), b, h('small', '', x)), did = H.dare.played();
    panel(p.n, word(p), h('div', 'duel', h('div', 'dc' + (s.me >= s.they ? ' y' : ''), me(), h('b', '', String(s.me)), h('small', '', 'You')), h('div', 'dc' + (s.they >= s.me ? ' y' : ''), ball(p), h('b', '', String(s.they)), h('small', '', p.n))),
      h('ul', 'wrd', s.n ? row(`What ${p.n} told you`, theirs(p), `${s.n - s.fib} true, ${s.fib} ${s.fib === 1 ? 'fib' : 'fibs'}. You read it right ${s.hit} of ${s.n} times.`) : null, s.mn ? row(`What you told ${p.n}`, ours(p), `${s.mn - s.mfib} true, ${s.mfib} ${s.mfib === 1 ? 'fib' : 'fibs'}.${s.caught ? ` ${p.n} caught ${s.caught}.` : s.got ? ` ${p.n} fell for ${s.got}.` : ''}`) : null, s.gn || s.zn ? h('li', '', h('b', '', 'Postcards'), h('small', '', [s.gn ? `You found ${s.g} of ${s.gn} fibs in ${p.n}'s cards.` : '', s.zn ? `${p.n} found ${s.z} of ${s.zn} in yours.` : ''].filter(Boolean).join(' '))) : null),
      h('div', 'who', img('face_fibs'), h('span', 'vow', h('q', '', opinion(p)))), H.dare.ready() ? btn('cta', () => H.dare.open(p), did ? `Tell ${p.n} tonight's number` : `Dare ${p.n} tonight`) : null, back ? btn('txt', () => H.book.open(1), 'Back to the book') : null);
    Sound.tick(1);
  }
  const me = () => h('i', 'ini', (H.lane.name() || '?')[0].toUpperCase());

  // ---------- lodičky na vode: najviac štyri, tí, s ktorými si hral naposledy ----------
  const SPOT = [[.70, .994], [.235, .990], [.87, .986], [.085, .996]], afloat = () => H.post.guest || H.dare.guest ? [] : data().l.filter(p => p.e.length).sort((a, b) => b.t - a.t).slice(0, 4);
  function draw() {
    if (sc.map < .3) return; const l = afloat(); if (!l.length) return; const { R, T, L, time } = G; if (!T.pboat) return void G.loadT('pboat', 'pboat.webp'); const al = clamp(sc.map * 2 - 1);
    for (const p of l) {
      const o = at[p.n + p.i] ||= { s: -1, q: p.nw ? 0 : 1, rk: 0 }; if (o.s < 0) o.s = SPOT.findIndex((_, i) => !Object.values(at).some(z => z !== o && z.s === i)); if (o.s < 0) continue; const [u, v] = SPOT[o.s], e = 1 - Math.pow(1 - o.q, 3), s = sum(p), k = s.n ? 1 - s.fib / s.n : .7, w = 92, ph = o.s * 2.1, x = o.x = G.spotX({ u }) + Math.sin(time * .33 + ph) * 14 + (1 - e) * (u < .5 ? -1 : 1) * 900, y = o.y = G.spotY({ v }) + Math.sin(time * 1.25 + ph) * 4;
      if (Math.abs(x) > G.W / 2 + 90) continue; const rot = Math.sin(time * 1.1 + ph) * .045 + Math.sin(time * 15) * o.rk * .16, fl = (.35 + .65 * k) * (.93 + .07 * Math.sin(time * 6 + ph)); R.mode('sprite', T.fx); spr(A.shadow, x, y + 50, 112, 19, 0, [1, 1, 1], .55 * al); spr(A.glow, x, y, 200, 150, 0, [.60 * fl * al, .36 * fl * al, .16 * al], 1, 0, 0, 1); for (let i = 0; i < 3; i++) spr(A.streak, x + Math.sin(time * 1.7 + i * 2 + ph) * 8, y + 62 + i * 15, 92 - i * 18, 8, 0, [1.1 * fl, .62 * fl, .34], (.5 - i * .13) * al, 0, 0, 1);
      R.mode('sprite', T.pboat); const t = .72 + .28 * k; R.quad(x, y, w, w * .76, rot, p.c / 5, 0, (p.c + 1) / 5, 1, t, t * .97, t + .02, al, 0, .25, 0, 0); const c = p.n.normalize('NFD').replace(/[^A-Za-z0-9]/g, '')[0]; if (c) G.digits(c.toUpperCase(), x - rot * 7, y + 9, .33, [1, 1, 1], al);
    }
  }
  function tick(dt) {
    for (const p of afloat()) { const o = at[p.n + p.i]; if (!o) continue; o.rk *= Math.exp(-dt * 3); if (p.nw && sc.map > .95 && H.m.on && !H.m.sheet && !busy && G.T.pboat) { delete p.nw; save(); busy = 1; Sound.wave?.(); G.wait(1.5).then(() => { busy = 0; if (H.m.on && !H.m.sheet) { pose('wow', 3); say(any([`A boat! It says ${p.n[0].toUpperCase()}. That is ${p.n}.`, `Look. ${p.n} floats. Paper, but still.`]), 4); } }); } if (!p.nw && o.q < 1) o.q = Math.min(1, o.q + dt / 3.4); }
  }
  function tap(x, y) { for (const p of afloat()) { const o = at[p.n + p.i]; if (!o || o.q < 1 || Math.hypot(o.x - x, o.y - y) > 88) continue; o.rk = 1; Sound.wave?.(); for (let i = 0; i < 12; i++) P('dot', o.x + rnd(-50, 50), o.y + 30, rnd(-70, 70), rnd(-230, -60), rnd(.4, .8), rnd(5, 11), [.9, 1.3, 2], { g: 700, tw: 1 }); G.wait(.35).then(() => { if (H.m.on && !H.m.sheet) page(p, 0); }); return true; } return false; }
  return { find, add, told, save, sum, word, hint, opinion, theirs, ours, score, ball, strip, page, draw, tick, tap, mine, get list() { return data().l; } };
};
