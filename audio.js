// Zvuk je celý syntetizovaný. Všetky tóny sú z jednej päťtónovej stupnice, takže ladia s hudbou aj medzi sebou.
const Sound = {
  on: true, ctx: null, energy: 0, watch: 0, stuck: 0,
  scale: [0, 2, 4, 7, 9], note(i) { const o = Math.floor(i / 5); return 293.66 * 2 ** ((this.scale[((i % 5) + 5) % 5] + 12 * o) / 12); },
  // iPhone pustí zvuk až po zdvihnutí prsta a po návrate do prehliadača ho treba zobudiť
  // a niekedy zvuk po návrate tvrdí, že beží, ale čas v ňom stojí: najprv ho skús uspať a zobudiť, potom ho postav nanovo
  wakeUp() {
    const c = this.ctx; if (!c) return; if (c.state !== 'running') c.resume().catch(() => {}); if (this.watch || this.stuck > 4) return; const t = c.currentTime;
    this.watch = setTimeout(() => { this.watch = 0; if (this.ctx !== c || document.hidden) return; if (c.currentTime > t) { this.stuck = 0; return; } this.stuck++; if (this.stuck < 2) c.suspend().then(() => c.resume()).catch(() => {}); else this.renew(); }, 600);
  },
  renew() { const c = this.ctx; if (!c) return; clearInterval(this.timer); clearTimeout(this.watch); this.watch = 0; this.ctx = null; try { c.close().catch(() => {}); } catch (e) {} this.start(); },
  // v tichom režime iPhone stránku stíši, kým nepovie, že zvuk k nej patrí (od iOS 17); keď hráč zvuk vypne, pustí jeho vlastnú hudbu
  route() { try { if (navigator.audioSession) navigator.audioSession.type = this.on ? 'playback' : 'ambient'; } catch (e) {} },
  start() {
    if (this.ctx) { this.wakeUp(); return; } this.route();
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let c; try { c = this.ctx = new AC(); } catch (e) { return; }
    c.resume?.().catch?.(() => {});
    const m = this.master = c.createGain(); m.gain.value = this.on ? .8 : 0; const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = .004; cp.release.value = .18; m.connect(cp); const mk = c.createGain(); mk.gain.value = 1.7; cp.connect(mk);
    // mäkký strop: veľa výbuchov naraz nesmie prasknúť
    const lim = c.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); cu[i] = Math.sign(x) * (a < .72 ? a : .72 + .26 * Math.tanh((a - .72) / .26)); } lim.curve = cu; const pre = c.createGain(); pre.gain.value = .5; mk.connect(pre); pre.connect(lim); lim.connect(c.destination);
    this.dry = c.createGain(); this.dry.connect(m); this.wet = c.createGain(); this.wet.gain.value = .55; const cv = c.createConvolver(), L = c.sampleRate * 2.4 | 0, ir = c.createBuffer(2, L, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += (Math.random() * 2 - 1 - lp) * (.75 - .6 * t); d[i] = lp * (1 - t) ** 2.8 * (i < 400 ? i / 400 : 1); } } cv.buffer = ir; this.wet.connect(cv); cv.connect(m);
    this.duck = c.createGain(); this.duck.connect(m); const mw = c.createGain(); mw.gain.value = .5; this.duck.connect(mw); mw.connect(cv);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.next = c.currentTime + .2; this.step = 0; this.timer = setInterval(() => this.music(), 90);
  },
  toggle() { this.on = !this.on; this.route(); if (this.on) { this.stuck = 0; this.renew(); this.bell(4, .05, .2); this.bell(7, .17, .2); } if (this.master) this.master.gain.setTargetAtTime(this.on ? .8 : 0, this.ctx.currentTime, .05); return this.on; },
  out(g, pan = 0, wet = .4) { const c = this.ctx, p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = Math.max(-1, Math.min(1, +pan || 0)); g.connect(p); p.connect(this.dry); const w = c.createGain(); w.gain.value = wet; p.connect(w); w.connect(this.wet); },
  tone(f, t, len, vol, o = {}) { const c = this.ctx; if (!c) return; t = Math.max(0, t) + c.currentTime; const g = c.createGain(), s = c.createOscillator(); g.gain.value = 0; s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || len)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.att || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(g); this.out(o.lp ? this.filt(g, 'lowpass', o.lp) : g, o.pan, o.wet); s.start(t); s.stop(t + len + .02); },
  filt(n, type, f, q = .7) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); return b; },
  noise(t, len, vol, f0, f1, o = {}) { const c = this.ctx; if (!c) return; t = Math.max(0, t) + c.currentTime; const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = c.createBiquadFilter(); b.type = o.type || 'bandpass'; b.Q.value = o.q || .9; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); const g = c.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.att || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); this.out(g, o.pan, o.wet); s.start(t, Math.random()); s.stop(t + len + .02); },
  // sklo o sklo
  clink(v = 1, pan = 0) { if (!this.ctx) return; const f = 2100 + Math.random() * 900; this.tone(f, 0, .10, .20 * v, { pan, wet: .25 }); this.tone(f * 1.78, 0, .06, .12 * v, { pan, wet: .2 }); this.tone(f * 2.61, 0, .04, .08 * v, { pan }); this.noise(0, .02, .22 * v, 5200, 3600, { pan, wet: .1 }); },
  thaw(pan = 0) { if (!this.ctx) return; /* zobudená guľka: viac naraz znie po poradí nahor, nie ako rozbité sklo */ const n = this.ctx.currentTime, t = Math.max(n, (this.wakeT || 0) + .04); if (n - (this.wakeT || 0) > .7) this.wakeN = 0; if (t - n > .6) return; this.wakeT = t; const k = this.wakeN = (this.wakeN || 0) + 1; this.bell(Math.min(13, 2 + k), t - n, .055, pan); this.noise(t - n, .02, .10, 5200, 3600, { pan, wet: .1 }); },
  land(v, pan) { if (!this.ctx) return; const n = this.ctx.currentTime; if (n - (this.lastLand || 0) < .022) return; this.lastLand = n; this.clink(.55 * v, pan); this.tone(180 + Math.random() * 50, 0, .07, .22 * v, { pan, wet: .05 }); },
  bell(i, t = 0, vol = .16, pan = 0) { const f = this.note(i); this.tone(f, t, .9, vol, { pan, wet: .6 }); this.tone(f * 2, t, .5, vol * .42, { pan, wet: .6 }); this.tone(f * 3.01, t, .22, vol * .22, { pan, wet: .5 }); this.tone(f * 5.4, t, .07, vol * .16, { pan }); },
  lift() { this.clink(.8); this.bell(7, 0, .05); },
  swap() { this.noise(0, .16, .30, 700, 2600, { q: 1.6 }); this.clink(1); },
  no() { this.tone(230, 0, .12, .22, { to: 180, wet: .1 }); this.tone(205, .09, .14, .18, { to: 160, wet: .1 }); },
  pop(level, j, pan) { if (!this.ctx) return; const i = Math.min(level - 1, 9) + 2; this.bell(i + [0, 2, 4, 5, 7][j % 5], j * .035, .12 + .008 * Math.min(level, 9), pan); this.noise(j * .02, .07, .13, 4200, 1500, { pan, wet: .3 }); if (!j) this.tone(150 + level * 14, 0, .13, .26, { to: 70, wet: .08 }); },
  collect(q) { this.bell(5 + Math.floor(q * 9), 0, .07); },
  special() { [4, 6, 8, 11].forEach((n, i) => this.bell(n, i * .055, .13)); this.noise(0, .5, .06, 1200, 7800, { q: 2, wet: .8 }); },
  comet() { this.noise(0, .5, .30, 6500, 420, { q: 1.1, wet: .5 }); this.tone(980, 0, .42, .12, { type: 'sawtooth', to: 150, lp: 2600 }); this.noise(0, .38, .62, 3400, 1000, { q: .8, wet: .4 }); this.tone(1470, 0, .3, .12, { type: 'triangle', to: 440 }); this.boom(.45); },
  charged() { [2, 4, 7, 9, 11, 14].forEach((n, i) => this.bell(n, i * .07, .13)); this.tone(147, 0, 1.6, .14, { type: 'triangle', att: .5 }); },
  inhale(d) { this.noise(0, d, .22, 260, 5200, { q: 1.4, att: d * .9, wet: .5 }); this.tone(90, 0, d, .16, { to: 420, att: d * .8 }); },
  throwIt() { this.noise(0, .5, .26, 380, 2900, { q: 1.5, att: .14, wet: .3 }); this.tone(260, 0, .45, .10, { to: 900 }); },
  // reproduktor telefónu nezahrá nič pod asi 300 Hz: úder preto potrebuje aj telo v strede, nielen bas
  boom(p = 1) { if (!this.ctx) return; this.tone(560, 0, .2 * (.6 + p * .5), .38 * p, { type: 'triangle', to: 150, lp: 2400, wet: .25 }); this.noise(0, .30 * (.6 + p * .6), .85 * p, 1900, 620, { q: .6, wet: .4 }); this.tone(150, 0, .75 * (.6 + p * .5), .62 * p, { to: 34, glide: .34, wet: .12 }); this.tone(78, .01, .5, .4 * p, { type: 'triangle', to: 40 }); this.noise(0, .5 * (.6 + p), .5 * p, 3400, 160, { type: 'lowpass', wet: .5 }); this.noise(0, .06, .4 * p, 5200, 2500, { wet: .3 });
    if (p > .8) { for (let i = 0; i < 26; i++) { const t = .06 + Math.random() ** 1.6 * 1.3; this.tone(2200 + Math.random() * 4200, t, .10 + Math.random() * .14, .022, { pan: Math.random() * 2 - 1, wet: .8 }); } [0, 4, 7, 9, 12].forEach((n, i) => this.bell(n + 2, .10 + i * .03, .10)); this.duck.gain.cancelScheduledValues(0); this.duck.gain.setValueAtTime(.1, this.ctx.currentTime); this.duck.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.8); } },
  town(i) { [0, 2, 4, 7].forEach((n, k) => this.bell(n + 3 + i, k * .085, .11, -.2)); this.noise(0, .7, .035, 2600, 9000, { q: 2, wet: .9 }); },
  firework(pan) { if (!this.ctx) return; this.tone(110, 0, .4, .22, { to: 45, pan, wet: .5 }); this.tone(480, 0, .16, .13, { type: 'triangle', to: 130, pan, wet: .5 }); this.noise(0, .5, .40, 2600, 700, { pan, q: .7, wet: .8 }); for (let i = 0; i < 9; i++) this.noise(.12 + Math.random() * .5, .025, .13, 5200, 4200, { pan }); },
  win() { [[0, 0], [2, .12], [4, .24], [5, .36], [7, .60], [9, .72], [10, .84], [14, 1.08]].forEach(([n, t]) => { this.bell(n + 3, t, .17); this.tone(this.note(n - 2), t, .35, .05, { type: 'triangle' }); }); },
  star(i) { this.boom(.32); [5, 9, 12].forEach((n, k) => this.bell(n + i * 2, k * .05, .15)); },
  heart(v = 1) { this.tone(62, 0, .20, .55 * v, { to: 40, wet: .15 }); this.tone(54, .15, .24, .38 * v, { to: 36, wet: .15 }); },
  quiet(v, t = .6) { if (!this.ctx) return; const g = this.duck.gain; g.cancelScheduledValues(0); g.setTargetAtTime(v, this.ctx.currentTime, t / 3); },
  hush() { this.quiet(0, .5); this.noise(0, 3.4, .30, 900, 170, { q: .8, att: .7, wet: .7 }); this.noise(.3, 2.8, .12, 2600, 500, { q: 3, att: 1, wet: .8, pan: -.4 }); this.tone(196, .1, 2.6, .10, { to: 65, att: .4, wet: .8 }); this.tone(294, .1, 2.2, .05, { to: 92, att: .4, wet: .8 }); },
  tick(pan) { this.tone(1500 + Math.random() * 500, 0, .05, .06, { pan, wet: .5 }); this.tone(300, .01, .08, .10, { to: 120, pan, wet: .3 }); },
  rise() { this.noise(0, 1.0, .20, 120, 380, { type: 'lowpass', att: .4, wet: .3 }); this.tone(48, 0, 1.05, .34, { to: 92, att: .5 }); },
  wake() { [0, 2, 4, 7, 9, 12, 14, 16].forEach((n, i) => { this.bell(n + 2, i * .085, .13, (i % 2 ? 1 : -1) * .4); this.tone(this.note(n - 5), i * .085, .8, .035, { type: 'triangle' }); }); },
  sizzle() { this.noise(0, .45, .16, 5200, 3000, { q: .8, wet: .3 }); this.tone(220, 0, .18, .12, { to: 330 }); this.bell(6, .04, .08); },
  whisper(pan) { this.noise(0, .5, .10, 1800, 500, { q: 2.5, wet: .8, pan }); this.bell(8 + (Math.random() * 4 | 0), .05, .05, pan); },
  wave() { this.noise(0, 1.0, .20, 300, 1300, { q: .7, att: .35, wet: .5, pan: -.4 }); this.noise(.25, .8, .10, 2600, 900, { q: .8, att: .2, wet: .6, pan: .4 }); },
  tock() { this.tone(1250, 0, .05, .22, { type: 'triangle', to: 700, wet: .2 }); this.tone(190, 0, .10, .30, { to: 110, wet: .15 }); this.noise(0, .03, .18, 3800, 2400, { wet: .2 }); [0, .09, .18, .27].forEach(t => this.noise(t, .015, .06, 4200, 3600, { wet: .1 })); },
  wheel() { this.noise(0, .85, .13, 160, 420, { type: 'lowpass', att: .3, wet: .3 }); [0, 2, 4, 5, 7, 9].forEach((n, i) => this.bell(n + 5, i * .12, .06, i % 2 ? .4 : -.4)); for (let i = 0; i < 8; i++) this.tone(900 + i * 30, i * .1, .03, .06, { type: 'triangle', wet: .1 }); },
  rewind() { this.noise(0, .5, .16, 3800, 500, { q: 2, wet: .4 }); [9, 7, 5, 4, 2, 0].forEach((n, i) => this.bell(n + 3, i * .06, .08)); },
  music() {
    const c = this.ctx; if (!c || c.state !== 'running') return; const beat = .43;
    while (this.next < c.currentTime + .25) {
      const s = this.step++, bar = Math.floor(s / 8) % 4, t = this.next - c.currentTime; const roots = [146.83, 123.47, 98.0, 110.0][bar], ch = [[0, 4, 7, 11, 14], [0, 3, 7, 10, 14], [0, 4, 7, 11, 14], [0, 5, 7, 9, 14]][bar];
      if (s % 8 === 0) ch.slice(0, 4).forEach((n, i) => { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = roots * 2 ** (n / 12); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f * 1.003; o2.frequency.value = f * .998; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420 + this.energy * 900; const T = this.next, d = beat * 8; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(.020, T + 1); g.gain.setValueAtTime(.020, T + d - .4); g.gain.linearRampToValueAtTime(0, T + d + .9); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.duck); o.start(T); o2.start(T); o.stop(T + d + 1); o2.stop(T + d + 1); });
      if (s % 8 === 0 || (this.energy > .4 && s % 8 === 5)) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = roots / 2; g.gain.setValueAtTime(0, this.next); g.gain.linearRampToValueAtTime(.10, this.next + .02); g.gain.exponentialRampToValueAtTime(.001, this.next + 1.3); o.connect(g); g.connect(this.duck); o.start(this.next); o.stop(this.next + 1.4); }
      if (Math.random() < .26 + this.energy * .5) { const n = ch[Math.random() * 5 | 0], f = roots * 4 * 2 ** (n / 12), v = .020 + Math.random() * .018; for (const [k, a, l] of [[1, 1, 1.1], [2.76, .3, .35], [4, .16, .5]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(v * a, this.next); g.gain.exponentialRampToValueAtTime(.0001, this.next + l); o.connect(g); g.connect(this.duck); o.start(this.next); o.stop(this.next + l + .02); } }
      this.next += beat;
    }
  }
};
// v pozadí hra stíchne, po návrate sa zobudí
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.ctx?.suspend?.().catch?.(() => {}); else { Sound.stuck = 0; Sound.wakeUp(); } });
// Hmat: Android zavibruje, iPhone cvakne cez skrytý prepínač (telefón k nemu sám pridá krátke cvaknutie). Kde to nejde, nestane sa nič.
const Feel = {
  on: (() => { try { return localStorage.fp_feel !== '0'; } catch (e) { return true; } })(), t: 0, sw: null, n: 0,
  kind: !(navigator.maxTouchPoints > 0) ? '' : 'switch' in HTMLInputElement.prototype ? 'tap' : typeof navigator.vibrate === 'function' ? 'vib' : '',
  set(v) { this.on = v; try { localStorage.fp_feel = v ? '1' : '0'; } catch (e) {} if (v) this.buzz(24); },
  click() { if (!this.sw) { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.setAttribute('aria-hidden', 'true'); l.style.display = 'none'; l.append(i); l.addEventListener('click', e => e.stopPropagation()); document.head.append(l); this.sw = l; } this.sw.click(); this.n++; },
  // p = milisekundy alebo rytmus [bzz, ticho, bzz]; w = ako dlho po poslednom ťuknutí ešte slabé ťuknutia mlčia
  buzz(p, w = 0) {
    if (!this.on || !this.kind || document.hidden) return; const now = performance.now(); if (w && now - this.t < w) return; this.t = now;
    try { if (this.kind === 'vib') navigator.vibrate(p); else { const at = Array.isArray(p) ? p.reduce((o, v, i) => { if (i % 2 === 0) o.l.push([o.t, v]); o.t += v; return o; }, { l: [], t: 0 }).l : [[0, p]]; for (const [t, v] of at) for (let i = 0; i < (v > 44 ? 3 : v > 24 ? 2 : 1); i++) { const d = t + i * 42; d ? setTimeout(() => this.click(), d) : this.click(); } } } catch (e) {}
  }
};
// čo je v prstoch: výmena, nesprávny ťah, prasknutie, hviezda a výhra; veľké výbuchy si hovoria samy podľa sily
for (const [k, p, w] of [['swap', 7, 60], ['no', [9, 60, 9], 0], ['pop', 9, 85], ['star', 14, 60], ['win', [30, 70, 20, 60, 20, 60, 60], 0]]) { const f = Sound[k]; if (f) Sound[k] = function (...a) { Feel.buzz(p, w); return f.apply(this, a); }; }
