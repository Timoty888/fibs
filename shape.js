'use strict';
// Tvar dosky: políčka, ktoré zakrýva mosadzná výplň. Guľky ju obchádzajú alebo pod ňou prepadnú, nič ju nerozbije.
window.makeShape = G => {
  const { N, C, TAU, L, lvl, at } = G, K = 12, H = 526, SZ = 1052;
  // 1 = zakryté. Čo sa točí celé (veľké koleso), musí byť rovnaké zo všetkých štyroch strán.
  const SH = {
    heart: { m: ['1001001', '0000000', '0000000', '0000000', '1000001', '1100011', '1110111'], i: 'heart' },
    round: { m: ['1100011', '1000001', '0000000', '0000000', '0000000', '1000001', '1100011'], i: 'gear' },
    wheel: { m: ['1000001', '0000000', '0000000', '0001000', '0000000', '0000000', '1000001'], i: 'spoke' },
    roof: { m: ['1100011', '1000001', '0000000', '0000000', '0000000', '0000000', '0000000'], i: 'star' },
    stairs: { m: ['1110000', '1100000', '1000000', '0000000', '0000001', '0000011', '0000111'], i: 'note' },
    balloon: { m: ['1000001', '0000000', '0000000', '0000000', '0000000', '1000001', '1100011'], i: 'star' },
    lamp: { m: ['0000000', '0000000', '0000000', '0001000', '0000000', '0000000', '0000000'], i: '' },
    rock: { m: ['0000000', '0000000', '0001000', '0001000', '0001000', '0000000', '0000000'], i: 'star' },
    glass: { m: ['0000000', '0000000', '1000001', '1000001', '1000001', '0000000', '0000000'], i: 'gear' }
  };
  const on = (r, c) => !!lvl.def?.shape && !G.st.tut && SH[lvl.def.shape].m[r]?.[c] === '1', wall = (r, c) => at(r, c)?.k === K;
  const rows = (c, gv) => { const l = []; for (let j = 0; j < N; j++) { const r = gv > 0 ? N - 1 - j : j; if (!wall(r, c)) l.push(r); } return l; }; // voľné políčka stĺpca od dna nahor
  const floor = (c, gv = 1) => rows(c, gv)[0] ?? -1;
  // ---------- výplň sa nakreslí raz: obrys, mosadzná hrana, smalt a znak ----------
  function outline(m) { // hrany medzi zakrytým a voľným, spojené do uzavretých slučiek
    const w = (r, c) => m[r]?.[c] === '1', e = new Map(), add = (a, b) => { const k = a.join(); (e.get(k) || e.set(k, []).get(k)).push(b); };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (w(r, c)) { if (!w(r - 1, c)) add([c, r], [c + 1, r]); if (!w(r, c + 1)) add([c + 1, r], [c + 1, r + 1]); if (!w(r + 1, c)) add([c + 1, r + 1], [c, r + 1]); if (!w(r, c - 1)) add([c, r + 1], [c, r]); }
    const out = []; while (e.size) { const [k0] = e.keys(), l = []; let p = k0.split(',').map(Number), d = null; do { l.push(p); const k = p.join(), q = e.get(k); let i = 0; if (q.length > 1 && d) i = Math.max(0, q.findIndex(b => (b[0] - p[0]) * -d[1] + (b[1] - p[1]) * d[0] > 0)); const [b] = q.splice(i, 1); if (!q.length) e.delete(k); d = [b[0] - p[0], b[1] - p[1]]; p = b; } while (p.join() !== k0); out.push(l.filter((q, i) => { const a = l.at(i - 1), b = l[(i + 1) % l.length]; return (q[0] - a[0]) * (b[1] - q[1]) !== (q[1] - a[1]) * (b[0] - q[0]); })); } return out;
  }
  const E = 3.5 * C + 13, X = v => v <= 0 ? H - E - 70 : v >= N ? H + E + 70 : H + (v - N / 2) * C; // von presahuje, takže hranu má len tam, kde susedí s guľkami
  function trace(g, loops) {
    g.beginPath(); for (const l of loops) { const n = l.length, P = l.map(([x, y]) => [X(x), X(y), x <= 0 || y <= 0 || x >= N || y >= N]); const mid = i => { const a = P[i], b = P[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; g.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) { const a = P[i], m = mid(i); g.arcTo(a[0], a[1], m[0], m[1], a[2] ? 0 : 62); g.lineTo(...m); } g.closePath(); }
  }
  function icon(g, k, x, y, r) {
    if (!k) return; // v strede stojí niečo iné
    g.save(); g.translate(x, y); g.beginPath(); if (k === 'gear') { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, q = i % 4 < 2 ? r : r * .78; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.moveTo(r * .36, 0); g.arc(0, 0, r * .36, 0, TAU, true); }
    else if (k === 'spoke') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(Math.cos(a) * r * .3, Math.sin(a) * r * .3); g.lineTo(Math.cos(a - .1) * r * .9, Math.sin(a - .1) * r * .9); g.lineTo(Math.cos(a + .1) * r * .9, Math.sin(a + .1) * r * .9); g.closePath(); } g.moveTo(r * .3, 0); g.arc(0, 0, r * .3, 0, TAU); g.moveTo(r, 0); g.arc(0, 0, r, 0, TAU); g.moveTo(r * .84, 0); g.arc(0, 0, r * .84, 0, TAU, true); }
    else if (k === 'heart') { g.moveTo(0, r * .86); g.bezierCurveTo(-r * 1.5, -r * .2, -r * .62, -r * 1.15, 0, -r * .38); g.bezierCurveTo(r * .62, -r * 1.15, r * 1.5, -r * .2, 0, r * .86); }
    else if (k === 'moon') { g.arc(0, 0, r * .9, .7, TAU - .7); g.arc(r * .42, 0, r * .66, TAU - 1.05, 1.05, true); g.closePath(); }
    else if (k === 'note') { g.ellipse(-r * .3, r * .55, r * .38, r * .28, -.4, 0, TAU); g.rect(-r * .02, -r * .85, r * .15, r * 1.4); g.moveTo(r * .1, -r * .85); g.quadraticCurveTo(r * .75, -r * .5, r * .5, r * .1); g.quadraticCurveTo(r * .55, -r * .3, r * .1, -r * .42); }
    else for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, q = i % 2 ? r * .44 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); const q = g.createLinearGradient(0, -r, 0, r); q.addColorStop(0, '#ffe7a6'); q.addColorStop(.5, '#e9a63e'); q.addColorStop(1, '#9a5a1a'); g.shadowColor = 'rgba(10,4,34,.75)'; g.shadowBlur = 7; g.shadowOffsetY = 4; g.fillStyle = q; g.fill(k === 'gear' ? 'evenodd' : 'nonzero'); g.restore();
  }
  const tex = {}; function plate(k) {
    if (tex[k]) return tex[k]; const s = SH[k], cv = document.createElement('canvas'); cv.width = cv.height = SZ; const g = cv.getContext('2d'), l = outline(s.m); g.beginPath(); g.roundRect(H - E, H - E, 2 * E, 2 * E, 22); g.clip();
    g.save(); g.shadowColor = 'rgba(6,2,26,.85)'; g.shadowBlur = 30; g.shadowOffsetY = 12; trace(g, l); g.fillStyle = '#2a1a66'; g.fill(); g.restore(); // tieň na guľky
    g.save(); trace(g, l); g.clip(); const f = g.createLinearGradient(0, 0, SZ * .35, SZ); f.addColorStop(0, '#5a43b8'); f.addColorStop(.45, '#3a2688'); f.addColorStop(1, '#1f1156'); g.fillStyle = f; g.fillRect(0, 0, SZ, SZ);
    g.fillStyle = 'rgba(255,226,170,.10)'; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { g.beginPath(); g.arc(x * 46 + (y % 2) * 23, y * 46, 3.2, 0, TAU); g.fill(); }
    const br = (w, a, b, c) => { const q = g.createLinearGradient(0, 0, SZ * .6, SZ); q.addColorStop(0, a); q.addColorStop(.5, b); q.addColorStop(1, c); g.lineWidth = w; g.strokeStyle = q; trace(g, l); g.stroke(); }; g.lineJoin = 'round'; br(46, 'rgba(12,5,40,.55)', 'rgba(12,5,40,.5)', 'rgba(12,5,40,.55)'); br(34, '#7a4614', '#6b3a10', '#4d280a'); br(27, '#ffdf94', '#e29a34', '#a8641c'); br(11, '#fff3cc', '#ffcf72', '#d98f34'); g.restore();
    // znak doprostred každého väčšieho kusa
    const seen = new Set(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (s.m[r][c] !== '1' || seen.has(r * N + c)) continue; const part = [], todo = [[r, c]]; seen.add(r * N + c); while (todo.length) { const [a, b] = todo.pop(); part.push([a, b]); for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (s.m[a + i]?.[b + j] === '1' && !seen.has((a + i) * N + b + j)) { seen.add((a + i) * N + b + j); todo.push([a + i, b + j]); } } const n = part.length, y = part.reduce((q, p) => q + p[0], 0) / n + .5, x = part.reduce((q, p) => q + p[1], 0) / n + .5, z = part.map(p => [p, Math.hypot(p[0] + .5 - y, p[1] + .5 - x)]).sort((a, b) => a[1] - b[1])[0][0], big = n > 2; icon(g, s.i, H + ((big ? (x + z[1] + .5) / 2 : x) - N / 2) * C, H + ((big ? (y + z[0] + .5) / 2 : y) - N / 2) * C, n === 1 ? 34 : 42); }
    return tex[k] = G.R.texture(cv, { mip: true });
  }
  let pre; /* výplň príde na scénu už s doskou, nie až keď sa začne level */
  const early = d => { pre = d && (d.shape || ''); if (d) lvl.ang = 0; };
  function draw() { const k = pre ?? lvl.def?.shape; if (!k || G.st.tut) return; G.R.mode('sprite', plate(k)); const a = lvl.ang || 0; const w = G.world?.desk?.worn() || 0; /* výplň je z toho istého starého mosadzu ako rám */ G.R.quad(0, L.by, H, H, a, 0, 0, 1, 1, 1 - .62 * w, 1 - .62 * w, 1 - .52 * w, 1); }
  return { K, SH, on, wall, rows, floor, draw, plate, early };
};
