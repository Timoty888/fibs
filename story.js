'use strict';
// Úvod a tutoriál. Pravidlá: najviac osem slov naraz, nič sa nevysvetľuje dopredu, hráč to vždy najprv urobí.
// Prvé štyri ťahy majú vopred pripravenú dosku aj nové guľky, ďalej už hrá hráč naozaj.
window.makeStory = G => {
  const { $, N, C, TAU, rnd, any, clamp, lerp, E, COL, A, P, st, sc, town, cam, fox, fibs, SPOTS, grid, wait, tween, boom, shock, light, shake, burst, word, pose, say, clearHint, askFibs, marble, matches, swapCells, at, spotX, spotY, seen, calm } = G;
  const BOARD = ['4414413', '2133210', '4202003', '2144123', '1302244', '0130033', '4210320'];
  const NEXT = ['11342441033322144313231042', '32100442043341113341102202', '43304032011240334104244140', '4302434341223433002043003210312', '1431303003141403034240402032', '3031413332334302210234100443', '14043400241224222022021241'];
  const STEP = [[[2, 2], [2, 3]], [[3, 5], [4, 5]], [[3, 2], [3, 3]]], AIM = 5.256 - TAU;
  let queue, choice = null;
  const later = (d, f) => { wait(d).then(f); };
  const to = (k, v, d, e = E.io) => { const a = sc[k]; return tween(d, t => { sc[k] = lerp(a, v, t); }, e); };
  const beat = d => new Promise(r => { let done = 0; const go = () => { if (done) return; done = 1; if (sc.tap === tap) sc.tap = null; r(); }, t0 = performance.now(), tap = () => { if (performance.now() - t0 > 450) go(); }; sc.tap = tap; later(d, go); }); // ťuknutie rozhovor posunie
  const mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- texty ----------
  const words = (el, t, step) => el.replaceChildren(...t.split(' ').flatMap((w, i) => { const e = document.createElement('span'); e.textContent = w; e.style.animationDelay = i * step + 's'; return i ? [' ', e] : [e]; }));
  const cap = (t, y) => { const c = $('cap'); if (!t) return c.classList.remove('on'); words(c, t, .09); c.style.top = y * G.S + 'px'; c.classList.add('on'); };
  const lab = (t, y) => { const c = $('lab'); if (!t) return c.classList.remove('on'); c.textContent = t; c.style.top = y * G.S + 'px'; c.classList.add('on'); };
  const talk = t => G.world.talk(t);
  const mini = (q, t) => { const e = document.createElement('div'); e.className = 'mini'; e.textContent = t; e.style.left = clamp((G.W / 2 + spotX(q)) * G.S, 60, G.W * G.S - 60) + 'px'; $('ui').append(e); e.style.top = Math.max(e.offsetHeight + 14 + (G.L.hud.y + G.L.hud.h) * G.S * (sc.hud > .3 ? 1 : 0), (spotY(q) - 24) * G.S) + 'px'; setTimeout(() => e.remove(), 2600); Sound.bell(8, 0, .05); };
  const clearText = () => { cap(); lab(); talk(); $('say').classList.remove('on'); $('ask').hidden = true; $('try').classList.remove('on'); document.querySelectorAll('.mini').forEach(e => e.remove()); };

  // ---------- pomocníci ----------
  const hold = (o, secs, f, miss) => new Promise(r => { sc.hold = { o, secs, f, r, miss, on: 0, beat: .5, min: o.q }; });
  const lit = () => SPOTS.filter(q => q.on), dark = t => SPOTS.filter(q => !q.on && !q.res && seen(q) && (!t || q.type === t));
  const wake = (q, quiet) => { if (q.on) return; q.on = 1; q.res = 1; q.t = 0; q.die = undefined; if (q.type === 'w' && !q.who) q.who = Math.random() < .2 ? 2 : Math.random() < .75 ? 1 : 0; if (q.type === 'C') town.clockTo = 1; if (q.type === 'F') town.wheelTo = 1; town.dirty = 1; const x = spotX(q), y = spotY(q); if (Math.abs(x) > G.W / 2) return; P('glow', x, y, 0, 0, .5, 70, [1.9, 1.15, .45], { grow: .6 }); for (let i = 0; i < 3; i++) P(i ? 'dot' : 'flare', x, y, rnd(-60, 60), rnd(-130, -10), rnd(.5, 1.1), i ? 5 : 16, [2.2, 1.6, .8], { tw: 1, g: 60 }); if (!quiet) Sound.bell(2 + (Math.random() * 12 | 0), 0, .018, x / (G.W * .6)); };
  const wave = (x, y, speed, pick = SPOTS) => { for (const q of pick) later(Math.hypot(spotX(q) - x, spotY(q) - y) / speed, () => wake(q, Math.random() < .5)); };
  const blink = async () => { await tween(.07, t => { sc.eo = 1 - t; }); await wait(.05); await tween(.10, t => { sc.eo = t; }); };
  // hráč urobí ťah; keď je daná dvojica, prijme sa len tá
  const turn = (a, b, extra) => new Promise(r => {
    const pa = a && at(...a), pb = b && at(...b); if (pa) { swapCells(pa, pb); const set = new Set(); for (const g of matches()) g.set.forEach(m => set.add(m)); swapCells(pa, pb); set.add(pa); set.add(pb); for (const m of set) m.coldTo = 0; const mv = set.has(pa) && pa.k > 4 ? pa : pb.k > 4 ? pb : [...set].length && (() => { swapCells(pa, pb); const s = matches()[0]?.set.has(pa); swapCells(pa, pb); return s ? pa : pb; })(); const other = mv === pa ? pb : pa; st.only = { a: pa, b: pb }; sc.guide = { a: mv, b: other, set, t: 0 }; }
    st.queue = queue; st.tut = n => { st.only = sc.guide = null; r(n); }; G.idle = 0; st.busy = false; extra?.();
  });

  // kométa: ruka ukáže smer, hráč ju tým smerom potiahne
  const aim = (m, ang, extra) => new Promise(r => { const path = G.ray(m, ang); m.coldTo = 0; for (const h of path.hits) h.m.coldTo = 0; st.only = { a: m, ang }; sc.guide = { a: m, ang, path, t: 0 }; st.queue = queue; st.tut = n => { st.only = sc.guide = null; r(n); }; G.idle = 0; st.busy = false; extra?.(); });

  // ---------- javisko pred prvým ťahom ----------
  function stage0() {
    G.reset(); G.eve.off(); sc.black = 0; G.GV = 1; Object.assign(G.lvl, { def: null, fog: null, warm: 0 }); choice = null; $('map').classList.remove('on'); $('kit').classList.remove('on'); clearText(); $('ui').classList.remove('town'); $('ui').classList.add('story', 'film'); $('end').classList.remove('on'); for (const q of [...SPOTS, ...town.lamps]) { q.on = q.res = q.who = 0; q.t = 9; q.die = undefined; } G.world.ruin.whole(); /* v úvode mesto ešte stojí celé */
    Object.assign(town, { grey: 0, rain: 0, snow: 0, dawn: 0, step: 6, wheel: 0, clock: 0, wheelTo: 0, clockTo: 0, al: 0, fu: 0, full: 0, dirty: 1, gain: {} }); Object.assign(st, { moves: 99, lit: 0, shown: 0, bar: 0, charge: .22, chargeShown: 0, cap: .9, busy: true, over: false, stars: [0, 0, 0], full: 0, aim: 0, aiming: false, armed: false, win: 0, ballFly: null, played: 0, queue: null, after: null, only: null, want: null, promise: undefined, paid: 0, name: '', tut: () => {} }); G.GOAL = 100;
    Object.assign(fibs, { cool: 0, sulk: 0, ask: null, caught: 0, said: { 2: 1, 5: 1 } }); Object.assign(sc, { map: 0, cu: .5, cl: .5, num: 0, home: null, dim: 0, al: 0, board: 0, desk: 0, fox: 0, eyes: 1, eo: 0, near: 1, ball: 0, hud: 0, boat: 1, open: 0, bak: 0, warm: 0, pose: 'sad', posePrev: 'sad', pz: 1.10, px: 0, py: 34, orb: null, hold: null, guide: null, twin: null, tap: null });
    G.marbles = []; for (let r = 0; r < N; r++) { grid[r] = []; for (let c = 0; c < N; c++) { const m = grid[r][c] = marble(+BOARD[r][c], r, c); m.cold = m.coldTo = 1; } } queue = NEXT.map(s => [...s].map(Number)); Sound.energy = 0; Sound.quiet(0, .1); G.hud();
  }

  // ---------- 1. tma, more, guľka v dlani ----------
  async function sea() {
    G.eve.load(); G.tricks.meetLoad(); // jej tvár zblízka príde o pol minúty, nech je po ruke
    const o = sc.orb = { boat: 1, x: 0, y: 0, r: G.WIDE ? 98 : 104, q: .06, ember: 1, dead: 0, a: 1, k: 0, ringT: 0 }; tween(.8, t => { o.ringT = t; }); await wait(.35); const ly = G.H * (G.WIDE ? .375 : .565);
    cap('Somebody once promised you something.', G.H * (G.WIDE ? .245 : .40)); if (mem.get('fp_seen')) $('skip').classList.add('on'); later(1.5, () => { if (sc.hold && !sc.hold.on && sc.hold.o.q < .3) lab('Hold on to it.', ly); });
    await hold(o, 2.3, q => { sc.pz = 1.10 + .13 * q; sc.py = 34 + 60 * q; sc.dim = .16 * q; if (sc.hold?.on && q > .3) { lab(); cap(); } cam.sh = Math.max(cam.sh, 5 * Math.max(0, q - .55)); }, () => lab('Keep holding.', ly));
    lab(); cap(); mem.set('fp_seen', 1); return o;
  }
  // ---------- 2. výbuch, celé mesto naraz, potom ticho ----------
  async function glory(o) {
    Sound.inhale(.34); await tween(.34, t => { o.r *= 1 - .006 * t; o.flash = t * .5; }, E.in); const x = o.x, y = o.y; o.flash = 0; o.ember = 0; o.ringT = 0; o.k = 1;
    boom(x, y, 1.45, [COL[1], COL[6], COL[4]]); cam.flash = calm ? 0 : .55; shock(x, y, 34, 1100); later(.14, () => shock(x, y, 20, 1500)); Feel.buzz([40, 30, 90]);
    G.eve.start(x, y); Sound.quiet(1, 1.2); Sound.wake(); Sound.energy = .9; sc.al = 1; const z0 = sc.pz, p0 = sc.py; tween(2.6, t => { sc.pz = lerp(z0, 1, t); sc.py = lerp(p0, 0, t); }, E.out); to('dim', 1, 1.0, E.out); wave(x, y, 1250); for (const l of town.lamps) later(rnd(.1, .9), () => { l.on = l.res = 1; l.t = 0; });
    for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + rnd(-1.15, 1.15), v = rnd(700, 1700); P('streak', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.7, 1.3), rnd(60, 120), [2.4, 1.5, .6], { drag: 1.2, st: 1 }); }
    later(.75, () => { town.full = 1; town.wheelTo = town.clockTo = 1; Sound.town(3); }); await wait(.85); (async () => { for (let i = 0; i < 7; i++) { G.firework(); await wait(rnd(.25, .5)); } })();
    const w = G.W, wide = G.WIDE, y1 = wide ? 300 : G.L.wy + (G.H - G.L.wy) * .14, k = 1.15; if (wide) word('FIBS & PROMISES', y1, 1.12, 6, { hold: 1, free: 1, max: 2200 }); else { word('FIBS &', y1, 1.24, 6, { hold: 1, free: 1 }); later(.22, () => word('PROMISES', y1 + 200, 1.3, 6, { hold: 1, free: 1, max: 1190 })); }
    Sound.star(0); await wait(.7); $('skip').classList.add('on'); cap('A town where every promise is a light.', wide ? 415 : y1 + 340); await beat(3.6);
    // ticho: chladný vietor zhasne svetlo po svetle
    G.eve.hush(); Sound.hush(); Sound.energy = 0; sc.al = 0; cap(); town.full = 0; const f0 = town.fu; tween(.7, t => { town.fu = Math.min(town.fu, f0 * (1 - t)); }); town.wheelTo = town.clockTo = 0; to('dim', .20, 2.6);
    tween(2.3, () => { if (calm) return; for (let i = 0; i < 3; i++) P('streak', G.W / 2 + 60, rnd(0, G.H * .8), rnd(-2400, -1500), rnd(-60, 160), rnd(.6, 1.1), rnd(50, 120), [.42, .55, 1.1], { st: 1, a: .55 }); }); tween(2.2, t => { o.q = 1 - t; o.dead = t; }, E.io);
    // svetlá zhasnú v poradí tej noci (pekáreň, hodiny, hudba, ostatné), domy však ostanú celé
    const BAKE = .372, near = (q, u) => Math.abs(q.u - u) < .05, l = lit().sort((a, b) => near(b, BAKE) - near(a, BAKE) || (b.type === 'C') - (a.type === 'C') || spotX(b) - spotX(a) + rnd(-260, 260)); l.forEach((q, i) => later(.25 + 1.75 * i / l.length, () => { q.die = 0; q.t = 1.6; if (i % 3 === 0) Sound.tick(spotX(q) / (G.W * .6)); })); for (const q of town.lamps) later(rnd(.4, 2), () => { q.on = q.res = 0; });
    for (const q of G.words) { q.d = 0; tween(1.7, t => { q.sk = t; }, E.io); } await wait(2.2); G.words = []; await morning(wide ? 330 : y1 + 130);
  }
  // Noc bola obyčajná, ráno nie: nikto nič nepovie a každý ide domov. Čo sa nikto nepodujal opatrovať, to za štyri zimy spustne.
  async function morning(y) {
    const T = town, sea = (k, v, d) => { const a = T[k] || 0; tween(d, t => { T[k] = lerp(a, v, t); }, E.io); };
    G.eve.dawn(); if (G.WIDE) to('boat', .52, 1.6); /* naležato by guľka zakryla líšku */ sea('grey', .92, 1.3); to('dim', .78, 1.3); Sound.bell(0, .2, .05); cap('Until one morning.', y); await beat(3.9); cap();
    const N = 4, Y = 1.12; G.world.ruin.fall(N * Y + .2); G.eve.dusk(.26); sea('grey', .6, 1); to('dim', .34, N * Y); cap('Four winters.', y);
    for (let i = 0; i < N; i++) { // zima, dážď, zima, leto s trávou, zima, dážď, zima; v pokojnom režime sa mení len svetlo
      Sound.noise(0, Y * .8, .05, 900, 240, { wet: .5, att: .3 }); Sound.bell(3 - i, 0, .035); if (calm) sea('grey', i % 2 ? .75 : .45, Y * .8); else { sea('snow', .95, .34); later(Y * .52, () => { sea('snow', 0, .36); if (i === 1) sea('dawn', .42, .3); else if (i < N - 1) sea('rain', 1, .2); }); later(Y * .94, () => { sea('dawn', 0, .3); sea('rain', 0, .25); }); } await wait(Y);
    }
    G.eve.dusk(0); sea('grey', 0, 1.4); to('dim', .20, 1.2); cap(); await wait(.7);
  }
  // ---------- 3. oči v tme ----------
  async function eyes() {
    if (G.eve.on) { // kto na nábreží ostal, ten sa pozerá; pohľad ide k nej, žmurkneš a už je pred tebou
      const f = G.eve.fox, z = 1.9, ty = G.H * (G.WIDE ? .46 : .43); to('dim', .15, 1.6); to('boat', 0, 1.2, E.in); tween(3.1, t => { const k = lerp(1, z, t); sc.pz = k; sc.px = f.x * t; sc.py = Math.max((f.y - G.H / 2 - (ty - G.H / 2) / z) * t, G.H / 2 / k - G.H / 2); /* nad horný okraj obrazu sa pozrieť nedá */ }, E.io);
      await wait(1.0); Sound.bell(9, 0, .035); await tween(.14, t => { G.eve.peek(t); }); await beat(1.1); await tween(.06, t => { G.eve.peek(1 - t); }); await wait(.06); await tween(.08, t => { G.eve.peek(t); }); await beat(.8); await tween(.07, t => { sc.black = t; }); sc.orb = null; sc.boat = 0; await wait(.16); G.eve.off(); Object.assign(sc, { pz: 1, px: 0, py: 0, dim: .03, fox: 1 }); await tween(.12, t => { sc.black = 1 - t; }); sc.black = 0; Sound.heart(.4); await wait(.2);
    } else { to('dim', .03, 1.0); await to('boat', 0, 1.25, E.in); sc.orb = null; sc.fox = 1; Sound.heart(.4); await wait(.35); }
    await tween(.16, t => { sc.eo = t; }, E.out); Sound.bell(9, 0, .06); await wait(.55); await blink(); await wait(.25); { const s = $('say').style; s.left = (G.W / 2 - (G.WIDE ? -40 : 150)) * G.S + 'px'; s.bottom = (G.WIDE ? G.H * .60 * G.S : (G.H * .494 + 100) * G.S) + 'px'; /* nad očami, nie cez ne */ }
    say('Hi.', 2); await beat(1.25); fox.tx += .02; say('Never seen you before.', 2.6); blink(); await beat(2.3); $('say').classList.remove('on'); await tween(.07, t => { sc.eo = 1 - t; }); await wait(.16); sc.near = 0; G.layout();
  }
  // ---------- 4. prvé ťahy ----------
  async function first() {
    later(.55, async () => { await tween(.10, t => { sc.eo = t; }); }); Sound.rise(); shake(5); to('desk', 1, .9, E.out); if (G.WIDE) to('open', 1, 1.1); for (const m of G.marbles) { m.tvx = rnd(-5, 5); m.tvy = rnd(-5, 5); } await tween(.95, t => { sc.board = t; }, t => 1 + 1.9 * (t - 1) ** 3 + .9 * (t - 1) ** 2); sc.board = 1; shake(7); Sound.land(1, 0); for (const m of G.marbles) { m.ovy = rnd(120, 260); m.sv = -rnd(2, 4); } to('dim', .30, .6); await wait(.25);
    const near = dark('w').filter(q => q.v > .74).sort((a, b) => Math.abs(spotX(a)) - Math.abs(spotX(b))); sc.home = near[1] || near[0]; if (sc.home) sc.home.res = 1; st.want = [near[0] === sc.home ? near[2] : near[0], near[3] || near[2]].filter(Boolean); const w0 = st.want[0];
    say('Show me.', 4); await turn(...STEP[0], () => { $('ui').classList.remove('film'); });
    // prvé svetlo: ukáže líšku
    clearHint(); Sound.quiet(.55, 1.5); Sound.energy = .15; st.want = null; await wait(.35); await to('eyes', 1, .01); await tween(.08, t => { sc.eo = 1 - t; }); await wait(.55); const met = await G.tricks.meet(beat); light(G.L.fx + 60, G.L.fy - 160, 620, [1.5, 1.0, .5], 1.4); to('eyes', 0, .5); to('dim', .52, .8); await wait(.45); pose('blink', .5); fox.sv += 5; if (!met) say('Ow. Bright.', 1.7); mini(w0, 'Hello?'); to('hud', 1, .8, E.back); later(.45, () => Sound.land(.7, 0)); await wait(1.5);
    await turn(...STEP[1]); to('dim', .66, .8); const w1 = any(lit().filter(q => q.type === 'w' && seen(q))); if (w1) mini(w1, 'Is it morning?'); await wait(.7);
    pose('advise', 1.6); say('Now four. Watch.', 4); await turn(...STEP[2]); clearHint(); const co = G.marbles.find(m => m.k === 5); if (co) { co.cold = co.coldTo = 0; }
    // sklená guľa dopadne na stojan ešte pred výbuchom, aby si ju kométa začala plniť
    pose('wow', 1.2); st.charge = 0; tween(.6, t => { sc.ball = t; }, t => t < .7 ? (t / .7) ** 2 : 1 - .09 * Math.sin((t - .7) / .3 * Math.PI)).then(() => { sc.ball = 1; }); later(.42, () => { Sound.land(1, .5); Sound.bell(4, 0, .08); }); await wait(.55); say('Ooh. A comet. Pull it up and across.', 5);
    await aim(co, AIM, () => { st.charge = .06; }); // kométa, za ňou pripravená reťaz piatich
    for (const m of G.marbles) if (m.coldTo) later(.02 * (m.r + m.c), () => { m.coldTo = 0; m.sv += 3; }); to('dim', 1, 1.3); Sound.quiet(1, 1); Sound.energy = .4; fox.wag = 1; pose('happy', 2); await wait(1.2); say('I felt that in my tail.', 2.4); await wait(1.7);
    queue = null; pose('kind', 1.4); say('Your turn. No rush.', 3); await turn(); await turn();
  }
  // ---------- 5. verí jej, či nie ----------
  async function trust() {
    const ask = async o => { for (let i = 0; i < 40 && G.marbles.some(m => m.fall); i++) await wait(.05); st.tut = () => {}; st.busy = false; const done = new Promise(r => { st.answered = r; }); askFibs(o); const r = await done; st.busy = true; st.queue = null; return r; };
    const none = {}, all = { ear: 1, gaze: 1, blink: 1, tilt: 1, sweet: 1 }; fibs.cool = 0; pose('l_ul', 1.6); await wait(.4); say('I hide things in marbles.', 2.8); await beat(2.5); await ask({ t: 'gift', lie: false, sig: none, at: [3, 3] }); await wait(1.5);
    say("You can't see in. You can see me.", 3.8); pose('l_r', 1); await beat(3.4); fibs.cool = 0; const r = await ask({ t: 'gift', lie: true, sig: all }); await wait(1.4); pose('kind', 2); say(r.trust ? 'I lie sometimes. Watch my ears.' : 'So you watch my ears. Noted.', 3.4); await beat(3); fibs.cool = 0; fibs.sulk = 0;
  }
  // ---------- 6. veľká guľa a celé nábrežie ----------
  async function big() {
    st.cap = 1; const x = G.L.ox, y = G.L.oy; for (let i = 0; i < 26; i++) { const a = rnd(TAU), d = rnd(260, 560); P('streak', x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 2.4, -Math.sin(a) * d * 2.4, .38, 50, [2.4, 1.6, .8], { st: 1 }); } Sound.inhale(.4); await tween(.4, t => { st.charge = Math.max(st.charge, t * .99); }); st.charge = 1; G.charged(); say("It's full. Tap it!", 60);
    const lane = () => [[1, 1], [1, 1], [1, 3], [1, 5], [3, 5], [3, 3], [3, 1]].map(([r, c]) => [G.cx(c), G.cy(r)]); sc.guide = { roll: lane(), t: 0 }; const keep = sc.home; let thrown = 0; const got = new Promise(r => { const arm = () => { st.tut = () => { if (thrown) return r(); arm(); st.busy = false; }; }; arm(); }); st.busy = false; G.idle = 0; sc.onThrow = p => { thrown = 1; sc.guide = null; clearHint(); const ru = G.world.ruin, l = dark().filter(q => q !== keep && (q.type === 'w' ? q.v > .60 : ru.START.includes(q.g))); for (const q of l) q.res = 1; ru.first(p.x); wave(p.x, p.y, 900, l); for (const q of town.lamps) if (!q.on) later(rnd(.2, 1), () => { q.on = q.res = 1; q.t = 0; }); }; await got; sc.onThrow = null;
    fox.wag = 1; pose('happy', 3); Sound.win(); for (let i = 0; i < 4; i++) { G.firework(); await wait(.22); } say('The whole quay. One ball!', 2.6); await wait(2.4);
  }
  // ---------- 7. okno, ktoré ostalo tmavé ----------
  async function promise() {
    const q = sc.home; if (!q) return; G.world.visitAssets(G.world.PEOPLE[0]);
    // svetlo, za ktorým nie je sľub, nevydrží: okná v ruinách jedno po druhom zhasnú, svieti ďalej len to, čo je opravené (stred nábrežia)
    const ru = G.world.ruin, l = lit().filter(o => o !== q && !ru.START.includes(o.g)).sort((a, b) => Math.abs(spotX(b) - spotX(q)) - Math.abs(spotX(a) - spotX(q))); to('hud', 0, .4, E.in); if (l.length) { Sound.quiet(.35, 1.2); Sound.noise(.1, 1.8, .05, 600, 130, { wet: .4 }); l.forEach((o, i) => later(.1 + 1.5 * i / l.length + rnd(.12), () => { o.die = 0; o.t = 1.6; if (i % 3 === 0) Sound.tick(clamp(spotX(o) / (G.W * .6), -1, 1)); })); for (const o of town.lamps) later(rnd(.2, 1.5), () => { o.on = o.res = 0; }); fox.tv = -1.2; await wait(.7); pose('l_u', 3.4); say('It never stays. Nobody promised anything.', 3.4); await beat(3.4); }
    pose('l_u', 3); say('That window. She wants to ask you something.', 3.2); const x = spotX(q), y = spotY(q); for (let i = 0; i < 3; i++) { P('ring', x, y, 0, 0, .7, 30, [.7, .9, 2], { grow: 2.4 }); await wait(.42); } await wait(.5); clearHint(); choice = await G.world.promise(0); to('hud', 1, .7, E.back);
  }
  // ---------- 8. líškino tajomstvo ----------
  async function secret() {
    if (!choice) { pose('happy', 2); say('"Try." Smart. I always say that.', 2.6); await beat(2.6); } const o = sc.twin = { dx: 120, dy: 96, r: 56 * G.L.fs, q: 0, dead: 1, a: 1, k: 0, ph: 3 }; fox.tv = 1.5; await wait(.25); Sound.clink(.8, -.4); await tween(.7, t => { o.dx = lerp(120, 236, t); }, E.out); Sound.clink(.6, -.3); light(G.L.fx + 236 * G.L.fs, G.L.fy, 260, [.7, .8, 1.5], .9); pose('l_r', 1.5); await wait(1.25); pose('tense', 1.2); fox.tv = -2.2; fox.sv += 4; await tween(.32, t => { o.dx = lerp(236, 112, t); }, E.io); Sound.clink(.5, -.4); sc.twin = null; await wait(.35); pose('l_ul', 2); say('That? Never seen it.', 2.6); await beat(2.6);
  }
  function level() { // odovzdá dosku prvému levelu bez strihu
    clearHint(); $('skip').classList.remove('on'); $('ui').classList.remove('story', 'film'); Object.assign(sc, { dim: 1, al: null, near: 0, boat: 0, num: 1, orb: null, guide: null, twin: null, tap: null }); G.world.handover(choice);
  }

  return {
    async play() { stage0(); const o = await sea(); await glory(o); await eyes(); await first(); await trust(); await big(); await promise(); await secret(); level(); },
    skip() { const f = $('fade'); if (f.classList.contains('on')) return; const film = $('ui').classList.contains('film'); f.innerHTML = film ? '<p>Until one morning.</p><p>Four winters.</p>' : ''; /* kto preskočí príbeh, uvidí aspoň, prečo je mesto v ruinách */ clearText(); $('skip').classList.remove('on'); G.tricks.hide(); f.classList.add('on'); Sound.start(); if (film) Sound.quiet(.05, .3); setTimeout(() => { G.reset(); G.eve.off(); town.grey = town.rain = town.snow = town.dawn = 0; sc.black = 0; clearText(); $('skip').classList.remove('on'); town.fu = 0; town.al = 0; Sound.quiet(1, .5); G.world.skipped(); f.classList.remove('on'); setTimeout(() => { f.innerHTML = ''; }, 400); }, film ? 2300 : 300); },
    stage0, parts: { sea, glory, eyes, first, trust, big, promise, secret, level }
  };
};
