'use strict';
// Hudba miest. Každé miesto má vlastnú melódiu, takt a nástroje, všetko v tej istej stupnici ako zvuky guliek, takže spolu vždy ladia.
// Nástroje sa pridávajú tým, čo hráč pre miesto spravil: prázdna ulica má len basu a sprievod, s každými dverami pribudne ďalší hlas.
// Všetky melódie rastú z jedného motívu „sľub“ (A D E F#). Druhý breh ho hrá odzadu, lebo tam býva druhá polovica.
(() => {
  const S = Sound, SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1) - 69) / 12); };
  const CH = { D: [146.83, 0, 4, 7, 12], D7: [146.83, 0, 4, 7, 11], Bm: [123.47, 0, 3, 7, 12], Bm7: [123.47, 0, 3, 7, 10], G: [98, 0, 4, 7, 12], G7: [98, 0, 4, 7, 11], A: [110, 0, 4, 7, 12], A7: [110, 0, 4, 7, 10], As: [110, 0, 5, 7, 9], Em: [82.41, 0, 3, 7, 12], Em7: [82.41, 0, 3, 7, 10], Fm: [92.5, 0, 3, 7, 12], Fm7: [92.5, 0, 3, 7, 10] };
  const line = t => { const m = new Map(); let s = 0; for (const q of t.replace(/\|/g, ' ').trim().split(/\s+/)) { const [n, l] = q.split('/'); if (n !== '-') m.set(s, [hz(n), +l]); s += +l; } m.len = s; return m; };

  // ---------- nástroje ----------
  let bus = null; const rnd = (a, b) => a + Math.random() * (b - a);
  const to = (g, p) => { const c = S.ctx, k = Math.round(p * 10) / 10; if (!bus.pans.has(k)) { const q = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (q.pan) q.pan.value = k; q.connect(bus.g); bus.pans.set(k, q); } g.connect(bus.pans.get(k)); };
  const osc = (type, f, T, end, dest, det) => { const o = S.ctx.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; o.connect(dest); o.start(T); o.stop(end); return o; };
  // Tóny nástrojov sa vypočítajú raz a potom sa len prehrávajú, telefón tak pri hraní nič nepočíta. Pri zmene miesta sa zabudnú.
  const SR = 22050, TAB = new Float32Array(4097).map((_, i) => Math.sin(i / 4096 * Math.PI * 2)), bank = new Map();
  function sample(key, make) { let q = bank.get(key); if (!q || q.c !== S.ctx) { const d = make(), b = S.ctx.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); bank.set(key, q = { c: S.ctx, b }); } return q.b; }
  function shot(b, T, vol, pan) { const q = S.ctx.createBufferSource(), g = S.ctx.createGain(); q.buffer = b; g.gain.value = vol; q.connect(g); to(g, pan); q.start(T); }
  function strike(id, parts, f, T, vol, pan = 0) { // úder: každá zložka tónu dozneje inak rýchlo
    shot(sample(id + f.toFixed(1), () => { const d = new Float32Array(Math.ceil(Math.max(...parts.map(p => p[2])) * SR)); for (const [m, a, l] of parts) { if (f * m > 9000) continue; const n = l * SR | 0, w = f * m / SR * 4096, k = Math.exp(-6.3 / n); let e = a, p = 0; for (let i = 0; i < n; i++) { d[i] += e * TAB[p | 0] * (i < 66 ? i / 66 : 1); e *= k; p += w; if (p >= 4096) p -= 4096; } } return d; }), T, vol, pan);
  }
  function blow(id, harm, f, T, len, vol, { att = .04, rel = .14, vib = 0, det = [0], pan = 0 } = {}) { // dych a mech: tón drží, kým trvá nota
    shot(sample(id + f.toFixed(1) + '/' + len.toFixed(2), () => { const h = Math.max(len, att + .03), n = (h + rel) * SR | 0, d = new Float32Array(n), ph = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += f / SR * (1 + (len > .3 ? vib * Math.min(1, t / Math.min(.45, len * .6)) * Math.sin(t * 32.7) : 0)); ph[i] = p; } for (const c of det) for (const [m, a] of harm(f)) { if (f * m > 8000) continue; const w = m * 2 ** (c / 1200) * 4096; for (let i = 0; i < n; i++) d[i] += a * TAB[(ph[i] * w) & 4095]; } for (let i = 0; i < n; i++) { const t = i / SR; d[i] *= t < att ? t / att : (.78 + .22 * Math.exp(-(t - att) * 4)) * (t < h ? 1 : (1 - (t - h) / rel) ** 2); } return d; }), T, vol, pan);
  }
  const SAW = lp => f => Array.from({ length: 14 }, (_, i) => [i + 1, .64 / (i + 1) / Math.sqrt(1 + ((i + 1) * f / lp) ** 4)]), SQR = lp => f => [1, 3, 5, 7, 9, 11].map(k => [k, 1.27 / k / Math.sqrt(1 + (k * f / lp) ** 4)]), SIN = () => [[1, 1], [2, .10]], ONE = () => [[1, 1]];
  const low = (f, T, len, vol) => blow('low', () => [[1, .72], [2, .20], [3, .11], [4, .04]], f, T, len, vol, { att: .012, rel: .10 });
  function hiss(T, len, vol, f, q = .7, type = 'highpass', pan = 0, att = .002) { const c = S.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = S.nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + att); g.gain.exponentialRampToValueAtTime(.00008, T + len); s.connect(b); b.connect(g); to(g, pan); s.start(T, Math.random()); s.stop(T + len + .02); }
  function drop(f, f1, T, len, vol, type = 'sine', pan = 0) { const g = S.ctx.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + .002); g.gain.exponentialRampToValueAtTime(.00008, T + len); const o = osc(type, f, T, T + len + .02, g); o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f1, T + len * .7); to(g, pan); }
  const wood = (T, hi, vol = .05) => drop(hi ? 1320 : 880, hi ? 1050 : 700, T, .055, vol, 'triangle', hi ? .3 : -.3), snap = (T, vol = .06) => { hiss(T, .05, vol * .6, 1900, 1.4, 'bandpass', .2); hiss(T + .011, .09, vol, 2300, 1.6, 'bandpass', .2); }, stomp = (T, vol = .12) => drop(118, 46, T, .2, vol);
  const PLAY = {
    whistle: (f, T, l, v, p) => { blow('whi', SIN, f, T, l * .94, v, { att: .035, rel: .16, vib: .005, pan: p }); hiss(T, .09, v * .09, f * 2.4, 2, 'bandpass', p, .02); },
    reed: (f, T, l, v, p) => blow('ree', SAW(1500), f, T, l * .9, v * .34, { att: .045, rel: .12, vib: .003, det: [-7, 7], pan: p }),
    clar: (f, T, l, v, p) => blow('cla', SQR(1150), f, T, l * .72, v * .42, { att: .018, rel: .07, vib: .0025, pan: p }),
    celesta: (f, T, l, v, p) => strike('cel', [[1, 1, 1.0], [3, .15, .34], [4, .20, .28], [8.9, .02, .06]], f, T, v, p),
    box: (f, T, l, v, p) => strike('box', [[1, 1, 1.6], [2, .16, .9], [5.4, .06, .14]], f, T, v, p),
    piano: (f, T, l, v, p) => strike('pia', [[1, 1, 2.6], [2.002, .40, 1.8], [3.006, .18, 1.1], [4.01, .09, .8], [5.02, .04, .5]], f, T, v, p),
    vibes: (f, T, l, v, p) => strike('vib', [[1, 1, 1.9], [4, .14, .4], [9.9, .02, .08]], f, T, v, p),
    marimba: (f, T, l, v, p) => strike('mar', [[1, 1, .46], [3.93, .26, .09], [9.5, .06, .03]], f, T, v, p),
    pizz: (f, T, l, v, p) => strike('piz', [[1, 1, .34], [2, .42, .20], [3, .20, .12], [4, .08, .07]], f, T, v, p)
  };

  // ---------- melódie ----------
  // n = krokov v takte, b = dĺžka kroku, lead/two = prvý a druhý hlas, comp(s, akord, čas, je(vrstva)) = sprievod
  const st_ = (c, i) => c[0] * 2 ** (c[1 + (i % 4 + 4) % 4] / 12), TH = {
    town: { b: .43, n: 8, ch: 'D7 Bm7 G7 As', ins: 'box', v: .030, pad: .020, rest: 1,
      lead: 'A4/2 D5/1 E5/1 F#5/4 | F#5/2 E5/1 D5/1 B4/4 | B4/2 D5/2 G5/2 F#5/2 | E5/8 | A4/2 D5/1 E5/1 F#5/4 | A5/2 F#5/1 E5/1 D5/4 | B4/2 D5/1 E5/1 B4/2 A4/2 | A4/6 -/2', two: 'F#4/8 | D4/8 | G4/8 | A4/4 B4/4 | F#4/8 | F#4/8 | G4/8 | E4/8', twoIns: 'box',
      comp(s, c, T, on) { if (s === 0 || (S.energy > .4 && s === 5)) { const g = S.ctx.createGain(); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(.10, T + .02); g.gain.exponentialRampToValueAtTime(.001, T + 1.3); osc('sine', c[0] / 2, T, T + 1.4, g); to(g, 0); } if (on(4) && s % 2) PLAY.pizz(st_(c, (s >> 1) + 1) * 2, T, 1, .016, .3); } },
    bak: { b: .205, n: 6, ch: 'D D G D Bm Em A7 A7 D D G G D A7 D D', ins: 'whistle', v: .027, pad: .011,
      lead: 'A4/2 D5/2 F#5/2 | A5/4 F#5/2 | G5/3 F#5/1 G5/2 | F#5/4 D5/2 | B4/2 D5/2 F#5/2 | G5/4 E5/2 | E5/3 F#5/1 E5/2 | C#5/4 A4/2 | A4/2 D5/2 F#5/2 | A5/4 B5/2 | B5/3 A5/1 G5/2 | B5/2 G5/2 D5/2 | F#5/3 G5/1 A5/2 | E5/3 F#5/1 G5/2 | F#5/2 E5/2 D5/2 | D5/4 -/2',
      two: 'F#4/6 | F#4/4 A4/2 | B4/6 | A4/6 | F#4/6 | B4/6 | A4/6 | G4/6 | F#4/6 | F#4/6 | G4/6 | G4/4 B4/2 | A4/6 | G4/6 | A4/6 | F#4/6', twoIns: 'reed',
      comp(s, c, T, on) { if (s === 0) low(c[0] / (c[0] > 120 ? 2 : 1), T, .26, .15); if (on(2) && (s === 2 || s === 4)) for (let i = 1; i < 4; i++) { const f = st_(c, i); PLAY.reed(f * (f < 190 ? 2 : 1), T, .15, .026, -.3); } if (on(4)) { if (s === 0) stomp(T, .07); else if (s % 2 === 0) hiss(T, .05, .018, 6500, .7, 'highpass', .3); } if (on(6) && s % 2) PLAY.celesta(st_(c, s >> 1) * 4, T, 1, .012, .5); } },
    clk: { b: .235, n: 8, ch: 'Bm Bm G A D Fm Em A Bm Bm G A D Fm Em A', ins: 'celesta', v: .046, pad: .010,
      lead: 'F#5/2 F#5/1 G5/1 F#5/1 D5/1 B4/2 | D5/2 D5/1 E5/1 D5/1 B4/1 F#4/2 | G4/1 B4/1 D5/1 G5/1 F#5/2 D5/2 | E5/3 C#5/1 A4/4 | A5/2 A5/1 B5/1 A5/1 F#5/1 D5/2 | C#5/1 F#5/1 A5/1 F#5/1 C#5/4 | B4/1 E5/1 G5/1 E5/1 B5/2 G5/2 | A5/1 G5/1 E5/1 C#5/1 A4/2 -/2 | A4/2 D5/1 E5/1 F#5/4 | F#5/1 E5/1 D5/1 C#5/1 B4/4 | G5/2 F#5/1 G5/1 B5/2 G5/2 | A5/1 G5/1 E5/1 C#5/1 E5/4 | F#5/2 D5/1 F#5/1 A5/4 | F#5/1 A5/1 F#5/1 C#5/1 A4/4 | G4/1 B4/1 E5/1 G5/1 F#5/2 E5/2 | C#5/2 E5/2 A4/2 -/2',
      two: 'D5/4 B4/4 | B4/4 D4/4 | B4/4 G4/4 | A4/8 | F#5/4 A4/4 | A4/4 F#4/4 | G4/4 B4/4 | C#5/4 E4/4 | F#4/4 D5/4 | B4/4 F#4/4 | B4/4 D5/4 | C#5/4 A4/4 | A4/4 F#5/4 | C#5/4 F#4/4 | B4/4 G4/4 | E4/8', twoIns: 'vibes',
      comp(s, c, T, on, bar) { if (s === 0 || s === 4) low(c[0] * (s ? 1.498 : 1) / (c[0] > 120 ? 2 : 1), T, .2, .13); wood(T, s % 2 === 0, (on(4) ? .040 : .018) * (s % 2 ? .7 : 1)); if (on(2)) PLAY.pizz(st_(c, [0, 2, 3, 2, 1, 2, 3, 2][s]) * 2, T, 1, .024, -.35); if (on(6) && bar % 8 === 7 && (s === 6 || s === 7)) blow('cuc', ONE, s === 6 ? 659.26 : 554.37, T, .17, .040, { att: .02, rel: .08, pan: .5 }); } },
    sea: { b: .265, n: 6, ch: 'Bm Bm A A G D Em Fm Bm D A A G A Bm Bm', ins: 'reed', v: .062, pad: .010,
      lead: 'B4/2 F#5/1 F#5/2 E5/1 | D5/2 E5/1 F#5/3 | E5/2 C#5/1 A4/2 C#5/1 | E5/4 -/2 | D5/2 G5/1 G5/2 F#5/1 | F#5/2 E5/1 D5/3 | E5/2 D5/1 B4/2 G4/1 | A4/4 -/2 | B4/2 F#5/1 F#5/2 G5/1 | A5/2 F#5/1 D5/3 | E5/2 F#5/1 E5/2 C#5/1 | A4/4 -/2 | B4/2 D5/1 G5/2 F#5/1 | E5/2 C#5/1 E5/3 | D5/2 C#5/1 B4/3 | B4/4 -/2',
      two: 'D4/3 D5/3 | B4/3 D5/3 | C#5/3 E4/3 | C#5/6 | B4/3 D5/3 | A4/3 F#4/3 | G4/3 B4/3 | F#4/6 | D4/3 D5/3 | F#5/3 A4/3 | C#5/3 A4/3 | E4/6 | G4/3 B4/3 | C#5/3 A4/3 | F#4/3 D4/3 | F#4/6', twoIns: 'whistle',
      comp(s, c, T, on, bar) { if (s === 0) low(c[0] / (c[0] > 120 ? 2 : 1), T, .5, .15); if (s === 3) low(c[0] * 1.498 / (c[0] > 120 ? 2 : 1), T, .3, .09); if (s === 0 && bar % 2 === 0) hiss(T, 3.0, on(2) ? .020 : .013, 900, .6, 'bandpass', bar % 4 ? .5 : -.5, 1.1); if (on(2) && s % 3) PLAY.pizz(st_(c, s % 3 + (s > 2)) * 2, T, 1, .024, -.3); if (on(4)) { if (s === 0 || s === 3) stomp(T, s ? .05 : .08); if (s % 3 === 2) hiss(T, .05, .014, 6000, .7, 'highpass', .3); } if (on(6) && s === 4) PLAY.box(st_(c, bar % 3 + 1) * 4, T, 1, .014, .5); } },
    pier: { b: .37, n: 8, ch: 'G7 A Fm7 Bm7 G7 A Em7 As', ins: 'piano', v: .056, pad: .014,
      lead: '-/2 D5/2 F#5/4 | E5/6 C#5/2 | A4/8 | -/2 B4/2 D5/2 F#5/2 | B5/4 A5/2 F#5/2 | E5/8 | -/2 G5/2 F#5/2 E5/2 | B4/4 A4/4', two: 'B3/8 | A3/8 | C#4/8 | F#4/8 | D4/8 | C#4/8 | B3/8 | D4/8', twoIns: 'piano',
      comp(s, c, T, on, bar) { if (s === 0) blow('dro', () => [[1, .85], [2, .16], [3, .05]], c[0] / (c[0] > 120 ? 2 : 1), T, 2.2, .085, { att: .08, rel: .6 }); if (on(2) && (s === 2 || s === 4 || s === 7)) PLAY.piano(st_(c, [0, 0, 1, 0, 2, 0, 0, 3][s]) * 2, T, 1, .013, .3); if (on(4) && s === 0 && bar % 2) hiss(T, 4.5, .014, 1400, .5, 'bandpass', -.4, 2); if (on(6) && s === 6) PLAY.celesta(st_(c, bar % 4) * 8, T, 1, .010, -.5); } },
    far: { b: .33, n: 8, ch: 'Bm7 G7 A Em7 Bm7 D7 G7 As', ins: 'box', v: .046, pad: .017,
      lead: 'F#5/4 E5/1 D5/1 A4/2 | B4/4 D5/1 E5/1 F#5/2 | E5/8 | F#5/2 G5/2 D5/2 B4/2 | D5/4 E5/1 F#5/1 A5/2 | F#5/4 E5/1 D5/1 A4/2 | A4/2 B4/2 E5/1 D5/1 B4/2 | A4/6 -/2', two: 'D5/8 | G4/8 | C#5/4 A4/4 | B4/8 | F#4/8 | A4/8 | G4/8 | D4/4 E4/4', twoIns: 'whistle',
      comp(s, c, T, on, bar) { if (s === 0) blow('dro', () => [[1, .85], [2, .16], [3, .05]], c[0] / (c[0] > 120 ? 2 : 1), T, 1.8, .095, { att: .05, rel: .5 }); if (on(2) && s % 2 === 0) blow('rev', ONE, st_(c, 3 - (s >> 1)) * 2, T, .5, .015, { att: .30, rel: .06, pan: s % 4 ? .5 : -.5 }); if (on(4) && (s === 3 || s === 6)) PLAY.pizz(st_(c, s === 3 ? 2 : 1) * 2, T, 1, .020, .2); if (on(6) && s % 2) PLAY.celesta(st_(c, (s >> 1) + bar) * 4, T, 1, .009, -.4); } },
    night: { b: .34, sw: .06, n: 8, ch: 'G7 Fm7 Em7 A7 D7 Bm7 Em7 A7', ins: 'vibes', v: .052, pad: .009,
      lead: '-/2 B4/1 D5/1 F#5/3 E5/1 | C#5/4 A4/4 | -/2 G4/1 B4/1 D5/3 B4/1 | C#5/2 B4/2 A4/4 | -/2 F#4/1 A4/1 C#5/3 A4/1 | D5/4 F#5/4 | G5/3 F#5/1 E5/2 D5/2 | C#5/2 E5/2 A4/4', two: 'D4/8 | E4/8 | D4/8 | E4/4 G4/4 | C#4/8 | D4/4 A4/4 | B4/4 G4/4 | G4/8', twoIns: 'clar',
      comp(s, c, T, on, bar) { if (s % 2 === 0) low(c[0] * 2 ** ([0, c[2], 7, c[2]][s >> 1] / 12) / (c[0] > 120 ? 2 : 1), T, .3, .12); if (on(2) && (s === 0 || s === 3)) for (let i = 1; i < 4; i++) strike(s ? 'rhs' : 'rho', [[1, 1, s ? .7 : 1.3], [2, .22, .6], [7, .02, .08]], st_(c, i) * (c[0] > 120 ? 1 : 2), T, .015, -.3); if (on(3)) { hiss(T, s % 2 ? .04 : .07, s % 4 === 2 ? .020 : .010, 7500, .7, 'highpass', .3); if (s === 2 || s === 6) snap(T, on(4) ? .026 : .014); } if (on(5) && s === 7 && bar % 2) PLAY.vibes(st_(c, 2) * 4, T, 1, .013, .5); } },
    fair: { b: .17, n: 6, ch: 'D D A7 A7 A7 A7 D D D D7 G G Em A7 D D', ins: 'whistle', v: .030, pad: .010,
      lead: 'A4/1 B4/1 A4/1 F#4/1 A4/1 D5/1 | F#5/4 D5/2 | E5/1 F#5/1 E5/1 C#5/1 E5/1 A5/1 | G5/6 | A4/1 C#5/1 E5/1 G5/1 F#5/1 E5/1 | B5/4 A5/2 | F#5/1 G5/1 F#5/1 E5/1 D5/1 E5/1 | F#5/4 -/2 | A5/1 B5/1 A5/1 F#5/1 D5/1 F#5/1 | A5/4 F#5/2 | G5/1 A5/1 G5/1 D5/1 B4/1 D5/1 | B5/4 G5/2 | E5/1 F#5/1 G5/1 B5/1 A5/1 G5/1 | E5/2 C#5/2 A4/2 | D5/2 F#5/2 A5/2 | D5/4 -/2',
      two: 'F#4/6 | D4/4 F#4/2 | G4/6 | C#5/6 | G4/6 | G4/4 C#5/2 | A4/6 | A4/4 -/2 | F#4/6 | F#4/4 C#5/2 | B4/6 | D5/4 B4/2 | G4/6 | G4/6 | A4/6 | F#4/4 -/2', twoIns: 'reed',
      comp(s, c, T, on) { if (s === 0) low(c[0] / (c[0] > 120 ? 2 : 1), T, .24, .15); if (s === 2 || s === 4) for (let i = 1; i < 4; i++) { const f = st_(c, i); PLAY.reed(f * (f < 190 ? 2 : 1), T, .13, .024, -.25); } if (on(4)) { if (s === 0) stomp(T, .06); else if (s % 2 === 0) hiss(T, .045, .017, 6800, .7, 'highpass', .3); } if (on(5) && s % 2) PLAY.celesta(st_(c, (s >> 1) + 1) * 4, T, 1, .014, .5); } },
    yard: { b: .20, n: 8, ch: 'D G D A D G A D', ins: 'marimba', v: .068, pad: .008,
      lead: 'D5/1 D5/1 A4/1 D5/1 F#5/2 D5/2 | G5/1 F#5/1 E5/1 D5/1 B4/2 D5/2 | A4/1 D5/1 F#5/1 D5/1 A5/2 F#5/2 | E5/2 C#5/2 A4/4 | D5/1 D5/1 A4/1 D5/1 F#5/2 D5/2 | B5/1 A5/1 G5/1 E5/1 D5/2 B4/2 | C#5/1 E5/1 A5/1 G5/1 E5/2 C#5/2 | D5/4 -/4', two: 'F#4/4 A4/4 | B4/4 G4/4 | F#4/4 D5/4 | A4/4 E4/4 | F#4/4 A4/4 | G4/4 D5/4 | E4/4 A4/4 | F#4/8', twoIns: 'clar',
      comp(s, c, T, on) { if (s === 0 || s === 4) low(c[0] * (s ? 1.498 : 1) / (c[0] > 120 ? 2 : 1), T, .18, .14); if (on(2) && s % 2) PLAY.pizz(st_(c, (s >> 1) % 3 + 1) * 2, T, 1, .024, -.3); if (on(4)) { if (s === 0) stomp(T, .10); if (s === 2 || s === 6) { wood(T, 0, .045); hiss(T, .03, .02, 4200, 1.2, 'bandpass', -.2); } if (s === 7) wood(T, 1, .020); } } },
    dance: { b: .28, n: 8, ch: 'D D G A Bm Bm G A', ins: 'marimba', v: .074, pad: .007, // úder je vždy na 0 a 4: podľa neho sa tancuje
      lead: 'A4/1 D5/1 -/1 F#5/2 E5/1 D5/2 | A5/1 F#5/1 -/1 D5/2 F#5/1 A5/2 | B5/1 A5/1 -/1 G5/2 D5/1 G5/2 | E5/1 A5/1 -/1 E5/2 C#5/1 A4/2 | B4/1 D5/1 -/1 F#5/2 E5/1 D5/2 | F#5/1 B5/1 -/1 F#5/2 D5/1 B4/2 | G5/1 F#5/1 -/1 D5/2 B4/1 G5/2 | E5/1 F#5/1 -/1 A5/3 -/2', two: 'F#4/4 A4/4 | D5/4 A4/4 | B4/4 G4/4 | C#5/4 A4/4 | F#4/4 D5/4 | B4/4 F#4/4 | B4/4 D5/4 | C#5/4 E5/4', twoIns: 'clar',
      comp(s, c, T, on, bar) { const f = c[0] / (c[0] > 120 ? 2 : 1); if (s % 4 === 0) { stomp(T, .20); low(f * (s ? 1.498 : 1), T, .22, .15); } if (s === 3 || s === 6) low(f * 2, T, .10, .07); if (s % 4 === 2) { snap(T, .062); if (on(5)) snap(T + .13, .020); } hiss(T, .035, s % 2 ? .016 : .008, 8200, .7, 'highpass', .4); if ([0, 3, 6].includes(s) && bar % 2 === 0 || [2, 4].includes(s) && bar % 2) wood(T, 1, .034); if (on(2) && s % 2) for (let i = 1; i < 4; i++) PLAY.pizz(st_(c, i) * (c[0] > 120 ? 2 : 4), T, 1, .012, -.35); if (on(6) && s === 7) PLAY.celesta(st_(c, bar % 3 + 1) * 8, T, 1, .010, .5); } },
    dare: { b: .25, sw: .03, n: 8, ch: 'Bm Bm Em Fm G A Bm Bm', ins: 'clar', v: .052, pad: .007,
      lead: 'B4/2 D5/2 F#5/2 E5/1 D5/1 | C#5/1 D5/1 B4/2 -/4 | E5/2 G5/2 B5/2 A5/1 G5/1 | F#5/1 G5/1 F#5/2 C#5/2 -/2 | D5/2 G5/1 F#5/1 D5/2 B4/2 | E5/2 A5/1 G5/1 E5/2 C#5/2 | D5/1 C#5/1 B4/1 A4/1 F#4/2 A4/2 | B4/2 -/6', two: 'D4/4 F#4/4 | F#4/4 -/4 | G4/4 E5/4 | A4/4 F#4/4 | B4/4 G4/4 | C#5/4 A4/4 | F#4/4 C#4/4 | D4/4 -/4', twoIns: 'pizz',
      comp(s, c, T, on, bar) { const f = c[0] / (c[0] > 120 ? 2 : 1) * 2; if (s === 0 || s === 3 || s === 6) PLAY.pizz(f * (s === 6 ? 1.498 : 1), T, 1, .085, 0); if (on(2) && s % 4 === 2) for (let i = 1; i < 4; i++) PLAY.pizz(st_(c, i) * (c[0] > 120 ? 2 : 4), T, 1, .013, -.35); if (s === 2 || s === 6) snap(T, on(3) ? .050 : .028); if (on(4) && s % 2) hiss(T, .035, .010, 8000, .7, 'highpass', .4); if (on(6) && bar % 4 === 1 && s === 5) PLAY.celesta(880, T, 1, .02, .5); } }
  };
  for (const t of Object.values(TH)) { t.c = t.ch.split(' ').map(k => CH[k]); t.l = line(t.lead); t.w = line(t.two); }

  // ---------- prehrávač ----------
  const pad = (t, c, T, d) => { const g = S.ctx.createGain(), lp = S.ctx.createBiquadFilter(), a = Math.min(1, d * .3); lp.type = 'lowpass'; lp.frequency.value = 420 + S.energy * 900; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(t.pad, T + a); g.gain.setValueAtTime(t.pad, T + d - .3); g.gain.linearRampToValueAtTime(0, T + d + .8); lp.connect(g); to(g, 0); for (const n of c.slice(1)) { const f = c[0] * 2 ** (n / 12) * (c[0] < 95 ? 2 : 1); osc('sawtooth', f * 1.003, T, T + d + .9, lp); osc('triangle', f * .998, T, T + d + .9, lp); } };
  const chime = (c, T, v) => strike('chi', [[1, 1, 1.1], [2.76, .3, .35], [4, .16, .5]], c[0] * (c[0] < 95 ? 2 : 1) * 4 * 2 ** ([0, c[2], 7, c[4], 14][Math.random() * 5 | 0] / 12), T, v, rnd(-6, 6) / 10);
  Object.assign(S, {
    key: 'town', lay: 0, tense: 0, en: 0, encore() { this.en = 1; }, // od najbližšieho taktu hrá melódia odznova
    // kde hráč je a koľko nástrojov si už zaslúžil; nové miesto sa jemne prelína
    scene(key, lay, tense = 0) { if (!TH[key]) key = 'town'; this.lay = lay; this.tense = tense; if (key === this.key) return; this.key = key; if (!this.ctx || !bus || bus.c !== this.ctx) return; const o = bus, t = this.ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .35); setTimeout(() => { try { o.g.disconnect(); } catch (e) {} }, 4200); bus = null; bank.clear(); this.next = t + .55; },
    music(ahead = .4) {
      const c = this.ctx; if (!c || c.state !== 'running' && ahead < 1) return; const t = TH[this.key]; if (!bus || bus.c !== c) { const g = c.createGain(); g.gain.value = 1.41; g.connect(this.duck); bus = { c, g, pans: new Map() }; this.step = this.lay >= 3 ? -2 * t.n : 0; this.next = Math.max(this.next || 0, c.currentTime + .1); }
      if (this.next < c.currentTime - .5) this.next = c.currentTime + .1; // po dlhom zaseknutí nedobieha zmeškané tóny
      while (this.next < c.currentTime + ahead) {
        if (this.en && this.step % t.n === 0) this.step = this.en = 0; const s = this.step++, n = t.n, len = t.c.length, bar = Math.floor(s / n), at = ((s % n) + n) % n, ch = t.c[((bar % len) + len) % len], T = this.next + (t.sw && at % 2 ? t.sw : 0), on = k => this.lay >= k, cyc = Math.floor(s / t.l.len), hum = () => rnd(.90, 1.08);
        if (at === 0 && !(t.n * t.b < 1.5 && bar & 1 && t.c[(((bar - 1) % len) + len) % len] === ch)) pad(t, ch, T, t.b * n * (t.n * t.b < 1.5 && !(bar & 1) && t.c[(((bar + 1) % len) + len) % len] === ch ? 2 : 1)); if (at % 4 === 0) this.beatAt = T; t.comp(at, ch, T, on, bar); if (Math.random() < (t.n === 8 ? .22 : .12) * (t === TH.town ? 1.2 : .45) + this.energy * (t === TH.town ? .5 : .12)) chime(ch, T, rnd(.016, .032) * (t === TH.town ? 1.1 : .8));
        // melódia sa po dvoch kolách na jedno odmlčí, aby neunavila; druhý hlas sa pridá, keď je miesto skoro celé
        if (s >= 0 && on(3) && cyc % (t.rest ? 2 : 3) !== (t.rest ? 1 : 2)) { const m = s % t.l.len, a = t.l.get(m), b = on(5) && t.w.get(m); if (a) PLAY[t.ins](a[0], T, a[1] * t.b, t.v * hum() * (at === 0 ? 1.08 : 1), .12); if (b) PLAY[t.twoIns](b[0], T, b[1] * t.b, t.v * .42 * hum(), -.35); }
        if (this.tense && at % 2 === 0) { stomp(T, at % 4 ? .06 : .11); if (at % 4 === 0) hiss(T, .04, .012, 5200, 1, 'bandpass', 0); } // posledné tri ťahy: tep
        this.next += t.b;
      }
    }
  });
  S.THEMES = TH;
})();
