'use strict';
// Pravidlá jarmočnej tabule bez kreslenia: rozloženie žiaroviek a let guľky. Pole je široké 1000 (x -500..500) a vysoké H; guľka letí z rohu hore v strede.
window.FairCore = (() => {
  const BR = 23, PR = 20, GAP = 66, G = 1500, V0 = 1180, TOP = 30, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const FY = 270, FH = 1000, H = 1500; // kde sa začína obrázok, aký je vysoký a kde je dno
  function smooth(p, closed) { const o = [], n = p.length, q = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 8; k++) { const t = k / 8, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } if (!closed) o.push(p[n - 1]); return o; }
  function along(p, closed, gap) { // rovnomerne po čiare; ostré rohy ostanú rohmi
    const l = closed ? [...p, p[0]] : p, D = [0]; for (let i = 1; i < l.length; i++) D.push(D[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const T = D.at(-1), n = Math.max(1, Math.round(T / gap)), m = closed ? n : n + 1, o = []; let j = 1; for (let i = 0; i < m; i++) { const d = T * i / n; while (j < D.length - 1 && D[j] < d) j++; const t = clamp((d - D[j - 1]) / (D[j] - D[j - 1] || 1)); o.push([l[j - 1][0] + (l[j][0] - l[j - 1][0]) * t, l[j - 1][1] + (l[j][1] - l[j - 1][1]) * t]); } return o;
  }
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function build(pic, seed = 7) { // žiarovky obrázka a medzi nimi prázdne
    const r = rng(seed * 7919 + 13), b = []; pic.s.forEach(([c, closed, sm, pts], s) => { let l = sm ? smooth(pts, closed) : pts; if (closed === 'p'); else if (!sm && pts.length < 16) { const L = closed ? [...pts, pts[0]] : pts, o = []; for (let i = 1; i < L.length; i++) { const q = along([L[i - 1], L[i]], 0, GAP); o.push(...(i < L.length - 1 || closed ? q.slice(0, -1) : q)); } l = o; } else l = along(l, closed, GAP); for (const [x, y] of l) if (!b.some(q => Math.hypot(q.x - x, q.y - y) < 47)) b.push({ x, y, c, s, on: 0 }); });
    const n = b.length; for (let i = 0; i < 1400; i++) { const x = (r() - .5) * 900, y = -10 + r() * 1030; if (!(pic.mv === 'spin' && Math.hypot(x, y - 470) < 446) && (pic.x?.hats || []).every(([a, c]) => Math.abs(x - a) > 118 || y < c - 70 || y > c + 200) && b.every(q => Math.hypot(q.x - x, q.y - y) > (q.c < 0 ? 106 : 88))) b.push({ x, y, c: -1, s: -1, on: 0 }); }
    b.forEach((q, i) => { q.i = i; q.x0 = q.x; q.y0 = q.y += FY; q.vx = q.vy = 0; q.hit = 0; }); const X = pic.x || {}, w = { b, n, pic, t: 0, T: 0, hats: (X.hats || []).map(([x, y]) => ({ x, y: y + FY, z: 0 })), windy: X.wind || 0, wx: 0, dark: X.dark ? 1 : 0, dodge: X.dodge || 0 }, L = b.filter(q => q.c >= 0), S = []; /* zvláštne žiarovky ležia ďaleko od seba: sun rozsvieti okolie, twin spraví dve, bun zväčší, bub zabalí do bubliny, fib je slnko od Fibs */ for (const k of X.sp || []) { let q, g = 0; do q = L[r() * n | 0]; while ((q.sp || S.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 230)) && g++ < 80); if (!q.sp) { q.sp = k; S.push(q); } } return w;
  }
  // obrázok žije: každý sa hýbe inak; k = ako veľmi (pri finále viac)
  const turn = (q, a, cx, cy) => { const c = Math.cos(a), s = Math.sin(a), x = q.x0 - cx, y = q.y0 - cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
  const MV = {
    beat: (q, t, k) => { const z = 1 + (.03 + .05 * (k - 1)) * Math.max(0, Math.sin(t * 2.4)) ** 5; return [q.x0 * z, FY + 455 + (q.y0 - FY - 455) * z]; },
    sway: (q, t, k) => turn(q, .055 * k * Math.sin(t * .8), 0, FY + 470),
    boat: (q, t, k) => { const [x, y] = turn(q, .055 * k * Math.sin(t * .9), 0, FY + 820); return [x, y + 9 * k * Math.sin(t * 1.3)]; },
    spin: (q, t, k, T) => turn(q, T * .16, 0, FY + 470),
    swim: (q, t, k) => [q.x0 + 38 * k * Math.sin(t * .7) + (q.x0 > 230 ? 12 * k * Math.sin(t * 2.6) : 0), q.y0 + 10 * k * Math.sin(t * 1.4)],
    tip: (q, t, k) => turn(q, .055 * k * Math.sin(t * .7), 0, FY + 820),
    ears: (q, t, k) => { const e = clamp((FY + 330 - q.y0) / 330); return [q.x0 + Math.sign(q.x0) * e * 24 * k * Math.sin(t * 1.5), q.y0 + 8 * k * Math.sin(t * .9)]; },
    peek: (q, t, k) => [q.x0, q.y0 + (q.s > 1 ? 46 * k * (.5 - .5 * Math.cos(t * .7)) : 0)]
  };
  function move(w, dt, k = 1) { w.t = (w.t || 0) + dt; w.wx = w.windy * Math.sin(w.t * .75); w.T = (w.T || 0) + dt * k ** 3; const f = MV[w.pic.mv]; if (!f || !dt) return; for (const q of w.b) { if (q.c < 0) continue; const [x, y] = f(q, w.t, k, w.T); q.vx = clamp((x - q.x) / dt, -400, 400); q.vy = clamp((y - q.y) / dt, -400, 400); q.x = x; q.y = y; } }
  // jeden krok letu; ev(druh, údaj) hlási, čo sa stalo
  function step(w, m, dt, ev) {
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n && !m.end; i++) {
      const r = m.r || PR, y0 = m.y; m.t += h; if (m.ht > 0) m.ht -= h;
      if (m.bub > 0) { m.bub -= h; m.vy += (-230 - m.vy) * 4 * h; m.vx += (Math.sin(m.t * 2.6) * 150 - m.vx) * 2 * h; if (m.bub <= 0 || m.y < TOP + 90) { m.bub = 0; m.vy = -60; ev('pop', m); } } else { m.vy += G * h; m.vx += (w.wx || 0) * h; }
      m.x += m.vx * h; m.y += m.vy * h;
      if (Math.abs(m.x) > 500 - r) { m.x = Math.sign(m.x) * (500 - r); m.vx *= -.80; ev('wall', m); } if (m.y < TOP + r && m.vy < 0) { m.y = TOP + r; m.vy *= -.7; ev('wall', m); }
      if (w.hats && w.hats.length > 1 && !(m.bub > 0)) w.hats.forEach((t, i) => { if (!(m.ht > 0) && (m.hn || 0) < 5 && m.vy > 0 && y0 <= t.y && m.y > t.y && Math.abs(m.x - t.x) < 62) { const o = w.hats[(i + 1) % w.hats.length]; m.x = o.x; m.y = o.y - 8; m.vy = -980 - Math.random() * 260; m.vx = (Math.random() - .5) * 420 - Math.sign(o.x) * 210; m.ht = .4; m.hn = (m.hn || 0) + 1; ev('hat', t, o); return; } for (const e of [-84, 84]) { const dx = m.x - t.x - e, dy = m.y - t.y, d = Math.hypot(dx, dy) || 1; if (d < r + 9 && !(m.ht > 0)) { const nx = dx / d, ny = dy / d, v = m.vx * nx + m.vy * ny; m.x = t.x + e + nx * (r + 9); m.y = t.y + ny * (r + 9); if (v < 0) { m.vx -= 1.6 * v * nx; m.vy -= 1.6 * v * ny; ev('wall', m); } } } });
      for (const q of w.b) { if (q.gone) continue; const dx = m.x - q.x, dy = m.y - q.y, d2 = dx * dx + dy * dy, R = BR + (m.bub > 0 ? 40 : r); if (d2 >= R * R) continue; if (m.bub > 0) { ev('bulb', q, m, 200); continue; } const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d; m.x = q.x + nx * R; m.y = q.y + ny * R; const vn = (m.vx - q.vx) * nx + (m.vy - q.vy) * ny; if (vn < 0) { const e = Math.abs(vn) < 90 ? .25 : .72; m.vx -= (1 + e) * vn * nx; m.vy -= (1 + e) * vn * ny; m.vx += (Math.random() - .5) * 8; } q.touch = (q.touch || 0) + 1; ev('bulb', q, m, -vn); if (q.touch > 90) q.gone = 1; }
      const s = w.cart; if (s && m.y > H - 60 && m.y < H - 20 && m.vy > 0 && Math.abs(m.x - s.x) < s.w) { m.end = 'cart'; ev('cart', m); }
      if (m.y > H + 60) { m.end = 'out'; ev('out', m); }
    }
  }
  // guľka so správnym znakom rozsvieti aj susedné žiarovky tej istej farby; vráti, čo sa rozsvietilo (d = o koľko krokov ďalej)
  function light(w, q, k, far = 3) { if (q.c < 0 || q.on) return []; q.on = 1; const o = [{ q, d: 0 }]; if (q.c !== k) return o; for (let i = 0; i < o.length; i++) { const a = o[i]; if (a.d >= far) continue; for (const b of w.b) if (b.c === k && !b.on && Math.hypot(b.x0 - a.q.x0, b.y0 - a.q.y0) < 92) { b.on = 1; o.push({ q: b, d: a.d + 1 }); } } return o; }
  const shoot = (a, k) => ({ x: Math.sin(a) * 96, y: TOP + 40 + Math.cos(a) * 96, vx: Math.sin(a) * V0, vy: Math.cos(a) * V0, k, t: 0, end: 0 });
  // pod akým uhlom vystreliť, aby prešla bodom; nižšia z dvoch dráh
  function aim(x, y) { let b = 0, bd = 1e9; for (let i = -86; i <= 86; i++) { const a = i / 60, m = shoot(a, 0), vx = m.vx, dx = x - m.x; if (Math.abs(vx) < 1 ? Math.abs(dx) > 9 : dx / vx < 0) continue; const t = Math.abs(vx) < 1 ? 0 : dx / vx, d = Math.abs(vx) < 1 ? 0 : Math.abs(m.y + m.vy * t + G * t * t / 2 - y); if (d < bd) { bd = d; b = a; } } return b; }
  // čo guľka spraví po prvom dotyku so zvláštnou žiarovkou; vráti novú guľku, ak vznikne
  function special(w, q, m, near) { if (!q.sp || q.used) return null; q.used = 1; if (q.sp === 'twin') return { ...m, vx: (m.vx > 0 ? -1 : 1) * Math.max(160, Math.abs(m.vx)), t: 0, end: 0 }; if (q.sp === 'bun') { m.r = 40; m.vy = Math.min(m.vy, -520); } if (q.sp === 'bub') { m.bub = 2.6; m.x = q.x; } if (q.sp === 'sun') near?.(w.b.filter(b => b.c >= 0 && !b.on && Math.hypot(b.x - q.x, b.y - q.y) < 200).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))); return null; }
  // kadiaľ guľka poletí po prvý náraz
  function path(w, a, k) { const m = shoot(a, k), o = []; let s = 0, hit = null; for (let i = 0; i < 300 && !hit; i++) { m.vy += G / 240; m.vx += (w.wx || 0) / 240; m.x += m.vx / 240; m.y += m.vy / 240; s += Math.hypot(m.vx, m.vy) / 240; if (Math.abs(m.x) > 500 - PR) { m.x = Math.sign(m.x) * (500 - PR); m.vx *= -.8; } if (m.y > H) break; hit = w.b.find(q => !q.gone && Math.hypot(q.x - m.x, q.y - m.y) < BR + PR); if (s > 34) { s = 0; o.push([m.x, m.y, i]); } } return { p: o, m, hit }; }
  return { special, path, BR, PR, G, V0, TOP, FY, FH, H, build, step, move, light, shoot, aim, rng };
})();
