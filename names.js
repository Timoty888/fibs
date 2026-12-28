'use strict';
// Vlastné meno pre stavbu: keď stavba prvý raz podrastie, ľudia sa hráča opýtajú, ako sa bude volať. Meno potom visí na tabuli pred ňou
// a mesto ho používa: na kartách, vo výhre, v novinách, z rozsvietených okien. Kto meno dať nechce, zavrie okno; meno sa dá dať aj zmeniť ťuknutím na stavbu.
window.makeNames = (G, H) => {
  const { any, clamp, wait, say, pose, tween } = G, S = () => H.S, MAX = 18, snd = Sound;
  // každý návrh má svojho človeka a svoj dôvod: nadväzuje na to, čo o stavbe sám povedal
  const IDEA = {
    fountain: [['mabel', 'The Button Pool'], ['barn', 'Second and a Half'], ['fibs', 'Free Coins']],
    bandstand: [['barn', 'Half a Beat Late'], ['moss', 'The Open Window'], ['fibs', 'The Loud Hat']],
    carousel: [['moss', 'Nine Rides'], ['mabel', 'Once More, Wren'], ['fibs', 'The Dizzy Horse']],
    windmill: [['mabel', 'Flour Hair'], ['barn', 'No Hurry'], ['fibs', 'The Big Fan']],
    observatory: [['barn', 'Saturn on Time'], ['mabel', 'Stars for Tea'], ['fibs', 'The Peephole']],
    balloon: [['fibs', 'Not Looking'], ['moss', 'Room for Two'], ['mabel', 'The Highest Bun']],
    lighthouse: [['moss', 'The Way Back'], ['mabel', 'The Reading Lamp'], ['fibs', 'The Big Candle']],
    teaboat: [['mabel', 'One More Chair'], ['barn', 'Eleven Minutes'], ['fibs', 'Two Sugars']],
    tallship: [['fibs', 'Only Looking'], ['moss', 'Good Lines'], ['mabel', 'Salt and Oranges']]
  };
  // [hráč vymyslel vlastné meno, hráč si vybral jeho návrh]
  const VOICE = {
    mabel: [['"#"! I said it out loud three times. It fits.', '"#"! That goes on a cake.'], ['My name for it? Nobody ever used a name of mine.', 'You took mine! I told everyone. Twice.']],
    barn: [['"#". I have corrected the town map. In ink.', '"#". Noted. Every map was wrong until today.'], ['My suggestion. Adopted. I need to sit down.', 'Mine? I had prepared for a no.']],
    moss: [['"#". Good. A thing with a name gets looked after.', '"#". I can shout that from the boat.'], ["That was mine. ...Didn't think you'd take it.", "Mine, that. I'll say it a lot now. Watch."]],
    fibs: [['"#"? I would have named it after me. ...It is good.', '"#". Fine. I will only get it wrong on purpose.'], ['You took MINE? I had a speech ready for when you did not.', 'Mine! It is a terrible name. I love it.']]
  };
  const all = () => S().sgn || {}, of = k => all()[k]?.n || '', kind = k => H.B.KIND[k].name, title = k => of(k) || kind(k), the = k => of(k) || `the ${kind(k)}`, dot = n => /[.!?]$/.test(n) ? n : n + '.', fill = (t, n) => t.replace('"#"!', `"${dot(n).replace(/\.$/, '!')}"`).replace('"#".', `"${dot(n)}"`).replace('#', n);
  const here = () => H.B.PLOTS.map(p => ({ p, a: H.B.active(p) })).filter(o => o.a && of(o.a.k)); // čo stojí a má meno
  // koho sa pýtať: stavba od druhej veľkosti; samo sa okno otvorí najviac dvakrát (pri každom podrastení raz)
  const due = (k, s) => s > 1 && !of(k) && (S().sgq?.[k] || 0) < s - 1;
  function open(p, k, own) {
    const { h, btn, img, panel, close } = H.B.ui, was = all()[k], inp = document.createElement('input'); let by = was ? was.by : H.F.ASK[k].by; if (!own) { (S().sgq ||= {})[k] = (S().sgq[k] || 0) + 1; H.save(); }
    inp.className = 'nm'; inp.maxLength = MAX; inp.placeholder = 'or your own name for it'; inp.value = was && !was.by ? was.n : ''; inp.autocomplete = 'off'; inp.enterKeyHint = 'done'; inp.setAttribute('aria-label', 'Your name for it');
    const l = IDEA[k].filter(([id]) => H.F.met(id)), row = l.map(([id, n]) => { const b = btn('gs' + (by === id ? ' on' : ''), () => { by = id; for (const q of row) q.classList.toggle('on', q === b); inp.value = ''; snd.swap(); }, img('face_' + id), h('q', '', n)); return b; });
    inp.addEventListener('input', () => { by = ''; for (const q of row) q.classList.remove('on'); });
    const ok = () => { const n = by ? l.find(q => q[0] === by)[1] : inp.value.replace(/[^\p{L}\p{N} '.,!?&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX); if (!n) { inp.classList.remove('no'); void inp.offsetWidth; inp.classList.add('no'); return snd.no(); } inp.blur(); close(); if (n !== was?.n) hang(p, k, n, by); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); }); panel(`Name your ${kind(k)}`, was ? 'The sign can always be painted again.' : 'It is big enough for a name now.', h('div', 'gss', ...row), inp, btn('cta', ok, 'Hang the sign'));
  }
  async function hang(p, k, n, by) {
    const s = S(), had = of(k); (s.sgn ||= {})[k] = { n, by, d: Date.now(), at: H.kin.total() }; H.save(); H.to('cu', p.u, .6); await wait(.55); const o = sw[k] = { t: 0 }, g = H.B.geo(p); snd.tock(); await wait(.16); snd.tock(); snd.star(1); G.shake(3); G.shock(g.x, o.y ?? g.y, 10, 620); for (let i = 0; i < 16; i++) G.P('flare', g.x + (Math.random() - .5) * 260, o.y ?? g.y, (Math.random() - .5) * 240, -Math.random() * 200, .8, 14 + Math.random() * 16, [2, 1.5, .6], { tw: 1, drag: 1 });
    const U = n.toUpperCase(); if (/^[A-Z0-9 '.!?,&-]+$/.test(U) && U.length < 19) G.word_(U.replace(/[.,]$/, '') + (/[!?]$/.test(U) ? '' : '!'), G.WIDE ? 230 : G.H * .15, 1.3, 6, { free: 1, max: G.WIDE ? 1700 : 1020 }); G.fox.wag = 1; pose('happy', 2.5); await wait(1.5); if (!H.m.on || H.m.sheet) return;
    const who = by || H.F.ASK[k].by, t = had ? { mabel: 'New sign! The old one is over my oven now.', barn: 'Renamed. I have ordered more ink.', moss: 'New name, same thing. Boats do that too.', fibs: 'Again? I had JUST learned to say the old one wrong.' }[who] : fill(any(VOICE[who][by ? 1 : 0]), n); if (who === 'fibs') say(t, 4.2); else H.F.bubble(who, t, g.x, g.y - H.B.KIND[k].h[H.B.stage(k) - 1] * g.hu / p.up - 20);
  }

  // hotová stavba bez mena (staršie hry): kto o ňu prosil, to raz či dva razy spomenie; ťuknutím na stavbu sa dá pomenovať
  const NONE = { mabel: 'You built it. And it has no name! Tap it. Name it.', barn: 'It has no name on my map. Tap it, please. I have the pen.', moss: "No name on her yet. Tap it. It's yours to say.", fibs: 'Nobody named it. I could. ...You had better. Tap it.' };
  function hint() {
    const s = S(), n = H.kin.total(); if ((s.sgh?.[0] || 0) > 1 || n - (s.sgh?.[1] ?? -9) < 4) return; const o = H.B.PLOTS.map(p => ({ p, a: H.B.active(p) })).find(o => o.a?.s > 1 && !of(o.a.k) && Math.abs(H.B.geo(o.p).x) < G.W * .34); if (!o) return;
    const by = H.F.ASK[o.a.k].by, g = H.B.geo(o.p); s.sgh = [(s.sgh?.[0] || 0) + 1, n]; H.save(); if (by === 'fibs') return say(NONE.fibs, 5); H.F.bubble(by, NONE[by], g.x, g.y - H.B.KIND[o.a.k].h[o.a.s - 1] * g.hu / o.p.up - 20);
  }

  // ---------- tabuľa pred stavbou ----------
  const sw = {}, tex = {};
  function board(n) { // smaltovaná tabuľa so zlatým rámom, dva háčiky na retiazkach
    if (tex[n]) return tex[n]; const c = document.createElement('canvas'), g = c.getContext('2d'), fam = '"Baloo 2","Nunito","Trebuchet MS",sans-serif'; let z = 62; g.font = `800 ${z}px ${fam}`; let w = g.measureText(n).width; if (w > 560) { z *= 560 / w; w = 560; } const W = Math.ceil(Math.max(210, w + 84)), HH = 104, X = 14, T = 40; c.width = W + 28; c.height = HH + T + 22;
    const rr = (x, y, ww, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + h, r); g.arcTo(x + ww, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
    for (const x of [X + 44, X + W - 44]) { g.strokeStyle = '#3a1c4e'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, T + 10); g.stroke(); g.strokeStyle = '#e0a94e'; g.lineWidth = 4.5; g.stroke(); }
    g.save(); g.shadowColor = 'rgba(18,4,44,.6)'; g.shadowBlur = 12; g.shadowOffsetY = 7; rr(X, T, W, HH, 30); g.fillStyle = '#b8762c'; g.fill(); g.restore();
    let q = g.createLinearGradient(0, T, 0, T + HH); q.addColorStop(0, '#ffe7a6'); q.addColorStop(.45, '#eeb452'); q.addColorStop(1, '#a9662a'); rr(X, T, W, HH, 30); g.fillStyle = q; g.fill(); q = g.createLinearGradient(0, T + 8, 0, T + HH - 8); q.addColorStop(0, '#6a3aa8'); q.addColorStop(1, '#40206f'); rr(X + 8, T + 8, W - 16, HH - 16, 23); g.fillStyle = q; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,222,150,.35)'; rr(X + 14, T + 14, W - 28, HH - 28, 18); g.stroke();
    g.font = `800 ${z}px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = T + HH / 2 + z * .07; g.fillStyle = 'rgba(24,6,52,.75)'; g.fillText(n, c.width / 2, y + 4); q = g.createLinearGradient(0, y - z * .4, 0, y + z * .35); q.addColorStop(0, '#fff9e6'); q.addColorStop(1, '#ffd27a'); g.fillStyle = q; g.fillText(n, c.width / 2, y);
    const t = G.R.texture(c, { mip: true }); return tex[n] = t;
  }
  function draw(p, a, g, tint) {
    const al = Math.min(1, Math.max(0, G.sc.map * 1.8 - .8)); if (al < .01) return; /* v leveli je mesto iba pozadie, tabuľky by viseli nad doskou */ const n = of(a.k); if (!n || !H.F) return; const t = board(n), k = .66 * (.6 + .4 * g.k), W = t.w * k, HH = t.h * k, y0 = g.y + (OFF[a.k] ?? OFF[p.id]) * g.k, o = sw[a.k], e = o ? Math.min(1, (G.time - (o.t ||= G.time)) / 1.6) : 1, rot = Math.sin(G.time * 1.2 + g.x * .001) * .012 + (o && e < 1 ? Math.sin(e * 17) * .16 * (1 - e) : 0); if (o) { o.y = y0 + HH * .6; if (e >= 1) delete sw[a.k]; }
    G.R.mode('sprite', t); G.R.quad(g.x - Math.sin(rot) * HH * .5, y0 + Math.cos(rot) * HH * .5, W / 2, HH / 2, rot, 0, 0, 1, 1, tint[0], tint[1], tint[2], al, .06, .1, 0, 0);
  }
  const OFF = { square: 6, hill: 6, harbour: 6, teaboat: -58, tallship: -50, lighthouse: -10 }; // na lodi visí tabuľa na boku, inde pod stavbou
  return { hint, some: () => { const l = here(); return l.length ? of(any(l).a.k) : ''; }, of, title, the, here, due, open, draw, IDEA };
};
