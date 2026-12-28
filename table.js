'use strict';
// Stolík pre dvoch: striedate sa na jednej doske. Kto ťahal, povie, koľko praskol, a nemusí hovoriť pravdu. Druhý mu uverí, alebo ho obviní.
// Uverí = dostaneš, čo si povedal. Prichytí klamstvo = dostane to on. Obviní pravdu = máš dvojnásobok. Kto má prvý sto, vyhral.
// Hrá sa proti Fibs (tá svoj ťah skryje za oponu a prezradiť ju môže len tvár, svetlo cez látku a to, čo si pamätáš z dosky), alebo proti kamarátovi na jednom telefóne.
window.makeTable = (G, H) => {
  const { $, N, C, TAU, rnd, any, clamp, lerp, E, st, sc, lvl, wait, tween, P, A, COL, hot, spr, say, pose, cx, cy } = G, { h, btn, img, panel, close } = H.B.ui, GOAL = 100, PAY = 15, S = () => H.S, s_ = Sound;
  const SE = window.SEATS, ORDER = ['mabel', 'barn', 'moss', 'wren', 'otto', 'juno', 'truly'], NAME = s => String(s || '').replace(/[<>{}&"|]/g, '').trim().slice(0, 12), day = () => H.dare.day(), mem = () => (S().tb ||= { w: 0, l: 0, g: 0 });
  let T = null, top_ = null, act = null, going = 0, wake = null;

  // ---------- hra: jedno pravidlo dosky, všetko ostatné sa deje po ťahu ----------
  const DEF = () => ({ id: 'table', job: 'duel', calm: 1, moves: 99, need: 1e6, move: {}, charge: 0, quota: 0, mid: {}, cl: .5, word: 'TRUE OR FIB!', win: '', goal: `First to ${GOAL}`, tip: '' });
  const rule = {
    start(d) { d.n = 0; d.shut = T?.vs === 'mail' ? 1 : 0; d.leak = []; d.k = 0; d.hid = 0; }, value: () => 0, keep: () => ({}), back() {}, icon: () => true, roll() {},
    pop(d, m) { d.n++; if (d.hid) d.leak.push({ x: m.px, y: m.py, t: 0 }); else if (T && !T.end) { live(d.n); if (T.vs === 'mail') H.mail.popped(m); } },
    turn,
    tick(d, dt) { if (T) sc.hud = sc.ball = 0; for (let i = d.leak.length - 1; i >= 0; i--) if ((d.leak[i].t += dt) > .55) d.leak.splice(i, 1); if (T?.bye && !T.end && (T.idle || !st.busy)) return void quit(); if (T) { const q = G.fibs.ask; if (q?.k === 'hum' && q.shown) { const n = Math.floor((G.gt - q.shown - .5) / 3.9) + 1; if (n > q.ear) { q.ear = n; hum(q); } } place(); for (const p of T.p) if (p.v !== p.s) { p.v += clamp(p.s - p.v, -dt * 60, dt * 60); if (Math.abs(p.v - p.s) < .5) p.v = p.s; paint(); } } },
    drawTop
  };
  const me = () => T.p[T.w], him = () => T.p[1 - T.w], fox = () => T.vs === 'fox', solo = () => T.vs !== 'pal' && T.vs !== 'mail'; // solo: proti Fibs alebo proti niekomu z mesta (T.o)
  const fill = (t, v) => { if (typeof t === 'function') t = t(v); if (Array.isArray(t)) t = any(t); return t.replace(/\{(\w)\}/g, (_, k) => v[k]); }, ctx = (n, c) => { const f = T.p[0].f, l = f.slice(-4), up = T.p[1].s - T.p[0].s; return { n, c, d: Math.abs(up), up, s: T.p[1].s, y: T.p[0].s, rd: T.rd, hurt: f.reduce((a, b) => a + b, 0), rate: l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, once: T.p[1].f.includes(1), true: c === n }; }, tell = (k, n, c, d, note) => say(fill(T.o[k], ctx(n, c)), d, note);
  async function turn(d) {
    if (!T || T.end) return true; if (T.vs === 'mail') return H.mail.turn(); st.moves = 99; const t = T, n = d.n; T.rd += T.w ? 0 : 1; T.idle = 1; const c = await declare(n); if (t !== T || t.dead) return hang(); T.idle = 0;
    const v = solo() ? await judge(c, n) : await pass(c); if (t !== T || t.dead) return hang(); await settle(T.w, n, c, v); d.n = 0; if (over()) return finish();
    if (solo()) { T.w = 1; mark(); await foxTurn(d); if (t !== T || t.dead) return hang(); d.n = 0; if (over()) return finish(); T.w = 0; mark(); await wait(.25); yours(); }
    else { T.w = 1 - T.w; mark(); yours(); }
    return true;
  }
  const hang = () => new Promise(() => {}); // hráč odišiel: rozrobený ťah sa už nikdy nedokončí
  // koniec až vtedy, keď mali obaja rovnako veľa ťahov, a remíza sa hrá ďalej
  const over = () => T.w === 1 && Math.max(T.p[0].s, T.p[1].s) >= GOAL && T.p[0].s !== T.p[1].s;
  function yours() {
    const last = Math.max(T.p[0].s, T.p[1].s) >= GOAL; if (T.o) { pose('advise', 2.4); if (last && T.p[1].s >= GOAL) say(`${T.p[1].s}. Your last move. Make it a good one.`, 5); else if (T.rd < 2) say('Your move. Remember the board you see now.', 4); }
    else if (fox()) { pose('advise', 2.4); if (last && T.p[1].s >= GOAL) say(`${T.p[1].s}! Your last word. Make it a good one.`, 5); else if (T.rd < 2) say('Your move again. Remember the board. I do.', 4.4); }
    else { G.word_(me().n.toUpperCase().replace(/[^A-Z0-9!+&' ]/g, '') + '!', G.L.by - 60, 1.1, 2); pose('advise', 2.4); say(last ? `Last word, ${me().n}. Make it a good one.` : any([`${me().n}, pop something. ${him().n}, look away.`, `Your move, ${me().n}. ${him().n} is not looking. Are you?`]), 5); }
  }

  // ---------- koľko povieš ----------
  const FIB = ['the truth', 'a small fib', 'a fib', 'a big fib', 'a shameless fib'], UP = [1, 1.3, 1.65, 2.1, 2.7];
  const live = n => { if (!act) return; act.className = 'on live'; act.replaceChildren(h('p', '', 'You popped'), h('b', 'lv', String(n))); };
  function declare(n) {
    const auto = G.tricks.auto, L = UP.reduce((l, f) => [...l, l.length ? Math.max(l[l.length - 1] + 3, Math.round(n * f)) : n], []); if (auto !== undefined) { const c = Math.random() < (T.bot ?? .35) ? L[1 + (Math.random() * 2 | 0)] : n; return wait(.3).then(() => { act.className = ''; return c; }); }
    pose(solo() ? 'blink' : 'advise', solo() ? 1e6 : 3); $('say').classList.remove('on'); const ask = T.rd < 3 ? solo() ? `${him().n} closed ${fox() || T.o.her ? 'her' : 'his'} eyes. Say any number.` : `What do you tell ${him().t || him().n}? Any number.` : '';
    return new Promise(done => {
      let k = 0; const num = h('b', '', String(n)), lab = h('small', '', FIB[0]), say_ = btn('cta', () => { act.className = ''; G.clearHint(); s_.tick(1); done(L[k]); }, `Say ${n}`), up = btn('tbq', () => set(k + 1), '+'), dn = btn('tbq', () => set(k - 1), '−'); up.setAttribute('aria-label', 'Say more'); dn.setAttribute('aria-label', 'Say less');
      const set = q => { if (!T) return; k = clamp(q, 0, L.length - 1); num.textContent = L[k]; lab.textContent = FIB[k]; say_.textContent = `Say ${L[k]}`; act.style.setProperty('--f', k / 4); dn.disabled = !k; up.disabled = k > 3; act.classList.toggle('fib', k > 0); s_.bell(2 + k * 2, 0, .09); if (k > 2) G.shake?.(k); if (!solo()) pose(['kind', 'l_r', 'happy', 'tense', 'wow'][k], 2); };
      act.replaceChildren(ask ? h('p', 'hint', ask) : '', h('p', '', 'You really popped ', h('b', '', String(n))), h('div', 'tbn', dn, h('div', '', num, lab), up), say_); act.style.setProperty('--f', 0); dn.disabled = true; act.className = 'on'; s_.lift();
    });
  }

  // ---------- Fibs sa rozhoduje: veľké čísla a tvoja povesť ju zneistia. Skutočné číslo nevidí. ----------
  async function judge(c, n) {
    if (T.o) { const x = ctx(n, c), o = T.o, call = Math.random() < clamp(o.judge(c, x), 0, .9); pose('l_ur', 1.3); say(fill(o.think, x), 3); s_.tick(0); await wait(.6); s_.tick(.2); await wait(.6); pose(call ? 'tense' : 'kind', 2); say(fill(call ? o.no : o.yes, x), 3); s_.bell(call ? 1 : 6, 0, .12); await wait(1.05); return !call; }
    const f = T.p[0].f.slice(-4), rate = f.length ? f.reduce((a, b) => a + b, 0) / f.length : 0, near = T.p[0].s + c >= GOAL ? .16 : 0, p = clamp(.05 + Math.max(0, c - 14) * .021 + rate * .30 + near, .04, .86), call = Math.random() < p;
    pose('l_ur', 1.3); say(any([`${c}? Hm.`, `${c}, you say.`, `Hm. ${c}.`]), 3); s_.tick(0); await wait(.55); s_.tick(.2); await wait(.5); pose(call ? 'tense' : 'kind', 2); say(call ? any(["That's a fib!", 'No. You did not.', 'Fib! I saw your thumb.', 'Nobody pops that many.']) : any(['I believe you.', 'Fine. I believe you.', 'That sounds true.', 'You have an honest nose.']), 3); s_.bell(call ? 1 : 6, 0, .12); await wait(.95); return !call;
  }
  // kamarát: podaj telefón, pozri sa mu do očí a rozhodni
  async function pass(c) {
    if (G.tricks.auto !== undefined) { await wait(.2); return Math.random() < .6; } const a = me(), b = him(); G.clearHint(); pose('kind', 1e6);
    await new Promise(r => { T.idle = 1; act.replaceChildren(h('p', '', 'Give the phone to'), h('b', 'whom', b.n), btn('cta', r, `I am ${b.n}`)); act.className = 'on mid'; s_.lift(); });
    return new Promise(r => { const end = v => { act.className = ''; T.idle = 0; r(v); }; act.replaceChildren(h('i', 'ini', a.n[0].toUpperCase()), h('p', '', `${a.n} says`), h('b', 'big', String(c)), h('p', 'eye', any([`Look at ${a.n}. Not at the phone.`, 'Think of the board you gave away.', `Ask ${a.n} to say it out loud.`])), h('div', 'two', btn('g', () => end(true), h('b', '', 'I believe it')), btn('q', () => end(false), h('b', '', "That's a fib")))); act.className = 'on mid ask'; s_.bell(4, 0, .1); s_.bell(9, .12, .1); });
  }

  // ---------- pravda vyjde najavo a svetlá letia k tomu, kto ich dostane ----------
  async function settle(i, n, c, v) {
    const p = T.p[i], o = T.p[1 - i], lie = c !== n, to = v || !lie ? i : 1 - i, amt = !v && !lie ? 2 * c : c, mine = solo() ? !i : true; p.f.push(+lie); if (lie) { if (v) { p.got++; if (c - n > p.best[0] - p.best[1]) p.best = [c, n]; } else o.hit++; } else if (!v) o.miss++;
    const w = solo() ? i ? v ? lie ? 'FOOLED!' : 'TRUE!' : lie ? 'CAUGHT!' : 'IT WAS TRUE!' : v ? lie ? fox() || T.o.her ? 'SHE BOUGHT IT!' : 'HE BOUGHT IT!' : 'BELIEVED!' : lie ? 'CAUGHT!' : 'DOUBLE!' : v ? lie ? 'FOOLED!' : 'TRUE!' : lie ? 'CAUGHT!' : 'IT WAS TRUE!', good = solo() ? to === 0 : to !== i || !lie; G.word_(w, G.L.by - 60, w.length > 10 ? 1.05 : 1.3, good ? 5 : 3); if (good) s_.star(lie ? 2 : 1); else s_.no(); G.shake?.(4);
    if (T.o) { pose(i ? v ? lie ? 'happy' : 'kind' : lie ? 'tense' : 'happy' : v ? lie ? T.id === 'mabel' ? 'tense' : 'wow' : 'kind' : lie ? 'happy' : 'tense', 3.4); tell(i ? v ? lie ? 'tf' : 'tt' : lie ? 'cf' : 'ct' : v ? lie ? 'yf' : 'yt' : lie ? 'gf' : 'gt', n, c, 4.6, T.note || ''); }
    else if (fox()) { pose(i ? v ? lie ? 'happy' : 'kind' : lie ? 'tense' : 'happy' : v ? lie ? 'wow' : 'kind' : lie ? 'happy' : 'tense', 3); say(i ? v ? lie ? `It was ${n}. ` + any(['You should see your face.', 'Thank you, dear.', 'I almost felt bad. Almost.', 'And you looked right at me.', 'I will be nicer later.']) : `It was ${n}. ` + any(['Honest fox.', 'You believed me. Odd feeling.', 'See? I can do that, too.', 'Every single one.']) : lie ? `Fine. It was ${n}. ` + any(['Was it my face?', 'Take them.', 'I hate this table.', 'Who taught you that? Oh. Me.']) : `It WAS ${n}! ` + any(['Twice as many for me!', 'Double, please.', 'Nobody believes the true ones.']) : v ? lie ? `${n}?! You said ${c}! ` + any(['I am so proud.', 'At MY table.', 'Who raised you?']) : `${n}. ` + any(['True. Boring. Good.', 'All true. You are no fun.', 'Honest again. Suspicious.', 'Every one of them. Huh.', 'True. I had my paws crossed.']) : lie ? H.hers.lift() !== null && Math.abs(c - n - H.hers.lift()) < 2 ? `${n} and ${c - n}. It is always ${c - n === H.hers.lift() ? '' : 'about '}${H.hers.lift()} with you.` : `It was ${n}. ` + any(['I knew it. Mine now.', 'Give me those.', 'You blinked. I never miss a blink.', 'I know that face. I invented it.']) : 'It was TRUE? ' + any(['...Double for you. Ugh.', 'Double. Take it. I am not looking.', 'I need better ears. Double for you.']), 4.2, T.note || ''); }
    else if (T.vs === 'mail') { pose(lie ? v ? 'happy' : 'wow' : v ? 'kind' : 'tense', 3); say(lie ? v ? any([`It was ${n}. ${p.n} got you.`, `${n}! Only ${n}. And you believed it.`]) : any([`It was ${n}. All ${c} are yours.`, `${n}. Caught, from this far away!`]) : v ? any([`${n}. True. ${p.n} can be trusted. Today.`, `${n}. Every word true. Suspicious.`]) : `It was true! Double for ${p.n}.`, 4.6); }
    else { pose(lie ? 'wow' : 'happy', 3); say(lie ? v ? `It was ${n}, ${o.n}. ${n}!` : `It was ${n}. ${o.n} takes all ${c}.` : v ? `${n}. True. ${p.n} can be trusted. Today.` : `It was true! Double for ${p.n}.`, 4.6); }
    if (fox() && !i && lie && !v) H.hers.added(c - n); T.note = ''; await wait(.55); await fly(to, amt); await wait(fox() ? .5 : solo() ? .8 : 1.2);
  }
  async function fly(i, amt) {
    const e = top_.children[i ? 2 : 0].querySelector('.tbp').getBoundingClientRect(), r = $('cv').getBoundingClientRect(), x1 = ((e.left + e.width / 2 - r.left) / r.width - .5) * G.W, y1 = (e.top + e.height / 2 - r.top) / r.height * G.H, k = Math.min(16, amt), p = T.p[i], from = p.s; mark(i);
    await Promise.all([...Array(k)].map(async (_, j) => { await wait(j * .045); const x0 = rnd(-300, 300), y0 = G.L.by + rnd(-260, 260), b = rnd(-260, 260), c = COL[j % 5]; await tween(.5, t => { const x = lerp(x0, x1, t) + Math.sin(t * Math.PI) * b, y = lerp(y0, y1, t); P('glow', x, y, 0, 0, .22, 46, hot(c, 1.2, .3)); P('flare', x + rnd(-12, 12), y + rnd(-12, 12), 0, 30, .4, 20, [2.4, 1.8, .8], { tw: 1 }); }, E.in); p.s = from + Math.round(amt * (j + 1) / k); s_.bell(2 + j * 10 / k | 0, 0, .06, x1 / 520); P('ring', x1, y1, 0, 0, .4, 40, [2.2, 1.5, .6], { grow: 2 }); const f = top_.children[i ? 2 : 0]; f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); })); p.s = from + amt;
  }

  // ---------- jej ťah: opona, svetlo cez látku a cinkanie sú jediné stopy ----------
  let cloth = null, clothId = ''; const DARK = '#12053e', tone = (h, k) => { const p = [1, 3, 5].map(i => Math.round(lerp(parseInt(DARK.slice(i, i + 2), 16), parseInt(h.slice(i, i + 2), 16), k))); return `rgb(${p})`; };
  function clothT() {
    const id = T?.o ? T.id : T?.vs === 'mail' ? 'mail' : 'fibs'; if (cloth && (clothId === id || !T)) return cloth; if (cloth) G.R.gl.deleteTexture(cloth); clothId = id; const base = T?.o?.cloth || (id === 'mail' ? '#1f6fb0' : '#5a2bc0'), z = 768, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = z; const q = g.createLinearGradient(0, 0, 0, z); q.addColorStop(0, tone(base, .25)); q.addColorStop(.25, tone(base, .78)); q.addColorStop(.7, base); q.addColorStop(1, tone(base, .78)); g.fillStyle = q; g.fillRect(0, 0, z, z); for (let i = 0; i < 12; i++) { const x = (i + .5) * z / 12, w = z / 12, k = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); k.addColorStop(0, 'rgba(12,2,54,.62)'); k.addColorStop(.42, 'rgba(255,235,255,.20)'); k.addColorStop(.62, 'rgba(255,235,255,.05)'); k.addColorStop(1, 'rgba(12,2,54,.62)'); g.fillStyle = k; g.fillRect(x - w / 2, 0, w, z); }
    const X = z / 2, Y = z * .45, au = g.createLinearGradient(0, Y - 130, 0, Y + 120); au.addColorStop(0, '#fff3c4'); au.addColorStop(.45, '#ffc648'); au.addColorStop(1, '#c4741a'); g.fillStyle = au; g.shadowColor = 'rgba(14,2,60,.75)'; g.shadowBlur = 16; g.shadowOffsetY = 8; const paw = SIGN[T?.o?.ic || (id === 'mail' ? 'env' : 'paw')](X, Y); g.fill(paw, 'evenodd'); g.shadowColor = 'transparent'; g.save(); g.clip(paw, 'evenodd'); for (let i = 0; i < 12; i++) { const x = (i + .5) * z / 12, w = z / 12, k = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); k.addColorStop(0, 'rgba(110,40,10,.55)'); k.addColorStop(.42, 'rgba(255,255,230,.35)'); k.addColorStop(1, 'rgba(110,40,10,.55)'); g.fillStyle = k; g.fillRect(x - w / 2, 0, w, z); } g.restore(); g.strokeStyle = '#7a3c0c'; g.lineWidth = 7; g.stroke(paw); g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.setLineDash([11, 8]); g.stroke(paw); g.setLineDash([]);
    for (let i = 0; i < 24; i++) { const x = (i + .5) * z / 24; g.fillStyle = '#e39a2c'; g.beginPath(); g.roundRect(x - 13, z - 40, 26, 40, 9); g.fill(); g.fillStyle = '#ffd98a'; g.fillRect(x - 8, z - 34, 5, 28); } g.fillStyle = '#ffcf6a'; g.fillRect(0, z - 62, z, 24); g.fillStyle = '#fff0bd'; g.fillRect(0, z - 60, z, 5); g.fillStyle = '#b8701a'; g.fillRect(0, z - 42, z, 4); return cloth = G.R.texture(c, { mip: true });
  }
  const path = f => (X, Y) => { const p = new Path2D(); f(p, (x, y, rx, ry = rx, a = 0) => { p.moveTo(X + x + Math.cos(a) * rx, Y + y + Math.sin(a) * rx); p.ellipse(X + x, Y + y, rx, ry, a, 0, TAU); }, (...q) => { q.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](X + x, Y + y)); p.closePath(); }, X, Y); return p; };
  const SIGN = { // výšivka na opone: podľa nej je hneď jasné, kto ťahá
    paw: path((p, o) => { o(0, 46, 84, 68); for (const [x, y, a] of [[-104, -34, -.5], [-40, -88, -.15], [40, -88, .15], [104, -34, .5]]) o(x, y, 33, 45, a); }),
    bun: path((p, o, l, X, Y) => { p.moveTo(X - 128, Y + 18); p.bezierCurveTo(X - 128, Y - 120, X + 128, Y - 120, X + 128, Y + 18); p.bezierCurveTo(X + 118, Y + 42, X - 118, Y + 42, X - 128, Y + 18); p.closePath(); p.roundRect(X - 118, Y + 52, 236, 46, 23); for (const [x, y, a] of [[-60, -28, .6], [0, -52, 0], [58, -26, -.6], [-18, -8, .3], [26, -6, -.4]]) o(x, y, 13, 6.5, a); }),
    clock: path((p, o, l) => { o(0, 8, 118); o(0, 8, 92); l([-9, -66], [9, -66], [9, 2], [54, 34], [44, 48], [-9, 14]); l([-22, -148], [22, -148], [22, -118], [-22, -118]); }),
    anchor: path((p, o, l, X, Y) => { o(0, -104, 30); o(0, -104, 14); p.moveTo(X - 13, Y - 74); p.lineTo(X + 13, Y - 74); p.lineTo(X + 13, Y - 50); p.lineTo(X + 60, Y - 50); p.lineTo(X + 60, Y - 26); p.lineTo(X + 13, Y - 26); p.lineTo(X + 13, Y + 72); p.quadraticCurveTo(X + 74, Y + 60, X + 84, Y + 12); p.lineTo(X + 60, Y + 22); p.lineTo(X + 98, Y - 28); p.lineTo(X + 122, Y + 30); p.lineTo(X + 106, Y + 20); p.quadraticCurveTo(X + 84, Y + 104, X, Y + 112); p.quadraticCurveTo(X - 84, Y + 104, X - 106, Y + 20); p.lineTo(X - 122, Y + 30); p.lineTo(X - 98, Y - 28); p.lineTo(X - 60, Y + 22); p.lineTo(X - 84, Y + 12); p.quadraticCurveTo(X - 74, Y + 60, X - 13, Y + 72); p.lineTo(X - 13, Y - 26); p.lineTo(X - 60, Y - 26); p.lineTo(X - 60, Y - 50); p.lineTo(X - 13, Y - 50); p.closePath(); }),
    hat: path((p, o, l) => { l([0, -112], [86, 14], [-86, 14]); l([-136, 0], [-92, 30], [92, 30], [136, 0], [112, 82], [-112, 82]); l(...[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; return [Math.cos(a) * r, 56 + Math.sin(a) * r]; })); }),
    note: path((p, o, l) => { o(-54, 72, 42, 31, -.35); o(66, 48, 42, 31, -.35); l([-32, -98], [106, -126], [106, 40], [86, 40], [86, -68], [-12, -48], [-12, 64], [-32, 64]); }),
    env: path((p, o, l) => { l([-128, -72], [128, -72], [0, 22]); l([-132, -52], [-132, 88], [132, 88], [132, -52], [0, 46]); }),
    moon: path((p, o, l, X, Y) => { p.moveTo(X + 28, Y - 118); p.bezierCurveTo(X - 150, Y - 112, X - 150, Y + 118, X + 28, Y + 122); p.bezierCurveTo(X - 62, Y + 62, X - 62, Y - 62, X + 28, Y - 118); p.closePath(); l(...[...Array(8)].map((_, i) => { const a = i * Math.PI / 4, r = i % 2 ? 11 : 36; return [72 + Math.cos(a) * r, -28 + Math.sin(a) * r]; })); })
  };
  function drawTop(d) {
    if (d.shut < .004) return; const R = G.R, F = 3.5 * C + 7, k = d.shut, t = G.L.by - F, hh = F * k; R.mode('sprite', clothT()); R.quad(0, t + hh, F, hh, 0, 0, 1 - k, 1, 1, 1.02, 1, 1.05, 1, 0, .25, 0, 0); R.mode('sprite', G.T.fx); spr(A.shadow, 0, t + 2 * hh + 6, F * 1.05, 26, 0, [1, 1, 1], .6 * Math.min(1, k * 4));
    for (const o of d.leak) { if (o.y > t + 2 * hh) continue; const a = Math.sin(clamp(o.t / .55) * Math.PI); spr(A.glow, o.x, o.y, 190, 190, 0, [1.5 * a, 1.1 * a, .75 * a], 1, 0, 0, 1); }
  }
  async function reach(a, b) { const x0 = G.L.fx + 60, y0 = G.L.fy - 90; s_.lift(); await tween(.34, t => { const x = lerp(x0, a.x, t), y = lerp(y0, a.y, t) - Math.sin(t * Math.PI) * 150; P('glow', x, y, 0, 0, .28, 52, [1.6, .8, .3]); }, E.io); const ax = a.x, ay = a.y, bx = b.x, by = b.y; s_.swap(); await tween(.2, t => { a.x = lerp(ax, bx, t); a.y = lerp(ay, by, t); b.x = lerp(bx, ax, t); b.y = lerp(by, ay, t); }, E.io); G.swapCells(a, b); for (const z of [a, b]) { z.x = z.px = cx(z.c); z.y = z.py = cy(z.r); } }
  function plan() { // ťahá dobre, ale nie vždy najlepšie; čo dopadne zhora, nevie ani ona
    const sp = G.marbles.filter(m => m.k === 5 || m.k === 6), dead = [...Array(N)].map(() => Array(40).fill(9)), mv = G.moves().filter(m => m.g).map(m => [m, G.peek(m, dead) * 3 + m.g.set.size + Math.random()]).sort((a, b) => b[1] - a[1]); const up = T.p[1].s - T.p[0].s; if (sp.length && (Math.random() < (T.o ? T.o.play : up > 8 ? .3 : .5) || !mv.length)) return { use: any(sp) }; if (T.o) return mv[Math.random() < T.o.play ? 0 : Math.random() * Math.min(6, mv.length) | 0]?.[0]; const i = Math.random() < (up > 8 ? .12 : up < -14 ? .7 : .34) ? 0 : Math.random() * Math.min(up > 8 ? 9 : 6, mv.length) | 0; return mv[i]?.[0];
  }
  async function foxTurn(d) {
    pose('advise', 2); const ld = T.p[1].s - T.p[0].s; if (T.o) tell(T.rd < 2 || Math.abs(ld) < 25 ? 'shut' : ld > 0 ? 'up' : 'dn', 0, 0, 2.6); else say(T.rd < 2 ? 'My turn. The curtain is for your own good.' : ld > 24 ? any(['I am winning. It makes me brave.', 'Look at that score. I could say anything now.', 'Winning suits me. It ruins my manners.']) : ld < -24 ? any(['You are ahead. I will have to actually play.', 'Quiet. I am thinking. It hurts.']) : any(['My turn. No peeking.', 'Look away. Or listen. I cannot stop you.', 'Mine. Shhh.']), 2.6); await wait(.5); s_.whoosh?.(); d.hid = lvl.hush = 1; d.n = 0; await tween(.62, t => { d.shut = t; }, t => 1 - (1 - t) ** 3 + Math.sin(t * Math.PI * 2) * .02 * (1 - t)); d.shut = 1; s_.land(.7, 0); await wait(.12);
    const q = plan(); G.zero(); if (q?.use) { pose('throw', 1.2); await G.foxUse(q.use); } else if (q) { pose('throw', 1.2); await reach(q.a, q.b); await G.cascade([q.a, q.b]); } await unstick(); await wait(.35); s_.whoosh?.(); await tween(.5, t => { d.shut = 1 - t; }, E.io); d.shut = 0; d.hid = lvl.hush = 0;
    const n = d.n, up = T.p[1].s - T.p[0].s, x = T.o && ctx(n, 0), lie = T.o ? T.o.lie(x, n) : Math.random() < (up > 0 ? clamp(.4 + up * .011, .4, .74) : clamp(.38 + up * .003, .28, .4)), c = lie ? T.o ? T.o.amt(n, x) : Math.max(n + 3, Math.round(n * rnd(1.25, n > 18 ? 1.5 : 1.85 + clamp(up / 60) * .5))) : n, /* keď vedie, spyšnie: klame častejšie a viac, a dá sa prichytiť */ auto = G.tricks.auto; T.idle = 1; const t = T;
    const v = auto !== undefined ? (await wait(.3), { trust: Math.random() < auto ? !lie : lie, note: '' }) : T.o ? await claim(c, lie) : await G.tells.claim(c, lie, { t: 'tab', text: SAYS }); if (t !== T || t.dead || !v) return hang(); T.idle = 0; T.note = v.note; await wait(.1); await settle(1, n, c, v.trust);
  }
  // tvrdenie niekoho z mesta: jeho vlastné znamenie sa opakuje, kým sa rozhoduješ
  async function claim(c, lie) {
    const o = T.o, t = Math.random() < o.tell[+lie], q = G.fibs.ask = { t: 'tab', lie, side: 0, sig: o.sg === 'stare' ? t ? { stare: 1 } : { blink: 1 } : {}, shown: 0, ear: 0, k: o.sg === 'hum' || t ? o.sg : '', t4: !t }; pose('l_ur', 9); G.fox.sv += 4; s_.bell(4, 0, .1); s_.bell(9, .12, .1); await wait(.75); if (G.fibs.ask !== q) return null;
    q.shown = G.gt; say(fill(o.say[+(o.sg ? t : lie)], ctx(c, c)), 1e6); $('yes').textContent = `Trust ${o.her ? 'her' : 'him'}`; $('no').textContent = 'A fib!'; $('ask').hidden = false; $('vera').hidden = true; $('say').classList.toggle('low', !G.WIDE); pose('advise', .8); const trust = await new Promise(r => { q.cb = r; }); G.fibs.ask = null; $('ask').hidden = true; $('say').classList.remove('on'); s_.start(); if (lie && !trust) G.count('catch');
    return { trust, note: `${o.her ? 'She' : 'He'} ${lie ? 'fibbed' : 'told the truth'}. ${o.sn[+(o.sg ? t : lie)]}` };
  }
  const TUNE = [440, 587.33, 659.26, 739.99]; // A D E F#: sľub. Otto pri klamstve vynechá poslednú notu.
  function hum(q) { const { L, S: s } = G, k = G.WIDE ? 1 : 1.5, x0 = (G.WIDE ? L.fx - 60 : -300), y0 = L.fy - 330 * L.fs * k; TUNE.forEach((f, i) => { const x = x0 + i * 66 * k, y = y0 - i * 16 * k - (i % 2) * 8; if (i < 3 || q.t4) wait(i * .27).then(() => { if (G.fibs.ask !== q) return; s_.tone(f, 0, .5, .07, { type: 'triangle', wet: .4 }); P('glow', x, y, 0, -20, 2, 96, hot(COL[i + 1], 1.7, .35)); P('dot', x, y, 0, -20, 2, 25, [2.6, 2.3, 1.9]); P('ring', x, y, 0, -20, .6, 34, hot(COL[i + 1], 1.8, .4), { grow: 1.8 }); }); else wait(.98).then(() => { if (G.fibs.ask === q) { P('ring', x, y, 0, -8, 1.7, 30, [1.1, 1.1, 1.4], { a: .9 }); P('ring', x, y, 0, -8, 1.7, 26, [1.1, 1.1, 1.4], { a: .7 }); } }); }); }

  // ---------- kto sedí oproti: portrét namiesto líšky, s jej poskokmi, náladami a žmurkaním ----------
  let im = { id: '', t: {} }, seat = 0; const MOOD = { happy: 'joy', wow: 'joy', tense: 'sad', blink: 'hopeb' }, drop = () => { for (const k in im.t) G.R.gl.deleteTexture(im.t[k]); im = { id: '', t: {} }; };
  function load(id) { if (im.id === id) return im.p; if (seat) return Promise.resolve(); drop(); const me = im = { id, t: {} }; return me.p = Promise.all(['hope', 'hopeb', 'joy', 'sad'].map(async k => { const i = new Image(); i.src = `assets/${id}_${k}.webp`; await i.decode(); if (im === me) me.t[k] = G.R.texture(i, { mip: true }); })).catch(() => {}); }
  const duck = (a, b, d, e) => tween(d, t => { G.fox.duck = lerp(a, b, t); }, e); let sits = Promise.resolve();
  const sit = id => sits = sits.then(async () => { if (seat && im.id === id || !seat && !id) return; await duck(0, 1, .26, E.in); seat = 0; if (id) { await Promise.race([load(id), wait(3)]); if (im.t.hope && im.t.hopeb && im.t.joy && im.t.sad) seat = 1; } else drop(); G.fox.sv += 5; await duck(1, 0, .42, E.back); });
  function drawSeat() {
    const { R, fox, L, WIDE } = G, ln = E.io(G.tells.lean), q = G.fibs.ask, c = q?.shown ? (G.gt - q.shown - .8) % 3.9 : -1, b = (a, z) => c > a && c < z ? Math.sin((c - a) / (z - a) * Math.PI) : 0, now = G.time; let k = c < 0 ? '' : q.k, hh = (WIDE ? 246 : 270) * L.fs * (1 + (WIDE ? .16 : .70) * ln), x = lerp(L.fx + 6 * L.fs, WIDE ? L.fx + 6 * L.fs : -262, ln), y = 0, rot = Math.sin(fox.tw * 26) * fox.tw * .022 + Math.sin(now * .9) * .006, wx = 1, mood = '';
    if (k === 'puff') { const p = b(.1, 1.9); hh *= 1 + .11 * p; wx = 1 + .05 * p; } else if (k === 'shake') { const p = b(.1, 1.5); x += Math.sin(now * 66) * 8 * p; y -= Math.abs(Math.sin(now * 31)) * 12 * p; if (p > .25) mood = 'joy'; } else if (k === 'turn') { const p = clamp(b(.15, 1.9) * 1.6); x += 54 * p; wx = 1 - .20 * p; rot += .075 * p; if (p > .5) mood = 'hopeb'; } else if (k === 'hic') { const p = b(.2, .46) + b(.95, 1.2); y -= 58 * p; wx = 1 - .05 * p; if (p > .2) mood = 'joy'; } else if (k === 'tilt') rot += .085 * Math.sin((c - .1) * 6.6) * (c > .1 && c < 2 ? 1 : 0);
    const sq = fox.sq * .06 + Math.sin(now * 1.9) * .006, sy = 1 + sq, sx = (1 - sq * .7) * wx, hw = hh * .95; const one = (name, al) => { const t = im.t[mood || MOOD[name] || 'hope']; R.mode('sprite', t); R.quad(x, L.fy + hh * .37 - hh * sy + y + fox.hop + (fox.duck || 0) * 560 * L.fs, hw * sx, hh * sy, rot, 0, 0, 1, 1, 1.03, 1.0, 1.02, al * sc.fox, 0, .55, 0, 0); };
    if (fox.mix < 1 && !mood) one(fox.prev, 1); one(fox.cur, mood ? 1 : fox.mix * fox.mix * (3 - 2 * fox.mix));
  }

  const SAYS = { plain: ['I popped $.', '$. Count them yourself. Oh wait.', '$. Write it down.', 'That was $.'], sweet: ['For you, darling, only the truth. $.', 'Would I lie at my own table? $, dear.', '$, sweetheart. Cross my heart.'] };
  const unstick = async () => { if (!G.moves().some(m => m.g)) await G.unstick(); };

  // ---------- tabuľa hore a ruka dole ----------
  function build() {
    if (top_) return; const side = () => h('div', 'tbs', h('div', 'tbp'), h('b', '', '0'), h('small', ''), h('span', 'tbb', h('i'))); top_ = h('div', ''); top_.id = 'tbl'; top_.append(side(), h('em', '', String(GOAL)), side()); act = h('div', ''); act.id = 'tba'; $('ui').append(top_, act);
  }
  function place() { if (!top_ || (T.pl = (T.pl || 0) - 1) > 0) return; T.pl = 20; const q = G.L.hud, w = Math.min(q.w * G.S + 34, G.W * G.S - 20, 460); top_.style.cssText = `left:${(G.W / 2 + q.x) * G.S}px;top:${q.y * G.S}px;width:${w}px`; }
  function paint() { if (!T) return; T.p.forEach((p, i) => { const e = top_.children[i ? 2 : 0]; e.children[1].textContent = Math.round(p.v); e.style.setProperty('--w', clamp(p.v / (T.goal || GOAL)) * 100 + '%'); e.classList.toggle('full', p.v >= (T.goal || GOAL)); }); }
  const face = p => p.fox ? img('face_fibs') : p.id ? img('face_' + p.id) : p.t ? h('i', 'ini', '?') : p.pal || h('i', 'ini', (p.n || '?')[0].toUpperCase());
  function mark(i = T.w) { [0, 2].forEach((k, j) => top_.children[k].classList.toggle('t', j === i)); }
  function dress() { build(); top_.children[1].textContent = T.goal || GOAL; T.p.forEach((p, i) => { const e = top_.children[i ? 2 : 0]; e.className = 'tbs' + (i ? ' b' : ''); e.children[0].replaceChildren(face(p)); e.children[2].textContent = p.n; }); paint(); mark(0); T.pl = 0; place(); void top_.offsetWidth; top_.classList.add('on'); }
  const undress = () => { top_?.classList.remove('on'); if (act) act.className = ''; };

  // ---------- začiatok, koniec, odchod ----------
  const who = (n, o = {}) => ({ n, s: 0, v: 0, f: [], got: 0, hit: 0, miss: 0, best: [0, 0], ...o });
  async function play(vs, name, first) {
    if (going) return; going = 1; const you = NAME(S().name) || 'You', o = SE[vs], p = o ? [who(you), who(o.s || o.n, { id: vs })] : vs === 'fox' ? [who(you), who('Fibs', { fox: 1 })] : first ? [who(name), who(you)] : [who(you), who(name)]; if (p[0].n === p[1].n) p[1].n += ' 2'; H.B.onClose = null; for (const w of G.words) w.hold = false; if (H.m.on) await H.leave(); H.cur = DEF(); T = { vs, p, w: 0, rd: 0, idle: 0, name, o, id: o ? vs : '' }; const t = T; dress(); await Promise.all([H.play({}), sit(o ? vs : '')]); going = 0; if (t !== T) return; begin();
  }
  // stolík na diaľku (mail.js): doska, opona, tabuľa a karta sú tie isté, len druhý hráč príde v odkaze
  async function host(a, b) { for (const w of G.words) w.hold = false; H.B.onClose = null; await H.leave(); H.cur = DEF(); const t = T = { vs: 'mail', goal: H.mail.GOAL, p: [a, b], w: 0, rd: 0, idle: 1, name: b.n, id: '' }; dress(); await Promise.all([H.play({}), sit('')]); return t; }
  const kit = { host, who, declare, settle, hang, mark, unstick, out, get act() { return act; }, get T() { return T; } };
  function begin() { if (T.o) { pose('advise', 3); say(T.o.begin, 6); } else if (fox()) { pose('advise', 3); say(mem().g ? any(['You first. I warmed the chair.', 'You first. I have been practising my face.']) : 'You first. Pop as much as you can. Then tell me how many. Or something else.', 6); } else { pose('happy', 2.4); say(`${me().n} first. ${him().n}, look away. I will count. Honestly.`, 6); } }
  function finish() {
    const t = T, [a, b] = T.p, i = a.s > b.s ? 0 : 1, m = mem(), d = day(), fresh = m.d !== d, win = solo() ? !i : 1, o = t.o, id = t.id; T.end = 1; st.over = true; wait(.05).then(() => { st.busy = true; }); m.g++; m.d = d; let plus = 0, seen = ''; if (o) { const b = m.b ||= {}, k = m.k ||= {}, y = m.y ||= {}, was = k[id] || 0; y[id] = (y[id] || 0) + 1; k[id] = was + b_hit(); if (was < 2 && k[id] > 1) seen = o.note; if (win) { if (!b[id]) { plus = id === 'vera' ? S().ve?.ca || 100 : 10; const e = H.F?.echo; if (e) e(...o.echo); if (id === 'vera' && S().ve) S().ve.back = 1; } b[id] = (b[id] || 0) + 1; } } else if (fox()) m[win ? 'w' : 'l']++; else { const q = (m.f ||= {})[t.name] ||= [0, 0]; const youWon = (T.p[i].n === t.name) ? 1 : 0; q[youWon]++; m.last = t.name; } const pay = plus + (fresh ? solo() ? win ? PAY : 5 : 10 : 0); if (pay) S().due = (S().due || 0) + pay; H.save();
    (async () => {
      await wait(.4); G.words = []; if (win) { s_.win(); pose(solo() ? id && id !== 'vera' ? 'happy' : 'tense' : 'wow', 6); for (let k = 0; k < 5; k++) { G.firework(); await wait(.26); } } else { s_.quiet?.(1, .6); pose('happy', 6); G.fox.hv = -480; await wait(.8); } if (t !== T || t.dead) return; undress();
      const line = p => h('small', 'tl', p.got || p.hit ? [p.got ? `${p.got} ${p.got > 1 ? 'fibs' : 'fib'} got away` : '', p.hit ? `caught ${p.hit}` : ''].filter(Boolean).join(', ') : p.f.includes(1) ? 'every fib was caught' : 'an honest player'), col = (p, y) => h('div', 'dc' + (y ? ' y' : ''), face(p), h('b', '', String(p.s)), h('small', '', p.n), line(p)), best = [a, b].sort((x, y) => (y.best[0] - y.best[1]) - (x.best[0] - x.best[1]))[0], rec = o ? `${beaten()} of ${ALL} beaten at this table.` : fox() ? `You ${m.w}, Fibs ${m.l}.` : `${NAME(S().name) || 'You'} ${m.f[t.name][0]}, ${t.name} ${m.f[t.name][1]}.`;
      panel(o ? win ? `You beat ${o.n}` : `${o.n} takes the table` : fox() ? win ? 'You out-fibbed a fox' : 'The fox takes the table' : `${T.p[i].n} takes the table`, o ? win && id === 'vera' && plus ? `${o.win} "I said it was the last light I would ever ask you for. I never said I would keep it."` : win ? o.win : o.lose : fox() ? win ? any(['She wants it noted that she let you win. She did not.', 'She is checking the marbles. All of them.']) : any(['She is polishing her chair. Loudly.', 'She says it was luck. She winked.']) : any(['Shake hands. Count your fingers.', 'Still friends? Good. Play again.']), h('div', 'duel', col(a, !i), col(b, i)), h('p', 'fx', best.best[0] ? h('b', '', `${best.n === 'You' ? 'Your' : best.n + "'s"} best fib: said ${best.best[0]}, popped ${best.best[1]}.`) : h('b', '', a.hit + b.hit ? 'Not one fib got through. Sharp eyes at this table.' : fox() ? 'Not one fib. Fibs feels unwell.' : 'Nobody fibbed. Fibs is worried about you.')), seen ? h('p', 'fx seen', h('b', '', 'You noticed: '), seen) : '', h('p', 'fx', `${rec}${pay ? ` ${pay} light ${H.oath.to}.` : ''}`), btn('cta', () => { const q = [t.vs, t.name, !fox_(t) && t.p[0].n !== t.name]; close(); play(...q); }, 'Again'), btn('txt', () => out(), 'Back to town')); $('sheet').querySelector('.shx').remove(); H.B.onClose = null;
    })(); return hang();
  }
  const b_hit = () => T.p[1].hit, fox_ = t => t.vs !== 'pal';
  function out() { const t = T; T = null; if (t) t.dead = 1; undress(); sit(''); if (lvl.gs) lvl.gs.shut = 0; lvl.hush = 0; sc.ball = 1; close(); H.dare.guest ? H.dare.home() : H.enter(); }
  function quit() { // domček: odísť sa dá vždy, keď sa na niekoho čaká
    if (!T || T.end) return false; if (st.busy && !T.idle) { T.bye = 1; return true; } T.dead = 1; G.fibs.ask = null; $('ask').hidden = true; $('say').classList.remove('on'); say(''); out(); return true;
  }

  // ---------- pozvanie k stolu ----------
  const RULES = () => h('ul', 'tbr', ...[['✓', 'They believe you', 'You get what you said. Even if it was a fib.'], ['!', 'They catch your fib', 'They get your number.'], ['×2', 'You told the truth, they said fib', 'You get double.']].map(([a, b, c]) => h('li', '', h('i', '', a), h('span', '', h('b', '', b), c))));
  // jeden hosť na noc; koho si ešte neporazil, má prednosť. Vera príde naposledy a len na jednu partiu.
  const ALL = ORDER.length + 1, beaten = () => Object.keys(mem().b || {}).length, met = id => H.F.met(id);
  function guest() {
    const m = mem(), d = day(), b = m.b || {}, y = m.y || {}; if (!m.g) return ''; if (m.gd === d && m.gi) return m.gi; const all = ORDER.filter(met), left = all.filter(k => !b[k]).sort((p, q) => (y[p] || 0) - (y[q] || 0)); const id = S().ve?.t && !b.vera && beaten() > 3 && (y.vera || 0) <= Math.min(...left.map(k => y[k] || 0), 9) ? 'vera' : left[0] || any(all) || ''; if (id) { m.gd = d; m.gi = id; } return id;
  }
  function open() {
    const m = mem(), l = (H.pals.list || []).map(p => p.n).filter(Boolean), id = guest(), o = SE[id]; if (o) {
      load(id); const b = m.b || {}, w = h('div', 'tbw', ...[...ORDER, 'vera'].map(k => { const e = h('span', b[k] ? 'on' : met(k) || k === 'vera' && S().ve?.t ? '' : 'un', img('face_' + k)); e.title = b[k] || met(k) ? SE[k].n : 'Somebody'; return e; }));
      panel('Tonight at the table', '', h('div', 'tbg', img('face_' + id), h('div', '', h('b', '', o.n), h('small', '', o.card))), (m.k?.[id] || 0) > 1 ? h('p', 'fx seen', h('b', '', 'You noticed: '), o.note) : '', w, h('p', 'fx', beaten() ? `${beaten()} of ${ALL} beaten. ` : 'Everybody here fibs in their own way. Find out how.'), btn('cta', () => { close(); play(id); }, `Play ${o.s || o.n}`), h('div', 'two', btn('cta alt', () => { close(); play('fox'); }, 'Play Fibs'), btn('cta alt', () => friend(m.last || l[0] || ''), 'Play a friend')), btn('txt', how, 'How it works')); s_.tick(1); return;
    }
    panel('A table for two', 'Take turns. Pop marbles. Then say how many. Any number you like.', RULES(), h('p', 'fx', `First to ${GOAL} wins.${m.w + m.l ? ` So far: you ${m.w}, Fibs ${m.l}.` : ''}`), btn('cta', () => { close(); play('fox'); }, 'Play Fibs'), btn('cta alt', () => friend(m.last || l[0] || ''), 'Play a friend')); s_.tick(1);
  }
  const how = () => { panel('A table for two', 'Take turns. Pop marbles. Then say how many. Any number you like.', RULES(), h('p', 'fx', `First to ${GOAL} wins.`), btn('cta', () => open(), 'Got it')); s_.tick(1); };
  function friend(n0) { // kde je kamarát? pri tebe, alebo ďaleko
    panel('Where is your friend?', '', btn('cta', () => near(n0), 'Right here. One phone.'), btn('cta alt', () => H.mail.open(), 'Far away. By letter.')); s_.tick(1);
  }
  function near(n0) {
    const x = h('input', 'nm'); Object.assign(x, { maxLength: 12, value: n0, placeholder: "your friend's name", autocomplete: 'off', spellcheck: false }); x.setAttribute('aria-label', "Your friend's name"); let first = 0; const a = NAME(S().name) || 'You', go = f => () => { const n = NAME(x.value); if (!n) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); s_.no(); return x.focus(); } x.blur(); close(); play('pal', n, f); };
    panel('Who sits across?', 'Sit where you can see each other. The phone goes back and forth.', x, RULES(), btn('cta', go(0), `${a === 'You' ? 'I go' : a + ' goes'} first`), btn('cta alt', go(1), 'My friend goes first')); s_.tick(1);
  }

  // ---------- stolík na nábreží ----------
  const U = .846, V_ = .8845, W_ = 118, ready = () => H.pace.ok('table'), spot = () => [G.spotX({ u: U }), G.spotY({ v: V_ }) - 128]; let hop = -9;
  function draw() {
    if (sc.map < .3 || !ready()) return; const { R, T: X, time } = G, x = G.spotX({ u: U }), y = G.spotY({ v: V_ }), al = clamp(sc.map * 2 - 1); if (Math.abs(x) > G.W / 2 + 160) return; if (!X.table) return void G.loadT('table', 'table.webp'); const fl = .9 + .1 * Math.sin(time * 7.3) * Math.sin(time * 3.1), q = Math.exp(-(time - hop) * 5) * Math.sin((time - hop) * 22) * .05;
    R.mode('sprite', X.fx); spr(A.shadow, x, y - 6, W_ * 1.05, 22, 0, [1, 1, 1], .75 * al); spr(A.glow, x, y - 96, 210, 170, 0, [.72 * fl * al, .42 * fl * al, .16 * al], 1, 0, 0, 1); R.mode('sprite', X.table); R.quad(x, y - W_ * .633 * .86, W_, W_ * .633, q, 0, 0, 1, 1, 1, .97, 1.02, al, 0, .3, 0, 0); R.mode('sprite', X.fx); spr(A.glow, x, y - 112, 44, 48, 0, [1.1 * fl * al, .7 * fl * al, .25 * al], 1, 0, 0, 1);
  }
  function tap(x, y) { if (!ready() || !G.T.table) return false; const X = G.spotX({ u: U }), Y = G.spotY({ v: V_ }); if (Math.abs(x - X) > W_ || y > Y + 24 || y < Y - 150) return false; hop = G.time; s_.clink(.8, 0); wait(.25).then(() => { if (H.m.on && !H.m.sheet) open(); }); return true; }
  const due = () => ready() && mem().d !== day();
  return { get seat() { return seat; }, drawSeat, guest, sit, rule, open, play, quit, draw, tap, spot, due, ready, friend, kit, off: undress, get on() { return !!T; }, get T() { return T; }, U, GOAL };
};
