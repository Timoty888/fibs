'use strict';
// Väčšie Fibsine triky: natahovacia myš s kométou, súťaž v zízaní (nos na skle) a kartónová ceduľa.
// K = pomôcky z tricks.js: { seenT, pay, tapWait, hush, cur (get/set), auto (get) }
window.makePranks = (G, K) => {
  const { $, N, C, COL, P, rnd, any, clamp, lerp, E, st, fox, cx, cy, at, wait, tween, burst, shock, word, pose, say, hot } = G, TAU = Math.PI * 2, L = () => G.L;
  const NAMES = ['st0', 'st1', 'st2', 'st3', 'st4', 'st5'], sgn = ['eye', 'side', 'wow', 'joy'];
  let mys, star, sign;
  const mk = (id, html) => { const e = document.createElement('div'); e.id = id; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; $('ui').prepend(e); return e; };
  // obrázky sa načítajú až keď treba; keď neprídu do troch sekúnd, trik sa tentoraz nekoná
  const ready = e => Promise.race([Promise.all([...e.querySelectorAll('img')].map(i => i.decode().then(() => 1, () => 0))).then(l => l.every(Boolean)), new Promise(r => setTimeout(() => r(false), 3000))]);
  const px = v => [(G.W / 2 + v[0]) * G.S, v[1] * G.S];
  const prize = (m, k, w) => { if (!m) return; m.k = k; m.fired = false; m.flash = 1; m.sv += 10; Sound.special(); burst(m.x, m.y, COL[k], 1.3); shock(m.x, m.y, 13); tween(.45, t => { m.flash = 1 - t; }); if (w) word(w, L().by - 60, 1.25, 4); };
  const plain = () => { const l = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice), i = l.filter(m => m.r > 0 && m.r < N - 1 && m.c > 0 && m.c < N - 1); return any(i.length ? i : l); };
  const duck = on => tween(on ? .32 : .4, t => { fox.duck = on ? t : 1 - t; }, on ? E.in : E.out).then(() => { fox.duck = on ? 1 : 0; if (!on) fox.hv = -240; });

  const dim = v => { for (const m of G.marbles) m.coldTo = m.ice ? 1 : v; }; // doska stíchne, aby bolo vidno, kto po nej beží

  // ---------- myš na kľúčik: beží po radoch zhora dolu a ťahá kométu. Kde ju chytíš, tam kométa ostane. ----------
  async function mouse() {
    mys ||= mk('mys', '<div class="mk"><img src="assets/mouse_key.webp" alt=""></div><img class="mb" src="assets/mouse.webp" alt="">'); if (!await ready(mys)) return; const first = K.seenT('mouse') < 2; pose('advise', 2.6);
    say(first ? 'A wind-up mouse! With a comet! Tap him where he should drop it.' : any(['He is back. He brought a comet. Again.', 'Fully wound. Nobody can stop him.', 'Go, little one! Take it home!']), first ? 9 : 2.8); for (let i = 0; i < 9; i++) { Sound.tone(300 + i * 34, 0, .05, .05, { type: 'square', lp: 1800 }); Sound.tick(-.6); await wait(.11); }
    if (first) await wait(.9); const o = K.cur = { type: 'mouse', x: -C * 5.4, y: cy(0), dir: 1, row: 0, hop: 0, t: 0 }; mys.className = 'on'; dim(.5); let got = null, rows = N, sp = first ? 860 : 1020; const X = C * 4.7; let last = -1;
    o.tap = p => { if (got) return; if (Math.abs(p.x - o.x + o.dir * 85) < 250 && Math.abs(p.y - o.y) < 135) { got = 1; o.tap = null; } else if (Math.abs(p.y - L().by) < C * 3.6 && !o.scare) { o.scare = .5; Sound.tone(1500, 0, .09, .07, { to: 2300 }); o.hop = 1; } };
    if (K.auto !== undefined) { const r = Math.random() < K.auto ? Math.random() * N | 0 : 99; o.bot = [r, rnd(-2.4, 2.4) * C]; }
    while (!got && o.row < rows && K.cur === o) {
      await wait(.001); const dt = Math.min(.05, G.gt - (o.g ?? G.gt)); o.g = G.gt; if (o.scare) { o.scare = Math.max(0, o.scare - dt); } o.x += o.dir * dt * sp * (o.scare ? 1.7 : 1); o.hop = Math.max(0, o.hop - dt * 3); o.t += dt * (o.scare ? 2.1 : 1);
      if (o.x * o.dir > X) { o.row++; if (o.row >= rows) break; o.dir *= -1; o.x = -o.dir * X; o.y = cy(o.row); sp += first ? 45 : 70; }
      const c = Math.round(o.x / C + 3), q = o.row * 9 + c; if (q !== last) { last = q; const m = c >= 0 && c < N && at(o.row, c); if (m && !m.dead) { m.sv += 4; m.tvx += o.dir * 2; } Sound.tone(2300 + (q & 1) * 420, 0, .025, .05, { pan: clamp(o.x / 520, -1, 1) }); }
      if (o.bot && o.row === o.bot[0] && (o.x - o.dir * 250 - o.bot[1]) * o.dir > 0) got = 1;
    }
    o.tap = null; dim(0); if (K.cur !== o) { mys.className = ''; return; }
    if (got) {
      const c0 = clamp(Math.round((o.x - o.dir * 250) / C + 3), 0, N - 1), ok = c => { const m = at(o.row, c); return m && m.k < 5 && !m.dead && !m.ice ? m : null; }; let m = null; for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) if (m = ok(c0 + d)) break; m ||= plain();
      o.done = 1; o.fall = 0; K.pay(); Sound.lift(); Sound.clink(1.3, o.x / 520); for (let i = 0; i < 12; i++) P(i % 2 ? 'flare' : 'dot', o.x, o.y, rnd(-320, 320), rnd(-420, -40), rnd(.4, .8), rnd(7, 18), [2.2, 1.5, .7], { g: 700, tw: 1 }); prize(m, 5, any(['MOUSE TRAP!', 'GOT HIM!'])); pose('wow', 1.8);
      say(any(['He has a family! He does not. He is tin.', 'He almost made it. He always almost makes it.', 'Put him down. He gets dizzy.', 'You left it right there? Bold.']), 3.2); const y0 = o.y; await tween(.62, t => { o.fall = t; o.y = y0 - Math.sin(Math.min(1, t * 1.25) * Math.PI) * 130 + t * t * 420; }); mys.className = '';
    } else { mys.className = ''; pose('happy', 2.4); fox.hv = -420; Sound.no(); say(any(['He made it home. With your comet. So proud.', 'Seven rows. Nobody touched him. A legend.', 'Too slow. He is only tin, you know.']), 3); }
    K.cur = null; await wait(.35);
  }

  // ---------- kto prvý žmurkne: drž prst na skle a nepusti. Vie klamať slovami, oči ju prezradia. ----------
  const face = n => { for (const i of star.querySelectorAll('img')) i.classList.toggle('on', i.dataset.n === n); };
  async function stare() {
    if (!await load()) return; const n = K.seenT('stare'), first = n < 2, o = K.cur = { type: 'stare' }, here = () => K.cur === o; pose('l_u', 1.4); say(first ? 'Staring contest! You and me. Now.' : any(['Staring contest. I have been practising.', 'Look at me. No, LOOK at me.', 'Rematch. My eyes are fresh.']), 2.2); await wait(first ? 1.9 : 1.1); K.hush();
    place(); face('st0'); star.className = 'on'; Sound.whisper?.(); await duck(true); if (!here()) return end(star);
    say(first ? 'Put a finger on the glass and hold it. Let go and you blinked!' : any(['Finger on the glass. Hold.', 'Hold the glass. Do not let go.']), 9); star.classList.add('ask'); let t0 = G.gt; if (K.auto === undefined) while (here() && !G.ptr.on && G.gt - t0 < 10) await wait(.05); star.classList.remove('ask'); if (!here()) return end(star);
    if (!G.ptr.on && K.auto === undefined) { face('st4'); say(any(['Nobody? Then I win. Against nobody. Again.', 'Scared of my eyes. Everybody is.', 'I stared at the wall instead. I lost.']), 3); await wait(1.4); return out(o, star); }
    const T = first ? 5.0 : rnd(4.2, 6.2), k = v => star.style.setProperty('--k', v), D = [ // čím ťa skúša rozptýliť
      async () => { say(any(['I blinked. You win. Let go.', 'Oops. Blinked. You can stop now.', 'That was a blink. Honest. Let go.']), 2.4); await wait(1.7); },
      async () => { o.fool = 1; face('st5'); Sound.tone(420, 0, .5, .07, { to: 190, type: 'sawtooth', lp: 900 }); say('Bleeeh.', 1.2); await wait(1.0); o.fool = 0; },
      async () => { say(any(['Behind you! A free comet!', 'Mabel is waving at you. Wave back!', 'Your finger looks tired.', 'What is that on your nose?']), 2.2); await wait(1.6); },
      async () => { say('Everything is fine. My eyes are fine.', 2.2); await wait(1.6); }];
    say(any(['Go.', 'It has begun.', 'Now nobody blinks.']), 1.1); Sound.tick(0); const plan = (first ? [1, 0] : [0, 1, 2, 3].sort(() => Math.random() - .5).slice(0, T > 7 ? 3 : 2)), gaps = plan.map((_, i) => T * (i + .55) / (plan.length + .35)); let held = 1, t = 0, i = 0, beat = 0, shown = ''; t0 = G.gt;
    while (here() && t < T) { await wait(.04); t = G.gt - t0; if (K.auto === undefined && !G.ptr.on) { held = 0; break; } const q = t / T; k(q.toFixed(3)); if (t > beat) { beat = t + lerp(1.0, .42, q); Sound.heart(.25 + q * .35); window.Feel?.buzz(5 + (q * 9 | 0)); } const f = o.fool ? 'st5' : q < .36 ? 'st0' : q < .70 ? 'st1' : 'st2'; if (f !== shown) face(shown = f); if (i < plan.length && t > gaps[i]) D[plan[i++]](); }
    if (!here()) return end(star); o.fool = 0; if (K.auto !== undefined) held = Math.random() < K.auto ? 1 : 0;
    if (held) { K.pay(); face('st3'); star.classList.add('hit'); Sound.boom(.35); Sound.special(); k(0); await wait(.55); say(any(['Something was in my eye. It was your face.', 'I did not blink. I rested. Twice.', 'How do you DO that?']), 3.4); face('st1'); await wait(.9); await out(o, star, 1); prize(plain(), 6, 'SHE BLINKED!'); pose('tense', 2); await wait(.6); }
    else { face('st4'); Sound.no(); star.classList.add('hit'); say(t < 1 ? 'That was one second. ONE.' : any(['HA! You let go! I win!', 'You blinked! With your finger!', 'So close. My eyes were melting.']), 3.2); await wait(1.5); await out(o, star); pose('happy', 2); }
  }
  // prvé stretnutie: malé oči v tme zhasnú, buchne to a na skle je zblízka ona, aj s vlastnou visačkou
  const mkStar = () => star ||= mk('stare', `<div class="sf">${NAMES.map(n => `<img data-n="${n}" src="assets/fb_${n}.webp" alt="">`).join('')}</div><div class="sr"><i></i><b>HOLD</b></div>`);
  let badge; const place = () => { star.style.setProperty('--w', C * 8.5 * G.S + 'px'); star.style.setProperty('--y', L().by * G.S + 'px'); star.style.setProperty('--k', 0); };
  function load() { mkStar(); if (!badge) { badge = document.createElement('div'); badge.className = 'stg'; badge.innerHTML = '<img src="assets/tag_fibs.webp" alt="">'; star.prepend(badge); } return ready(star); }
  async function meet(beat) {
    if (!await load()) return false; place(); face('st3'); const hi = G.WIDE ? '' : ' hi', sy = document.getElementById('say'); sy.style.setProperty('--my', (L().by - C * 4.15) * G.S + 'px'); star.className = 'on' + hi; fox.duck = 1; Sound.land(1, 0); Sound.boom(.45); G.shake(9); window.Feel?.buzz(28); await wait(.45); say('Ow. Bright.', 2.2); await beat(1.5); face('st0'); star.classList.add('hit'); Sound.bell(9, 0, .08); await wait(.35); star.classList.remove('hit'); say('Oh. You are new.', 2.4); await beat(1.9);
    badge.className = 'stg on tgs' + (G.WIDE ? ' wd' : ''); Sound.noise(0, .10, .08, 700, 1900); Sound.clink(.6); await wait(.3); say('I am Fibs. It is written here.', 3); await beat(2.4); face('st4'); say('Never lied in my life!', 2.4); Sound.tone(520, 0, .10, .06, { to: 760 }); Sound.tone(620, .12, .12, .06, { to: 900 }); await beat(1.9); badge.className = 'stg'; sy.classList.remove('on'); await out(null, star); pose('happy', 1.2); return true;
  }
  const end = e => { if (e) e.className = ''; fox.duck = 0; };
  async function out(o, e, keep) { e.classList.remove('on', 'ask'); e.classList.add('off'); await Promise.all([duck(false), wait(.4)]); e.className = ''; if (o && K.cur === o) K.cur = null; if (!keep) await wait(.2); }

  // ---------- kartónová ceduľa: niekedy je na nej pravda. Kto klame, uhýba očami. ----------
  async function board() {
    sign ||= mk('sgn', `<div class="sw">${sgn.map(n => `<img data-n="${n}" src="assets/sg_${n}.webp" alt="">`).join('')}${[0, 1, 2].map(i => `<img class="t" data-t="${i}" src="assets/sg_t${i}.webp" alt="">`).join('')}<u class="f"></u><u class="b"></u></div>`); if (!await ready(sign)) return;
    const n = K.seenT('sign'), kind = n < 2 ? 0 : any([0, 1, 1, 2, 2]), lie = !kind || Math.random() < .5, o = K.cur = { type: 'sign', lie, kind }, here = () => K.cur === o, look = f => { for (const i of sign.querySelectorAll('img[data-n]')) i.classList.toggle('on', i.dataset.n === f); }; for (const i of sign.querySelectorAll('.t')) i.classList.toggle('on', +i.dataset.t === kind);
    const h = L().hud, y0 = (h.y + h.h) * G.S, y1 = (L().by + C * 3.4) * G.S, w = Math.min(G.W * G.S * .98, (y1 - y0) * .98, 520); sign.style.setProperty('--w', w + 'px'); sign.style.setProperty('--y', (y0 + y1) / 2 + 'px'); K.hush(); look('eye'); await duck(true); if (!here()) return end(sign); sign.className = 'on';
    [[4, 0], [4, .13], [4, .26], [7, .39], [6, .60], [7, .74]].forEach(([i, t]) => { const f = Sound.note(i); Sound.tone(f * .5, t, .15, .06, { type: 'sawtooth', lp: 1500, to: f * .515 }); }); await wait(.55); // fanfára na hrebeň
    say(!kind ? n < 2 ? 'You won! Look, a real button. Do not look at me.' : any(['You won! Again! Press it.', 'Official sign. Very official.']) : kind === 1 ? any(['A free comet. No catch. Press.', 'Comets are free today. Ask anybody.']) : any(['Two more moves. As a present.', 'I am being nice. Press it.']), 5);
    let pick = null; const t0 = G.gt; let next = t0 + (n < 2 ? .5 : rnd(.8, 1.8)), glance = 0; o.tap = () => {}; const hit = v => e => { e?.preventDefault?.(); if (G.gt - t0 > .25 && pick === null && here()) pick = v; }; const F = sign.querySelector('.f'), B = sign.querySelector('.b'); F.onpointerdown = hit('fox'); B.onpointerdown = hit('btn'); o.hit = v => hit(v)();
    if (K.auto !== undefined) { await wait(.4); pick = Math.random() < K.auto === lie ? 'fox' : 'btn'; }
    while (here() && pick === null && G.gt - t0 < 15) { await wait(.05); if (lie) { if (glance && G.gt > glance) { glance = 0; next = G.gt + rnd(.9, 2.0); look('eye'); } else if (!glance && G.gt > next) { glance = G.gt + (n < 3 ? 1.3 : rnd(.45, .8)); look('side'); } } }
    F.onpointerdown = B.onpointerdown = null; if (!here()) return end(sign); let win = 0;
    if (pick === 'btn') { sign.classList.add('hit'); Sound.tone(150, 0, .12, .2, { to: 90 }); Sound.noise(0, .08, .12, 900, 400); await wait(.18); if (lie) { look('joy'); Sound.no(); say(!kind && n < 2 ? 'Ha! Cardboard! Next time watch my eyes, and poke ME.' : any(['Cardboard! It is always cardboard!', 'You pressed it! With a finger!', 'I drew that button. I am very proud.']), 3.4); } else { win = kind; look('wow'); say(any(['It worked? ...It worked.', 'See? I can be honest. Tell people.', 'No trick. I feel strange.']), 3.4); } }
    else if (pick === 'fox') { sign.classList.add('hit'); if (lie) { win = 3; K.pay(); look('wow'); say(any(['What gave me away? The spelling?', 'My eyes did it again. Traitors.', 'Fine. Take the good one.']), 3.4); } else { look('side'); Sound.no(); say(any(['Rude. That one was real.', 'It was TRUE. You could have had it.', 'I was honest for once, and look.']), 3.4); } }
    else say(any(['My arms hurt.', 'Nobody presses my signs.', 'It was heavy, you know. And honest. Maybe.', 'I will try a bigger sign.']), 2.4);
    if (win === 2) { Sound.star(1); st.moves += 2; G.hud(); if (!lie) K.pay(); } if (win === 1) K.pay(); await wait(pick ? 1.5 : .8); await out(o, sign, 1); if (win === 2) word('PLUS 2!', L().by - 60, 1.25, 4); if (win === 3) prize(plain(), 6, 'CAUGHT!'); if (win === 1) prize(plain(), 5, 'FREE COMET!'); pose(win === 3 ? 'tense' : win ? 'kind' : 'happy', 2); await wait(.4);
  }

  // myš a jej kométa: telo je obrázok nad plátnom, kométa skutočná guľka
  function draw(o, setM) {
    if (o.type !== 'mouse') return; const { R, T } = G, d = o.dir, w = 316 * G.S, f = o.fall || 0, bob = Math.abs(Math.sin(o.t * 17)) * 5 + Math.sin(o.hop * Math.PI) * 60, [x, y] = px([o.x, o.y - bob]); mys.style.transform = `translate(${x}px,${y}px) rotate(${d * (Math.sin(o.t * 17) * 2.4 + f * 215)}deg) scale(${d * w / 345},${w / 345})`; mys.style.opacity = f > .7 ? (1 - f) / .3 : 1; mys.firstChild.style.transform = `scaleX(${Math.cos(o.t * 13 + f * 30).toFixed(3)})`;
    R.mode('sprite', T.fx); G.spr(G.A.shadow, o.x, o.y + 60, 170, 34, 0, [1, 1, 1], .5 * (1 - f)); if (o.done) return; const bx = o.x - d * 250, by = o.y + 22 + Math.sin(o.t * 17 + 1) * 3, c = COL[5]; G.spr(G.A.glow, bx, by, 130, 130, 0, hot(c, .9, .1), 1, 0, 0, 1); G.spr(G.A.shadow, bx, by + 44, 62, 20, 0, [1, 1, 1], .4); R.mode('marble', T.marb, setM); R.quad(bx, by, 58, 58, 0, 3 + 2.6 * Math.sin(o.t * 9), 3, 5, 0, c[0], c[1], c[2], 1, 0, .35, 1, 0); if (Math.random() < .5) P('flare', bx, by, -d * rnd(20, 120), rnd(-40, 40), rnd(.3, .6), rnd(8, 18), [1.0, 1.9, 2.4], { tw: 1 });
  }
  return { mouse, stare, sign: board, meet, load, draw, reset() { for (const e of [mys, star, sign]) if (e) e.className = ''; if (badge) badge.className = 'stg'; if (fox.duck) fox.duck = 0; } };
};
