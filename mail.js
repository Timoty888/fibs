'use strict';
// Stolík na diaľku: tri ťahy, tri čísla, zalepiť do listu a poslať. Kamarát vidí moju dosku, cez oponu počuje a vidí, ako to praská, a pri každom čísle povie, či mi verí.
// Potom napíše svoje tri a pošle ich späť. Počíta sa presne ako pri stolíku a vyhrá, kto má po rovnakom počte listov aspoň sedemdesiatpäť. Bez servera: celá partia cestuje v odkaze.
window.makeMail = (G, H) => {
  const { $, N, any, clamp, lerp, E, st, sc, lvl, wait, tween, say, pose, P, A, COL, hot, cx, cy, grid } = G, { h, btn, img, panel, close } = H.B.ui, K = H.table.kit, D = H.dare, KEY = 'fp_mail', GOAL = 75, s_ = Sound, S = () => H.S;
  const A64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-', num = (x, a = 0, b = 999) => clamp(Math.round(+x) || 0, a, b), me = () => D.me() || '', NEW = () => Array.from({ length: 5 }, () => A64[Math.random() * 36 | 0]).join('');
  let all = null; const book = () => { if (!all) { try { all = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!all || typeof all !== 'object' || Array.isArray(all)) all = {}; } return all; };
  const keep = () => { const l = Object.keys(book()); if (l.length > 24) l.sort((a, b) => all[a].t - all[b].t).slice(0, l.length - 24).forEach(k => delete all[k]); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };

  // ---------- list: doska 49 políčok ako jedno veľké číslo, prasknutia ako políčka v poradí s medzerami medzi vlnami ----------
  const B7 = 7n, B36 = 36n, packB = l => l.reduce((a, k) => a * B7 + BigInt(clamp(k, 0, 6)), 1n).toString(36);
  function openB(s) { if (!/^[0-9a-z]{20,30}$/.test(s || '')) return null; let v = 0n; for (const c of s) v = v * B36 + BigInt(parseInt(c, 36)); const l = []; for (let i = 0; i < N * N; i++) { l.unshift(Number(v % B7)); v /= B7; } return v === 1n ? l : null; }
  const packP = l => { let s = '', last = 0; for (const [t, c] of l.slice(0, 90)) { const d = Math.round((t - last) / .06); if (d > 0) { s += '.' + A64[Math.min(63, d)]; last = t; } s += A64[c]; } return s; };
  const openP = s => { const l = []; let t = 0; for (let i = 0; i < s.length && l.length < 90; i++) { if (s[i] === '.') { t += Math.max(0, A64.indexOf(s[++i] || '0')) * .06; continue; } const c = A64.indexOf(s[i]); if (c >= 0 && c < N * N) l.push([t, c]); } return l; };
  const link = q => D.link(['1', q.g, q.m, q.from, H.pals.mine(), q.to, q.a, q.b, q.prev.map(t => [t.n, t.c, +!!t.v].join('~')).join(','), q.pend.map(t => [t.n, t.c, packB(t.b), packP(t.p)].join('~')).join(',')], 't');
  function read(hash) { // políčka: verzia, partia, koľký list, od koho, jeho telefón, komu, jeho svetlá, moje svetlá, moje čísla s jeho úsudkom, jeho nové čísla
    try {
      const a = D.open_(hash, 't'); if (!a || a[0] !== '1' || !/^[0-9a-zA-Z]{5}$/.test(a[1])) return null; const cut = s => s ? s.split(',').slice(0, 3).map(x => x.split('~')) : [];
      const q = { g: a[1], m: num(a[2], 1, 99), name: D.clean(a[3]) || 'Somebody', id: /^[0-9a-z]{4}$/.test(a[4]) ? a[4] : '', to: D.clean(a[5]), a: num(a[6]), b: num(a[7]), prev: cut(a[8]).map(([n, c, v]) => ({ n: num(n), c: num(c), v: +v ? 1 : 0 })), pend: cut(a[9]).map(([n, c, b, p]) => ({ n: num(n), c: num(c), b: openB(b), p: openP(p || '') })) };
      return q.pend.every(t => t.b) && q.pend.length + q.prev.length ? q : null;
    } catch (e) { return null; }
  }
  const gain = t => t.c === t.n ? [t.v ? t.c : 2 * t.c, 0] : t.v ? [t.c, 0] : [0, t.c]; // koľko dostane ten, kto číslo povedal, a koľko ten, kto súdil
  const ended = (m, a, b) => m % 2 === 0 && Math.max(a, b) >= GOAL && a !== b;

  // ---------- jedna partia na obrazovke ----------
  let T = null, X = null, going = 0; // X = { q list, ktorý práve čítam, rec záznam, my moje nové čísla, now rozrobený ťah }
  const gone = t => K.T !== t || t.dead, d = () => lvl.gs;
  async function sit(q, rec) {
    if (going) return; going = 1; $('ui').classList.remove('film', 'dared'); X = { q, rec, my: [], now: null }; const him = q ? q.name : rec.nm || 'Your friend', pl = H.pals.find({ id: rec.id, name: him }); T = await K.host(K.who(me() || 'You', { s: rec.me, v: rec.me }), K.who(him, { s: rec.him, v: rec.him, t: q || rec.nm ? '' : 'your friend',  pal: pl && H.pals.ball(pl) })); going = 0; if (gone(T)) return; const t = T;
    if (q) for (let k = rec.v.length; k < q.pend.length; k++) { await look(t, k); if (gone(t)) return; }
    if (q && ended(q.m, t.p[0].s, t.p[1].s)) return final(t); await mine(t);
  }
  const shut = (to, s) => { const a = d().shut; if (Math.abs(a - to) < .01) return Promise.resolve(); s_.whoosh?.(); return tween(s, t => { d().shut = lerp(a, to, t); }, to ? t => 1 - (1 - t) ** 3 : E.io); };
  function put(b) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const m = grid[r][c]; if (!m) continue; m.k = b[r * N + c]; m.ice = 0; m.glowTo = 0; m.x = m.px = cx(c); m.y = m.py = cy(r); } }
  const free = () => { let b, n = 0; do { b = []; for (let i = 0; i < N * N; i++) { let k; do k = Math.random() * 5 | 0; while (i % N > 1 && b[i - 1] === k && b[i - 2] === k || i >= 2 * N && b[i - N] === k && b[i - 2 * N] === k); b.push(k); } put(b); } while (G.moves().filter(m => m.g).length < 5 && ++n < 60); };
  const card = (cls, ...kids) => { K.act.replaceChildren(...kids); K.act.className = cls; };

  // ---------- jeho číslo: pozri si dosku, počúvaj oponu a rozhodni ----------
  async function look(t, k) {
    const q = X.q, x = q.pend[k], w = t.p[1], first = !X.rec.v.length && q.m === 1; t.w = 1; t.idle = 1; K.mark(1); st.busy = true; G.clearHint(); await shut(1, .4); if (gone(t)) return; put(x.b); await wait(.25); await shut(0, .5); if (gone(t)) return;
    pose('l_ur', 2.6); say(k ? any([`${w.n}'s next board. Look at it.`, `This was the board. ${w.n} is about to move.`]) : first ? `This was ${w.n}'s board. Remember it. The curtain is coming.` : `${w.n}'s board. Look while you can.`, 3); await wait(first && !k ? 3.2 : 2.5); if (gone(t)) return; await shut(1, .55); s_.land(.7, 0); await wait(.25); if (gone(t)) return;
    let at = 0, lv = 1, j = 0; for (const [s, c] of x.p) { if (s > at + .02) { await wait(Math.min(1.1, s - at)); if (gone(t)) return; if (s - at > .3) { lv++; j = 0; } at = s; } const r = c / N | 0, l = c % N; d().leak.push({ x: cx(l), y: cy(r), t: 0 }); s_.pop(Math.min(6, lv), j++, cx(l) / 520); } await wait(.7); if (gone(t)) return;
    const v = await ask(t, x, k); if (gone(t)) return; const lie = x.c !== x.n; X.rec.v.push(+v); keep(); const p = H.pals.add(q, { k: `m${q.g}${q.m}${k}`, d: D.day(), f: +lie, r: +(v !== lie) }); X.pal = p || X.pal;
    // opona hore a prasknutia sa zrátajú pred očami
    await shut(0, .45); if (gone(t)) return; const b = h('b', 'lv', '0'); card('on live', h('p', '', `${w.n} popped`), b); const gap = clamp(1.5 / Math.max(1, x.n), .03, .12); for (let i = 0; i < x.n; i++) { const c = x.p[i]?.[1]; if (c !== undefined) { const X_ = cx(c % N), Y_ = cy(c / N | 0), m = grid[c / N | 0][c % N], col = COL[m?.k] || COL[6]; P('glow', X_, Y_, 0, 0, .35, 120, hot(col, 1.2, .2), { grow: .6 }); P('ring', X_, Y_, 0, 0, .4, 46, hot(col, 1.6, .3), { grow: 1.6 }); if (m) m.sv -= 5; } b.textContent = i + 1; s_.bell(2 + Math.min(16, i * .6 | 0), 0, .06); await wait(gap); if (gone(t)) return; } await wait(.45); K.act.className = '';
    await K.settle(1, x.n, x.c, v); X.rec.me = t.p[0].s; X.rec.him = t.p[1].s; keep(); G.words = []; await wait(.35);
  }
  function ask(t, x, k) {
    if (G.tricks.auto !== undefined) return wait(.3).then(() => Math.random() < G.tricks.auto ? x.c === x.n : x.c !== x.n); const w = t.p[1], hint = H.pals.hint(X.q); pose('advise', 1e6);
    return new Promise(r => { const end = v => { K.act.className = ''; s_.tick(1); r(v); }; card('on mid ask', face(w.n), h('p', '', `${w.n} says`), h('b', 'big', String(x.c)), h('p', 'eye', k === 0 && hint ? hint : any(['Did it sound like that many?', 'Think of the board you just saw.', 'Count the lights you saw. Roughly.'])), h('div', 'two', btn('g', () => end(true), h('b', '', 'I believe it')), btn('q', () => end(false), h('b', '', "That's a fib")))); s_.bell(4, 0, .1); s_.bell(9, .12, .1); });
  }

  // ---------- moje tri ťahy ----------
  const snap = () => { X.now = { b: grid.flat().map(m => m ? m.k : 0), p: [], t0: 0 }; };
  async function mine(t) {
    t.w = 0; K.mark(0); st.busy = true; await shut(1, .4); if (gone(t)) return; free(); await wait(.3); await shut(0, .5); if (gone(t)) return; snap(); st.busy = false; t.idle = 0; st.moves = 99; G.word_('YOUR TURN!', G.L.by - 60, 1.15, 2); pose('advise', 3); say(X.rec.nm ? `Three moves, three numbers for ${X.rec.nm}. True ones. Or better ones.` : 'Three moves, three numbers. Then somebody has to believe you.', 6);
  }
  const popped = m => { const w = X?.now; if (!w || m.r === undefined) return; if (!w.p.length) w.t0 = G.gt; w.p.push([G.gt - w.t0, m.r * N + m.c]); };
  async function turn() { // po ťahu: koľko napíšeš?
    const t = T, n = d().n; if (gone(t)) return K.hang(); st.moves = 99; t.rd++; t.idle = 1; const now = X.now; X.now = null; const c = await K.declare(n); if (gone(t)) return K.hang(); t.idle = 0; X.my.push({ n, c, b: now.b, p: now.p }); d().n = 0; s_.clink(1, 0); const l = 3 - X.my.length;
    if (!l) { seal(t); return K.hang(); } await K.unstick(); snap(); pose(c === n ? 'kind' : 'happy', 2); say(c === n ? any([`${c}. Written down. True, even.`, `${c}. Honest. How unusual.`]) : any([`${c}. Written down. In my best handwriting.`, `${c}! I nearly believed it myself.`]) + (l > 1 ? '' : ' One more.'), 3.6); return true;
  }

  // ---------- obálka ----------
  const env = (o, n) => h('div', 'mlv' + (o ? ' o' : ''), img(o ? 'ml_open' : 'ml_shut'), n ? face(n) : null), away = () => { H.B.onClose = null; K.out(); }, noX = () => $('sheet').querySelector('.shx')?.remove(), lines = l => h('ul', 'mll', ...l);
  const row = (t, who) => { const lie = t.c !== t.n, [a, b] = gain(t); return h('li', lie ? 'f' : 'y', h('b', '', String(t.c)), h('span', '', h('i', '', lie ? `really ${t.n}` : 'the truth'), t.v === undefined ? '' : t.v ? 'believed' : lie ? 'caught' : 'not believed'), t.v === undefined ? '' : h('em', a ? '' : 'q', a ? `+${a}` : `${who} +${b}`)); };
  function send(rec, nm) { // tlačidlo, ktoré list naozaj pošle; meno sa pýta len toho, kto ho ešte nemá
    const x = me() ? null : h('input', 'nm'), out = h('p', 'fx', ''); if (x) { x.maxLength = 12; x.placeholder = 'your name'; x.autocomplete = 'off'; x.spellcheck = false; x.setAttribute('aria-label', 'Your name'); }
    const go = btn('cta', async () => {
      if (x) { const v = D.clean(x.value); if (!v) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); s_.no(); return x.focus(); } D.name(v); x.blur(); } if (rec.draft) rec.u = link({ ...rec.draft, from: me() || 'Somebody' });
      const k = await D.post(`${rec.fin ? `That was the last letter${nm ? ', ' + nm : ''}. Open it.` : nm ? `I read your numbers, ${nm}. Now read mine.` : 'Three numbers from Truehaven. Which ones do you believe?'}\n${rec.u}`); if (!k) return; rec.sent = 1; keep(); if (k === 3) { const y = h('input', 'nm'); y.value = rec.u; y.readOnly = true; go.after(y); y.select(); out.textContent = 'Copy this and send it.'; return; } out.textContent = k === 2 ? `Copied. Paste it to ${nm || 'a friend'}.` : 'Sent. Now look innocent.'; go.textContent = 'Send it again'; s_.star(1); pose('happy', 2);
    }, nm ? `Send it to ${nm}` : 'Send it to a friend'); return [x, go, out];
  }
  const pay = n => D.store(s => { s.due = (s.due || 0) + n; });
  function seal(t) { // tri čísla hotové: list je zalepený ešte pred odoslaním, takže sa nestratí ani po zavretí
    const { q, rec, my } = X, nm = rec.nm || ''; t.end = 1; st.over = true; G.clearHint(); const m = (q?.m || 0) + 1; rec.n = m; rec.my = my.map(({ n, c }) => ({ n, c })); rec.t = Date.now(); rec.sent = 0; rec.draft = { g: rec.g, m, to: nm, a: t.p[0].s, b: t.p[1].s, prev: q ? q.pend.map((x, i) => ({ n: x.n, c: x.c, v: rec.v[i] })) : [], pend: my }; rec.v = []; rec.u = link({ ...rec.draft, from: me() || 'Somebody' }); if (q) pay(10); for (const [i, x] of my.entries()) if (X.pal) mark(X.pal, { k: `M${rec.g}${m}${i}`, d: D.day(), mf: +(x.c !== x.n) }); keep();
    H.table.off(); const f = my.filter(x => x.c !== x.n).length; s_.special?.(); panel(nm ? `Three numbers for ${nm}` : 'Three numbers, one letter', f ? f > 2 ? 'Three fibs. I am so proud. And a little afraid.' : any(['Lick the envelope. Do not lick it twice.', 'Sealed. Nobody knows. Except me.']) : 'All true? Nobody will ever believe that.', env(0), lines(my.map(x => row(x))), ...send(rec, nm), q && S().seen ? h('p', 'fx', '10 light for the town.') : null, btn('txt', away, D.guest ? S().seen ? 'Back to my town' : 'See the whole game' : 'Back to town')); noX(); H.B.onClose = null;
  }
  const mark = (p, e) => { if (!p.e.some(x => x.k === e.k)) { p.e.push(e); H.pals.save(); } };

  // ---------- koniec partie ----------
  const face = n => { const p = H.pals.find({ id: X?.rec.nm === n ? X.rec.id : '', name: n }); return p ? H.pals.ball(p) : h('i', 'ini', n[0].toUpperCase()); };
  const score = (a, b, nm) => h('div', 'duel', h('div', 'dc' + (a > b ? ' y' : ''), h('i', 'ini', (me() || 'You')[0].toUpperCase()), h('b', '', String(a)), h('small', '', 'You')), h('div', 'dc' + (b > a ? ' y' : ''), face(nm), h('b', '', String(b)), h('small', '', nm)));
  function over(rec, a, b) { if (rec.fin) return 0; rec.fin = 1; rec.t = Date.now(); const w = a > b; pay(w ? 40 : 15); const p = H.pals.find({ id: rec.id, name: rec.nm }); if (p) mark(p, { k: 'w' + rec.g, d: D.day(), w: w ? 1 : -1 }); keep(); return w ? 40 : 15; }
  const verdict = (a, b, nm) => a > b ? [`You beat ${nm}`, any(['By letter! That is the hard way.', 'Fold this one. Keep it somewhere.'])] : [`${nm} wins this one`, any(['Ask for another. Ask loudly.', 'Good liar. Or good reader. Worse: both.'])];
  function final(t) { // posledný úsudok padol u mňa: druhému ešte treba poslať, ako to dopadlo
    const { q, rec } = X, a = t.p[0].s, b = t.p[1].s, nm = q.name; t.end = 1; st.over = true; const n = over(rec, a, b); rec.n = q.m + 1; rec.sent = 0; rec.my = []; rec.draft = { g: rec.g, m: q.m + 1, to: nm, a, b, prev: q.pend.map((x, i) => ({ n: x.n, c: x.c, v: rec.v[i] })), pend: [] }; rec.v = []; rec.u = link({ ...rec.draft, from: me() || 'Somebody' }); keep(); H.table.off();
    if (a > b) { s_.win(); for (let i = 0; i < 5; i++) wait(i * .3).then(G.firework); } else s_.quiet?.(1, .6); const [x, y] = verdict(a, b, nm); panel(x, y, score(a, b, nm), h('p', 'fx', `${n && S().seen ? `${n} light for the town. ` : ''}${nm} does not know yet.`), ...send(rec, nm), btn('txt', away, D.guest ? S().seen ? 'Back to my town' : 'See the whole game' : 'Back to town')); noX(); H.B.onClose = null;
  }

  // ---------- príchod cez odkaz ----------
  const RULES = () => h('ul', 'tbr', ...[['✓', 'You believe it', 'They get that many lights. Even for a fib.'], ['!', 'You catch a fib', 'You get the lights.'], ['×2', 'You doubt the truth', 'They get double.']].map(([a, b, c]) => h('li', '', h('i', '', a), h('span', '', h('b', '', b), c))));
  const title = t => G.word(t, G.H * .13, 1.3, 6, { free: 1, hold: 1, max: G.WIDE ? 1700 : 1080 }), leave = () => btn('txt', D.home, S().seen ? 'Back to my town' : 'See the whole game');
  function arrive(q) {
    D.scene(); const r = book()[q.g], own = q.id && q.id === H.pals.mine(); if (own || r && r.n > q.m) { const nm = own ? q.to : q.name; title(own ? 'YOURS!' : 'ANSWERED!'); panel(own ? 'This letter is yours' : `You have answered ${q.name}`, own ? 'It wants to travel. Send it to somebody.' : 'Your letter is ready. Maybe it never left.', env(0, nm), ...(r?.u ? send(r, nm) : []), leave()); return noX(); }
    const rec = book()[q.g] = r && r.n === q.m - 1 ? r : { g: q.g, n: q.m - 1, me: q.b, him: q.a, v: [] }; rec.nm = q.name; rec.id = q.id; rec.t = Date.now(); if (!rec.v?.length) { rec.v = []; rec.me = q.b; rec.him = q.a; } keep(); const p = q.prev.length && H.pals.find(q); // jeho úsudok nad mojimi číslami patrí do záznamu
    if (p) { q.prev.forEach((x, i) => { const e = p.e.find(e => e.k === `M${q.g}${q.m - 1}${i}`); if (e) e.mb = x.v; else mark(p, { k: `M${q.g}${q.m - 1}${i}`, d: D.day(), mf: +(x.c !== x.n), mb: x.v }); }); H.pals.save(); }
    if (!q.prev.length) { title('A LETTER!'); panel(`${q.name} wrote you three numbers`, `${q.name} popped marbles three times and wrote down how many. Fibbing is allowed.`, env(0, q.name), RULES(), h('p', 'fx', `First to ${GOAL} wins. It takes a few letters.`), btn('cta', () => start(q, rec), 'Open it'), H.post.icon()); return noX(); }
    const got = q.prev.filter(x => x.c !== x.n && x.v).length, done = !q.pend.length, f = q.prev.some(x => x.c !== x.n); title(done ? q.b > q.a ? 'YOU WIN!' : 'THE END!' : got ? 'FOOLED!' : f ? 'BUSTED!' : 'A REPLY!'); const n = done ? over(rec, q.b, q.a) : 0, [vx, vy] = done ? verdict(q.b, q.a, q.name) : [`${q.name} read your numbers`, got > 1 ? `${got} fibs got through. Look at you.` : got ? 'One fib got through.' : f ? 'Not one fib got through.' : q.prev.every(x => x.v) ? 'All true. All believed. That is rare.' : q.prev.some(x => x.v) ? 'All true. Some of it was believed.' : 'All true. Not one was believed. Ouch.']; if (done && q.b > q.a) s_.win();
    panel(vx, vy, lines(q.prev.map(x => row(x, q.name))), score(q.b, q.a, q.name), n && S().seen ? h('p', 'fx', `${n} light for the town.`) : null, done ? btn('cta', () => fresh(q.name, q.id), `Write a new letter to ${q.name}`) : btn('cta', () => start(q, rec), `Now read ${q.name}'s three`), done ? leave() : null, H.post.icon()); noX();
  }
  const start = (q, rec) => { close(); for (const w of G.words) w.hold = false; sit(q, rec); };
  function fresh(nm = '', id = '') { const g = NEW(), rec = book()[g] = { g, n: 0, nm, id, me: 0, him: 0, v: [], t: Date.now() }; close(); sit(null, rec); }

  // ---------- v meste: rozohrané listy a nový list ----------
  function open() {
    const l = Object.values(book()).filter(r => r.n && r.u).sort((a, b) => b.t - a.t).slice(0, 4);
    panel('A table by letter', 'Three moves, three numbers, one envelope. Your friend decides what to believe, and writes back.', env(l.length), l.length ? h('ul', 'mll go', ...l.map(r => h('li', 'y', h('b', '', r.nm || '?'), h('span', '', h('i', '', `${r.me} : ${r.him}`), r.fin ? r.me > r.him ? 'you won' : 'finished' : r.sent ? 'waiting for an answer' : 'not sent yet'), r.fin && r.sent ? '' : btn('', () => { panel(r.nm ? `Your letter to ${r.nm}` : 'Your letter', 'Still sealed. Still warm.', env(0, r.nm), ...send(r, r.nm), btn('txt', open, 'Back')); }, 'Send')))) : RULES(), btn('cta', () => fresh(), l.length ? 'Write a new letter' : 'Write a letter'), H.post.paste()); s_.tick(1);
  }
  return { GOAL, read, link, arrive, open, turn, popped, fresh, gain, ended, get used() { return Object.keys(book()).length; }, get book() { return book(); }, get X() { return X; }, packB, openB, packP, openP };
};
