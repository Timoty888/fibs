'use strict';
// Fibsine tvrdenia: vždy o niečom, čo sa z dosky vyčítať NEDÁ. Vytiahne začadenú guľku a povie, čo je vnútri. Jediná stopa je ona sama.
// Päť drobností robí aj len tak, z nervozity. Jedna z nich je jej zlozvyk: pri klamaní ju spraví skoro vždy, pri pravde skoro nikdy.
// Keď ju pri ňom trikrát prichytíš, všimne si to a zvykne si niečo iné. Poznať ju sa teda dá, ale nikdy nie navždy.
window.makeTells = G => {
  const { $, N, TAU, rnd, any, clamp, lerp, E, COL, A, P, hot, st, sc, lvl, fox, fibs, wait, tween, shock, shake, burst, word, pose, say, spr, cx, cy } = G, L = () => G.L;
  const SIG = ['ear', 'gaze', 'blink', 'tilt', 'sweet'], SAW = { ear: 'an ear flicked', gaze: 'she looked away', blink: 'she blinked twice', tilt: 'she tilted her head', sweet: 'extra sweet words' }, MY = { ear: 'my ears', gaze: 'my eyes', blink: 'my blinking', tilt: 'my head', sweet: 'my manners' }, HER = { ear: 'her ears', gaze: 'her eyes', blink: 'her blinking', tilt: 'her head', sweet: 'her sweet words' };
  // čo tvrdí: obyčajne a presladene; $ je strana pri dvoch guľkách
  const T = {
    gift: { yes: 'Trust her', no: 'Liar!', plain: ['There is a comet in here. It is yours.', 'Comet inside. Careful, it tickles.', 'I found a comet. I put it in here.'], sweet: ['Would I ever lie to you? Comet. In here.', 'A whole comet, for my favourite human.', 'I swear on my tail, sweetheart. Comet.'] },
    warn: { yes: 'Leave it', no: 'Open it!', plain: ["Don't open this one. The Hush is in there.", 'Leave it shut. It bites.', 'Something cold got in. Keep it closed.'], sweet: ['I only think of you, dear. Leave it shut.', "Please. For me. Don't open it, sweetheart.", "I'd never forgive myself. Don't open it."] },
    pair: { yes: 'Trust her', no: 'The other!', plain: ['One comet, one Hush. The comet is on the $.', 'The $ one. The other one bites.', 'Comet, $ side. I packed it myself.'], sweet: ['Would I trick you, darling? The $ one.', 'For you, only the best. The $ one.', 'Cross my heart, sweetheart. The $ one.'] }
  };
  const SAY = {
    caught: ['How?! Was it my face?', 'Ugh. Fine. Take it and tell no one.', "You're good. I hate it."], honest: ['Told you. Honest fox. Mostly.', 'You believed me. That feels odd. Nice odd.', 'See? I only lie on weekdays.'], heard: ['You listened. Nobody listens. Here.', 'Brr. See? This one is for you.'],
    sun: ['That was going to be MY sun.', "Fine! It's a sun. I wanted one sun."], lost: ['That was a real comet. WAS.', 'I told the truth! For once! And look!'], eaten: ['It was a sun. I am very full now.', 'You left me a whole sun. Thank you, dear.'], bite: ['Did you see my face? No? Good.', 'Oops. That was the Hush. Brr.'], told: ['I TOLD you. I told you!', 'I was being nice! For once!']
  };
  const tell = (t, note) => { say(t, 5.2, note); if (!wide()) $('say').classList.add('low'); }; // bublina nesmie zakryť tvár, keď je naklonená
  let items = [], lean = 0, hold = 0, used = 0, was = false;
  const S = () => G.world.S, mem = () => (S().fib ||= { k: 'ear', c: 0, ok: 0, n: 0, log: [] }), wide = () => G.WIDE;
  const signs = lie => { const f = mem(), s = {}; for (const k of SIG) s[k] = Math.random() < (k === f.k ? (lie ? .88 : .10) : k === f.old ? (lie ? .30 : .58) : .36); return s; };
  const reset = () => { fibs.ask = null; items = []; hold = 0; used = 0; }, pier = () => G.world_?.pier, ready = () => fibs.cool < 1 && used < 3 && !lvl.def?.calm && !pier()?.mute() && !G.world_?.far?.cast;
  const place = n => wide() ? [...Array(n)].map((_, i) => [L().fx + (n > 1 ? (i ? 178 : -178) : 0) * L().fs, L().fy - 660 * L().fs, (n > 1 ? 100 : 120) * L().fs]) : [...Array(n)].map((_, i) => [n > 1 ? (i ? 408 : 172) : 280, L().fy - (n > 1 ? 440 : 452), n > 1 ? 104 : 132]);
  const orb = (x, y, r, inn) => ({ x, y, y0: y, r, inn, t: rnd(6), a: 0, s: 0, open: 0, sh: 0, fl: 0, hue: rnd(TAU) });

  // ---------- tvrdenie ----------
  async function ask(o = {}) {
    if (G.chair?.away) return; 
    const f = mem(), t = o.t || (f.n < 3 ? 'gift' : any(f.n < 6 ? ['gift', 'warn', 'warn'] : ['gift', 'warn', 'pair'])), lie = o.lie ?? Math.random() < .5, side = Math.random() * 2 | 0, sig = o.sig || signs(lie); used++;
    const inn = t === 'gift' ? [lie ? 0 : 5] : t === 'warn' ? [lie ? 6 : 0] : [0, 1].map(i => (i === side) === !lie ? 5 : 0); items = place(inn.length).map((p, i) => orb(...p, inn[i])); // 0 = Hush, 5 = kométa, 6 = slnko
    const q = fibs.ask = { t, lie, side, sig, at: o.at, shown: 0, ear: 0 }; Sound.whisper?.(); pose('l_ur', 9); fox.sv += 4; say('Hmm...', 9); Sound.bell(4, 0, .1); Sound.bell(9, .12, .1);
    items.forEach((m, i) => wait(.18 + i * .14).then(() => { Sound.clink(.7, m.x / 520); smoke(m, 14); tween(.45, k => { m.s = k; m.a = clamp(k * 3); }, E.back); })); await wait(.95); if (fibs.ask !== q) return;
    q.shown = G.gt; say(any(T[t][sig.sweet ? 'sweet' : 'plain']).replace('$', side ? 'right' : 'left'), 1e6); $('yes').textContent = T[t].yes; $('no').textContent = T[t].no; $('ask').hidden = false; $('vera').hidden = !pier()?.near(); $('vera').classList.toggle('new', !pier()?.asks()); $('say').classList.toggle('low', !wide()); pose('advise', 1.1); if (t === 'pair') items[side].sh = 1;
  }
  function vera() { const q = fibs.ask; if (!q?.shown || q.cb || q.v || !pier()?.near()) return; q.v = 1; $('vera').hidden = true; pier().asked(q.lie); q.sig = {}; } // spýtal sa Very: vie pravdu, ale Fibs stíchne
  // odchod bez odpovede: guľku si nechá a obsah neprezradí
  function leave(loud) { const q = fibs.ask; if (!q) return; fibs.ask = null; fibs.cool = Math.max(fibs.cool, 2); used--; $('ask').hidden = $('vera').hidden = true; const l = items; tween(.25, k => { for (const m of l) m.a = 1 - k; }).then(() => { if (items === l) items = []; }); if (loud) { pose('happy', 1.4); say(any(['Fine. Keep wondering.', 'No? Then nobody knows. Not even me. I know.']), 2.4); } }
  const hitFox = p => wide() ? Math.abs(p.x - L().fx) < 200 * L().fs && p.y > L().fy - 260 * L().fs : p.x < 40 && p.y > L().fy - 700;
  function tap(p) { // ťuknutie, kým čaká na odpoveď: guľka = otvoriť, líška = pritlačiť na ňu, inde = nechať tak
    const q = fibs.ask; if (!q) return false; if (!q.shown) return true; if (q.cb) { if (hitFox(p)) { q.shown = G.gt - 1.05; q.ear = 0; fox.sv += 7; Sound.tick(-.5); } else if (q.free && G.gt - q.shown > .5) { used++; leave(); q.cb(null); return false; /* hráč chce hrať ďalej: otázka ho nesmie držať */ } else { const b = $('ask'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); Sound.tick(-.5); } return true; } const i = items.findIndex(m => Math.hypot(p.x - m.x, p.y - m.y) < m.r * 1.2); if (i >= 0) { answer(q.t === 'gift' ? true : q.t === 'warn' ? false : i === q.side); return true; }
    if (hitFox(p)) { q.shown = G.gt - 1.05; q.ear = 0; fox.sv += 7; Sound.tick(-.5); return true; } if (st.tut) return true; leave(1); return true;
  }

  // ---------- drobnosti, ktoré ju môžu prezradiť; opakujú sa, kým sa hráč rozhoduje ----------
  function tick(dt) {
    lean += ((fibs.ask || hold ? 1 : 0) - lean) * (1 - Math.exp(-dt * 7)); if (lean < .001) lean = 0; const on = !!(fibs.ask || hold); if (on !== was) { was = on; $('ui').classList.toggle('lean', on); } for (const m of items) { m.t += dt; m.sh *= Math.exp(-dt * 3); m.fl *= Math.exp(-dt * 5); m.y = m.y0 + Math.sin(m.t * 1.7) * 9; if (!m.open && m.a > .5 && Math.random() < dt * 9) smoke(m, 1); }
    if (fibs.mur && (G.gt > fibs.mur.end || st.busy)) fibs.mur = null; const q = fibs.ask || fibs.mur; /* mur = povie niečo len tak, bez otázky, a tvár hrá to isté */ fox.tilt = 0; if (!q?.shown) return; const t = G.gt - q.shown - 1.1; if (t < 0) return; const n = Math.floor(t / 3.9) + 1, c = t % 3.9, set = p => { if (fox.cur !== p) { fox.prev = fox.cur; fox.cur = p; fox.mix = .4; } fox.until = G.gt + .3; }; fox.en = 2;
    if (q.sig.gaze && c > .3 && c < .95) set('l_r'); else if (!q.sig.stare && c > 1.35 && c < 1.44 || q.sig.blink && c > 1.56 && c < 1.65) set('blink'); else set('idle'); if (q.sig.tilt && c > 1.95 && c < 2.65) fox.tilt = .15; if (q.sig.ear && c > 3.0 && q.ear !== n) { q.ear = n; fox.evL += 4.4; wait(.15).then(() => { fox.evL += 3.4; }); }
  }

  // ---------- odpoveď ----------
  // tvrdenie bez guľky: povie číslo a čaká, či jej uveríš (nočná výzva). Prezradí ju len to, čo robí popri tom.
  const MINE = { plain: ['Mine was $. I counted twice.', '$ lights. Same board. Same moves.', 'I got $. Write it down.'], sweet: ['You did so well, dear. I only got $.', 'I would never round up. Not to you. $.', 'Cross my heart, sweetheart. $ lights.'] };
  async function claim(n, lie, o = {}) {
    const sig = signs(lie), q = fibs.ask = { t: o.t || 'score', free: o.free, lie, side: 0, sig, shown: 0, ear: 0 }; items = []; pose('l_ur', 9); fox.sv += 4; Sound.bell(4, 0, .1); Sound.bell(9, .12, .1); await wait(.75); if (fibs.ask !== q) return null;
    q.shown = G.gt; say(any((o.text || MINE)[sig.sweet ? 'sweet' : 'plain']).replace('$', n), 1e6); $('yes').textContent = 'Trust her'; $('no').textContent = 'A fib!'; $('ask').hidden = false; $('say').classList.toggle('low', !wide()); pose('advise', 1.1);
    const trust = await new Promise(r => { q.cb = r; }); if (trust === null) { pose('happy', 1.4); say(any(['Fine. Keep wondering.', 'No? Then nobody knows. Not even me. I know.']), 2.4); return null; } fibs.ask = null; $('ask').hidden = true; $('say').classList.remove('on'); Sound.start(); mark(o.t || 'score', sig, lie, trust !== lie); const saw = SIG.filter(k => sig[k]);
    return { trust, right: trust !== lie, note: (lie ? 'She lied' : 'She told the truth') + (saw.length ? ': ' + saw.map(k => SAW[k]).join(', ') : ': she never moved') + '.' };
  }
  async function answer(trust) {
    const q = fibs.ask; if (q?.cb) return q.cb(!!trust); if (!q || !q.shown || st.busy || st.over) return; const done = st.answered; st.answered = null; await settle(q, trust); done?.({ trust, lie: q.lie });
  }
  async function settle(q, trust) {
    const right = trust !== q.lie, f = mem(), saw = SIG.filter(k => q.sig[k]), free = !!st.tut; fibs.ask = null; hold = 1; $('ask').hidden = $('vera').hidden = true; $('say').classList.remove('on'); st.busy = true; Sound.start(); fibs.cool = 4; fibs.sulk = 0; let spot = null, late = null;
    if (!free && !q.v) { f.n++; if (right) f.ok++; if (q.lie) S().lies = (S().lies || 0) + 1; f.log.push({ t: q.t, s: saw, l: +q.lie, r: +right }); } if (q.lie && right) { fibs.caught++; if (!q.v) G.count('catch'); if (!free && !q.v && saw.includes(f.k) && ++f.c > 2) { late = f.old = f.k; f.k = any(SIG.filter(k => k !== late)); f.c = 0; f.log.push({ x: late }); } } if (f.log.length > 14) f.log.splice(0, f.log.length - 14);
    const i = q.t !== 'pair' ? 0 : trust ? q.side : 1 - q.side, m = items[i], sp = m.inn, mine = q.t === 'warn' ? !trust : trust; /* mine = otváraš ju ty */ const note = (q.lie ? 'She lied' : 'She told the truth') + (saw.length ? ': ' + saw.map(k => SAW[k]).join(', ') : ': she never moved') + '.';
    pose(right ? 'tense' : 'l_ur', 3); await open(m);
    if (right) {
      word(q.v ? 'VERA KNEW!' : q.lie ? 'CAUGHT!' : 'TRUE!', L().by - 60, 1.25, 4); Sound.star(q.lie ? 2 : 1); pose('wow', 1.8); if (q.v) { pose('tense', 4); tell(pier().hurt()); } else tell(late ? `It was ${MY[late]}, wasn't it? Fixed. Good luck.` : any(q.lie ? (q.t === 'warn' ? SAY.sun : SAY.caught) : q.t === 'warn' ? SAY.heard : SAY.honest), note);
      if (sp && (mine || q.t === 'warn')) spot = [m.x, m.y, sp]; else { fizz(m); await wait(.55); spot = [L().fx + 90, L().fy - (wide() ? 40 : 230), 5]; } if (q.t === 'pair') open(items[1 - i]).then(() => wait(.4)).then(() => fizz(items[1 - i])); await wait(.45); if (sp && spot[2] === sp) m.a = 0; const z = target(q.at); if (z) await G.flyComet(z, ...spot);
    } else if (mine && !sp) { // otvoril si Hush: jedna guľka na doske vychladne
      Sound.hush(); shake(5); pose('happy', 2.4); fox.hv = -420; const z = free || st.moves < 3 ? null : cold(); tell(free ? 'Oops. That was the Hush. First bite is free.' : z ? any(q.t === 'warn' ? SAY.told : SAY.bite) : 'The Hush. It got away. Lucky you.', note); if (q.t === 'pair') open(items[1 - i]); await chill(m, z);
    } else { // pravú guľku si si nechal ujsť
      if (!q.lie) { fibs.sulk = 1; pose('tense', 3); } else { pose('happy', 2.4); fox.hv = -420; } Sound.no(); tell(free ? 'It was real! ...Fine. First one is free.' : any(q.lie ? SAY.eaten : SAY.lost), note); await wait(.35); const x = m.x, y = m.y0, X = wide() ? L().fx : -226, Y = L().fy - (wide() ? 150 : 330); if (free) { m.a = 0; const z = target(q.at); if (z) await G.flyComet(z, x, y, sp); } else { m.fly = 1; await tween(.42, k => { m.x = lerp(x, X, k); m.y0 = lerp(y, Y, k) - Math.sin(k * Math.PI) * 120; m.s = 1 - .75 * k; }, E.in); m.a = 0; burst(X, Y, COL[sp || 4], .8); fox.sv += 9; Sound.collect(.9); }
    }
    await wait(.7); const l = items; await tween(.22, k => { for (const o of l) o.a = Math.min(o.a, 1 - k); }); items = []; hold = 0; st.busy = free; G.rest(); if (right && !free && !q.v) G.world_?.truth?.soon();
  }
  async function open(m) { Sound.inhale(.3); await tween(.42, k => { m.sh = k * 1.3; if (Math.random() < .5) smoke(m, 1); }); m.open = 1; m.fl = 1; m.sh = 0; smoke(m, 22); if (m.inn) { Sound.special(); burst(m.x, m.y, COL[m.inn], 1.3); shock(m.x, m.y, 14); P('flare', m.x, m.y, 0, 0, .6, 260, hot(COL[m.inn], 1.6, .4), { grow: .5 }); } else { Sound.clink(.5, m.x / 520); P('ring', m.x, m.y, 0, 0, .55, m.r * .8, [.7, 1.1, 1.8], { grow: 1.5 }); } await wait(m.inn ? .3 : .5); }
  const smoke = (m, n) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = n > 2 ? rnd(60, 240) : rnd(10, 40); P('glow', m.x + Math.cos(a) * m.r * .6, m.y + Math.sin(a) * m.r * .6, Math.cos(a) * v, Math.sin(a) * v - 40, rnd(.6, 1.2), rnd(26, 60), [.16, .08, .34], { drag: 1.6, grow: 1.2 }); } };
  const fizz = m => tween(.35, k => { m.a = 1 - k; m.s = 1 - .3 * k; });
  const target = at => { const l = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice), c = at && G.at(...at); return c && c.k < 5 && !c.ice ? c : any(l.filter(m => m.r > 0 && m.r < N - 1)) || any(l); };
  function cold() { // nikdy nezmrazí poslednú možnosť
    const l = G.marbles.filter(m => m.k < 5 && !m.dead && !m.ice); for (let i = 0; i < 12 && l.length; i++) { const m = any(l); m.ice = 1; const ok = G.moves().filter(z => z.g).length > 1; m.ice = 0; if (ok) return m; } return null;
  }
  async function chill(m, z) { const x0 = m.x, y0 = m.y; fizz(m); if (!z) { for (let i = 0; i < 10; i++) P('dot', x0, y0, rnd(-260, 260), rnd(-420, -60), rnd(.6, 1.2), rnd(4, 9), [.8, 1.3, 2], { tw: 1, g: 200 }); return wait(.6); } await tween(.5, t => { const x = lerp(x0, z.x, t), y = lerp(y0, z.y, t) - Math.sin(t * Math.PI) * 150; P('glow', x, y, rnd(-20, 20), rnd(-20, 20), .35, 56, [.35, .6, 1.3]); P('dot', x + rnd(-20, 20), y + rnd(-20, 20), 0, 60, .5, 7, [1.2, 1.7, 2.2], { tw: 1 }); }, E.io); z.ice = 1; z.coldTo = 1; z.sv += 7; Sound.clink(1, z.x / 520); P('ring', z.x, z.y, 0, 0, .5, 40, [.8, 1.3, 1.8], { grow: 1.6 }); if (!G.world.told('ice')) await wait(.2); }

  // ---------- kreslenie ----------
  function under() { if (lean < .01) return; G.R.mode('sprite', G.T.fx); spr(A.white, 0, G.H / 2, G.W, G.H, 0, [.022, .010, .085], lean * (wide() ? .34 : .62)); }
  function draw(setM) {
    if (!items.length) return; const { R, T: X } = G, tm = G.time; for (const m of items) {
      const a = clamp(m.a), r = m.r * Math.max(0, m.s), x = m.x + Math.sin(tm * 47) * m.sh * 9, y = m.y + Math.cos(tm * 41) * m.sh * 6; if (a < .01 || r < 1) continue; R.mode('sprite', X.fx);
      if (!m.open) { const g = .55 + .12 * Math.sin(tm * 2.3 + m.hue); spr(A.glow, x, y, r * 2.5, r * 2.5, 0, [.34 * g * a, .15 * g * a, .85 * g * a], 1, 0, 0, 1); G.orb2({ x, y, r, rot: m.t * .25, q: .16, dead: .82, a, k: .35, ph: m.hue * 9, flash: m.sh * .1 }); spr(A.shadow, x, y + r * .06, r * 1.12, r * 1.12, 0, [1, 1, 1], .80 * a); for (let i = 0; i < 4; i++) { const an = m.t * (.5 + i * .13) + i * 1.9 + m.hue, d = r * .40; spr(A.glow, x + Math.cos(an) * d, y + Math.sin(an * 1.3) * d * .8, r * .62, r * .5, an, [.17 * a, .10 * a, .36 * a], 1, 0, 0, 1); } spr(A.flare, x + Math.cos(m.t * .9) * r * .25, y + Math.sin(m.t * 1.4) * r * .3, r * .26, r * .26, m.t, [1.1 * a, .85 * a, 1.7 * a], .5 + .5 * Math.sin(m.t * 3.1), 0, 0, 1); continue; }
      const k = m.inn || 4, c = COL[k]; if (m.inn) spr(A.glow, x, y, r * 2.7, r * 2.7, 0, hot(c, .8 * a, .08), 1, 0, 0, 1); else spr(A.glow, x, y, r * 2.2, r * 2.2, 0, [.16 * a, .30 * a, .62 * a], 1, 0, 0, 1); if (!setM) continue; R.mode('marble', X.marb, setM); R.quad(x, y, r * .98, r * .98, 0, 3 + Math.sin(m.t * 2) * 1.4, 3 + Math.cos(m.t * 1.6), k, 0, c[0], c[1], c[2], a, m.fl * .8, .4, 1, m.inn ? 0 : 1);
    }
  }

  // ---------- zápisky: len to, čo bolo vidieť; záver si musí spraviť hráč ----------
  const notes = () => { // počíta sa od chvíle, keď naposledy zmenila zvyk: staršie pozorovania by už len mýlili
    const f = S().fib, c = f ? f.log.map(e => !!e.x).lastIndexOf(true) : -1, l = f ? f.log.slice(c + 1) : []; if (!f?.log.length) return null; const sum = g => [1, 0].map(v => l.filter(e => +!!e.l === v && g(e)).length);
    return { ok: f.ok, n: f.n, old: c < 0 ? '' : `She caught you watching ${HER[f.log[c].x]}. She stopped. Watch again.`, rows: [...SIG.map(k => [SAW[k], ...sum(e => e.s.includes(k))]), ['nothing moved', ...sum(e => !e.s.length)]] };
  };
  const honest = sig => mem().log.push({ t: 'roof', s: SIG.filter(k => sig[k]), l: 0, r: 1 }); // pravdivá veta z rozprávania: aby bolo v zápiskoch s čím porovnávať
  const mark = (t, sig, lie, right) => { const f = mem(), saw = SIG.filter(k => sig[k]); f.n++; if (right) f.ok++; if (t !== 'roof' && G.world_?.hers) G.world_.hers.believed(lie ? !right : right); if (lie) S().lies = (S().lies || 0) + 1; f.log.push({ t, s: saw, l: +lie, r: +right }); if (lie && right) { fibs.caught++; G.count('catch'); if (saw.includes(f.k) && ++f.c > 2) { const late = f.old = f.k; f.k = any(SIG.filter(k => k !== late)); f.c = 0; f.log.push({ x: late }); } } if (f.log.length > 14) f.log.splice(0, f.log.length - 14); }; // zápis tvrdenia zo staveniska
  return { signs, mark, honest, claim, ask, answer, vera, tap, leave, tick, under, draw, reset, ready, notes, mem, SIG, get lean() { return lean; }, get used() { return used; }, get items() { return items; } };
};
