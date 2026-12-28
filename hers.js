'use strict';
// Čo si o hráčovi píše Fibs. Hráč má na ňu stránku „Notes on Fibs“ a toto je jej druhá polovica: krátke zápisky jej voskovkou, vždy podľa pravdy, spočítané z toho, čo hráč naozaj urobil alebo priznal.
// Zápisok aj použije: na streche zazvoní podľa neho a pri stole pozná hráčov zvyk. Kto ho dvakrát po sebe oklame, tomu ho prečiarkne.
// Uložené v S.hn = { p: [klamstvo na prvej, druhej, tretej otázke], s: [koľkokrát pri klamstve váhal najdlhšie, koľkokrát klamal najrýchlejšie, súčet sekúnd], y: [koľkokrát povedal „Nope“, koľkokrát zvonila], t: [o koľko pridal pri stole], b: [koľkokrát jej veril, z koľkých], m: koľkokrát po sebe zápisok nesedel, x: [prečiarknuté], a: už povedala, že si píše }
window.makeHers = (G, H) => {
  const { h } = H.B.ui, S = () => H.S, D = () => S().hn ||= { p: [0, 0, 0], s: [0, 0, 0], y: [0, 0], t: [], b: [0, 0], x: [] }, me = () => S().hn, TH = ['FIRST', 'SECOND', 'THIRD'], MANY = .6;
  const sum = l => l.reduce((a, b) => a + b, 0), top = l => l.indexOf(Math.max(...l));
  // zvyky: ktorá otázka, ako dlho pri klamstve váha, o koľko pridáva pri stole
  function spot() { const o = me(), n = o ? sum(o.p) : 0, i = n ? top(o.p) : 0; return n > 2 && o.p[i] / n >= MANY ? { i, a: o.p[i], n } : null; }
  function pace() { const o = me(), n = o ? sum(o.p) : 0; return n < 3 ? null : o.s[0] / n >= MANY ? { slow: 1, s: Math.max(2, Math.round(o.s[2] / o.s[0])) } : o.s[1] / n >= MANY ? { slow: 0 } : null; }
  function lift() { const t = me()?.t || []; if (t.length < 3) return null; const s = [...t].sort((a, b) => a - b), k = s[s.length >> 1]; return t.filter(v => Math.abs(v - k) < 2).length / t.length >= MANY ? k : null; }
  function list() {
    const o = me(), l = []; if (!o) return l; const p = spot(), q = pace(), t = lift(); if (p) l.push(`LYES ON THE ${TH[p.i]} ONE. ${p.a} OF ${p.n}.`); if (q) l.push(q.slow ? `THINKS BEFOR A LYE. ${q.s} SECONDS.` : 'LYES FAST. TRUTH SLOW. BAKWARDS.'); if (t !== null) l.push(`AT THE TABEL ADDS ${t}. ALWAYS ${t}.`);
    if (o.y[1] > 2 && o.y[0] / o.y[1] >= MANY) l.push(`SAYS NOPE ${o.y[0]} OF ${o.y[1]}. I BELEEVE HALF.`); if (o.b[1] > 7) { const k = o.b[0] / o.b[1]; l.push(`BELEEVES ME ${o.b[0]} OF ${o.b[1]}. ${k > .65 ? 'TOO MANY.' : k < .4 ? 'FAIR.' : 'HM.'}`); } return l.slice(0, 4);
  }
  // riadok jej písmom; prečiarknutý má cez seba červenú čiaru
  function row(t, out) { const c = document.createElement('canvas'), g = c.getContext('2d'), B = H.badge; c.width = 640; c.height = 64; c.setAttribute('role', 'img'); c.setAttribute('aria-label', t); B.ink(g, B.mid(t, 8, 13, 38, out ? '#8f7f9e' : '#6d2a9c', 6.6, { left: 1, max: 622, jit: .9 })); if (out) { g.strokeStyle = '#c81f38'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 38); g.bezierCurveTo(190, 22, 420, 48, 606, 28); g.stroke(); } return h('li', out ? 'out' : '', c); }
  const strip = () => { const l = list(), x = me()?.x || []; if (!S().rf?.n && !l.length) return []; return [h('div', 'tru hers', h('b', '', 'What she wrote about you'), l.length + x.length ? h('ul', '', ...x.slice(-2).map(t => row(t, 1)), ...l.map(t => row(t))) : null, h('small', '', l.length + x.length ? 'She left the notebook open. On purpose, I think.' : 'Nothing yet. She says she needs more nights.'))]; };

  // ---------- odkiaľ to vie ----------
  const believed = v => { const o = D(); o.b[1]++; if (v) o.b[0]++; if (o.b[1] > 40) o.b = [Math.round(o.b[0] / 2), 20]; }; // staré veci pomaly zabúda, aby sa zápisok vedel zmeniť
  const added = k => { if (k <= 0) return; const o = D(); o.t.push(k); if (o.t.length > 6) o.t.shift(); };
  // výmena na streche: na ktorú otázku zazvoní, podľa zápisku alebo podľa dnešného váhania
  function guess(a) {
    const p = spot(), q = pace(); if (p) return { g: p.i, note: 'p', say: `The ${TH[p.i].toLowerCase()} one. It is always the ${TH[p.i].toLowerCase()} one. I wrote it down.` }; const s = a.map((o, i) => [o.t, i]).sort((x, y) => y[0] - x[0]);
    if (q?.slow && s[0][0] > 1) return { g: s[0][1], note: 's', say: `${['', '', 'Two', 'Three', 'Four', 'Five'][Math.min(5, Math.max(2, Math.round(s[0][0])))]} seconds. You always wait when you lie. I wrote it down.` }; if (q && !q.slow) return { g: s[2][1], note: 's', say: 'The quick one. You lie quickly. I wrote it down.' }; return null;
  }
  // hráč povedal, či ho dostala; vráti 1, keď práve prečiarkla zápisok
  function told(a, g, nope, note) {
    const o = D(); o.y[1]++; if (nope) { o.y[0]++; if (!note) return 0; if ((o.m = (o.m || 0) + 1) < 2) return 0; o.m = 0; const p = spot(), q = pace(), t = note === 'p' && p ? `LYES ON THE ${TH[p.i]} ONE.` : q?.slow ? 'THINKS BEFOR A LYE.' : 'LYES FAST.'; o.x = [...o.x, t].slice(-3); o.p = [0, 0, 0]; o.s = [0, 0, 0]; return 1; }
    o.m = 0; const s = a.map((v, i) => [v.t, i]).sort((x, y) => y[0] - x[0]); o.p[g]++; if (s[0][1] === g) { o.s[0]++; o.s[2] += Math.max(1, s[0][0]); } else if (s[2][1] === g) o.s[1]++; return 0;
  }
  // prvý zápisok: povie to sama, raz
  const first = () => { if (!list().length || D().a) return 0; D().a = 1; return 1; };
  return { list, strip, believed, added, guess, told, first, lift };
};
