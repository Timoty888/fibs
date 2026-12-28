'use strict';
// V ktorej labke? Po prehre Fibs občas chytí plameň zo sfúknutej sviečky, schová ho do jednej labky a povie, v ktorej je. Možno.
// Hráč ťukne na labku: trafí = plameň sa vráti a sviečka horí ďalej, netrafí = zhasne tak, ako by zhasla aj bez nej. Nikdy nič navyše nestojí.
window.makePaw = (G, H) => {
  const { h, btn } = H.B.ui, { $, rnd, any, clamp, wait, tween, E, st, fox } = G, S = () => H.S, POSES = ['pw', 'pwb', 'pwear', 'pwside', 'pwtilt', 'pwsweet', 'pwUL', 'pwUR', 'pwOL', 'pwOR', 'laugh', 'caught'];
  let e = null, im = {}, cur = '', live = 0, truth = '', got = null, pre = null; const log = {};
  // miesta v obrázku (podiel šírky a výšky): zavreté labky a zdvihnuté labky
  const AT = { L: [.34, .652], R: [.657, .652], UL: [.262, .55], UR: [.733, .545] };
  const face = p => { if (cur === p || !e) return; im[cur]?.classList.remove('on'); im[p].classList.add('on'); cur = p; }, put = (f, [x, y]) => { f.style.left = x * 100 + '%'; f.style.top = y * 100 + '%'; };
  // obrázky sa sťahujú, až keď v leveli ubúdajú ťahy; keď neprídu včas, výjav sa tentoraz nekoná
  const warm = () => pre ||= Promise.all(POSES.map(p => { const i = new Image(); i.src = `assets/rf_${p}.webp`; i.alt = ''; i.draggable = false; return i.decode().then(() => { im[p] = i; return 1; }, () => 0); })).then(l => l.every(Boolean));
  // kedy: prvá prehra, ktorá stojí sviečku; potom asi každá tretia a vždy, keď dohorela posledná; nikdy nie dva razy po sebe
  function due(cost, dry) { const q = S().pw ||= { n: 0, off: 0 }; if (!cost || !G.tells) return false; if (!q.n) return (S().n || 0) > 1; if (q.off > 0) { q.off--; return false; } return dry || Math.random() < .45; }
  // na druhom brehu Fibs nie je (nechcela ísť) a Truly nehrá o sviečky: niekedy ju jednoducho vráti
  function plain(cost, dry) { const q = S().pw ||= { n: 0, off: 0 }; if (!cost) return false; if (q.off > 0) { q.off--; return false; } if (!dry && Math.random() > .3) return false; q.off = 1; H.wick.give(1); H.save(); return true; }
  const HI = ['Got it! Your candle.', 'I caught the little fire!', 'Oh no. Oh dear. Look what fell into my paw.'], DRY = ['Your LAST one. I have it.', 'The last little fire. In here. Careful.'],
    SAY = [d => `It is on your ${d}.`, d => `On your ${d}. I would pick that one.`, d => `On your ${d}. It tickles.`, d => `Take the one on your ${d}. It is warm.`],
    SWEET = [' Cross my heart.', ' Honest, sweetheart.', ' Would I lie to you, dear?'], WIN = ['Hey! You looked at my FACE.', 'Fine. Take it. It was hot anyway.', 'How do you DO that?', 'Ow. Yes. That one.'], LOSE = ['Pfff. Gone. It lights itself again. It always does.', 'Wrong paw. Poof.', 'Other one! So close. Poof.'];
  async function act(sig) { const A = { gaze: 'pwside', tilt: 'pwtilt', sweet: 'pwsweet' }, id = live, ok = () => live === id && !got; await wait(rnd(.35, .6)); for (const k of Object.keys(sig).sort(() => Math.random() - .5)) { if (!ok()) return; if (A[k]) { face(A[k]); await wait(.9); if (ok()) face('pw'); } else for (const d of k === 'ear' ? [.13, .10, .17] : [.10, .10]) { if (!ok()) return; face(k === 'ear' ? 'pwear' : 'pwb'); await wait(d); if (ok()) face('pw'); await wait(.11); } await wait(rnd(.25, .5)); } }
  async function idle(sig) { const id = live; while (live === id && !got) { await wait(rnd(2.2, 3.4)); if (live !== id || got) return; await act(Math.random() < .55 ? sig : {}); if (live === id && !got && Math.random() < .4) { face('pwb'); await wait(.11); if (!got) face('pw'); } } }
  const talk = t => { const b = e.querySelector('.pwsay'); b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); Sound.tone(520 + Math.random() * 160, 0, .06, .03, { type: 'triangle' }); };

  // vráti true, keď sviečka ostala horieť
  async function play(dry) {
    if (!await Promise.race([warm(), new Promise(r => setTimeout(() => r(false), 1500))])) return false;
    const q = S().pw, first = !q.n, side = truth = Math.random() < .5 ? 'L' : 'R', lie = first ? true : Math.random() < .55, sig = H.roof.signs(lie, first), said = lie ? side === 'L' ? 'R' : 'L' : side, W = { L: 'left', R: 'right' }; got = null; live++;
    const cnd = h('div', 'pcn', h('img'), h('img')), f = h('div', 'pwfl', h('i')), body = h('div', 'pwbd', ...POSES.map(p => im[p])), L = btn('pwp', () => got ||= 'L'), Rr = btn('pwp', () => got ||= 'R'), cap = h('div', 'pwcap', first ? h('small', '', 'Guess right and the candle stays lit.') : null, 'Which paw?'), no = btn('pwno', () => got ||= '-', 'Let her keep it'); cnd.firstChild.src = 'assets/cnd0.webp'; cnd.lastChild.src = 'assets/cnd1.webp'; L.setAttribute('aria-label', 'Left paw'); Rr.setAttribute('aria-label', 'Right paw');
    POSES.forEach(p => im[p].classList.remove('on')); body.append(f, L, Rr); put(L, AT.L); put(Rr, AT.R); e = h('div', '', cnd, h('div', 'pwsay'), cap, body, no); e.id = 'paw'; $('ui').append(e); cur = ''; face('pwUL'); void e.offsetWidth; e.classList.add('on'); fox.duck = 1; Sound.quiet?.(.35, .6); Sound.whoosh?.(0, .2);
    await wait(.55); const c = cnd.getBoundingClientRect(), b = body.getBoundingClientRect(), z = [(c.left + c.width / 2 - b.left) / b.width, (c.top + c.height * .22 - b.top) / b.height]; put(f, z); f.classList.add('on'); cnd.classList.add('out'); Sound.noise(0, .16, .14, 1400, 400); Feel.buzz(12, 1);
    await tween(.5, t => put(f, [z[0] + (AT.UL[0] - z[0]) * t, z[1] + (AT.UL[1] - .075 - z[1]) * t - Math.sin(t * Math.PI) * .08]), E.io); Sound.bell(9, 0, .12); talk(dry ? any(DRY) : any(HI)); await wait(1.25);
    // prehadzovanie: svetlo preblikuje z labky do labky, naposledy ho už nevidno
    f.classList.add('small'); face('pw'); let s = 'L'; for (let i = 0; i < 5; i++) { const n = s === 'L' ? 'R' : 'L'; const a = AT[s], d = AT[n]; Sound.tick((n === 'L' ? -1 : 1) * .4); if (i > 2) f.classList.remove('on'); await tween(.17 - i * .012, t => put(f, [a[0] + (d[0] - a[0]) * t, a[1] - .02 - Math.sin(t * Math.PI) * .10])); s = n; } f.classList.remove('on', 'small'); await wait(.25);
    face('pwU' + said); talk(any(SAY)(W[said]) + (sig.sweet ? any(SWEET) : '')); const S2 = { ...sig }; await wait(1); if (!got) { e.classList.add('ask'); face('pw'); act(S2).then(() => idle(S2)); }
    if (first) wait(3.4).then(() => { if (e && !got) cap.lastChild.textContent = 'She may lie. Her face can\u2019t.'; });
    while (!got) await wait(.05);
    live++; e.classList.remove('ask'); const right = got === side; log.last = { side, said, lie, sig, got, right }; Sound.start(); if (got !== '-') { Sound.tick(got === 'L' ? -.4 : .4); Feel.buzz(10, 1); }
    q.n++; q.off = 1; if (right) q.w = (q.w || 0) + 1; if (got !== '-') G.tells.mark('paw', sig, lie, right === true);
    if (right) { H.wick.give(1); H.save(); }
    face('pw'); await wait(.22); face('pwO' + side); put(f, [AT['U' + side][0], AT['U' + side][1] - .075]); f.classList.add('on'); Sound.noise(0, .12, .10, 700, 2600); await wait(right ? .35 : .75);
    if (right) { Sound.star(2); Sound.win && Sound.bell(12, .1, .14); talk(any(WIN)); cap.textContent = 'YOU KNEW!'; cap.classList.add('won'); await wait(.5); const a = AT['U' + side]; await tween(.55, t => put(f, [a[0] + (z[0] - a[0]) * t, a[1] - .075 + (z[1] - a[1] + .075) * t - Math.sin(t * Math.PI) * .12]), E.io); f.classList.remove('on'); cnd.classList.remove('out'); cnd.classList.add('in'); Sound.noise(0, .14, .12, 1600, 3400); Sound.bell(14, .02, .14); Sound.bell(16, .10, .12); face('caught'); await wait(1.5); }
    else { talk(got === '-' ? 'Mine? Really? ...No. Nobody gives me things. Poof.' : any(LOSE)); await wait(.9); f.classList.remove('on'); f.classList.add('puff'); Sound.noise(0, .3, .16, 900, 200); face('laugh'); await wait(1.3); }
    e.classList.remove('on'); fox.duck = 0; Sound.quiet?.(1, .8); const k = e; e = null; await wait(.35); k.remove(); cur = ''; return right;
  }
  return { due, plain, warm, play, log, get on() { return !!e; }, pick: v => { got ||= v === 'right' ? truth : v === 'wrong' ? truth === 'L' ? 'R' : 'L' : v; }, get asking() { return !!e?.classList.contains('ask'); } };
};
